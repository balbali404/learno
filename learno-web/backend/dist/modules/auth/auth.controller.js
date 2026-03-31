import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import { generateAccessToken, generateRefreshToken } from "../../utils/generateToken.js";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || "12", 10);
// ── POST /auth/login ───────────────────────────────
// Login as a specific role (e.g. "login as teacher")
export const login = async (req, res, next) => {
    try {
        const { email, password, role } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            res.status(401).json({ message: "Invalid email or password." });
            return;
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ message: "Invalid email or password." });
            return;
        }
        // Verify the user actually has the requested role
        if (user.role !== role) {
            res.status(403).json({ message: `This account is not registered as ${role}.` });
            return;
        }
        const payload = { id: user.id, role: user.role, schoolId: user.schoolId || "" };
        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload, res);
        // Store hashed refresh token in DB
        const hashedRefreshToken = await bcrypt.hash(refreshToken, SALT_ROUNDS);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedRefreshToken },
        });
        res.json({
            accessToken,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                schoolId: user.schoolId,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
// ── POST /auth/register (Guardian self-registration) ──
export const register = async (req, res, next) => {
    try {
        const { fullName, email, password } = req.body;
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(409).json({ message: "Email already in use." });
            return;
        }
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                password: hashedPassword,
                role: "GUARDIAN",
            },
        });
        const payload = { id: user.id, role: user.role, schoolId: user.schoolId || "" };
        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload, res);
        const hashedRefreshToken = await bcrypt.hash(refreshToken, SALT_ROUNDS);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedRefreshToken },
        });
        res.status(201).json({
            accessToken,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                schoolId: user.schoolId,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
// ── POST /auth/refresh-token ───────────────────────
export const refreshTokenHandler = async (req, res, next) => {
    try {
        const token = req.cookies?.refreshToken;
        if (!token) {
            res.status(401).json({ message: "No refresh token provided." });
            return;
        }
        let decoded;
        try {
            decoded = jwt.verify(token, JWT_REFRESH_SECRET);
        }
        catch {
            res.status(401).json({ message: "Invalid or expired refresh token." });
            return;
        }
        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user || !user.refreshToken) {
            res.status(401).json({ message: "Refresh token revoked or user not found." });
            return;
        }
        const isValid = await bcrypt.compare(token, user.refreshToken);
        if (!isValid) {
            await prisma.user.update({
                where: { id: user.id },
                data: { refreshToken: null },
            });
            res.status(401).json({ message: "Refresh token reuse detected. All sessions revoked." });
            return;
        }
        // Rotate tokens
        const payload = { id: user.id, role: user.role, schoolId: user.schoolId || "" };
        const newAccessToken = generateAccessToken(payload);
        const newRefreshToken = generateRefreshToken(payload, res);
        const hashedRefreshToken = await bcrypt.hash(newRefreshToken, SALT_ROUNDS);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedRefreshToken },
        });
        res.json({ accessToken: newAccessToken });
    }
    catch (err) {
        next(err);
    }
};
// ── POST /auth/logout ──────────────────────────────
export const logout = async (req, res, next) => {
    try {
        await prisma.user.update({
            where: { id: req.user.id },
            data: { refreshToken: null },
        });
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        });
        res.json({ message: "Logged out successfully." });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /auth/me ───────────────────────────────────
export const me = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                schoolId: true,
                createdAt: true,
                school: { select: { id: true, name: true } },
                profile: true,
            },
        });
        if (!user) {
            res.status(404).json({ message: "User not found." });
            return;
        }
        res.json({ user });
    }
    catch (err) {
        next(err);
    }
};
// ── POST /auth/create-student (Guardian only) ──────
// Guardian creates a student account and requests enrollment
export const createStudent = async (req, res, next) => {
    try {
        const { fullName, email, password, age, schoolId, classId } = req.body;
        const guardianId = req.user.id;
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(409).json({ message: "Email already in use." });
            return;
        }
        // Verify the class belongs to the school
        const cls = await prisma.class.findFirst({ where: { id: classId, schoolId } });
        if (!cls) {
            res.status(404).json({ message: "Class not found in the specified school." });
            return;
        }
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const result = await prisma.$transaction(async (tx) => {
            // 1. Create the student user
            const student = await tx.user.create({
                data: {
                    fullName,
                    email,
                    password: hashedPassword,
                    role: "STUDENT",
                    age,
                    schoolId,
                },
            });
            // 2. Link guardian ↔ student
            await tx.guardianStudent.create({
                data: { guardianId, studentId: student.id },
            });
            // 3. Create pending enrollment
            const enrollment = await tx.studentClass.create({
                data: {
                    studentId: student.id,
                    classId,
                    status: "PENDING",
                },
            });
            return { student, enrollment };
        });
        res.status(201).json({
            message: "Student created. Enrollment is pending school approval.",
            student: {
                id: result.student.id,
                fullName: result.student.fullName,
                email: result.student.email,
                role: result.student.role,
                age: result.student.age,
                schoolId: result.student.schoolId,
            },
            enrollment: {
                id: result.enrollment.id,
                classId,
                status: "PENDING",
            },
        });
    }
    catch (err) {
        next(err);
    }
};
