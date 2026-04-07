import { z } from "zod";
export declare const LoginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const RegisterGuardianSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
}, z.core.$strip>;
export declare const CreateSchoolSchema: z.ZodObject<{
    schoolName: z.ZodString;
    adminFullName: z.ZodString;
    adminEmail: z.ZodString;
    adminPassword: z.ZodString;
}, z.core.$strip>;
export declare const UpdateSchoolSchema: z.ZodObject<{
    name: z.ZodString;
}, z.core.$strip>;
export declare const CreateUserSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
}, z.core.$strip>;
export declare const CreateStudentSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
    dateOfBirth: z.ZodUnion<[z.ZodString, z.ZodString]>;
    classId: z.ZodString;
}, z.core.$strip>;
export declare const EnrollmentActionSchema: z.ZodObject<{
    enrollmentId: z.ZodString;
    action: z.ZodEnum<{
        APPROVED: "APPROVED";
        REJECTED: "REJECTED";
    }>;
    seatNumber: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const CreateClassSchema: z.ZodObject<{
    name: z.ZodString;
}, z.core.$strip>;
export declare const CreateSubjectSchema: z.ZodObject<{
    name: z.ZodString;
}, z.core.$strip>;
export declare const CreateTimetableSchema: z.ZodObject<{
    teacherId: z.ZodString;
    classId: z.ZodString;
    subjectId: z.ZodString;
    day: z.ZodEnum<{
        MONDAY: "MONDAY";
        TUESDAY: "TUESDAY";
        WEDNESDAY: "WEDNESDAY";
        THURSDAY: "THURSDAY";
        FRIDAY: "FRIDAY";
        SATURDAY: "SATURDAY";
        SUNDAY: "SUNDAY";
    }>;
    startTime: z.ZodString;
    endTime: z.ZodString;
}, z.core.$strip>;
export declare const StartConversationSchema: z.ZodObject<{
    participantId: z.ZodString;
}, z.core.$strip>;
export declare const SendMessageSchema: z.ZodObject<{
    content: z.ZodString;
}, z.core.$strip>;
export declare const UpdateNotificationPrefsSchema: z.ZodObject<{
    urgentAlerts: z.ZodOptional<z.ZodBoolean>;
    environmentWarnings: z.ZodOptional<z.ZodBoolean>;
    sessionSummaries: z.ZodOptional<z.ZodBoolean>;
    weeklyReports: z.ZodOptional<z.ZodBoolean>;
    soundAlerts: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const UpdateProfileSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    dateOfBirth: z.ZodNullable<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodString]>>>;
    avatarUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    bio: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterGuardianInput = z.infer<typeof RegisterGuardianSchema>;
export type CreateSchoolInput = z.infer<typeof CreateSchoolSchema>;
export type UpdateSchoolInput = z.infer<typeof UpdateSchoolSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type CreateStudentInput = z.infer<typeof CreateStudentSchema>;
export type EnrollmentActionInput = z.infer<typeof EnrollmentActionSchema>;
export type CreateClassInput = z.infer<typeof CreateClassSchema>;
export type CreateSubjectInput = z.infer<typeof CreateSubjectSchema>;
export type CreateTimetableInput = z.infer<typeof CreateTimetableSchema>;
export type StartConversationInput = z.infer<typeof StartConversationSchema>;
export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type UpdateNotificationPrefsInput = z.infer<typeof UpdateNotificationPrefsSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
