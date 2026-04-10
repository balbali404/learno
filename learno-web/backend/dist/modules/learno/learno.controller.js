import path from "path";
import fs from "fs";
import prisma from "../../config/prisma.js";
import { io } from "../../core/socket.js";
import { WebhookPayloadSchema, ProcessingCompleteDataSchema, AlertDataSchema, } from "./learno.validators.js";
// ── FastAPI base URL ────────────────────────────────
const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "your-webhook-secret-here";
// ═════════════════════════════════════════════════════
// ALERT TYPE MAPPING (snake_case → Prisma enum)
// ═════════════════════════════════════════════════════
const ALERT_TYPE_MAP = {
    teacher_dominating: "TEACHER_DOMINATING",
    long_silence: "LONG_SILENCE",
    low_engagement: "LOW_ENGAGEMENT",
    session_started: "SESSION_STARTED",
    session_ended: "SESSION_ENDED",
    session_missed: "SESSION_MISSED",
    processing_complete: "PROCESSING_COMPLETE",
    recording_received: "RECORDING_RECEIVED",
};
const SEVERITY_MAP = {
    info: "INFO",
    warning: "WARNING",
    critical: "CRITICAL",
};
const dayOrder = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];
const toDayIndex = (day) => {
    const index = dayOrder.indexOf(day.toUpperCase());
    return index === -1 ? 0 : index;
};
const asMinutes = (value) => {
    return value.getUTCHours() * 60 + value.getUTCMinutes();
};
const toTimeOnly = (value) => {
    const hours = String(value.getUTCHours()).padStart(2, "0");
    const minutes = String(value.getUTCMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
};
const isWithinWindow = (value, start, end, graceMinutes = 10) => {
    const startWindow = Math.max(0, start - graceMinutes);
    const endWindow = Math.min(1440, end + graceMinutes);
    if (endWindow < startWindow) {
        return value >= startWindow || value <= endWindow;
    }
    return value >= startWindow && value <= endWindow;
};
const buildNotificationMessage = (timetable) => {
    const classLabel = timetable.class?.name ?? "Class";
    const subjectLabel = timetable.subject?.name ?? "Subject";
    const startLabel = toTimeOnly(timetable.startTime);
    const endLabel = toTimeOnly(timetable.endTime);
    return `${subjectLabel} · ${classLabel} (${startLabel} - ${endLabel})`;
};
const validateSessionWindow = async (teacherId, timetableId, now) => {
    const timetable = await prisma.timetable.findUnique({
        where: { id: timetableId },
        select: {
            id: true,
            teacherId: true,
            day: true,
            startTime: true,
            endTime: true,
            classId: true,
            subjectId: true,
            class: { select: { name: true } },
            subject: { select: { name: true } },
        },
    });
    if (!timetable || timetable.teacherId !== teacherId) {
        return { ok: false, message: "Timetable entry not found for this teacher." };
    }
    return {
        ok: true,
        timetable,
    };
};
// ═════════════════════════════════════════════════════
// WEBHOOK HANDLER — receives POST from FastAPI
// ═════════════════════════════════════════════════════
export const handleWebhook = async (req, res) => {
    const startTime = Date.now();
    try {
        // Validate webhook secret
        const authHeader = req.headers.authorization;
        const token = authHeader?.replace("Bearer ", "");
        if (token !== WEBHOOK_SECRET) {
            res.status(401).json({ error: "Invalid webhook secret" });
            return;
        }
        // Validate payload shape
        const parsed = WebhookPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: "Invalid payload", details: parsed.error.flatten() });
            return;
        }
        const payload = parsed.data;
        console.log(`📡 Webhook received: event=${payload.event}, session=${payload.session_id}`);
        // Log the webhook
        await logWebhook(payload, startTime);
        // Dispatch by event type
        switch (payload.event) {
            case "processing_complete":
                await handleProcessingComplete(payload);
                break;
            case "processing_failed":
                await handleProcessingFailed(payload);
                break;
            case "alert":
                await handleAlertEvent(payload);
                break;
            case "processing_started":
                await handleProcessingStarted(payload);
                break;
            default:
                console.log(`   Unknown event type: ${payload.event}`);
        }
        res.json({ success: true, event: payload.event });
    }
    catch (error) {
        console.error("Webhook handler error:", error);
        res.status(500).json({ error: "Internal webhook processing error" });
    }
};
// ═════════════════════════════════════════════════════
// EVENT HANDLERS
// ═════════════════════════════════════════════════════
async function handleProcessingComplete(payload) {
    const dataParsed = ProcessingCompleteDataSchema.safeParse(payload.data);
    if (!dataParsed.success) {
        console.error("Invalid processing_complete data:", dataParsed.error.flatten());
        return;
    }
    const data = dataParsed.data;
    const sessionId = data.sessionId;
    // Resolve engagement score to integer
    const engagementScoreRaw = data.engagementScore;
    const engagementScore = engagementScoreRaw != null ? Math.round(engagementScoreRaw) : null;
    // ── Upsert Session ────────────────────────────────
    await prisma.session.upsert({
        where: { id: sessionId },
        create: {
            id: sessionId,
            teacherId: data.teacherId,
            timetableId: data.timetableId ?? null,
            classId: data.classId ?? null,
            subjectId: data.subjectId ?? null,
            status: "COMPLETED",
            teacherRatio: data.teacherRatio ?? null,
            studentRatio: data.studentRatio ?? null,
            teacherMinutes: data.teacherMinutes ?? null,
            studentMinutes: data.studentMinutes ?? null,
            engagementScore,
            engagementBand: data.engagementBand ?? null,
            silenceCount: data.silenceCount ?? null,
            longestSilenceSec: data.longestSilenceSec ?? null,
            totalSilenceSec: data.totalSilenceSec ?? null,
            transcriptText: data.transcriptText ?? null,
            lessonPdfPath: data.lessonPdfPath ?? null,
            advicePdfPath: data.advicePdfPath ?? null,
            sessionJsonPath: data.sessionJsonPath ?? null,
            processedAt: data.processedAt ? new Date(data.processedAt) : new Date(),
        },
        update: {
            status: "COMPLETED",
            teacherRatio: data.teacherRatio ?? undefined,
            studentRatio: data.studentRatio ?? undefined,
            teacherMinutes: data.teacherMinutes ?? undefined,
            studentMinutes: data.studentMinutes ?? undefined,
            engagementScore: engagementScore ?? undefined,
            engagementBand: data.engagementBand ?? undefined,
            silenceCount: data.silenceCount ?? undefined,
            longestSilenceSec: data.longestSilenceSec ?? undefined,
            totalSilenceSec: data.totalSilenceSec ?? undefined,
            transcriptText: data.transcriptText ?? undefined,
            lessonPdfPath: data.lessonPdfPath ?? undefined,
            advicePdfPath: data.advicePdfPath ?? undefined,
            sessionJsonPath: data.sessionJsonPath ?? undefined,
            processedAt: data.processedAt ? new Date(data.processedAt) : new Date(),
        },
    });
    console.log(`   ✅ Session ${sessionId} saved/updated (COMPLETED)`);
    // ── Create LessonSummary if we have transcript ────
    if (data.transcriptText) {
        const transcriptionMeta = data.transcriptionMeta;
        const wordCount = transcriptionMeta?.word_count ?? data.transcriptText.split(/\s+/).length;
        const estimatedReadMinutes = Math.ceil(wordCount / 200);
        await prisma.lessonSummary.upsert({
            where: { sessionId },
            create: {
                sessionId,
                title: null, // Will be populated if Gemini provides it
                summary: data.transcriptText.substring(0, 500),
                fullContent: data.transcriptText,
                aiModelUsed: transcriptionMeta?.model_used ?? "whisper-small",
                wordCount,
                estimatedReadMinutes,
                pdfPath: data.lessonPdfPath ?? null,
            },
            update: {
                summary: data.transcriptText.substring(0, 500),
                fullContent: data.transcriptText,
                aiModelUsed: transcriptionMeta?.model_used ?? "whisper-small",
                wordCount,
                estimatedReadMinutes,
                pdfPath: data.lessonPdfPath ?? undefined,
            },
        });
        console.log(`   📚 LessonSummary saved for session ${sessionId}`);
    }
    // ── Create Lesson with chapters (DRAFT status) ────
    if (data.lessonData) {
        const lessonData = data.lessonData;
        // Map difficulty string to enum
        const difficultyMap = {
            BEGINNER: "BEGINNER",
            INTERMEDIATE: "INTERMEDIATE",
            ADVANCED: "ADVANCED",
        };
        const difficulty = difficultyMap[lessonData.difficulty] || "INTERMEDIATE";
        // Create or update the lesson as DRAFT
        const lesson = await prisma.lesson.upsert({
            where: { sessionId },
            create: {
                sessionId,
                teacherId: data.teacherId,
                classId: data.classId ?? null,
                subjectId: data.subjectId ?? null,
                title: lessonData.title,
                description: lessonData.description ?? null,
                difficulty: difficulty,
                gradeLevel: lessonData.gradeLevel,
                ageGroup: lessonData.ageGroup ?? null,
                totalDurationMin: lessonData.totalDurationMin,
                totalXP: lessonData.totalXP,
                pdfPath: lessonData.pdfPath ?? null,
                jsonPath: lessonData.jsonPath ?? null,
                learningObjectives: lessonData.learningObjectives ?? undefined,
                keyVocabulary: lessonData.keyVocabulary ?? undefined,
                subjectColor: lessonData.subjectColor ?? null,
                language: lessonData.language ?? null,
                status: "DRAFT", // Lessons come as DRAFT - teacher must approve
                isPublished: false,
            },
            update: {
                title: lessonData.title,
                description: lessonData.description ?? undefined,
                difficulty: difficulty,
                gradeLevel: lessonData.gradeLevel,
                ageGroup: lessonData.ageGroup ?? undefined,
                totalDurationMin: lessonData.totalDurationMin,
                totalXP: lessonData.totalXP,
                pdfPath: lessonData.pdfPath ?? undefined,
                jsonPath: lessonData.jsonPath ?? undefined,
                learningObjectives: lessonData.learningObjectives ?? undefined,
                keyVocabulary: lessonData.keyVocabulary ?? undefined,
                subjectColor: lessonData.subjectColor ?? undefined,
                language: lessonData.language ?? undefined,
            },
        });
        // Create chapters
        if (lessonData.chapters && lessonData.chapters.length > 0) {
            // Delete existing chapters first (in case of re-processing)
            await prisma.chapter.deleteMany({ where: { lessonId: lesson.id } });
            // Create new chapters
            await prisma.chapter.createMany({
                data: lessonData.chapters.map((ch) => ({
                    lessonId: lesson.id,
                    chapterNumber: ch.chapterNumber,
                    title: ch.title,
                    content: ch.content,
                    summary: ch.summary ?? null,
                    durationMin: ch.durationMin,
                    readingTimeSec: ch.readingTimeSec,
                    xpReward: ch.xpReward,
                    keyInsight: ch.keyInsight ?? null,
                    keyPoints: ch.keyPoints ?? undefined,
                })),
            });
        }
        console.log(`   📖 Lesson DRAFT created: ${lesson.id} with ${lessonData.chapters?.length ?? 0} chapters`);
        // Create notification for teacher to review the draft lesson
        await prisma.notification.create({
            data: {
                userId: data.teacherId,
                type: "AI_ALERT",
                title: "New Lesson Ready for Review",
                message: `AI has generated a lesson "${lessonData.title}" from your class session. Please review and approve it.`,
            },
        });
    }
    // ── Create TeacherAdvice if we have advice data ───
    if (data.adviceText || data.adviceSummary) {
        await prisma.teacherAdvice.upsert({
            where: { sessionId },
            create: {
                sessionId,
                teacherId: data.teacherId,
                overallScore: engagementScore,
                overallFeedback: data.adviceText ?? null,
                recommendations: data.adviceSummary ? data.adviceSummary : undefined,
                metricsSnapshot: data.transcriptionMeta ? data.transcriptionMeta : undefined,
                pdfPath: data.advicePdfPath ?? null,
            },
            update: {
                overallScore: engagementScore ?? undefined,
                overallFeedback: data.adviceText ?? undefined,
                recommendations: data.adviceSummary ? data.adviceSummary : undefined,
                metricsSnapshot: data.transcriptionMeta ? data.transcriptionMeta : undefined,
                pdfPath: data.advicePdfPath ?? undefined,
            },
        });
        console.log(`   💡 TeacherAdvice saved for session ${sessionId}`);
    }
    // ── Save alerts from the payload ──────────────────
    const alerts = data.alerts || [];
    for (const alert of alerts) {
        const alertType = ALERT_TYPE_MAP[alert.alert_type] || "PROCESSING_COMPLETE";
        const severity = SEVERITY_MAP[alert.severity] || "INFO";
        await prisma.sessionAlert.create({
            data: {
                sessionId,
                alertType: alertType,
                message: alert.message || "Alert",
                severity: severity,
                data: alert.data ? alert.data : undefined,
            },
        });
    }
    if (alerts.length > 0) {
        console.log(`   🔔 ${alerts.length} alerts saved for session ${sessionId}`);
    }
    // ── Create Notification for the teacher ───────────
    await prisma.notification.create({
        data: {
            userId: data.teacherId,
            type: "AI_ALERT",
            title: "Session Processing Complete",
            message: `Your classroom session has been analyzed. Engagement: ${data.engagementBand ?? "N/A"} (${engagementScore ?? 0}/100)`,
        },
    });
    // ── Emit Socket.IO event to the teacher ───────────
    io?.to(`user:${data.teacherId}`).emit("learno:session_complete", {
        sessionId,
        engagementScore,
        engagementBand: data.engagementBand,
        teacherRatio: data.teacherRatio,
        studentRatio: data.studentRatio,
    });
    console.log(`   📢 Notification + Socket event sent to teacher ${data.teacherId}`);
}
async function handleProcessingFailed(payload) {
    const sessionId = payload.session_id;
    const errorMessage = payload.data?.error || "Unknown processing error";
    // Update session status to FAILED
    try {
        await prisma.session.update({
            where: { id: sessionId },
            data: {
                status: "FAILED",
                errorMessage,
            },
        });
    }
    catch {
        // Session might not exist yet — create it
        console.warn(`   Session ${sessionId} not found for failure update`);
    }
    // Get teacher ID from session if it exists
    const session = await prisma.session.findUnique({
        where: { id: sessionId },
        select: { teacherId: true },
    });
    if (session) {
        await prisma.notification.create({
            data: {
                userId: session.teacherId,
                type: "AI_ALERT",
                title: "Session Processing Failed",
                message: `An error occurred while processing your classroom session: ${errorMessage}`,
            },
        });
        io?.to(`user:${session.teacherId}`).emit("learno:session_failed", {
            sessionId,
            error: errorMessage,
        });
    }
    console.log(`   ❌ Session ${sessionId} marked FAILED: ${errorMessage}`);
}
async function handleAlertEvent(payload) {
    const alertParsed = AlertDataSchema.safeParse(payload.data);
    if (!alertParsed.success) {
        console.error("Invalid alert data:", alertParsed.error.flatten());
        return;
    }
    const alert = alertParsed.data;
    const alertType = ALERT_TYPE_MAP[alert.alert_type] || "PROCESSING_COMPLETE";
    const severity = SEVERITY_MAP[alert.severity] || "INFO";
    // Save alert to DB (session must exist)
    try {
        await prisma.sessionAlert.create({
            data: {
                sessionId: alert.session_id,
                alertType: alertType,
                message: alert.message,
                severity: severity,
                data: alert.data ? alert.data : undefined,
            },
        });
    }
    catch {
        console.warn(`   Could not save alert — session ${alert.session_id} may not exist yet`);
    }
    // Get teacher for this session
    const session = await prisma.session.findUnique({
        where: { id: alert.session_id },
        select: { teacherId: true },
    });
    if (session) {
        // Emit real-time alert via Socket.IO
        io?.to(`user:${session.teacherId}`).emit("learno:alert", {
            sessionId: alert.session_id,
            alertType: alert.alert_type,
            message: alert.message,
            severity: alert.severity,
            data: alert.data,
        });
    }
    if (alert.alert_type === "session_missed") {
        if (session?.teacherId) {
            await prisma.notification.create({
                data: {
                    userId: session.teacherId,
                    type: "AI_ALERT",
                    title: "Session Missed",
                    message: alert.message,
                },
            }).catch(() => null);
        }
    }
    console.log(`   🔔 Alert saved: ${alert.alert_type} (${alert.severity})`);
}
async function handleProcessingStarted(payload) {
    const sessionId = payload.session_id;
    try {
        await prisma.session.update({
            where: { id: sessionId },
            data: { status: "PROCESSING" },
        });
    }
    catch {
        console.warn(`   Session ${sessionId} not found for processing_started update`);
    }
    console.log(`   ⏳ Session ${sessionId} status → PROCESSING`);
}
// ═════════════════════════════════════════════════════
// WEBHOOK LOGGING
// ═════════════════════════════════════════════════════
async function logWebhook(payload, startTime) {
    try {
        await prisma.webhookLog.create({
            data: {
                sessionId: payload.session_id,
                eventType: payload.event,
                direction: "inbound",
                method: "POST",
                url: "/api/learno/webhook",
                payload: payload,
                success: true,
                durationMs: Date.now() - startTime,
            },
        });
    }
    catch (err) {
        console.error("Failed to log webhook:", err);
    }
}
// ═════════════════════════════════════════════════════
// SESSION MANAGEMENT — called by teacher
// ═════════════════════════════════════════════════════
export const startSession = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const body = req.body;
        const now = body.now ? new Date(body.now) : new Date();
        const forceStopPrevious = body.forceStopPrevious ?? true;
        const activeExisting = await prisma.session.findMany({
            where: {
                teacherId,
                status: { in: ["RECORDING", "WAITING_UPLOAD", "PROCESSING"] },
            },
            select: { id: true, status: true, actualStart: true },
            orderBy: { createdAt: "desc" },
        });
        if (activeExisting.length > 0) {
            if (!forceStopPrevious) {
                res.status(409).json({ message: "You already have an active session." });
                return;
            }
            for (const active of activeExisting) {
                const isRecording = active.status === "RECORDING";
                await prisma.session.update({
                    where: { id: active.id },
                    data: {
                        status: isRecording ? "WAITING_UPLOAD" : "FAILED",
                        actualEnd: new Date(),
                        durationMinutes: active.actualStart
                            ? Math.round((Date.now() - active.actualStart.getTime()) / 60000)
                            : null,
                        errorMessage: isRecording
                            ? undefined
                            : "Force-stopped by new session start",
                    },
                });
                if (isRecording) {
                    try {
                        await fetch(`${FASTAPI_URL}/session/stop`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                session_id: active.id,
                                reason: "force_stop_previous",
                            }),
                        });
                    }
                    catch (err) {
                        console.error("Failed to reach FastAPI for forced previous session stop:", err);
                    }
                }
            }
        }
        const scheduleCheck = await validateSessionWindow(teacherId, body.timetableId, now);
        if (!scheduleCheck.ok) {
            res.status(403).json({ message: scheduleCheck.message ?? "Session not allowed." });
            return;
        }
        const timetable = scheduleCheck.timetable;
        // Create Session in our DB
        const session = await prisma.session.create({
            data: {
                teacherId,
                timetableId: body.timetableId,
                classId: body.classId ?? timetable?.classId ?? null,
                subjectId: body.subjectId ?? timetable?.subjectId ?? null,
                startType: body.autoStart ? "AUTO" : "MANUAL",
                status: "RECORDING",
                actualStart: now,
                scheduledStart: timetable?.startTime ?? undefined,
                scheduledEnd: timetable?.endTime ?? undefined,
            },
        });
        let fastApiForwarded = true;
        let fastApiWarning = null;
        // Forward to FastAPI
        try {
            const response = await fetch(`${FASTAPI_URL}/session/start`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: session.id,
                    professor_id: teacherId,
                    timetable_id: body.timetableId,
                    class_id: body.classId ?? timetable?.classId,
                    subject_id: body.subjectId ?? timetable?.subjectId,
                    course_name: body.courseName,
                    room_id: body.roomId,
                    scheduled_duration_minutes: body.scheduledDurationMinutes,
                    auto_start: body.autoStart,
                    grade_level: body.gradeLevel,
                    student_age: body.studentAge,
                }),
            });
            if (!response.ok) {
                fastApiForwarded = false;
                fastApiWarning = "FastAPI start endpoint returned an error.";
            }
        }
        catch (err) {
            fastApiForwarded = false;
            fastApiWarning = "FastAPI could not be reached.";
            console.error("Failed to reach FastAPI for session start:", err);
            // Session still created locally — FastAPI connectivity issue
        }
        res.status(201).json({
            success: true,
            fastApiForwarded,
            warning: fastApiWarning,
            session: {
                id: session.id,
                status: session.status,
                startType: session.startType,
                actualStart: session.actualStart,
            },
        });
    }
    catch (error) {
        console.error("startSession error:", error);
        res.status(500).json({ message: "Failed to start session" });
    }
};
export const stopSession = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const body = req.body;
        // Verify ownership
        const session = await prisma.session.findUnique({
            where: { id: body.sessionId },
        });
        if (!session || session.teacherId !== teacherId) {
            res.status(404).json({ message: "Session not found" });
            return;
        }
        // Update local session
        await prisma.session.update({
            where: { id: body.sessionId },
            data: {
                status: "WAITING_UPLOAD",
                actualEnd: new Date(),
                durationMinutes: session.actualStart
                    ? Math.round((Date.now() - session.actualStart.getTime()) / 60000)
                    : null,
            },
        });
        // Forward to FastAPI
        try {
            await fetch(`${FASTAPI_URL}/session/stop`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: body.sessionId,
                    reason: body.reason,
                }),
            });
        }
        catch (err) {
            console.error("Failed to reach FastAPI for session stop:", err);
        }
        res.json({ success: true, sessionId: body.sessionId, status: "waiting_upload" });
    }
    catch (error) {
        console.error("stopSession error:", error);
        res.status(500).json({ message: "Failed to stop session" });
    }
};
// ═════════════════════════════════════════════════════
// SESSION QUERIES — teacher reads data
// ═════════════════════════════════════════════════════
export const getSessions = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const sessions = await prisma.session.findMany({
            where: { teacherId },
            include: {
                class: { select: { id: true, name: true } },
                subject: { select: { id: true, name: true } },
                lesson: {
                    include: {
                        chapters: { orderBy: { chapterNumber: "asc" } },
                    },
                },
                _count: { select: { alerts: true } },
            },
            orderBy: { createdAt: "desc" },
            take: 50,
        });
        res.json(sessions);
    }
    catch (error) {
        console.error("getSessions error:", error);
        res.status(500).json({ message: "Failed to fetch sessions" });
    }
};
export const getSessionDetail = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const sessionId = req.params.sessionId;
        const session = await prisma.session.findUnique({
            where: { id: sessionId },
            include: {
                class: { select: { id: true, name: true } },
                subject: { select: { id: true, name: true } },
                timetable: true,
                recording: true,
                lessonSummary: true,
                teacherAdvice: true,
                alerts: {
                    orderBy: { createdAt: "desc" },
                },
            },
        });
        if (!session || session.teacherId !== teacherId) {
            res.status(404).json({ message: "Session not found" });
            return;
        }
        res.json(session);
    }
    catch (error) {
        console.error("getSessionDetail error:", error);
        res.status(500).json({ message: "Failed to fetch session detail" });
    }
};
export const getSessionAlerts = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const sessionId = req.params.sessionId;
        // Verify ownership
        const session = await prisma.session.findUnique({
            where: { id: sessionId },
            select: { teacherId: true },
        });
        if (!session || session.teacherId !== teacherId) {
            res.status(404).json({ message: "Session not found" });
            return;
        }
        const alerts = await prisma.sessionAlert.findMany({
            where: { sessionId: sessionId },
            orderBy: { createdAt: "desc" },
        });
        res.json(alerts);
    }
    catch (error) {
        console.error("getSessionAlerts error:", error);
        res.status(500).json({ message: "Failed to fetch session alerts" });
    }
};
// ═════════════════════════════════════════════════════
// TEACHER LESSONS — list, approve, serve PDF
// ═════════════════════════════════════════════════════
export const getTeacherLessons = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const statusFilter = req.query.status?.toUpperCase();
        const where = { teacherId };
        if (statusFilter && statusFilter !== "ALL") {
            where.status = statusFilter; // DRAFT, APPROVED, REJECTED, ARCHIVED
        }
        const lessons = await prisma.lesson.findMany({
            where,
            include: {
                chapters: { orderBy: { chapterNumber: "asc" } },
                session: {
                    select: {
                        id: true,
                        createdAt: true,
                        class: { select: { id: true, name: true } },
                        subject: { select: { id: true, name: true } },
                    },
                },
                subject: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json(lessons);
    }
    catch (error) {
        console.error("getTeacherLessons error:", error);
        res.status(500).json({ message: "Failed to fetch lessons" });
    }
};
export const approveLesson = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const lessonId = req.params.lessonId;
        // Verify ownership
        const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
        if (!lesson || lesson.teacherId !== teacherId) {
            res.status(404).json({ message: "Lesson not found" });
            return;
        }
        if (lesson.status === "APPROVED") {
            res.json({ message: "Lesson is already approved", lesson });
            return;
        }
        const updated = await prisma.lesson.update({
            where: { id: lessonId },
            data: {
                status: "APPROVED",
                isPublished: true,
                approvedBy: teacherId,
                approvedAt: new Date(),
            },
        });
        // Create notification
        await prisma.notification.create({
            data: {
                userId: teacherId,
                type: "GENERAL",
                title: "Lesson Published",
                message: `Your lesson "${updated.title}" has been approved and is now available to students.`,
            },
        });
        res.json({ message: "Lesson approved and published", lesson: updated });
    }
    catch (error) {
        console.error("approveLesson error:", error);
        res.status(500).json({ message: "Failed to approve lesson" });
    }
};
export const serveLessonPdf = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const lessonId = req.params.lessonId;
        const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
        if (!lesson || lesson.teacherId !== teacherId) {
            res.status(404).json({ message: "Lesson not found" });
            return;
        }
        if (!lesson.pdfPath) {
            res.status(404).json({ message: "PDF not available for this lesson" });
            return;
        }
        // Resolve the absolute path — pdfPath may be absolute already or relative
        let pdfAbsPath = lesson.pdfPath;
        if (!path.isAbsolute(pdfAbsPath)) {
            pdfAbsPath = path.resolve(pdfAbsPath);
        }
        if (!fs.existsSync(pdfAbsPath)) {
            res.status(404).json({ message: "PDF file not found on disk" });
            return;
        }
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${path.basename(pdfAbsPath)}"`);
        const stream = fs.createReadStream(pdfAbsPath);
        stream.pipe(res);
    }
    catch (error) {
        console.error("serveLessonPdf error:", error);
        res.status(500).json({ message: "Failed to serve PDF" });
    }
};
// ═════════════════════════════════════════════════════
// TIMETABLE FOR FASTAPI AUTO-START
// ═════════════════════════════════════════════════════
export const getTeacherTimetableForToday = async (req, res) => {
    try {
        const teacherId = req.params.teacherId;
        // Verify the webhook secret for FastAPI calls
        const authHeader = req.headers.authorization;
        const token = authHeader?.replace("Bearer ", "");
        if (token !== WEBHOOK_SECRET) {
            res.status(401).json({ message: "Invalid webhook secret" });
            return;
        }
        // Get current day of the week
        const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
        const today = days[new Date().getDay()];
        // Fetch today's timetable for this teacher
        const timetable = await prisma.timetable.findMany({
            where: {
                teacherId,
                day: today,
            },
            include: {
                class: { select: { id: true, name: true } },
                subject: { select: { id: true, name: true } },
            },
            orderBy: { startTime: "asc" },
        });
        res.json({
            teacherId,
            today,
            timetable: timetable.map((entry) => ({
                id: entry.id,
                teacherId: entry.teacherId,
                classId: entry.classId,
                subjectId: entry.subjectId,
                day: entry.day,
                startTime: entry.startTime.toISOString(),
                endTime: entry.endTime.toISOString(),
                class: entry.class,
                subject: entry.subject,
                // Calculate duration in minutes
                durationMinutes: Math.round((entry.endTime.getTime() - entry.startTime.getTime()) / 60000),
            })),
        });
    }
    catch (error) {
        console.error("getTeacherTimetableForToday error:", error);
        res.status(500).json({ message: "Failed to fetch timetable" });
    }
};
