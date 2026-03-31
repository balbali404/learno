import express from "express";
import { getAllSchools, getSchoolById, createSchool, updateSchool, deleteSchool, getAllUsers, getUserById, deleteUser, getStats, } from "./admin.controller.js";
import { authenticate } from "../../core/middleware/auth.middleware.js";
import { checkRole } from "../../core/middleware/rbac.js";
import { validate } from "../../core/middleware/validateRequest.js";
import { CreateSchoolSchema, UpdateSchoolSchema } from "../../core/validators/schemas.js";
const route = express.Router();
// All admin routes require SUPER_ADMIN
route.use(authenticate, checkRole("SUPER_ADMIN"));
// Schools
route.get("/schools", getAllSchools);
route.get("/schools/:id", getSchoolById);
route.post("/schools", validate(CreateSchoolSchema), createSchool);
route.put("/schools/:id", validate(UpdateSchoolSchema), updateSchool);
route.delete("/schools/:id", deleteSchool);
// Users
route.get("/users", getAllUsers);
route.get("/users/:id", getUserById);
route.delete("/users/:id", deleteUser);
// Stats
route.get("/stats", getStats);
export default route;
