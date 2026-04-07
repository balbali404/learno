import { z } from "zod";
export declare const GetLessonsQuerySchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<{
        APPROVED: "APPROVED";
        REJECTED: "REJECTED";
        DRAFT: "DRAFT";
        ARCHIVED: "ARCHIVED";
    }>>;
    subjectId: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodOptional<z.ZodEnum<{
        BEGINNER: "BEGINNER";
        INTERMEDIATE: "INTERMEDIATE";
        ADVANCED: "ADVANCED";
    }>>;
    page: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    limit: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const ApproveLessonSchema: z.ZodObject<{
    lessonId: z.ZodString;
}, z.core.$strip>;
export declare const RejectLessonSchema: z.ZodObject<{
    lessonId: z.ZodString;
    reason: z.ZodString;
}, z.core.$strip>;
export declare const StartLessonSchema: z.ZodObject<{
    lessonId: z.ZodString;
}, z.core.$strip>;
export declare const CompleteChapterSchema: z.ZodObject<{
    chapterId: z.ZodString;
    timeSpentMin: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const RateLessonSchema: z.ZodObject<{
    lessonId: z.ZodString;
    rating: z.ZodNumber;
}, z.core.$strip>;
export declare const CompleteBrainChallengeSchema: z.ZodObject<{
    challengeKey: z.ZodString;
    subject: z.ZodOptional<z.ZodString>;
    isCorrect: z.ZodBoolean;
    xpEarned: z.ZodNumber;
    durationSec: z.ZodOptional<z.ZodNumber>;
    engagementScore: z.ZodOptional<z.ZodNumber>;
    concentrationScore: z.ZodOptional<z.ZodNumber>;
    source: z.ZodOptional<z.ZodEnum<{
        BRAIN_CHALLENGE: "BRAIN_CHALLENGE";
        FOCUS_MODE: "FOCUS_MODE";
        QUIZ: "QUIZ";
    }>>;
}, z.core.$strip>;
export declare const MarkAchievementSeenSchema: z.ZodObject<{
    achievementId: z.ZodString;
}, z.core.$strip>;
export type GetLessonsQuery = z.infer<typeof GetLessonsQuerySchema>;
export type ApproveLessonInput = z.infer<typeof ApproveLessonSchema>;
export type RejectLessonInput = z.infer<typeof RejectLessonSchema>;
export type StartLessonInput = z.infer<typeof StartLessonSchema>;
export type CompleteChapterInput = z.infer<typeof CompleteChapterSchema>;
export type RateLessonInput = z.infer<typeof RateLessonSchema>;
export type CompleteBrainChallengeInput = z.infer<typeof CompleteBrainChallengeSchema>;
export type MarkAchievementSeenInput = z.infer<typeof MarkAchievementSeenSchema>;
