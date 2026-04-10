import { Prisma } from "@prisma/client";
import prisma from "../../config/prisma.js";
const ensureTeacherOwnsStudent = async (teacherId, studentId) => {
    const teaches = await prisma.studentClass.findFirst({
        where: {
            studentId,
            status: "APPROVED",
            class: {
                timetables: {
                    some: {
                        teacherId,
                    },
                },
            },
        },
        select: {
            classId: true,
        },
    });
    return teaches;
};
const toNullableJsonInput = (value) => {
    if (value === undefined) {
        return undefined;
    }
    if (value === null) {
        return Prisma.JsonNull;
    }
    return value;
};
const upsertStudentCondition = async (input) => {
    const profile = await prisma.studentNeuroProfile.upsert({
        where: { studentId: input.studentId },
        create: {
            studentId: input.studentId,
            activeCondition: input.condition,
            confidence: input.confidence ?? null,
            sourceAssignmentId: input.sourceAssignmentId ?? null,
            sourceAttemptId: input.sourceAttemptId ?? null,
            sourceNotes: input.notes ?? null,
            updatedByTeacherId: input.diagnosedByTeacherId ?? null,
        },
        update: {
            activeCondition: input.condition,
            confidence: input.confidence ?? null,
            sourceAssignmentId: input.sourceAssignmentId ?? null,
            sourceAttemptId: input.sourceAttemptId ?? null,
            sourceNotes: input.notes ?? null,
            updatedByTeacherId: input.diagnosedByTeacherId ?? null,
        },
    });
    await prisma.studentNeuroConditionRecord.create({
        data: {
            studentId: input.studentId,
            condition: input.condition,
            confidence: input.confidence ?? null,
            sourceAssignmentId: input.sourceAssignmentId ?? null,
            sourceAttemptId: input.sourceAttemptId ?? null,
            sourceType: input.sourceType ?? "SYSTEM",
            notes: input.notes ?? null,
            diagnosedByTeacherId: input.diagnosedByTeacherId ?? null,
        },
    });
    return profile;
};
export const getConditionCatalog = async (_req, res) => {
    try {
        const rows = await prisma.neuroCondition.findMany({
            orderBy: { code: "asc" },
        });
        res.json(rows);
    }
    catch (error) {
        console.error("getConditionCatalog error:", error);
        res.status(500).json({ message: "Failed to fetch conditions" });
    }
};
export const createNeuroTest = async (req, res) => {
    try {
        const body = req.body;
        const existing = await prisma.neuroTest.findUnique({ where: { key: body.key } });
        if (existing) {
            res.status(409).json({ message: "Neuro test key already exists" });
            return;
        }
        const created = await prisma.neuroTest.create({
            data: {
                key: body.key,
                title: body.title,
                description: body.description ?? null,
                instructionText: body.instructionText ?? null,
                targetCondition: body.targetCondition,
                lifecycle: body.lifecycle ?? "DRAFT",
                version: body.version ?? 1,
                configJson: toNullableJsonInput(body.configJson),
                questionSetJson: toNullableJsonInput(body.questionSetJson),
                scoringJson: toNullableJsonInput(body.scoringJson),
                estimatedMin: body.estimatedMin ?? null,
            },
            include: {
                condition: true,
            },
        });
        res.status(201).json(created);
    }
    catch (error) {
        console.error("createNeuroTest error:", error);
        res.status(500).json({ message: "Failed to create neuro test" });
    }
};
export const listNeuroTests = async (_req, res) => {
    try {
        const rows = await prisma.neuroTest.findMany({
            include: {
                condition: true,
            },
            orderBy: [{ lifecycle: "asc" }, { updatedAt: "desc" }],
        });
        res.json(rows);
    }
    catch (error) {
        console.error("listNeuroTests error:", error);
        res.status(500).json({ message: "Failed to fetch neuro tests" });
    }
};
export const updateNeuroTest = async (req, res) => {
    try {
        const testId = req.params.testId;
        const body = req.body;
        const existing = await prisma.neuroTest.findUnique({ where: { id: testId } });
        if (!existing) {
            res.status(404).json({ message: "Neuro test not found" });
            return;
        }
        if (body.key && body.key !== existing.key) {
            const duplicate = await prisma.neuroTest.findUnique({ where: { key: body.key } });
            if (duplicate) {
                res.status(409).json({ message: "Neuro test key already exists" });
                return;
            }
        }
        const updated = await prisma.neuroTest.update({
            where: { id: testId },
            data: {
                key: body.key,
                title: body.title,
                description: body.description,
                instructionText: body.instructionText,
                targetCondition: body.targetCondition,
                lifecycle: body.lifecycle,
                version: body.version,
                configJson: toNullableJsonInput(body.configJson),
                questionSetJson: toNullableJsonInput(body.questionSetJson),
                scoringJson: toNullableJsonInput(body.scoringJson),
                estimatedMin: body.estimatedMin,
            },
            include: {
                condition: true,
            },
        });
        res.json(updated);
    }
    catch (error) {
        console.error("updateNeuroTest error:", error);
        res.status(500).json({ message: "Failed to update neuro test" });
    }
};
export const assignNeuroTestToStudent = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const body = req.body;
        const [test, student, teacherStudentClass] = await Promise.all([
            prisma.neuroTest.findUnique({ where: { id: body.testId } }),
            prisma.user.findUnique({ where: { id: body.studentId }, select: { id: true, role: true, schoolId: true } }),
            ensureTeacherOwnsStudent(teacherId, body.studentId),
        ]);
        if (!test) {
            res.status(404).json({ message: "Neuro test not found" });
            return;
        }
        if (test.lifecycle !== "ACTIVE") {
            res.status(400).json({ message: "Only ACTIVE tests can be assigned" });
            return;
        }
        if (!student || student.role !== "STUDENT") {
            res.status(404).json({ message: "Student not found" });
            return;
        }
        if (!teacherStudentClass) {
            res.status(403).json({ message: "You are not allowed to assign tests for this student" });
            return;
        }
        const assignment = await prisma.neuroTestAssignment.create({
            data: {
                testId: body.testId,
                studentId: body.studentId,
                assignedByTeacherId: teacherId,
                classId: body.classId ?? teacherStudentClass.classId,
                visibleToStudent: body.visibleToStudent ?? true,
                dueAt: body.dueAt ? new Date(body.dueAt) : null,
                notes: body.notes ?? null,
            },
            include: {
                test: true,
                student: { select: { id: true, fullName: true, email: true } },
            },
        });
        res.status(201).json(assignment);
    }
    catch (error) {
        console.error("assignNeuroTestToStudent error:", error);
        res.status(500).json({ message: "Failed to assign neuro test" });
    }
};
export const getTeacherNeuroAssignments = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const rows = await prisma.neuroTestAssignment.findMany({
            where: { assignedByTeacherId: teacherId },
            include: {
                test: true,
                student: { select: { id: true, fullName: true, email: true } },
                attempts: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                },
            },
            orderBy: { assignedAt: "desc" },
        });
        res.json(rows);
    }
    catch (error) {
        console.error("getTeacherNeuroAssignments error:", error);
        res.status(500).json({ message: "Failed to fetch teacher assignments" });
    }
};
export const getStudentMyNeuroAssignments = async (req, res) => {
    try {
        const studentId = req.user.id;
        const rows = await prisma.neuroTestAssignment.findMany({
            where: {
                studentId,
                visibleToStudent: true,
                status: {
                    in: ["ASSIGNED", "IN_PROGRESS", "SUBMITTED"],
                },
            },
            include: {
                test: true,
            },
            orderBy: { assignedAt: "desc" },
        });
        res.json(rows);
    }
    catch (error) {
        console.error("getStudentMyNeuroAssignments error:", error);
        res.status(500).json({ message: "Failed to fetch student assignments" });
    }
};
export const startMyNeuroAssignment = async (req, res) => {
    try {
        const studentId = req.user.id;
        const assignmentId = req.params.assignmentId;
        const assignment = await prisma.neuroTestAssignment.findUnique({ where: { id: assignmentId } });
        if (!assignment || assignment.studentId !== studentId) {
            res.status(404).json({ message: "Assignment not found" });
            return;
        }
        if (!assignment.visibleToStudent) {
            res.status(403).json({ message: "Assignment is not visible" });
            return;
        }
        if (assignment.status === "CANCELLED" || assignment.status === "REVIEWED") {
            res.status(400).json({ message: "Assignment cannot be started" });
            return;
        }
        const updated = await prisma.neuroTestAssignment.update({
            where: { id: assignmentId },
            data: {
                status: "IN_PROGRESS",
                startedAt: assignment.startedAt ?? new Date(),
            },
            include: {
                test: true,
            },
        });
        res.json(updated);
    }
    catch (error) {
        console.error("startMyNeuroAssignment error:", error);
        res.status(500).json({ message: "Failed to start assignment" });
    }
};
export const submitMyNeuroAttempt = async (req, res) => {
    try {
        const studentId = req.user.id;
        const assignmentId = req.params.assignmentId;
        const body = req.body;
        const assignment = await prisma.neuroTestAssignment.findUnique({
            where: { id: assignmentId },
            include: { test: true },
        });
        if (!assignment || assignment.studentId !== studentId) {
            res.status(404).json({ message: "Assignment not found" });
            return;
        }
        if (!assignment.visibleToStudent) {
            res.status(403).json({ message: "Assignment is not visible" });
            return;
        }
        if (assignment.status === "CANCELLED" || assignment.status === "REVIEWED") {
            res.status(400).json({ message: "Assignment cannot be submitted" });
            return;
        }
        const startedAt = assignment.startedAt ?? new Date();
        const completedAt = new Date();
        const durationSec = body.durationSec ?? Math.max(0, Math.round((completedAt.getTime() - startedAt.getTime()) / 1000));
        const result = await prisma.$transaction(async (tx) => {
            const attempt = await tx.neuroTestAttempt.create({
                data: {
                    assignmentId: assignment.id,
                    testId: assignment.testId,
                    studentId,
                    startedAt,
                    completedAt,
                    durationSec,
                    answersJson: toNullableJsonInput(body.answersJson),
                    score: body.score ?? null,
                    analysisJson: toNullableJsonInput(body.analysisJson),
                    inferredCondition: body.inferredCondition ?? null,
                    confidence: body.confidence ?? null,
                },
            });
            await tx.neuroTestAssignment.update({
                where: { id: assignment.id },
                data: {
                    status: "SUBMITTED",
                    startedAt,
                    submittedAt: completedAt,
                },
            });
            let profile = null;
            if (body.inferredCondition) {
                profile = await tx.studentNeuroProfile.upsert({
                    where: { studentId },
                    create: {
                        studentId,
                        activeCondition: body.inferredCondition,
                        confidence: body.confidence ?? null,
                        sourceAssignmentId: assignment.id,
                        sourceAttemptId: attempt.id,
                        sourceNotes: "Auto-applied from submitted neuro test attempt",
                        updatedByTeacherId: assignment.assignedByTeacherId,
                    },
                    update: {
                        activeCondition: body.inferredCondition,
                        confidence: body.confidence ?? null,
                        sourceAssignmentId: assignment.id,
                        sourceAttemptId: attempt.id,
                        sourceNotes: "Auto-applied from submitted neuro test attempt",
                        updatedByTeacherId: assignment.assignedByTeacherId,
                    },
                });
                await tx.studentNeuroConditionRecord.create({
                    data: {
                        studentId,
                        condition: body.inferredCondition,
                        confidence: body.confidence ?? null,
                        sourceAssignmentId: assignment.id,
                        sourceAttemptId: attempt.id,
                        sourceType: "TEST_AUTO_RESULT",
                        notes: "Condition set from submitted neuro test result",
                        diagnosedByTeacherId: assignment.assignedByTeacherId,
                    },
                });
            }
            return { attempt, profile };
        });
        res.status(201).json(result);
    }
    catch (error) {
        console.error("submitMyNeuroAttempt error:", error);
        res.status(500).json({ message: "Failed to submit attempt" });
    }
};
export const reviewNeuroAttempt = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const attemptId = req.params.attemptId;
        const body = req.body;
        const attempt = await prisma.neuroTestAttempt.findUnique({
            where: { id: attemptId },
            include: {
                assignment: true,
            },
        });
        if (!attempt) {
            res.status(404).json({ message: "Attempt not found" });
            return;
        }
        if (attempt.assignment.assignedByTeacherId !== teacherId) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        const studentClass = await ensureTeacherOwnsStudent(teacherId, attempt.studentId);
        if (!studentClass) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        const result = await prisma.$transaction(async (tx) => {
            const updatedAttempt = await tx.neuroTestAttempt.update({
                where: { id: attemptId },
                data: {
                    reviewedByTeacherId: teacherId,
                    reviewerNotes: body.reviewerNotes ?? null,
                    confidence: body.confidence ?? attempt.confidence ?? null,
                },
            });
            const updatedAssignment = await tx.neuroTestAssignment.update({
                where: { id: attempt.assignmentId },
                data: {
                    status: "REVIEWED",
                    reviewedAt: new Date(),
                },
            });
            let profile = null;
            if (body.overrideCondition) {
                profile = await tx.studentNeuroProfile.upsert({
                    where: { studentId: attempt.studentId },
                    create: {
                        studentId: attempt.studentId,
                        activeCondition: body.overrideCondition,
                        confidence: body.confidence ?? updatedAttempt.confidence ?? null,
                        sourceAssignmentId: attempt.assignmentId,
                        sourceAttemptId: attempt.id,
                        sourceNotes: body.reviewerNotes ?? "Teacher-reviewed test result",
                        updatedByTeacherId: teacherId,
                    },
                    update: {
                        activeCondition: body.overrideCondition,
                        confidence: body.confidence ?? updatedAttempt.confidence ?? null,
                        sourceAssignmentId: attempt.assignmentId,
                        sourceAttemptId: attempt.id,
                        sourceNotes: body.reviewerNotes ?? "Teacher-reviewed test result",
                        updatedByTeacherId: teacherId,
                    },
                });
                await tx.studentNeuroConditionRecord.create({
                    data: {
                        studentId: attempt.studentId,
                        condition: body.overrideCondition,
                        confidence: body.confidence ?? updatedAttempt.confidence ?? null,
                        sourceAssignmentId: attempt.assignmentId,
                        sourceAttemptId: attempt.id,
                        sourceType: "TEACHER_REVIEW",
                        notes: body.reviewerNotes ?? "Teacher reviewed and set condition",
                        diagnosedByTeacherId: teacherId,
                    },
                });
            }
            return {
                attempt: updatedAttempt,
                assignment: updatedAssignment,
                profile,
            };
        });
        res.json(result);
    }
    catch (error) {
        console.error("reviewNeuroAttempt error:", error);
        res.status(500).json({ message: "Failed to review attempt" });
    }
};
export const setStudentConditionManually = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const studentId = req.params.studentId;
        const body = req.body;
        const studentClass = await ensureTeacherOwnsStudent(teacherId, studentId);
        if (!studentClass) {
            res.status(403).json({ message: "You are not allowed to update this student" });
            return;
        }
        const profile = await upsertStudentCondition({
            studentId,
            condition: body.condition,
            confidence: body.confidence,
            diagnosedByTeacherId: teacherId,
            notes: body.notes,
            sourceType: body.sourceType ?? "TEACHER_MANUAL",
        });
        res.json(profile);
    }
    catch (error) {
        console.error("setStudentConditionManually error:", error);
        res.status(500).json({ message: "Failed to set student condition" });
    }
};
export const getStudentConditionForTheme = async (req, res) => {
    try {
        const requestedStudentId = req.params.studentId;
        const actor = req.user;
        let studentId = actor.id;
        if (requestedStudentId && requestedStudentId !== actor.id) {
            if (actor.role !== "TEACHER" && actor.role !== "SCHOOL_ADMIN" && actor.role !== "SUPER_ADMIN") {
                res.status(403).json({ message: "Forbidden" });
                return;
            }
            studentId = requestedStudentId;
            if (actor.role === "TEACHER") {
                const canAccess = await ensureTeacherOwnsStudent(actor.id, studentId);
                if (!canAccess) {
                    res.status(403).json({ message: "Forbidden" });
                    return;
                }
            }
        }
        const profile = await prisma.studentNeuroProfile.findUnique({
            where: { studentId },
            include: {
                condition: true,
            },
        });
        if (!profile) {
            res.json({
                studentId,
                condition: "default",
                source: "fallback",
            });
            return;
        }
        const conditionMap = {
            ADHD: "adhd",
            ASD: "asd",
            DYSLEXIA: "dyslexia",
            DYSCALCULIA: "dyscalculia",
            ANXIETY: "anxiety",
            DEPRESSION: "depression",
            DEFAULT: "default",
        };
        res.json({
            studentId,
            condition: conditionMap[profile.activeCondition] ?? "default",
            rawCondition: profile.activeCondition,
            confidence: profile.confidence,
            sourceAssignmentId: profile.sourceAssignmentId,
            sourceAttemptId: profile.sourceAttemptId,
            updatedAt: profile.updatedAt,
        });
    }
    catch (error) {
        console.error("getStudentConditionForTheme error:", error);
        res.status(500).json({ message: "Failed to fetch student condition" });
    }
};
export const getStudentConditionHistory = async (req, res) => {
    try {
        const studentId = req.params.studentId;
        const actor = req.user;
        if (actor.role === "TEACHER") {
            const allowed = await ensureTeacherOwnsStudent(actor.id, studentId);
            if (!allowed) {
                res.status(403).json({ message: "Forbidden" });
                return;
            }
        }
        else if (actor.role === "STUDENT" && actor.id !== studentId) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        const rows = await prisma.studentNeuroConditionRecord.findMany({
            where: { studentId },
            include: {
                conditionRef: true,
            },
            orderBy: { diagnosedAt: "desc" },
        });
        res.json(rows);
    }
    catch (error) {
        console.error("getStudentConditionHistory error:", error);
        res.status(500).json({ message: "Failed to fetch condition history" });
    }
};
