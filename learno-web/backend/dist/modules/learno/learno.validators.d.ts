import { z } from "zod";
export declare const WebhookPayloadSchema: z.ZodObject<{
    event: z.ZodString;
    session_id: z.ZodString;
    timestamp: z.ZodString;
    data: z.ZodRecord<z.ZodString, z.ZodAny>;
}, z.core.$strip>;
export type WebhookPayload = z.infer<typeof WebhookPayloadSchema>;
export declare const AlertDataSchema: z.ZodObject<{
    alert_type: z.ZodEnum<{
        teacher_dominating: "teacher_dominating";
        long_silence: "long_silence";
        background_noise: "background_noise";
        low_engagement: "low_engagement";
        session_started: "session_started";
        session_ended: "session_ended";
        session_missed: "session_missed";
        processing_complete: "processing_complete";
        recording_received: "recording_received";
    }>;
    session_id: z.ZodString;
    message: z.ZodString;
    severity: z.ZodDefault<z.ZodEnum<{
        info: "info";
        warning: "warning";
        critical: "critical";
    }>>;
    data: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    timestamp: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type AlertData = z.infer<typeof AlertDataSchema>;
export declare const LessonChapterSchema: z.ZodObject<{
    chapterId: z.ZodString;
    chapterNumber: z.ZodNumber;
    title: z.ZodString;
    content: z.ZodString;
    summary: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    durationMin: z.ZodDefault<z.ZodNumber>;
    readingTimeSec: z.ZodDefault<z.ZodNumber>;
    xpReward: z.ZodDefault<z.ZodNumber>;
    keyInsight: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    keyPoints: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodString>>>;
}, z.core.$strip>;
export declare const LessonDataSchema: z.ZodObject<{
    lessonId: z.ZodString;
    sessionId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    teacherId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    classId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    subjectId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    title: z.ZodString;
    subject: z.ZodString;
    subjectColor: z.ZodOptional<z.ZodString>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    difficulty: z.ZodDefault<z.ZodEnum<{
        BEGINNER: "BEGINNER";
        INTERMEDIATE: "INTERMEDIATE";
        ADVANCED: "ADVANCED";
    }>>;
    gradeLevel: z.ZodDefault<z.ZodNumber>;
    ageGroup: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    totalDurationMin: z.ZodDefault<z.ZodNumber>;
    totalXP: z.ZodDefault<z.ZodNumber>;
    chapters: z.ZodArray<z.ZodObject<{
        chapterId: z.ZodString;
        chapterNumber: z.ZodNumber;
        title: z.ZodString;
        content: z.ZodString;
        summary: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        durationMin: z.ZodDefault<z.ZodNumber>;
        readingTimeSec: z.ZodDefault<z.ZodNumber>;
        xpReward: z.ZodDefault<z.ZodNumber>;
        keyInsight: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        keyPoints: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodString>>>;
    }, z.core.$strip>>;
    keyVocabulary: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodObject<{
        term: z.ZodString;
        definition: z.ZodString;
    }, z.core.$strip>>>>;
    learningObjectives: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodString>>>;
    language: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pdfPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    jsonPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export type LessonData = z.infer<typeof LessonDataSchema>;
export declare const ProcessingCompleteDataSchema: z.ZodObject<{
    sessionId: z.ZodString;
    teacherId: z.ZodString;
    timetableId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    classId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    subjectId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    teacherRatio: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    studentRatio: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    teacherMinutes: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    studentMinutes: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    engagementScore: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    engagementBand: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    silenceCount: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    longestSilenceSec: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    totalSilenceSec: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    transcriptText: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    transcriptionMeta: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        model_used: z.ZodOptional<z.ZodString>;
        language: z.ZodOptional<z.ZodString>;
        word_count: z.ZodOptional<z.ZodNumber>;
        confusion_keywords: z.ZodOptional<z.ZodArray<z.ZodAny>>;
        question_density: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        word_repetitions: z.ZodOptional<z.ZodArray<z.ZodAny>>;
    }, z.core.$strip>>>;
    lessonPdfPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    lessonJsonPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    advicePdfPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    adviceSummary: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodAny>>>;
    adviceText: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sessionJsonPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    advancedMetrics: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    alertFlags: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    lessonData: z.ZodNullable<z.ZodOptional<z.ZodObject<{
        lessonId: z.ZodString;
        sessionId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        teacherId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        classId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        subjectId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        title: z.ZodString;
        subject: z.ZodString;
        subjectColor: z.ZodOptional<z.ZodString>;
        description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        difficulty: z.ZodDefault<z.ZodEnum<{
            BEGINNER: "BEGINNER";
            INTERMEDIATE: "INTERMEDIATE";
            ADVANCED: "ADVANCED";
        }>>;
        gradeLevel: z.ZodDefault<z.ZodNumber>;
        ageGroup: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        totalDurationMin: z.ZodDefault<z.ZodNumber>;
        totalXP: z.ZodDefault<z.ZodNumber>;
        chapters: z.ZodArray<z.ZodObject<{
            chapterId: z.ZodString;
            chapterNumber: z.ZodNumber;
            title: z.ZodString;
            content: z.ZodString;
            summary: z.ZodNullable<z.ZodOptional<z.ZodString>>;
            durationMin: z.ZodDefault<z.ZodNumber>;
            readingTimeSec: z.ZodDefault<z.ZodNumber>;
            xpReward: z.ZodDefault<z.ZodNumber>;
            keyInsight: z.ZodNullable<z.ZodOptional<z.ZodString>>;
            keyPoints: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodString>>>;
        }, z.core.$strip>>;
        keyVocabulary: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodObject<{
            term: z.ZodString;
            definition: z.ZodString;
        }, z.core.$strip>>>>;
        learningObjectives: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodString>>>;
        language: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        pdfPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        jsonPath: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    }, z.core.$strip>>>;
    alerts: z.ZodNullable<z.ZodOptional<z.ZodArray<z.ZodAny>>>;
    processedAt: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export type ProcessingCompleteData = z.infer<typeof ProcessingCompleteDataSchema>;
export declare const StartSessionSchema: z.ZodObject<{
    timetableId: z.ZodString;
    classId: z.ZodOptional<z.ZodString>;
    subjectId: z.ZodOptional<z.ZodString>;
    courseName: z.ZodOptional<z.ZodString>;
    roomId: z.ZodOptional<z.ZodString>;
    scheduledDurationMinutes: z.ZodDefault<z.ZodNumber>;
    autoStart: z.ZodDefault<z.ZodBoolean>;
    forceStopPrevious: z.ZodDefault<z.ZodBoolean>;
    gradeLevel: z.ZodDefault<z.ZodNumber>;
    studentAge: z.ZodOptional<z.ZodNumber>;
    now: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type StartSessionInput = z.infer<typeof StartSessionSchema>;
export declare const StopSessionSchema: z.ZodObject<{
    sessionId: z.ZodString;
    reason: z.ZodDefault<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export type StopSessionInput = z.infer<typeof StopSessionSchema>;
export declare const GetLessonsQuerySchema: z.ZodObject<{
    subject: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodOptional<z.ZodEnum<{
        BEGINNER: "BEGINNER";
        INTERMEDIATE: "INTERMEDIATE";
        ADVANCED: "ADVANCED";
    }>>;
    gradeLevel: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    offset: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export type GetLessonsQuery = z.infer<typeof GetLessonsQuerySchema>;
export declare const UpdateChapterProgressSchema: z.ZodObject<{
    chapterId: z.ZodString;
    status: z.ZodEnum<{
        COMPLETED: "COMPLETED";
        NOT_STARTED: "NOT_STARTED";
        IN_PROGRESS: "IN_PROGRESS";
    }>;
    timeSpentMin: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export type UpdateChapterProgressInput = z.infer<typeof UpdateChapterProgressSchema>;
export declare const RateLessonSchema: z.ZodObject<{
    rating: z.ZodNumber;
}, z.core.$strip>;
export type RateLessonInput = z.infer<typeof RateLessonSchema>;
