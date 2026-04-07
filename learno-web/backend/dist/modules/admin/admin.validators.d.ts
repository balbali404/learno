import { z } from "zod";
export declare const AdminStartSessionSchema: z.ZodObject<{
    teacherId: z.ZodString;
    timetableId: z.ZodOptional<z.ZodString>;
    classId: z.ZodOptional<z.ZodString>;
    subjectId: z.ZodOptional<z.ZodString>;
    courseName: z.ZodOptional<z.ZodString>;
    roomId: z.ZodOptional<z.ZodString>;
    scheduledDurationMinutes: z.ZodOptional<z.ZodNumber>;
    autoStart: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const AdminStopSessionSchema: z.ZodObject<{
    sessionId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type AdminStartSessionInput = z.infer<typeof AdminStartSessionSchema>;
export type AdminStopSessionInput = z.infer<typeof AdminStopSessionSchema>;
