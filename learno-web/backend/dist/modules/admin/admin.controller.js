import bcrypt from "bcrypt";
import prisma from "../../config/prisma.js";
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || "12", 10);
// ═══════════════════════════════════════════════════════════
// SCHOOLS
// ═══════════════════════════════════════════════════════════
// ── GET /api/admin/schools ──────────────────────────
export const getAllSchools = async (_req, res, next) => {
    try {
        const schools = await prisma.school.findMany({
            include: {
                _count: { select: { users: true, classes: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json({ schools, total: schools.length });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /api/admin/schools/:id ──────────────────────
export const getSchoolById = async (req, res, next) => {
    try {
        const school = await prisma.school.findUnique({
            where: { id: req.params.id },
            include: {
                users: {
                    select: { id: true, fullName: true, email: true, role: true, createdAt: true },
                    orderBy: { createdAt: "desc" },
                },
                classes: {
                    select: { id: true, name: true, createdAt: true },
                    orderBy: { createdAt: "desc" },
                },
                _count: { select: { users: true, classes: true, subjects: true } },
            },
        });
        if (!school) {
            res.status(404).json({ message: "School not found." });
            return;
        }
        res.json({ school });
    }
    catch (err) {
        next(err);
    }
};
// ── POST /api/admin/schools ─────────────────────────
// Creates a school + its first SCHOOL_ADMIN in a transaction
export const createSchool = async (req, res, next) => {
    try {
        const { schoolName, adminFullName, adminEmail, adminPassword } = req.body;
        const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
        if (existing) {
            res.status(409).json({ message: "Admin email already in use." });
            return;
        }
        const hashedPassword = await bcrypt.hash(adminPassword, SALT_ROUNDS);
        const result = await prisma.$transaction(async (tx) => {
            const school = await tx.school.create({
                data: { name: schoolName },
            });
            const admin = await tx.user.create({
                data: {
                    fullName: adminFullName,
                    email: adminEmail,
                    password: hashedPassword,
                    role: "SCHOOL_ADMIN",
                    schoolId: school.id,
                },
            });
            return { school, admin };
        });
        res.status(201).json({
            message: "School and administrator created successfully.",
            school: { id: result.school.id, name: result.school.name },
            admin: {
                id: result.admin.id,
                fullName: result.admin.fullName,
                email: result.admin.email,
                role: result.admin.role,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
// ── PUT /api/admin/schools/:id ──────────────────────
export const updateSchool = async (req, res, next) => {
    try {
        const { name } = req.body;
        const school = await prisma.school.findUnique({ where: { id: req.params.id } });
        if (!school) {
            res.status(404).json({ message: "School not found." });
            return;
        }
        const updated = await prisma.school.update({
            where: { id: req.params.id },
            data: { name },
        });
        res.json({ message: "School updated successfully.", school: updated });
    }
    catch (err) {
        next(err);
    }
};
// ── DELETE /api/admin/schools/:id ───────────────────
export const deleteSchool = async (req, res, next) => {
    try {
        const school = await prisma.school.findUnique({ where: { id: req.params.id } });
        if (!school) {
            res.status(404).json({ message: "School not found." });
            return;
        }
        await prisma.school.delete({ where: { id: req.params.id } });
        res.json({ message: "School deleted successfully." });
    }
    catch (err) {
        next(err);
    }
};
// ═══════════════════════════════════════════════════════════
// USERS
// ═══════════════════════════════════════════════════════════
// ── GET /api/admin/users ────────────────────────────
export const getAllUsers = async (req, res, next) => {
    try {
        const role = req.query.role;
        const schoolId = req.query.schoolId;
        const where = {};
        if (role)
            where.role = role;
        if (schoolId)
            where.schoolId = schoolId;
        const users = await prisma.user.findMany({
            where,
            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                schoolId: true,
                createdAt: true,
                school: { select: { id: true, name: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json({ users, total: users.length });
    }
    catch (err) {
        next(err);
    }
};
// ── GET /api/admin/users/:id ────────────────────────
export const getUserById = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id },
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
// ── DELETE /api/admin/users/:id ─────────────────────
export const deleteUser = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (!user) {
            res.status(404).json({ message: "User not found." });
            return;
        }
        if (user.role === "SUPER_ADMIN") {
            res.status(403).json({ message: "Cannot delete a Super Admin account." });
            return;
        }
        await prisma.user.delete({ where: { id: req.params.id } });
        res.json({ message: "User deleted successfully." });
    }
    catch (err) {
        next(err);
    }
};
// ═══════════════════════════════════════════════════════════
// PLATFORM STATS
// ═══════════════════════════════════════════════════════════
// ── GET /api/admin/stats ────────────────────────────
export const getStats = async (_req, res, next) => {
    try {
        const [totalSchools, totalUsers, totalStudents, totalTeachers, totalGuardians, totalClasses,] = await Promise.all([
            prisma.school.count(),
            prisma.user.count(),
            prisma.user.count({ where: { role: "STUDENT" } }),
            prisma.user.count({ where: { role: "TEACHER" } }),
            prisma.user.count({ where: { role: "GUARDIAN" } }),
            prisma.class.count(),
        ]);
        res.json({
            stats: {
                totalSchools,
                totalUsers,
                totalStudents,
                totalTeachers,
                totalGuardians,
                totalClasses,
            },
        });
    }
    catch (err) {
        next(err);
    }
};
