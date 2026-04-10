import prisma from "../../config/prisma.js";
const dayNames = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
];
const shortDayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const startOfToday = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
const toMonthKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
};
const clamp = (value, min, max) => {
    return Math.max(min, Math.min(max, value));
};
const average = (values) => {
    if (values.length === 0) {
        return 0;
    }
    const total = values.reduce((sum, value) => sum + value, 0);
    return Math.round(total / values.length);
};
const toPercentRatio = (value, fallback = 0) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return fallback;
    }
    if (value <= 1) {
        return clamp(Math.round(value * 100), 0, 100);
    }
    return clamp(Math.round(value), 0, 100);
};
const toTimeAgo = (input) => {
    const diffMs = Date.now() - input.getTime();
    const diffMin = Math.max(1, Math.round(diffMs / 60000));
    if (diffMin < 60) {
        return `${diffMin} min ago`;
    }
    const diffHours = Math.round(diffMin / 60);
    if (diffHours < 24) {
        return `${diffHours} hr ago`;
    }
    const diffDays = Math.round(diffHours / 24);
    return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
};
const getScopeSchoolId = (req) => {
    if (req.user?.role === "SUPER_ADMIN") {
        const querySchoolId = req.query.schoolId;
        if (typeof querySchoolId === "string" && querySchoolId.trim().length > 0) {
            return querySchoolId;
        }
        return null;
    }
    return req.user?.schoolId || null;
};
const getSessionScope = (schoolId) => {
    if (!schoolId) {
        return {};
    }
    return {
        OR: [
            { class: { schoolId } },
            { teacher: { schoolId } },
        ],
    };
};
const getUserScope = (schoolId) => {
    if (!schoolId) {
        return {};
    }
    return { schoolId };
};
const inferStudentStatus = (engagement, attendance) => {
    if (engagement < 45 || attendance < 60) {
        return "flagged";
    }
    if (engagement < 65 || attendance < 75) {
        return "risk";
    }
    return "active";
};
const statusFlagText = (status, engagement, attendance) => {
    if (status === "active") {
        return null;
    }
    if (attendance < 60) {
        return "Low completion rate";
    }
    if (engagement < 50) {
        return "Sustained low attention";
    }
    return "Needs intervention";
};
const toGradeLabel = (className) => {
    if (!className) {
        return "Unassigned";
    }
    const match = className.match(/\d+/);
    if (!match) {
        return className;
    }
    return `Grade ${match[0]}`;
};
const toAge = (dateOfBirth) => {
    if (!dateOfBirth) {
        return null;
    }
    const today = new Date();
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const monthDiff = today.getMonth() - dateOfBirth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
        age -= 1;
    }
    return Math.max(age, 0);
};
const initials = (name) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return "NA";
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
};
const toTitleCaseDay = (day) => {
    const lower = day.toLowerCase();
    return `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`;
};
const toTimeOnly = (value) => {
    const hours = String(value.getUTCHours()).padStart(2, "0");
    const minutes = String(value.getUTCMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
};
const resolveFastApiBaseUrl = () => {
    const raw = process.env.FASTAPI_URL || "http://localhost:8000";
    return raw.endsWith("/") ? raw.slice(0, -1) : raw;
};
const resolveFastApiAnalyzeUrl = () => {
    const raw = process.env.FASTAPI_ANALYZE_URL || process.env.FASTAPI_URL || "http://localhost:8000";
    return raw.endsWith("/") ? raw.slice(0, -1) : raw;
};
const loadStudentRows = async (schoolId) => {
    const students = await prisma.user.findMany({
        where: {
            role: "STUDENT",
            ...getUserScope(schoolId),
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            dateOfBirth: true,
            createdAt: true,
            profile: {
                select: {
                    phone: true,
                    avatarUrl: true,
                    bio: true,
                },
            },
            enrollment: {
                select: {
                    status: true,
                    seatNumber: true,
                    class: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
            lessonProgress: {
                select: {
                    progressPercent: true,
                    isCompleted: true,
                },
            },
        },
        orderBy: {
            fullName: "asc",
        },
    });
    const avatarBgs = ["#FFFBEB", "#F5F3FF", "#FFF1F2", "#EFF6FF", "#F0FDF9", "#EEF0FD"];
    const avatarColors = ["#F59E0B", "#8B5CF6", "#F43F5E", "#3B82F6", "#14B8A6", "#6366F1"];
    return students.map((student, index) => {
        const progress = student.lessonProgress ?? [];
        const engagement = average(progress.map((item) => item.progressPercent ?? 0));
        const totalTracked = progress.length;
        const completed = progress.filter((item) => item.isCompleted).length;
        const attendance = totalTracked > 0 ? Math.round((completed / totalTracked) * 100) : 0;
        const status = inferStudentStatus(engagement, attendance);
        return {
            id: student.id,
            name: student.fullName,
            email: student.email,
            className: student.enrollment?.class?.name ?? "Unassigned",
            grade: toGradeLabel(student.enrollment?.class?.name),
            status,
            engagement,
            attendance,
            flag: statusFlagText(status, engagement, attendance),
            avatar: initials(student.fullName),
            avatarBg: avatarBgs[index % avatarBgs.length],
            avatarColor: avatarColors[index % avatarColors.length],
            age: toAge(student.dateOfBirth),
            classId: student.enrollment?.class?.id ?? null,
            enrollmentStatus: student.enrollment?.status ?? null,
            seatNumber: student.enrollment?.seatNumber ?? null,
            profile: {
                phone: student.profile?.phone ?? null,
                avatarUrl: student.profile?.avatarUrl ?? null,
                bio: student.profile?.bio ?? null,
            },
            createdAt: student.createdAt.toISOString(),
        };
    });
};
const loadTeacherRows = async (schoolId) => {
    const teachers = await prisma.user.findMany({
        where: {
            role: "TEACHER",
            ...getUserScope(schoolId),
        },
        select: {
            id: true,
            schoolId: true,
            fullName: true,
            email: true,
            createdAt: true,
            profile: {
                select: {
                    phone: true,
                    avatarUrl: true,
                    bio: true,
                },
            },
            timetableEntries: {
                select: {
                    classId: true,
                    class: {
                        select: {
                            name: true,
                        },
                    },
                    subject: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            sessions: {
                select: {
                    createdAt: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
                take: 1,
            },
        },
        orderBy: {
            createdAt: "asc",
        },
    });
    const teacherIds = teachers.map((teacher) => teacher.id);
    const lessons = teacherIds.length
        ? await prisma.lesson.findMany({
            where: {
                teacherId: { in: teacherIds },
            },
            select: {
                teacherId: true,
                rating: true,
                ratingCount: true,
            },
        })
        : [];
    const ratingMap = new Map();
    lessons.forEach((lesson) => {
        const current = ratingMap.get(lesson.teacherId) ?? { weighted: 0, count: 0 };
        const count = lesson.ratingCount ?? 0;
        const weighted = (lesson.rating ?? 0) * count;
        ratingMap.set(lesson.teacherId, {
            weighted: current.weighted + weighted,
            count: current.count + count,
        });
    });
    const classIds = Array.from(new Set(teachers
        .flatMap((teacher) => teacher.timetableEntries)
        .map((entry) => entry.classId)));
    const enrollments = classIds.length
        ? await prisma.studentClass.findMany({
            where: {
                classId: { in: classIds },
                status: "APPROVED",
            },
            select: {
                classId: true,
            },
        })
        : [];
    const classStudentMap = new Map();
    enrollments.forEach((item) => {
        classStudentMap.set(item.classId, (classStudentMap.get(item.classId) ?? 0) + 1);
    });
    const avatarBgs = ["#EEF0FD", "#F5F3FF", "#FFFBEB", "#F0FDF9", "#FFF1F2", "#EFF6FF"];
    const avatarColors = ["#6366F1", "#8B5CF6", "#F59E0B", "#14B8A6", "#F43F5E", "#3B82F6"];
    return teachers.map((teacher, index) => {
        const uniqueClassIds = Array.from(new Set(teacher.timetableEntries.map((entry) => entry.classId)));
        const studentsCount = uniqueClassIds.reduce((sum, classId) => sum + (classStudentMap.get(classId) ?? 0), 0);
        const subjectFrequency = new Map();
        teacher.timetableEntries.forEach((entry) => {
            const subject = entry.subject.name;
            subjectFrequency.set(subject, (subjectFrequency.get(subject) ?? 0) + 1);
        });
        const topSubject = Array.from(subjectFrequency.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "General";
        const ratingData = ratingMap.get(teacher.id);
        const rating = ratingData && ratingData.count > 0
            ? Math.round((ratingData.weighted / ratingData.count) * 10) / 10
            : 0;
        const latestSession = teacher.sessions[0]?.createdAt;
        let status = "inactive";
        let lastActivity = "No sessions";
        if (latestSession) {
            const diffHours = (Date.now() - latestSession.getTime()) / 3600000;
            if (diffHours <= 6) {
                status = "active";
            }
            else if (diffHours <= 24) {
                status = "away";
            }
            else {
                status = "inactive";
            }
            lastActivity = toTimeAgo(latestSession);
        }
        const years = Math.max(1, Math.round((Date.now() - teacher.createdAt.getTime()) / (365 * 24 * 3600000)));
        return {
            id: teacher.id,
            name: teacher.fullName,
            subject: topSubject,
            classes: uniqueClassIds.length,
            students: studentsCount,
            rating,
            status,
            email: teacher.email,
            phone: teacher.profile?.phone ?? null,
            avatar: initials(teacher.fullName),
            avatarBg: avatarBgs[index % avatarBgs.length],
            avatarColor: avatarColors[index % avatarColors.length],
            experience: `${years} yr${years === 1 ? "" : "s"}`,
            lastActivity,
            schoolId: teacher.schoolId ?? null,
            profile: {
                phone: teacher.profile?.phone ?? null,
                avatarUrl: teacher.profile?.avatarUrl ?? null,
                bio: teacher.profile?.bio ?? null,
            },
            createdAt: teacher.createdAt.toISOString(),
        };
    });
};
const mapAlertTypeLabel = (alertType) => {
    if (alertType === "LOW_ENGAGEMENT") {
        return "Engagement";
    }
    if (alertType === "LONG_SILENCE") {
        return "Silence";
    }
    if (alertType === "TEACHER_DOMINATING") {
        return "Talk Balance";
    }
    if (alertType === "SESSION_MISSED") {
        return "Missed";
    }
    if (alertType === "SESSION_STARTED") {
        return "Session";
    }
    if (alertType === "SESSION_ENDED") {
        return "Session";
    }
    if (alertType === "RECORDING_RECEIVED") {
        return "Recording";
    }
    if (alertType === "PROCESSING_COMPLETE") {
        return "Processing";
    }
    return "General";
};
const mapSeverityToPriority = (severity) => {
    if (severity === "CRITICAL") {
        return "high";
    }
    if (severity === "WARNING") {
        return "medium";
    }
    return "low";
};
const loadAlertRows = async (schoolId, take = 80) => {
    const alerts = await prisma.sessionAlert.findMany({
        where: schoolId
            ? {
                session: getSessionScope(schoolId),
            }
            : undefined,
        select: {
            id: true,
            alertType: true,
            message: true,
            severity: true,
            isRead: true,
            createdAt: true,
            session: {
                select: {
                    class: {
                        select: {
                            name: true,
                        },
                    },
                    subject: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        take,
    });
    return alerts.map((alert) => ({
        id: alert.id,
        title: alert.message,
        desc: `${mapAlertTypeLabel(alert.alertType)} alert in ${alert.session.class?.name ?? "Classroom"}`,
        type: mapAlertTypeLabel(alert.alertType),
        room: alert.session.class?.name ?? alert.session.subject?.name ?? "General",
        time: toTimeAgo(alert.createdAt),
        priority: mapSeverityToPriority(alert.severity),
        status: alert.isRead ? "resolved" : "open",
    }));
};
const loadCompletedSessions = async (schoolId, take = 120) => {
    return prisma.session.findMany({
        where: {
            ...getSessionScope(schoolId),
            status: "COMPLETED",
        },
        select: {
            id: true,
            actualStart: true,
            createdAt: true,
            engagementScore: true,
            teacherRatio: true,
            studentRatio: true,
            durationMinutes: true,
            silenceCount: true,
            class: {
                select: {
                    name: true,
                },
            },
            subject: {
                select: {
                    name: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        take,
    });
};
const buildWeeklyTrend = (sessions) => {
    const today = startOfToday();
    const buckets = new Map();
    for (let i = 6; i >= 0; i -= 1) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        buckets.set(toDateKey(date), {
            label: shortDayNames[date.getDay()],
            engagement: [],
            attention: [],
        });
    }
    sessions.forEach((session) => {
        const date = session.actualStart ?? session.createdAt;
        const key = toDateKey(date);
        const bucket = buckets.get(key);
        if (!bucket) {
            return;
        }
        const engagement = clamp(Math.round(session.engagementScore ?? 0), 0, 100);
        const attention = session.studentRatio !== null && session.studentRatio !== undefined
            ? toPercentRatio(session.studentRatio)
            : clamp(100 - toPercentRatio(session.teacherRatio, 50), 0, 100);
        bucket.engagement.push(engagement);
        bucket.attention.push(attention);
    });
    return Array.from(buckets.values()).map((bucket) => ({
        day: bucket.label,
        engagement: average(bucket.engagement),
        attention: average(bucket.attention),
        attendance: clamp(Math.round((average(bucket.engagement) + average(bucket.attention)) / 2), 0, 100),
    }));
};
const buildEnvironmentTrend = (sessions) => {
    return sessions
        .slice(0, 8)
        .reverse()
        .map((session) => {
        const baseTime = session.actualStart ?? session.createdAt;
        const hour = String(baseTime.getHours()).padStart(2, "0");
        const minutes = String(baseTime.getMinutes()).padStart(2, "0");
        const engagement = clamp(session.engagementScore ?? 70, 0, 100);
        const silenceCount = session.silenceCount ?? 0;
        return {
            time: `${hour}:${minutes}`,
            noise: clamp(Math.round(38 + silenceCount * 3 + (100 - engagement) * 0.25), 35, 90),
            co2: 0,
            light: 0,
        };
    });
};
const computeEnvironmentSnapshot = (latestSession, activeSessions) => {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const dayRatio = minutes / 1440;
    const daylight = Math.max(0, Math.sin(Math.PI * dayRatio));
    const pulse = Math.sin(Date.now() / 180000);
    const engagement = clamp(latestSession?.engagementScore ?? 72, 30, 100);
    const silenceCount = latestSession?.silenceCount ?? 1;
    const noise = clamp(Math.round(38 + (100 - engagement) * 0.25 + silenceCount * 2 + activeSessions * 3 + pulse * 4), 35, 90);
    const co2Base = 550 + activeSessions * 140 + Math.round(120 * (1 - daylight));
    const co2 = clamp(Math.round(co2Base + pulse * 35), 450, 1500);
    const lightBase = 25 + daylight * 65 + activeSessions * 2;
    const light = clamp(Math.round(lightBase + pulse * 3), 15, 100);
    return {
        noise,
        co2,
        light,
        updatedAt: now.toISOString(),
    };
};
const buildAttentionByClass = (sessions) => {
    const grouped = new Map();
    sessions.forEach((session) => {
        const className = session.class?.name ?? "Unassigned";
        const attention = session.studentRatio !== null && session.studentRatio !== undefined
            ? toPercentRatio(session.studentRatio)
            : clamp(100 - toPercentRatio(session.teacherRatio, 50), 0, 100);
        const score = average([attention, clamp(session.engagementScore ?? 0, 0, 100)]);
        if (!grouped.has(className)) {
            grouped.set(className, []);
        }
        grouped.get(className).push(score);
    });
    return Array.from(grouped.entries())
        .map(([name, values]) => ({ class: name, score: average(values) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);
};
const getSchoolDisplayName = async (schoolId) => {
    if (!schoolId) {
        return "All Schools";
    }
    const school = await prisma.school.findUnique({
        where: { id: schoolId },
        select: { name: true },
    });
    return school?.name ?? "School";
};
export const getDashboard = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const today = startOfToday();
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        const [currentUser, schoolName, totalStudents, activeClasses, teachers, alertsToday, previousWeekStudents, previousWeekTeachers, completedSessions, teacherRows, alertRows, studentRows, activeSessionsCount,] = await Promise.all([
            prisma.user.findUnique({
                where: { id: req.user.id },
                select: { fullName: true },
            }),
            getSchoolDisplayName(schoolId),
            prisma.user.count({
                where: {
                    role: "STUDENT",
                    ...getUserScope(schoolId),
                },
            }),
            prisma.class.count({
                where: getUserScope(schoolId),
            }),
            prisma.user.count({
                where: {
                    role: "TEACHER",
                    ...getUserScope(schoolId),
                },
            }),
            prisma.sessionAlert.count({
                where: {
                    createdAt: { gte: today },
                    ...(schoolId
                        ? {
                            session: getSessionScope(schoolId),
                        }
                        : {}),
                },
            }),
            prisma.user.count({
                where: {
                    role: "STUDENT",
                    ...getUserScope(schoolId),
                    createdAt: { lt: weekAgo },
                },
            }),
            prisma.user.count({
                where: {
                    role: "TEACHER",
                    ...getUserScope(schoolId),
                    createdAt: { lt: weekAgo },
                },
            }),
            loadCompletedSessions(schoolId, 150),
            loadTeacherRows(schoolId),
            loadAlertRows(schoolId, 10),
            loadStudentRows(schoolId),
            prisma.session.count({
                where: {
                    ...getSessionScope(schoolId),
                    status: { in: ["RECORDING", "WAITING_UPLOAD", "PROCESSING"] },
                },
            }),
        ]);
        const weeklyTrend = buildWeeklyTrend(completedSessions);
        const environmentTrend = buildEnvironmentTrend(completedSessions);
        const latestSession = completedSessions[0] ?? null;
        const environmentSnapshot = computeEnvironmentSnapshot(latestSession, activeSessionsCount);
        const attentionByClass = buildAttentionByClass(completedSessions);
        const totalStudentsTrend = previousWeekStudents > 0
            ? Math.round(((totalStudents - previousWeekStudents) / previousWeekStudents) * 100)
            : totalStudents > 0
                ? 100
                : 0;
        const teachersTrend = previousWeekTeachers > 0
            ? Math.round(((teachers - previousWeekTeachers) / previousWeekTeachers) * 100)
            : teachers > 0
                ? 100
                : 0;
        const unresolvedAlerts = alertRows.filter((alert) => alert.status === "open").length;
        const avgEngagement = average(completedSessions.map((session) => session.engagementScore ?? 0));
        const avgAttention = average(completedSessions.map((session) => session.studentRatio !== null && session.studentRatio !== undefined
            ? toPercentRatio(session.studentRatio)
            : clamp(100 - toPercentRatio(session.teacherRatio, 50), 0, 100)));
        const needsAttention = studentRows
            .filter((student) => student.status !== "active")
            .sort((a, b) => a.engagement - b.engagement)
            .slice(0, 4)
            .map((student) => ({
            name: student.name,
            class: student.className,
            flag: student.flag ?? "Needs intervention",
            avatar: student.avatar,
            avatarBg: student.avatarBg,
            avatarColor: student.avatarColor,
        }));
        const bestDay = weeklyTrend.slice().sort((a, b) => b.engagement - a.engagement)[0]?.day ?? "N/A";
        const sessionDurations = completedSessions
            .map((session) => session.durationMinutes ?? 0)
            .filter((value) => value > 0);
        const longestSilenceByHour = new Map();
        completedSessions.forEach((session) => {
            const sourceDate = session.actualStart ?? session.createdAt;
            const hour = sourceDate.getHours();
            const silence = session.silenceCount ?? 0;
            longestSilenceByHour.set(hour, (longestSilenceByHour.get(hour) ?? 0) + silence);
        });
        const peakHour = Array.from(longestSilenceByHour.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
        const peakWindow = peakHour === undefined
            ? "N/A"
            : `${String(peakHour).padStart(2, "0")}:00 - ${String((peakHour + 1) % 24).padStart(2, "0")}:00`;
        const todayWarningAlerts = alertRows.filter((alert) => alert.priority === "high" || alert.priority === "medium").length;
        const behavioralPatterns = [
            { label: "Peak distraction window", value: peakWindow, icon: "⏰" },
            { label: "Highest engagement day", value: bestDay, icon: "📈" },
            {
                label: "Avg. attention span",
                value: `${average(sessionDurations)} min`,
                icon: "🧠",
            },
            {
                label: "Noise-linked drops",
                value: `${todayWarningAlerts} events today`,
                icon: "🔊",
            },
        ];
        const interventions = needsAttention.slice(0, 3).map((student, index) => {
            const statuses = ["active", "pending", "done"];
            return {
                student: student.name,
                type: index === 0
                    ? "Focus mode follow-up"
                    : index === 1
                        ? "Guardian outreach"
                        : "Engagement review",
                status: statuses[index] ?? "active",
                date: index === 0 ? "Today" : index === 1 ? "Yesterday" : "This week",
            };
        });
        res.json({
            greeting: {
                adminName: currentUser?.fullName ?? "Administrator",
                dateLabel: new Intl.DateTimeFormat("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                }).format(new Date()),
                schoolName,
                alertsCount: unresolvedAlerts,
            },
            summary: {
                totalStudents,
                activeClasses,
                alertsToday,
                teachersActive: teachers,
                totalStudentsTrend,
                activeClassesTrend: Math.max(0, activeClasses),
                alertsTrend: unresolvedAlerts,
                teachersTrend,
                avgEngagement,
                avgAttention,
            },
            analytics: {
                engagementTrend: weeklyTrend,
                environmentTrend,
                environmentSnapshot,
                attentionByClass,
            },
            teachers: teacherRows.slice(0, 8),
            alerts: alertRows,
            support: {
                needsAttention,
                behavioralPatterns,
                interventions,
            },
        });
    }
    catch (error) {
        console.error("getDashboard(admin) error:", error);
        res.status(500).json({ message: "Failed to load admin dashboard" });
    }
};
export const getStudents = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const rows = await loadStudentRows(schoolId);
        const total = rows.length;
        const active = rows.filter((row) => row.status === "active").length;
        const atRisk = rows.filter((row) => row.status === "risk").length;
        const flagged = rows.filter((row) => row.status === "flagged").length;
        res.json({
            stats: {
                total,
                active,
                atRisk,
                flagged,
            },
            students: rows,
        });
    }
    catch (error) {
        console.error("getStudents(admin) error:", error);
        res.status(500).json({ message: "Failed to load admin students" });
    }
};
export const getStudentDetail = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const studentId = req.params.studentId;
        const student = await prisma.user.findFirst({
            where: {
                id: studentId,
                role: "STUDENT",
                ...getUserScope(schoolId),
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                dateOfBirth: true,
                createdAt: true,
                profile: {
                    select: {
                        phone: true,
                        avatarUrl: true,
                        bio: true,
                    },
                },
                enrollment: {
                    select: {
                        status: true,
                        seatNumber: true,
                        class: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                lessonProgress: {
                    select: {
                        progressPercent: true,
                        isCompleted: true,
                        xpEarned: true,
                        updatedAt: true,
                    },
                    orderBy: {
                        updatedAt: "desc",
                    },
                    take: 20,
                },
            },
        });
        if (!student) {
            res.status(404).json({ message: "Student not found." });
            return;
        }
        const totalProgressEntries = student.lessonProgress.length;
        const completedLessons = student.lessonProgress.filter((item) => item.isCompleted).length;
        const averageProgress = average(student.lessonProgress.map((item) => item.progressPercent ?? 0));
        const totalXp = student.lessonProgress.reduce((sum, item) => sum + (item.xpEarned ?? 0), 0);
        res.json({
            id: student.id,
            fullName: student.fullName,
            email: student.email,
            age: toAge(student.dateOfBirth),
            dateOfBirth: student.dateOfBirth,
            createdAt: student.createdAt,
            profile: {
                phone: student.profile?.phone ?? null,
                avatarUrl: student.profile?.avatarUrl ?? null,
                bio: student.profile?.bio ?? null,
            },
            enrollment: {
                status: student.enrollment?.status ?? null,
                seatNumber: student.enrollment?.seatNumber ?? null,
                class: student.enrollment?.class ?? null,
            },
            learning: {
                averageProgress,
                totalXp,
                completedLessons,
                trackedLessons: totalProgressEntries,
            },
        });
    }
    catch (error) {
        console.error("getStudentDetail(admin) error:", error);
        res.status(500).json({ message: "Failed to load student detail" });
    }
};
export const getTeachers = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const [rows, classesToday] = await Promise.all([
            loadTeacherRows(schoolId),
            prisma.timetable.count({
                where: {
                    ...(schoolId
                        ? {
                            class: {
                                schoolId,
                            },
                        }
                        : {}),
                    day: dayNames[new Date().getDay()],
                },
            }),
        ]);
        const avgRating = rows.length > 0
            ? Math.round((rows.reduce((sum, row) => sum + row.rating, 0) / rows.length) * 10) / 10
            : 0;
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const newThisMonth = await prisma.user.count({
            where: {
                role: "TEACHER",
                ...getUserScope(schoolId),
                createdAt: { gte: monthStart },
            },
        });
        res.json({
            stats: {
                totalTeachers: rows.length,
                classesToday,
                avgRating,
                newThisMonth,
            },
            teachers: rows,
        });
    }
    catch (error) {
        console.error("getTeachers(admin) error:", error);
        res.status(500).json({ message: "Failed to load admin teachers" });
    }
};
export const getTeacherDetail = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const teacherId = req.params.teacherId;
        const teacher = await prisma.user.findFirst({
            where: {
                id: teacherId,
                role: "TEACHER",
                ...getUserScope(schoolId),
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                schoolId: true,
                createdAt: true,
                profile: {
                    select: {
                        phone: true,
                        avatarUrl: true,
                        bio: true,
                    },
                },
                timetableEntries: {
                    select: {
                        id: true,
                        day: true,
                        startTime: true,
                        endTime: true,
                        class: {
                            select: {
                                id: true,
                                name: true,
                                _count: {
                                    select: {
                                        students: true,
                                    },
                                },
                            },
                        },
                        subject: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
                sessions: {
                    select: {
                        id: true,
                        status: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                    take: 50,
                },
            },
        });
        if (!teacher) {
            res.status(404).json({ message: "Teacher not found." });
            return;
        }
        const mappedTimetable = teacher.timetableEntries.map((entry) => ({
            id: entry.id,
            day: toTitleCaseDay(entry.day),
            startTime: toTimeOnly(entry.startTime),
            endTime: toTimeOnly(entry.endTime),
            class: {
                id: entry.class.id,
                name: entry.class.name,
                studentsCount: entry.class._count.students,
            },
            subject: entry.subject,
        }));
        const uniqueClassIds = new Set(teacher.timetableEntries.map((entry) => entry.class.id));
        res.json({
            id: teacher.id,
            fullName: teacher.fullName,
            email: teacher.email,
            schoolId: teacher.schoolId,
            createdAt: teacher.createdAt,
            profile: {
                phone: teacher.profile?.phone ?? null,
                avatarUrl: teacher.profile?.avatarUrl ?? null,
                bio: teacher.profile?.bio ?? null,
            },
            summary: {
                classesCount: uniqueClassIds.size,
                timetableEntriesCount: teacher.timetableEntries.length,
                sessionsCount: teacher.sessions.length,
            },
            timetable: mappedTimetable,
            recentSessions: teacher.sessions,
        });
    }
    catch (error) {
        console.error("getTeacherDetail(admin) error:", error);
        res.status(500).json({ message: "Failed to load teacher detail" });
    }
};
export const getAnalytics = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const teacherIds = schoolId
            ? (await prisma.user.findMany({
                where: {
                    role: "TEACHER",
                    schoolId,
                },
                select: {
                    id: true,
                },
            })).map((teacher) => teacher.id)
            : null;
        const [sessions, studentRows, progressRows, lessons] = await Promise.all([
            loadCompletedSessions(schoolId, 200),
            loadStudentRows(schoolId),
            prisma.studentLessonProgress.findMany({
                where: schoolId
                    ? {
                        student: {
                            schoolId,
                        },
                    }
                    : undefined,
                select: {
                    createdAt: true,
                    isCompleted: true,
                },
            }),
            prisma.lesson.findMany({
                where: schoolId
                    ? {
                        teacherId: { in: teacherIds ?? [] },
                    }
                    : undefined,
                select: {
                    completionRate: true,
                    subject: {
                        select: {
                            name: true,
                        },
                    },
                },
            }),
        ]);
        const weeklyData = buildWeeklyTrend(sessions);
        const avgEngagement = average(sessions.map((session) => session.engagementScore ?? 0));
        const avgAttention = average(sessions.map((session) => session.studentRatio !== null && session.studentRatio !== undefined
            ? toPercentRatio(session.studentRatio)
            : clamp(100 - toPercentRatio(session.teacherRatio, 50), 0, 100)));
        const avgAttendance = studentRows.length
            ? Math.round(studentRows.reduce((sum, row) => sum + row.attendance, 0) / studentRows.length)
            : 0;
        const interventions = studentRows.filter((row) => row.status !== "active").length;
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthlyAttendance = [];
        for (let i = 6; i >= 0; i -= 1) {
            const date = new Date(monthStart);
            date.setMonth(monthStart.getMonth() - i);
            const key = toMonthKey(date);
            const label = new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);
            const monthItems = progressRows.filter((item) => toMonthKey(item.createdAt) === key);
            const total = monthItems.length;
            const completed = monthItems.filter((item) => item.isCompleted).length;
            monthlyAttendance.push({
                month: label,
                rate: total > 0 ? Math.round((completed / total) * 100) : 0,
            });
        }
        const subjectMap = new Map();
        lessons.forEach((lesson) => {
            const subject = lesson.subject?.name ?? "General";
            if (!subjectMap.has(subject)) {
                subjectMap.set(subject, []);
            }
            subjectMap.get(subject).push(clamp(Math.round(lesson.completionRate ?? 0), 0, 100));
        });
        const subjectEngagement = Array.from(subjectMap.entries())
            .map(([subject, values]) => ({
            subject,
            score: average(values),
        }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
        const riskDistribution = [
            {
                name: "Active",
                value: studentRows.filter((row) => row.status === "active").length,
                color: "#6366F1",
            },
            {
                name: "At Risk",
                value: studentRows.filter((row) => row.status === "risk").length,
                color: "#F59E0B",
            },
            {
                name: "Flagged",
                value: studentRows.filter((row) => row.status === "flagged").length,
                color: "#F43F5E",
            },
        ];
        res.json({
            kpis: {
                avgEngagement,
                avgAttendance,
                avgAttention,
                interventions,
            },
            weeklyData,
            monthlyAttendance,
            subjectEngagement,
            riskDistribution,
        });
    }
    catch (error) {
        console.error("getAnalytics(admin) error:", error);
        res.status(500).json({ message: "Failed to load analytics" });
    }
};
export const getAlerts = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const [alerts, totalAlerts, openAlerts, resolvedAlerts, acknowledged] = await Promise.all([
            loadAlertRows(schoolId, 100),
            prisma.sessionAlert.count({
                where: schoolId
                    ? {
                        session: getSessionScope(schoolId),
                    }
                    : undefined,
            }),
            prisma.sessionAlert.count({
                where: {
                    isRead: false,
                    ...(schoolId
                        ? {
                            session: getSessionScope(schoolId),
                        }
                        : {}),
                },
            }),
            prisma.sessionAlert.count({
                where: {
                    isRead: true,
                    ...(schoolId
                        ? {
                            session: getSessionScope(schoolId),
                        }
                        : {}),
                },
            }),
            prisma.sessionAlert.findMany({
                where: {
                    acknowledgedAt: { not: null },
                    ...(schoolId
                        ? {
                            session: getSessionScope(schoolId),
                        }
                        : {}),
                },
                select: {
                    createdAt: true,
                    acknowledgedAt: true,
                },
                take: 300,
            }),
        ]);
        const responseTimes = acknowledged
            .filter((item) => item.acknowledgedAt)
            .map((item) => {
            const end = item.acknowledgedAt;
            return Math.max(0, Math.round((end.getTime() - item.createdAt.getTime()) / 60000));
        });
        const avgResponseMin = average(responseTimes);
        res.json({
            stats: {
                totalAlerts,
                open: openAlerts,
                resolved: resolvedAlerts,
                avgResponseMin,
            },
            alerts,
        });
    }
    catch (error) {
        console.error("getAlerts(admin) error:", error);
        res.status(500).json({ message: "Failed to load alerts" });
    }
};
export const resolveAlert = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const alertId = req.params.alertId;
        const existing = await prisma.sessionAlert.findUnique({
            where: { id: alertId },
            select: {
                id: true,
                sessionId: true,
            },
        });
        if (!existing) {
            res.status(404).json({ message: "Alert not found" });
            return;
        }
        if (schoolId) {
            const scoped = await prisma.session.findFirst({
                where: {
                    id: existing.sessionId,
                    ...getSessionScope(schoolId),
                },
                select: { id: true },
            });
            if (!scoped) {
                res.status(404).json({ message: "Alert not found in your school scope" });
                return;
            }
        }
        const updated = await prisma.sessionAlert.update({
            where: { id: alertId },
            data: {
                isRead: true,
                acknowledgedAt: new Date(),
                acknowledgedBy: req.user.id,
            },
        });
        res.json({
            success: true,
            alert: updated,
        });
    }
    catch (error) {
        console.error("resolveAlert(admin) error:", error);
        res.status(500).json({ message: "Failed to resolve alert" });
    }
};
export const getReports = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const [students, teachers, sessions, alerts, lessons, prefs] = await Promise.all([
            prisma.user.count({
                where: {
                    role: "STUDENT",
                    ...getUserScope(schoolId),
                },
            }),
            prisma.user.count({
                where: {
                    role: "TEACHER",
                    ...getUserScope(schoolId),
                },
            }),
            prisma.session.count({
                where: getSessionScope(schoolId),
            }),
            prisma.sessionAlert.count({
                where: schoolId
                    ? {
                        session: getSessionScope(schoolId),
                    }
                    : undefined,
            }),
            prisma.lesson.count({
                where: schoolId
                    ? {
                        teacherId: {
                            in: (await prisma.user.findMany({
                                where: {
                                    role: "TEACHER",
                                    schoolId,
                                },
                                select: {
                                    id: true,
                                },
                            })).map((teacher) => teacher.id),
                        },
                    }
                    : undefined,
            }),
            prisma.notificationPreference.count({
                where: {
                    weeklyReports: true,
                    ...(schoolId
                        ? {
                            user: { schoolId },
                        }
                        : {}),
                },
            }),
        ]);
        const now = new Date();
        const dateLabel = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(now);
        const reportsGenerated = lessons + sessions;
        const availableReports = [
            {
                id: "student-progress",
                title: "Student Progress Report",
                desc: "Aggregated lesson completion, engagement and attendance per student.",
                lastGenerated: dateLabel,
                size: `${Math.max(1, Number((students * 0.01).toFixed(1)))} MB`,
                type: "PDF",
            },
            {
                id: "teacher-performance",
                title: "Teacher Performance Summary",
                desc: "Teacher activity, class coverage, and lesson quality trends.",
                lastGenerated: dateLabel,
                size: `${Math.max(1, Number((teachers * 0.02).toFixed(1)))} MB`,
                type: "PDF",
            },
            {
                id: "monthly-analytics",
                title: "Monthly Analytics Report",
                desc: "Weekly engagement, attendance, and attention analytics snapshot.",
                lastGenerated: dateLabel,
                size: `${Math.max(1, Number((sessions * 0.004).toFixed(1)))} MB`,
                type: "PDF",
            },
            {
                id: "alerts-log",
                title: "Alert & Incident Log",
                desc: "Full list of classroom alerts, severity and resolution status.",
                lastGenerated: dateLabel,
                size: `${Math.max(1, Number((alerts * 0.002).toFixed(1)))} MB`,
                type: "CSV",
            },
            {
                id: "attendance-summary",
                title: "Attendance Summary",
                desc: "Completion-based attendance indicators by class and student.",
                lastGenerated: dateLabel,
                size: `${Math.max(1, Number((students * 0.007).toFixed(1)))} MB`,
                type: "XLSX",
            },
        ];
        const inOneWeek = new Date(now);
        inOneWeek.setDate(now.getDate() + 7);
        const nextWeekLabel = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(inOneWeek);
        const nextMonth = new Date(now);
        nextMonth.setMonth(now.getMonth() + 1, 1);
        const nextMonthLabel = new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(nextMonth);
        const scheduledReports = [
            {
                title: "Weekly School Summary",
                schedule: "Every Monday · 07:00",
                nextRun: nextWeekLabel,
                status: prefs > 0 ? "active" : "paused",
            },
            {
                title: "Monthly Analytics Digest",
                schedule: "1st of each month · 08:00",
                nextRun: nextMonthLabel,
                status: "active",
            },
            {
                title: "At-Risk Student Alerts",
                schedule: "Daily · 16:00",
                nextRun: dateLabel,
                status: "active",
            },
        ];
        res.json({
            stats: {
                reportsGenerated,
                scheduledReports: scheduledReports.length,
                totalDownloads: reportsGenerated * 2,
                lastExportLabel: availableReports[0]?.title ?? "No exports",
            },
            availableReports,
            scheduledReports,
        });
    }
    catch (error) {
        console.error("getReports(admin) error:", error);
        res.status(500).json({ message: "Failed to load reports" });
    }
};
export const getSessionHistory = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const queryTeacherId = typeof req.query.teacherId === "string" ? req.query.teacherId : undefined;
        const queryStatus = typeof req.query.status === "string" ? req.query.status.toUpperCase() : undefined;
        const allowedStatuses = new Set(["PENDING", "RECORDING", "WAITING_UPLOAD", "PROCESSING", "COMPLETED", "FAILED"]);
        const limitRaw = Number(req.query.limit);
        const limit = Number.isFinite(limitRaw) ? Math.max(1, Math.min(200, Math.floor(limitRaw))) : 50;
        if (queryStatus && !allowedStatuses.has(queryStatus)) {
            res.status(400).json({ message: "Invalid status filter." });
            return;
        }
        if (queryTeacherId) {
            const teacher = await prisma.user.findFirst({
                where: {
                    id: queryTeacherId,
                    role: "TEACHER",
                    ...(schoolId ? { schoolId } : {}),
                },
                select: { id: true },
            });
            if (!teacher) {
                res.status(404).json({ message: "Teacher not found in your scope." });
                return;
            }
        }
        const sessions = await prisma.session.findMany({
            where: {
                ...getSessionScope(schoolId),
                ...(queryTeacherId ? { teacherId: queryTeacherId } : {}),
                ...(queryStatus
                    ? {
                        status: queryStatus,
                    }
                    : {}),
            },
            select: {
                id: true,
                status: true,
                startType: true,
                createdAt: true,
                actualStart: true,
                actualEnd: true,
                durationMinutes: true,
                engagementScore: true,
                engagementBand: true,
                teacherRatio: true,
                studentRatio: true,
                lessonPdfPath: true,
                advicePdfPath: true,
                sessionJsonPath: true,
                transcriptText: true,
                errorMessage: true,
                class: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                subject: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                teacher: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
                _count: {
                    select: {
                        alerts: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            take: limit,
        });
        const summary = {
            total: sessions.length,
            recording: sessions.filter((session) => session.status === "RECORDING").length,
            processing: sessions.filter((session) => session.status === "PROCESSING").length,
            waitingUpload: sessions.filter((session) => session.status === "WAITING_UPLOAD").length,
            completed: sessions.filter((session) => session.status === "COMPLETED").length,
            failed: sessions.filter((session) => session.status === "FAILED").length,
            withPdf: sessions.filter((session) => Boolean(session.lessonPdfPath || session.advicePdfPath)).length,
            averageEngagement: average(sessions
                .map((session) => session.engagementScore ?? 0)
                .filter((score) => Number.isFinite(score))),
        };
        res.json({ summary, sessions });
    }
    catch (error) {
        console.error("getSessionHistory(admin) error:", error);
        res.status(500).json({ message: "Failed to load session history" });
    }
};
export const getSessionDetail = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const sessionId = req.params.sessionId;
        const session = await prisma.session.findUnique({
            where: { id: sessionId },
            include: {
                class: { select: { id: true, name: true, schoolId: true } },
                subject: { select: { id: true, name: true } },
                teacher: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        schoolId: true,
                    },
                },
                timetable: {
                    select: {
                        id: true,
                        day: true,
                        startTime: true,
                        endTime: true,
                    },
                },
                recording: true,
                lessonSummary: true,
                teacherAdvice: true,
                lesson: {
                    include: {
                        chapters: {
                            orderBy: { chapterNumber: "asc" },
                        },
                    },
                },
                alerts: {
                    orderBy: { createdAt: "desc" },
                    take: 100,
                },
            },
        });
        if (!session) {
            res.status(404).json({ message: "Session not found." });
            return;
        }
        if (schoolId) {
            const inScope = session.teacher.schoolId === schoolId || session.class?.schoolId === schoolId;
            if (!inScope) {
                res.status(404).json({ message: "Session not found in your school scope." });
                return;
            }
        }
        const normalizedTimetable = session.timetable
            ? {
                id: session.timetable.id,
                day: toTitleCaseDay(session.timetable.day),
                startTime: toTimeOnly(session.timetable.startTime),
                endTime: toTimeOnly(session.timetable.endTime),
            }
            : null;
        res.json({
            ...session,
            timetable: normalizedTimetable,
        });
    }
    catch (error) {
        console.error("getSessionDetail(admin) error:", error);
        res.status(500).json({ message: "Failed to load session detail" });
    }
};
export const startSessionAsAdmin = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const body = req.body;
        const teacher = await prisma.user.findFirst({
            where: {
                id: body.teacherId,
                role: "TEACHER",
                ...(schoolId ? { schoolId } : {}),
            },
            select: {
                id: true,
                schoolId: true,
            },
        });
        if (!teacher) {
            res.status(404).json({ message: "Teacher not found in your scope." });
            return;
        }
        if (body.timetableId) {
            const timetable = await prisma.timetable.findUnique({
                where: { id: body.timetableId },
                select: {
                    id: true,
                    teacherId: true,
                    class: { select: { schoolId: true } },
                },
            });
            if (!timetable || timetable.teacherId !== teacher.id) {
                res.status(400).json({ message: "Timetable entry does not belong to the selected teacher." });
                return;
            }
            if (schoolId && timetable.class.schoolId !== schoolId) {
                res.status(403).json({ message: "Timetable entry is outside your school scope." });
                return;
            }
        }
        if (body.classId) {
            const cls = await prisma.class.findFirst({
                where: {
                    id: body.classId,
                    ...(schoolId ? { schoolId } : {}),
                },
                select: { id: true },
            });
            if (!cls) {
                res.status(404).json({ message: "Class not found in your scope." });
                return;
            }
        }
        if (body.subjectId && schoolId) {
            const subject = await prisma.subject.findFirst({
                where: {
                    id: body.subjectId,
                    schoolId,
                },
                select: { id: true },
            });
            if (!subject) {
                res.status(404).json({ message: "Subject not found in your school scope." });
                return;
            }
        }
        const hasActiveSession = await prisma.session.findFirst({
            where: {
                teacherId: teacher.id,
                status: {
                    in: ["RECORDING", "WAITING_UPLOAD", "PROCESSING"],
                },
            },
            select: { id: true },
        });
        if (hasActiveSession) {
            res.status(409).json({ message: "Teacher already has an active session." });
            return;
        }
        const session = await prisma.session.create({
            data: {
                teacherId: teacher.id,
                timetableId: body.timetableId ?? null,
                classId: body.classId ?? null,
                subjectId: body.subjectId ?? null,
                startType: body.autoStart ? "AUTO" : "MANUAL",
                status: "RECORDING",
                actualStart: new Date(),
            },
            select: {
                id: true,
                teacherId: true,
                status: true,
                startType: true,
                actualStart: true,
            },
        });
        const fastApiBase = resolveFastApiBaseUrl();
        let fastApiForwarded = true;
        let fastApiWarning = null;
        try {
            const response = await fetch(`${fastApiBase}/session/start`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: session.id,
                    professor_id: teacher.id,
                    timetable_id: body.timetableId,
                    class_id: body.classId,
                    subject_id: body.subjectId,
                    course_name: body.courseName,
                    room_id: body.roomId,
                    scheduled_duration_minutes: body.scheduledDurationMinutes,
                    auto_start: body.autoStart,
                }),
            });
            if (!response.ok) {
                fastApiForwarded = false;
                fastApiWarning = "Session started locally but FastAPI start endpoint returned an error.";
            }
        }
        catch {
            fastApiForwarded = false;
            fastApiWarning = "Session started locally but FastAPI could not be reached.";
        }
        await prisma.notification.create({
            data: {
                userId: teacher.id,
                type: "GENERAL",
                title: "Session Started by Administrator",
                message: "An administrator started a classroom session on your behalf.",
            },
        });
        res.status(201).json({
            success: true,
            session,
            fastApiForwarded,
            warning: fastApiWarning,
        });
    }
    catch (error) {
        console.error("startSessionAsAdmin error:", error);
        res.status(500).json({ message: "Failed to start session" });
    }
};
export const stopSessionAsAdmin = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const body = req.body;
        const session = await prisma.session.findUnique({
            where: { id: body.sessionId },
            include: {
                teacher: {
                    select: {
                        id: true,
                        schoolId: true,
                    },
                },
                class: {
                    select: {
                        schoolId: true,
                    },
                },
            },
        });
        if (!session) {
            res.status(404).json({ message: "Session not found." });
            return;
        }
        if (schoolId) {
            const inScope = session.teacher.schoolId === schoolId || session.class?.schoolId === schoolId;
            if (!inScope) {
                res.status(404).json({ message: "Session not found in your school scope." });
                return;
            }
        }
        const stoppableStatuses = new Set(["RECORDING", "WAITING_UPLOAD", "PROCESSING", "PENDING"]);
        if (!stoppableStatuses.has(session.status)) {
            res.status(400).json({ message: `Cannot stop a session in ${session.status} status.` });
            return;
        }
        const updated = await prisma.session.update({
            where: { id: session.id },
            data: {
                status: "WAITING_UPLOAD",
                actualEnd: new Date(),
                durationMinutes: session.actualStart
                    ? Math.max(0, Math.round((Date.now() - session.actualStart.getTime()) / 60000))
                    : session.durationMinutes,
            },
            select: {
                id: true,
                status: true,
                actualEnd: true,
                durationMinutes: true,
            },
        });
        const fastApiBase = resolveFastApiBaseUrl();
        let fastApiForwarded = true;
        let fastApiWarning = null;
        try {
            const response = await fetch(`${fastApiBase}/session/stop`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: session.id,
                    reason: body.reason || "admin_stop",
                }),
            });
            if (!response.ok) {
                fastApiForwarded = false;
                fastApiWarning = "Session stopped locally but FastAPI stop endpoint returned an error.";
            }
        }
        catch {
            fastApiForwarded = false;
            fastApiWarning = "Session stopped locally but FastAPI could not be reached.";
        }
        await prisma.notification.create({
            data: {
                userId: session.teacher.id,
                type: "GENERAL",
                title: "Session Stopped by Administrator",
                message: "An administrator stopped a classroom session on your behalf.",
            },
        });
        res.json({
            success: true,
            session: updated,
            fastApiForwarded,
            warning: fastApiWarning,
        });
    }
    catch (error) {
        console.error("stopSessionAsAdmin error:", error);
        res.status(500).json({ message: "Failed to stop session" });
    }
};
export const analyzeSessionAsAdmin = async (req, res) => {
    try {
        const schoolId = getScopeSchoolId(req);
        const sessionId = req.params.sessionId;
        const session = await prisma.session.findUnique({
            where: { id: sessionId },
            include: {
                teacher: { select: { schoolId: true } },
                class: { select: { schoolId: true } },
            },
        });
        if (!session) {
            res.status(404).json({ message: "Session not found." });
            return;
        }
        if (schoolId) {
            const inScope = session.teacher.schoolId === schoolId || session.class?.schoolId === schoolId;
            if (!inScope) {
                res.status(404).json({ message: "Session not found in your school scope." });
                return;
            }
        }
        const fastApiBase = resolveFastApiAnalyzeUrl();
        let analysisPayload = null;
        let warning = null;
        try {
            const response = await fetch(`${fastApiBase}/session/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: session.id,
                    session_json_path: session.sessionJsonPath ?? undefined,
                }),
            });
            if (!response.ok) {
                warning = "FastAPI analyze endpoint returned an error.";
            }
            else {
                analysisPayload = await response.json().catch(() => null);
            }
        }
        catch {
            warning = "FastAPI could not be reached for analysis.";
        }
        if (!analysisPayload?.analysis) {
            res.status(502).json({ message: "Analysis unavailable.", warning });
            return;
        }
        res.json({
            success: true,
            analysis: analysisPayload.analysis,
            warning,
        });
    }
    catch (error) {
        console.error("analyzeSessionAsAdmin error:", error);
        res.status(500).json({ message: "Failed to analyze session" });
    }
};
