import { z } from "zod";
export declare const NeuroConditionCodeSchema: z.ZodEnum<{
    DEFAULT: "DEFAULT";
    ADHD: "ADHD";
    ASD: "ASD";
    DYSLEXIA: "DYSLEXIA";
    DYSCALCULIA: "DYSCALCULIA";
    ANXIETY: "ANXIETY";
    DEPRESSION: "DEPRESSION";
}>;
export declare const NeuroTestLifecycleSchema: z.ZodEnum<{
    DRAFT: "DRAFT";
    ARCHIVED: "ARCHIVED";
    ACTIVE: "ACTIVE";
}>;
export declare const NeuroAssignmentStatusSchema: z.ZodEnum<{
    IN_PROGRESS: "IN_PROGRESS";
    ASSIGNED: "ASSIGNED";
    SUBMITTED: "SUBMITTED";
    REVIEWED: "REVIEWED";
    CANCELLED: "CANCELLED";
}>;
export declare const CreateNeuroTestSchema: z.ZodObject<{
    key: z.ZodString;
    title: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    instructionText: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    targetCondition: z.ZodEnum<{
        DEFAULT: "DEFAULT";
        ADHD: "ADHD";
        ASD: "ASD";
        DYSLEXIA: "DYSLEXIA";
        DYSCALCULIA: "DYSCALCULIA";
        ANXIETY: "ANXIETY";
        DEPRESSION: "DEPRESSION";
    }>;
    lifecycle: z.ZodOptional<z.ZodEnum<{
        DRAFT: "DRAFT";
        ARCHIVED: "ARCHIVED";
        ACTIVE: "ACTIVE";
    }>>;
    version: z.ZodOptional<z.ZodNumber>;
    configJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    questionSetJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    scoringJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    estimatedMin: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const UpdateNeuroTestSchema: z.ZodObject<{
    key: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    instructionText: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    targetCondition: z.ZodOptional<z.ZodEnum<{
        DEFAULT: "DEFAULT";
        ADHD: "ADHD";
        ASD: "ASD";
        DYSLEXIA: "DYSLEXIA";
        DYSCALCULIA: "DYSCALCULIA";
        ANXIETY: "ANXIETY";
        DEPRESSION: "DEPRESSION";
    }>>;
    lifecycle: z.ZodOptional<z.ZodEnum<{
        DRAFT: "DRAFT";
        ARCHIVED: "ARCHIVED";
        ACTIVE: "ACTIVE";
    }>>;
    version: z.ZodOptional<z.ZodNumber>;
    configJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    questionSetJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    scoringJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    estimatedMin: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const AssignNeuroTestSchema: z.ZodObject<{
    testId: z.ZodString;
    studentId: z.ZodString;
    classId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    visibleToStudent: z.ZodOptional<z.ZodBoolean>;
    dueAt: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export declare const SubmitNeuroAttemptSchema: z.ZodObject<{
    answersJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    score: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    analysisJson: z.ZodNullable<z.ZodOptional<z.ZodUnknown>>;
    inferredCondition: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        DEFAULT: "DEFAULT";
        ADHD: "ADHD";
        ASD: "ASD";
        DYSLEXIA: "DYSLEXIA";
        DYSCALCULIA: "DYSCALCULIA";
        ANXIETY: "ANXIETY";
        DEPRESSION: "DEPRESSION";
    }>>>;
    confidence: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    durationSec: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const ReviewNeuroAttemptSchema: z.ZodObject<{
    reviewerNotes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    overrideCondition: z.ZodNullable<z.ZodOptional<z.ZodEnum<{
        DEFAULT: "DEFAULT";
        ADHD: "ADHD";
        ASD: "ASD";
        DYSLEXIA: "DYSLEXIA";
        DYSCALCULIA: "DYSCALCULIA";
        ANXIETY: "ANXIETY";
        DEPRESSION: "DEPRESSION";
    }>>>;
    confidence: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
}, z.core.$strip>;
export declare const ManualSetStudentConditionSchema: z.ZodObject<{
    condition: z.ZodEnum<{
        DEFAULT: "DEFAULT";
        ADHD: "ADHD";
        ASD: "ASD";
        DYSLEXIA: "DYSLEXIA";
        DYSCALCULIA: "DYSCALCULIA";
        ANXIETY: "ANXIETY";
        DEPRESSION: "DEPRESSION";
    }>;
    confidence: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    notes: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    sourceType: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type NeuroConditionCodeInput = z.infer<typeof NeuroConditionCodeSchema>;
export type NeuroTestLifecycleInput = z.infer<typeof NeuroTestLifecycleSchema>;
export type NeuroAssignmentStatusInput = z.infer<typeof NeuroAssignmentStatusSchema>;
export type CreateNeuroTestInput = z.infer<typeof CreateNeuroTestSchema>;
export type UpdateNeuroTestInput = z.infer<typeof UpdateNeuroTestSchema>;
export type AssignNeuroTestInput = z.infer<typeof AssignNeuroTestSchema>;
export type SubmitNeuroAttemptInput = z.infer<typeof SubmitNeuroAttemptSchema>;
export type ReviewNeuroAttemptInput = z.infer<typeof ReviewNeuroAttemptSchema>;
export type ManualSetStudentConditionInput = z.infer<typeof ManualSetStudentConditionSchema>;
