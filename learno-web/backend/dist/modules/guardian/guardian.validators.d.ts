import { z } from "zod";
export declare const CreateGuardianStudentSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
    dateOfBirth: z.ZodString;
    schoolId: z.ZodString;
    classId: z.ZodString;
}, z.core.$strip>;
export type CreateGuardianStudentInput = z.infer<typeof CreateGuardianStudentSchema>;
