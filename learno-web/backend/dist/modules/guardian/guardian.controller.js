import bcrypt from "bcrypt";
import prisma from "../../config/prisma.js";
import { generatePassword } from "../../utils/generatePassword.js";
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || "12", 10);
const clamp = (value, min, max) => {
    return Math.max(min, Math.min(max, value));
};
const average = (values) => {
    if (values.length === 0) {
        return 0;
    }
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
};
const toPercentRatio = (value) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return null;
    }
    if (value <= 1) {
        return clamp(Math.round(value * 100), 0, 100);
    }
    return clamp(Math.round(value), 0, 100);
};
const inferConcentrationTrend = (scores) => {
    if (scores.length < 6) {
        return "STABLE";
    }
    const currentWindow = scores.slice(0, 4);
    const previousWindow = scores.slice(4, 8);
    if (previousWindow.length === 0) {
        return "STABLE";
    }
    const delta = average(currentWindow) - average(previousWindow);
    if (delta >= 6) {
        return "UP";
    }
    if (delta <= -6) {
        return "DOWN";
    }
    return "STABLE";
};
// ═══════════════════════════════════════════════════════════
// STUDENT MANAGEMENT
// ═══════════════════════════════════════════════════════════
// ── POST /guardian/students ─────────────────────────
// Guardian creates a student account and requests enrollment to a school/class
export const createStudent = async (req, res, next) => {
    try {
        const guardianId = req.user.id;
        const { fullName, email, dateOfBirth, schoolId, classId } = req.body;
        // Verify the school exists
        const school = await prisma.school.findUnique({ where: { id: schoolId } });
        if (!school) {
            res.status(404).json({ message: "School not found." });
            return;
        }
        // Verify the class exists and belongs to the school
        const cls = await prisma.class.findFirst({ where: { id: classId, schoolId } });
        if (!cls) {
            res.status(404).json({ message: "Class not found in this school." });
            return;
        }
        // Check if email already exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(409).json({ message: "Email already in use." });
            return;
        }
        // Generate a secure password for the student
        const generatedPassword = generatePassword(12);
        const hashedPassword = await bcrypt.hash(generatedPassword, SALT_ROUNDS);
        const result = await prisma.$transaction(async (tx) => {
            // 1. Create the student user (with schoolId set)
            const student = await tx.user.create({
                data: {
                    fullName,
                    email,
                    password: hashedPassword,
                    role: "STUDENT",
                    dateOfBirth: new Date(dateOfBirth),
                    schoolId,
                },
            });
            await tx.studentNeuroProfile.create({
                data: {
                    studentId: student.id,
                    activeCondition: "DEFAULT",
                    sourceNotes: "Initialized at student account creation",
                },
            });
            // 2. Create enrollment with PENDING status
            const enrollment = await tx.studentClass.create({
                data: {
                    studentId: student.id,
                    classId,
                    status: "PENDING",
                },
            });
            // 3. Link guardian to student
            await tx.guardianStudent.create({
                data: {
                    guardianId,
                    studentId: student.id,
                },
            });
            return { student, enrollment };
        });
        res.status(201).json({
            message: "Student created successfully. Awaiting school approval.",
            student: {
                id: result.student.id,
                fullName: result.student.fullName,
                email: result.student.email,
                dateOfBirth: result.student.dateOfBirth,
            },
            enrollment: {
                id: result.enrollment.id,
                classId,
                className: cls.name,
                schoolId,
                schoolName: school.name,
                status: "PENDING",
            },
            // Return the generated password so guardian can give it to the student
            generatedPassword,
        });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /guardian/students ──────────────────────────
// Get all students linked to this guardian
export const getStudents = async (req, res, next) => {
    try {
        const guardianId = req.user.id;
        const links = await prisma.guardianStudent.findMany({
            where: { guardianId },
            include: {
                student: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        dateOfBirth: true,
                        schoolId: true,
                        school: { select: { id: true, name: true } },
                        enrollment: {
                            select: {
                                id: true,
                                status: true,
                                seatNumber: true,
                                class: { select: { id: true, name: true } },
                            },
                        },
                    },
                },
            },
        });
        const students = links.map((link) => link.student);
        res.json({ students, total: students.length });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /guardian/students/:studentId ───────────────
// Get a specific student's details
export const getStudentDetail = async (req, res, next) => {
    try {
        const guardianId = req.user.id;
        const studentId = req.params.studentId;
        // Verify guardian is linked to this student
        const link = await prisma.guardianStudent.findUnique({
            where: { guardianId_studentId: { guardianId, studentId } },
        });
        if (!link) {
            res.status(403).json({ message: "You are not linked to this student." });
            return;
        }
        const student = await prisma.user.findUnique({
            where: { id: studentId },
            select: {
                id: true,
                fullName: true,
                email: true,
                dateOfBirth: true,
                createdAt: true,
                school: { select: { id: true, name: true } },
                enrollment: {
                    select: {
                        id: true,
                        status: true,
                        seatNumber: true,
                        enrolledAt: true,
                        class: { select: { id: true, name: true } },
                    },
                },
                profile: { select: { avatarUrl: true } },
            },
        });
        if (!student) {
            res.status(404).json({ message: "Student not found." });
            return;
        }
        res.json({ student });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /guardian/students/:studentId/progress ──────
// Get a student's learning progress
export const getStudentProgress = async (req, res, next) => {
    try {
        const guardianId = req.user.id;
        const studentId = req.params.studentId;
        // Verify guardian is linked to this student
        const link = await prisma.guardianStudent.findUnique({
            where: { guardianId_studentId: { guardianId, studentId } },
        });
        if (!link) {
            res.status(403).json({ message: "You are not linked to this student." });
            return;
        }
        const [studentXP, lessonProgress, achievements, enrollment] = await Promise.all([
            prisma.studentXP.findUnique({
                where: { studentId },
            }),
            prisma.studentLessonProgress.findMany({
                where: { studentId },
                include: {
                    lesson: {
                        select: {
                            id: true,
                            title: true,
                            subject: { select: { name: true } },
                        },
                    },
                },
                orderBy: { lastAccessedAt: "desc" },
                take: 20,
            }),
            prisma.studentAchievement.findMany({
                where: { studentId },
                include: {
                    achievement: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                            icon: true,
                            xpReward: true,
                        },
                    },
                },
                orderBy: { unlockedAt: "desc" },
                take: 10,
            }),
            prisma.studentClass.findUnique({
                where: { studentId },
                select: { classId: true },
            }),
        ]);
        const classSessions = enrollment?.classId
            ? await prisma.session.findMany({
                where: {
                    classId: enrollment.classId,
                    status: "COMPLETED",
                },
                select: {
                    engagementScore: true,
                    studentRatio: true,
                    teacherRatio: true,
                    createdAt: true,
                },
                orderBy: { createdAt: "desc" },
                take: 24,
            })
            : [];
        const concentrationSeries = [];
        const attentionSeries = [];
        const engagementSeries = [];
        classSessions.forEach((session) => {
            const engagement = typeof session.engagementScore === "number"
                ? clamp(Math.round(session.engagementScore), 0, 100)
                : null;
            const studentRatio = toPercentRatio(session.studentRatio);
            const teacherRatio = toPercentRatio(session.teacherRatio);
            let attention = null;
            if (studentRatio !== null) {
                attention = studentRatio;
            }
            else if (teacherRatio !== null) {
                attention = clamp(100 - teacherRatio, 0, 100);
            }
            if (attention !== null) {
                attentionSeries.push(attention);
            }
            if (engagement !== null) {
                engagementSeries.push(engagement);
            }
            const concentration = engagement !== null && attention !== null
                ? clamp(Math.round(engagement * 0.65 + attention * 0.35), 0, 100)
                : engagement ?? attention;
            if (concentration !== null) {
                concentrationSeries.push(concentration);
            }
        });
        const classConcentration = concentrationSeries.length > 0
            ? {
                concentrationScore: average(concentrationSeries),
                attentionScore: average(attentionSeries.length > 0 ? attentionSeries : concentrationSeries),
                classEngagementScore: average(engagementSeries.length > 0 ? engagementSeries : concentrationSeries),
                sessionCount: concentrationSeries.length,
                trend: inferConcentrationTrend(concentrationSeries),
            }
            : null;
        res.json({
            xp: studentXP || { totalXP: 0, level: 1 },
            recentLessons: lessonProgress,
            recentAchievements: achievements,
            classConcentration,
        });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /guardian/schools ───────────────────────────
// Get list of schools (for selecting when creating student)
export const getSchools = async (_req, res, next) => {
    try {
        const schools = await prisma.school.findMany({
            select: {
                id: true,
                name: true,
            },
            orderBy: { name: "asc" },
        });
        res.json({ schools, total: schools.length });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /guardian/schools/:schoolId/classes ─────────
// Get classes for a specific school (for selecting when creating student)
export const getSchoolClasses = async (req, res, next) => {
    try {
        const schoolId = req.params.schoolId;
        const school = await prisma.school.findUnique({ where: { id: schoolId } });
        if (!school) {
            res.status(404).json({ message: "School not found." });
            return;
        }
        const classes = await prisma.class.findMany({
            where: { schoolId },
            select: {
                id: true,
                name: true,
            },
            orderBy: { name: "asc" },
        });
        res.json({ school: { id: school.id, name: school.name }, classes, total: classes.length });
    }
    catch (err) {
        next(err);
    }
};
