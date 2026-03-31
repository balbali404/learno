import express from "express";
import { login, register, refreshTokenHandler, logout, me, createStudent } from "./auth.controller.js";
import { validate } from "../../core/middleware/validateRequest.js";
import { authenticate } from "../../core/middleware/auth.middleware.js";
import { checkRole } from "../../core/middleware/rbac.js";
import { LoginSchema, RegisterGuardianSchema, CreateStudentSchema } from "../../core/validators/schemas.js";
const route = express.Router();
// Public routes
route.post("/login", validate(LoginSchema), login);
route.post("/register", validate(RegisterGuardianSchema), register);
route.post("/refresh-token", refreshTokenHandler);
// Authenticated routes
route.post("/logout", authenticate, logout);
route.get("/me", authenticate, me);
// Guardian only
route.post("/create-student", authenticate, checkRole("GUARDIAN"), validate(CreateStudentSchema), createStudent);
export default route;
