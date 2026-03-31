import { z } from "zod";
// ── Auth schemas ────────────────────────────────────
export const LoginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
    role: z.enum(["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "STUDENT", "GUARDIAN"]),
});
export const RegisterGuardianSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});
// ── Admin schemas ───────────────────────────────────
export const CreateSchoolSchema = z.object({
    schoolName: z.string().min(2, "School name must be at least 2 characters"),
    adminFullName: z.string().min(2, "Admin full name must be at least 2 characters"),
    adminEmail: z.string().email("Invalid email address"),
    adminPassword: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});
export const UpdateSchoolSchema = z.object({
    name: z.string().min(2, "School name must be at least 2 characters"),
});
// ── User creation schemas ───────────────────────────
export const CreateUserSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});
export const CreateStudentSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    age: z.number().int().min(3, "Age must be at least 3").max(25, "Age must be at most 25"),
    schoolId: z.string().min(1, "School ID is required"),
    classId: z.string().min(1, "Class ID is required"),
});
export const EnrollmentActionSchema = z.object({
    enrollmentId: z.string().min(1, "Enrollment ID is required"),
    action: z.enum(["APPROVED", "REJECTED"]),
    seatNumber: z.number().int().min(1).optional(), // required when approving
});
// ── School management schemas ───────────────────────
export const CreateClassSchema = z.object({
    name: z.string().min(1, "Class name is required"),
});
export const CreateSubjectSchema = z.object({
    name: z.string().min(1, "Subject name is required"),
});
export const CreateTimetableSchema = z.object({
    teacherId: z.string().min(1, "Teacher ID is required"),
    classId: z.string().min(1, "Class ID is required"),
    subjectId: z.string().min(1, "Subject ID is required"),
    day: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
});
// ── Messaging schemas ───────────────────────────────
export const StartConversationSchema = z.object({
    participantId: z.string().min(1, "Participant ID is required"),
});
export const SendMessageSchema = z.object({
    content: z.string().min(1, "Message content cannot be empty"),
});
// ── Settings schemas ────────────────────────────────
export const UpdateNotificationPrefsSchema = z.object({
    urgentAlerts: z.boolean().optional(),
    environmentWarnings: z.boolean().optional(),
    sessionSummaries: z.boolean().optional(),
    weeklyReports: z.boolean().optional(),
    soundAlerts: z.boolean().optional(),
});
