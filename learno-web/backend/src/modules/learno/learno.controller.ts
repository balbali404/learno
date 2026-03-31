import { Request, Response } from "express";
import prisma from "../../config/prisma.js";
import { io } from "../../core/socket.js";
import {
  WebhookPayloadSchema,
  ProcessingCompleteDataSchema,
  AlertDataSchema,
  type WebhookPayload,
  type ProcessingCompleteData,
  type AlertData,
  type StartSessionInput,
  type StopSessionInput,
} from "./learno.validators.js";

// ── FastAPI base URL ────────────────────────────────
const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || "your-webhook-secret-here";

// ═════════════════════════════════════════════════════
// ALERT TYPE MAPPING (snake_case → Prisma enum)
// ═════════════════════════════════════════════════════

const ALERT_TYPE_MAP: Record<string, string> = {
  teacher_dominating: "TEACHER_DOMINATING",
  long_silence: "LONG_SILENCE",
  low_engagement: "LOW_ENGAGEMENT",
  session_started: "SESSION_STARTED",
  session_ended: "SESSION_ENDED",
  processing_complete: "PROCESSING_COMPLETE",
  recording_received: "RECORDING_RECEIVED",
};

const SEVERITY_MAP: Record<string, string> = {
  info: "INFO",
  warning: "WARNING",
  critical: "CRITICAL",
};

// ═════════════════════════════════════════════════════
// WEBHOOK HANDLER — receives POST from FastAPI
// ═════════════════════════════════════════════════════

export const handleWebhook = async (req: Request, res: Response): Promise<void> => {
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
  } catch (error) {
    console.error("Webhook handler error:", error);
    res.status(500).json({ error: "Internal webhook processing error" });
  }
};

// ═════════════════════════════════════════════════════
// EVENT HANDLERS
// ═════════════════════════════════════════════════════

async function handleProcessingComplete(payload: WebhookPayload): Promise<void> {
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
    const difficultyMap: Record<string, string> = {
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
        difficulty: difficulty as any,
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
        difficulty: difficulty as any,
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
        metricsSnapshot: data.transcriptionMeta ? (data.transcriptionMeta as any) : undefined,
        pdfPath: data.advicePdfPath ?? null,
      },
      update: {
        overallScore: engagementScore ?? undefined,
        overallFeedback: data.adviceText ?? undefined,
        recommendations: data.adviceSummary ? data.adviceSummary : undefined,
        metricsSnapshot: data.transcriptionMeta ? (data.transcriptionMeta as any) : undefined,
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
        alertType: alertType as any,
        message: alert.message || "Alert",
        severity: severity as any,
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

async function handleProcessingFailed(payload: WebhookPayload): Promise<void> {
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
  } catch {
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

async function handleAlertEvent(payload: WebhookPayload): Promise<void> {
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
        alertType: alertType as any,
        message: alert.message,
        severity: severity as any,
        data: alert.data ? alert.data : undefined,
      },
    });
  } catch {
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

  console.log(`   🔔 Alert saved: ${alert.alert_type} (${alert.severity})`);
}

async function handleProcessingStarted(payload: WebhookPayload): Promise<void> {
  const sessionId = payload.session_id;

  try {
    await prisma.session.update({
      where: { id: sessionId },
      data: { status: "PROCESSING" },
    });
  } catch {
    console.warn(`   Session ${sessionId} not found for processing_started update`);
  }

  console.log(`   ⏳ Session ${sessionId} status → PROCESSING`);
}

// ═════════════════════════════════════════════════════
// WEBHOOK LOGGING
// ═════════════════════════════════════════════════════

async function logWebhook(payload: WebhookPayload, startTime: number): Promise<void> {
  try {
    await prisma.webhookLog.create({
      data: {
        sessionId: payload.session_id,
        eventType: payload.event,
        direction: "inbound",
        method: "POST",
        url: "/api/learno/webhook",
        payload: payload as any,
        success: true,
        durationMs: Date.now() - startTime,
      },
    });
  } catch (err) {
    console.error("Failed to log webhook:", err);
  }
}

// ═════════════════════════════════════════════════════
// SESSION MANAGEMENT — called by teacher
// ═════════════════════════════════════════════════════

export const startSession = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const body = req.body as StartSessionInput;

    // Create Session in our DB
    const session = await prisma.session.create({
      data: {
        teacherId,
        timetableId: body.timetableId,
        classId: body.classId ?? null,
        subjectId: body.subjectId ?? null,
        startType: body.autoStart ? "AUTO" : "MANUAL",
        status: "RECORDING",
        actualStart: new Date(),
      },
    });

    // Forward to FastAPI
    try {
      const response = await fetch(`${FASTAPI_URL}/session/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: session.id,
          professor_id: teacherId,
          timetable_id: body.timetableId,
          class_id: body.classId,
          subject_id: body.subjectId,
          course_name: body.courseName,
          room_id: body.roomId,
          scheduled_duration_minutes: body.scheduledDurationMinutes,
          auto_start: body.autoStart,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        console.error("FastAPI start session error:", errData);
      }
    } catch (err) {
      console.error("Failed to reach FastAPI for session start:", err);
      // Session still created locally — FastAPI connectivity issue
    }

    res.status(201).json({
      success: true,
      session: {
        id: session.id,
        status: session.status,
        startType: session.startType,
        actualStart: session.actualStart,
      },
    });
  } catch (error) {
    console.error("startSession error:", error);
    res.status(500).json({ message: "Failed to start session" });
  }
};

export const stopSession = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const body = req.body as StopSessionInput;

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
    } catch (err) {
      console.error("Failed to reach FastAPI for session stop:", err);
    }

    res.json({ success: true, sessionId: body.sessionId, status: "waiting_upload" });
  } catch (error) {
    console.error("stopSession error:", error);
    res.status(500).json({ message: "Failed to stop session" });
  }
};

// ═════════════════════════════════════════════════════
// SESSION QUERIES — teacher reads data
// ═════════════════════════════════════════════════════

export const getSessions = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;

    const sessions = await prisma.session.findMany({
      where: { teacherId },
      include: {
        class: { select: { id: true, name: true } },
        subject: { select: { id: true, name: true } },
        _count: { select: { alerts: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    res.json(sessions);
  } catch (error) {
    console.error("getSessions error:", error);
    res.status(500).json({ message: "Failed to fetch sessions" });
  }
};

export const getSessionDetail = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const sessionId = req.params.sessionId as string;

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
  } catch (error) {
    console.error("getSessionDetail error:", error);
    res.status(500).json({ message: "Failed to fetch session detail" });
  }
};

export const getSessionAlerts = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const sessionId = req.params.sessionId as string;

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
      where: { sessionId: sessionId as string },
      orderBy: { createdAt: "desc" },
    });

    res.json(alerts);
  } catch (error) {
    console.error("getSessionAlerts error:", error);
    res.status(500).json({ message: "Failed to fetch session alerts" });
  }
};
