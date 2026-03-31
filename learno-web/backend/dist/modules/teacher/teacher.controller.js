import prisma from "../../config/prisma.js";
// ── GET Dashboard Data ──────────────────────────────
export const getDashboard = async (req, res) => {
    try {
        const teacherId = req.user.id;
        // Get basic stats and info
        const unreadNotifications = await prisma.notification.count({
            where: { userId: teacherId, read: false },
        });
        // In a real app we'd find the NEXT session from timetable based on current day/time
        // For MVP, just get the very first one as "next session" example
        const nextSession = await prisma.timetable.findFirst({
            where: { teacherId },
            include: { class: true, subject: true },
            orderBy: { day: 'desc' }, // Dummy logic
        });
        res.json({
            teacher: { id: teacherId, name: req.user.role }, // Simplistic
            unreadNotifications,
            nextSession,
        });
    }
    catch (error) {
        console.error("getDashboard error:", error);
        res.status(500).json({ message: "Failed to fetch dashboard" });
    }
};
// ── GET Classes ─────────────────────────────────────
export const getClasses = async (req, res) => {
    try {
        const teacherId = req.user.id;
        // Find distinct classes taught by this teacher from the timetable
        const timetables = await prisma.timetable.findMany({
            where: { teacherId },
            include: {
                class: {
                    include: {
                        _count: { select: { students: true } }
                    }
                },
                subject: true,
            },
        });
        // Group by class to avoid duplicates if a teacher teaches multiple subjects to same class
        const classesMap = new Map();
        timetables.forEach(tt => {
            const cls = tt.class;
            if (!classesMap.has(cls.id)) {
                classesMap.set(cls.id, {
                    id: cls.id,
                    name: cls.name,
                    studentCount: cls._count.students,
                    subjects: [],
                    schedules: []
                });
            }
            const c = classesMap.get(cls.id);
            if (!c.subjects.includes(tt.subject.name)) {
                c.subjects.push(tt.subject.name);
            }
            c.schedules.push({ day: tt.day, startTime: tt.startTime, endTime: tt.endTime });
        });
        res.json(Array.from(classesMap.values()));
    }
    catch (error) {
        console.error("getClasses error:", error);
        res.status(500).json({ message: "Failed to fetch classes" });
    }
};
// ── GET Class Students ──────────────────────────────
export const getClassStudents = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const classId = req.params.classId;
        // Verify teacher teaches this class
        const teachesClass = await prisma.timetable.findFirst({
            where: { teacherId, classId }
        });
        if (!teachesClass) {
            res.status(403).json({ message: "Forbidden. You do not teach this class." });
            return;
        }
        const students = await prisma.studentClass.findMany({
            where: { classId },
            include: {
                student: {
                    select: { id: true, fullName: true, email: true, profile: { select: { avatarUrl: true } } }
                }
            }
        });
        res.json(students);
    }
    catch (error) {
        console.error("getClassStudents error:", error);
        res.status(500).json({ message: "Failed to fetch students" });
    }
};
// ── GET All Students ────────────────────────────────
export const getStudents = async (req, res) => {
    try {
        const teacherId = req.user.id;
        // Teacher's classes
        const classIds = await prisma.timetable.findMany({
            where: { teacherId },
            select: { classId: true }
        }).then(res => [...new Set(res.map(r => r.classId))]);
        // Students in those classes
        const students = await prisma.studentClass.findMany({
            where: { classId: { in: classIds } },
            include: {
                student: {
                    select: { id: true, fullName: true, email: true, profile: { select: { avatarUrl: true } } }
                },
                class: { select: { id: true, name: true } }
            }
        });
        res.json(students);
    }
    catch (error) {
        console.error("getStudents error:", error);
        res.status(500).json({ message: "Failed to fetch students" });
    }
};
// ── GET Timetable ───────────────────────────────────
export const getTimetable = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const timetable = await prisma.timetable.findMany({
            where: { teacherId },
            include: {
                class: { select: { id: true, name: true } },
                subject: { select: { id: true, name: true } },
            },
            orderBy: [
                { day: 'asc' }, // Note: Enums sort alphabetically. In real app, map Day enum to number.
                { startTime: 'asc' }
            ]
        });
        res.json(timetable);
    }
    catch (error) {
        console.error("getTimetable error:", error);
        res.status(500).json({ message: "Failed to fetch timetable" });
    }
};
// ── GET Notifications ───────────────────────────────
export const getNotifications = async (req, res) => { res.json([]); };
export const readNotification = async (req, res) => { res.json({ message: "read" }); };
export const getSettings = async (req, res) => {
    try {
        const teacherId = req.user.id;
        let prefs = await prisma.notificationPreference.findUnique({
            where: { userId: teacherId }
        });
        if (!prefs) {
            prefs = await prisma.notificationPreference.create({
                data: { userId: teacherId }
            });
        }
        res.json(prefs);
    }
    catch (error) {
        console.error("getSettings error:", error);
        res.status(500).json({ message: "Failed to fetch settings" });
    }
};
export const updateSettings = async (req, res) => {
    try {
        const teacherId = req.user.id;
        const updates = req.body;
        const prefs = await prisma.notificationPreference.upsert({
            where: { userId: teacherId },
            create: { userId: teacherId, ...updates },
            update: { ...updates },
        });
        res.json(prefs);
    }
    catch (error) {
        console.error("updateSettings error:", error);
        res.status(500).json({ message: "Failed to update settings" });
    }
};
