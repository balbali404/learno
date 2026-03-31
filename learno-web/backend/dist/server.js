import "dotenv/config";
import express from "express";
import { createServer } from "http";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./core/middleware/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import schoolRoutes from "./modules/school/school.routes.js";
import teacherRoutes from "./modules/teacher/teacher.routes.js";
import messageRoutes from "./modules/message/message.routes.js";
import { initSocket } from "./core/socket.js";
const app = express();
const httpServer = createServer(app);
const io = initSocket(httpServer);
// ── Middleware ───────────────────────────────────────
app.use(cors({
    origin: "*",
    credentials: true,
    optionsSuccessStatus: 200,
}));
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
// ── Routes ──────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/school", schoolRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/messages", messageRoutes);
// ── Health check ────────────────────────────────────
app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});
// ── Error handler (must be last) ────────────────────
app.use(errorHandler);
// ── Start ───────────────────────────────────────────
const PORT = parseInt(process.env.PORT || "4000", 10);
httpServer.listen(PORT, () => {
    console.log(`
  ┌───────────────────────────────────────────────────┐
  │  Learno SDC — Express Server (MVP)                │
  │                                                   │
  │  REST API    → http://localhost:${PORT}/api          │
  │  Health      → http://localhost:${PORT}/api/health   │
  └───────────────────────────────────────────────────┘
  `);
});
export { app, httpServer, io };
