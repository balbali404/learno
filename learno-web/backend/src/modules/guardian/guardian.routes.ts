import express from "express";
import {
  createStudent,
  getStudents,
  getStudentDetail,
  getStudentProgress,
  getSchools,
  getSchoolClasses,
} from "./guardian.controller.js";
import { authenticate } from "../../core/middleware/auth.middleware.js";
import { checkRole } from "../../core/middleware/rbac.js";
import { validate } from "../../core/middleware/validateRequest.js";
import { CreateGuardianStudentSchema } from "./guardian.validators.js";

const route = express.Router();

// All guardian routes require GUARDIAN role
route.use(authenticate, checkRole("GUARDIAN"));

// School/Class lookup (for student enrollment form)
route.get("/schools", getSchools);
route.get("/schools/:schoolId/classes", getSchoolClasses);

// Student management
route.post("/students", validate(CreateGuardianStudentSchema), createStudent);
route.get("/students", getStudents);
route.get("/students/:studentId", getStudentDetail);
route.get("/students/:studentId/progress", getStudentProgress);

export default route;
