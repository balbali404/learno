import express from "express";
import {
  getAlerts,
  getAnalytics,
  getDashboard,
  getReports,
  resolveAlert,
  getStudents,
  getStudentDetail,
  getTeachers,
  getTeacherDetail,
  getSessionHistory,
  getSessionDetail,
  startSessionAsAdmin,
  stopSessionAsAdmin,
  analyzeSessionAsAdmin,
} from "./admin.controller.js";
import { authenticate } from "../../core/middleware/auth.middleware.js";
import { checkRole } from "../../core/middleware/rbac.js";
import { validate } from "../../core/middleware/validateRequest.js";
import { AdminStartSessionSchema, AdminStopSessionSchema } from "./admin.validators.js";

const route = express.Router();

route.use(authenticate, checkRole("SCHOOL_ADMIN", "SUPER_ADMIN"));

route.get("/dashboard", getDashboard);
route.get("/students", getStudents);
route.get("/students/:studentId", getStudentDetail);
route.get("/teachers", getTeachers);
route.get("/teachers/:teacherId", getTeacherDetail);
route.get("/analytics", getAnalytics);
route.get("/alerts", getAlerts);
route.patch("/alerts/:alertId/resolve", resolveAlert);
route.get("/reports", getReports);
route.get("/sessions", getSessionHistory);
route.get("/sessions/:sessionId", getSessionDetail);
route.post("/sessions/:sessionId/analyze", analyzeSessionAsAdmin);
route.post("/sessions/start", validate(AdminStartSessionSchema), startSessionAsAdmin);
route.post("/sessions/stop", validate(AdminStopSessionSchema), stopSessionAsAdmin);

export default route;
