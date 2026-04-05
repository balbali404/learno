import { z } from "zod";

// ── Guardian creates student schema ─────────────────
export const CreateGuardianStudentSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be in YYYY-MM-DD format"),
  schoolId: z.string().min(1, "School ID is required"),
  classId: z.string().min(1, "Class ID is required"),
});

export type CreateGuardianStudentInput = z.infer<typeof CreateGuardianStudentSchema>;
