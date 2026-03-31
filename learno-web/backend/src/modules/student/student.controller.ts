import { Request, Response } from "express";
import prisma from "../../config/prisma.js";
import { io } from "../../core/socket.js";
import {
  type GetLessonsQuery,
  type ApproveLessonInput,
  type RejectLessonInput,
  type StartLessonInput,
  type CompleteChapterInput,
  type RateLessonInput,
} from "./student.validators.js";

// ═════════════════════════════════════════════════════
// LESSON MANAGEMENT (Teacher actions)
// ═════════════════════════════════════════════════════

/**
 * Get all lessons (for teachers: includes drafts; for students: only approved)
 */
export const getLessons = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const query = req.query as GetLessonsQuery;

    const where: any = {};

    // Students can only see APPROVED lessons
    if (userRole === "STUDENT") {
      where.status = "APPROVED";
      where.isPublished = true;
    } else if (userRole === "TEACHER") {
      // Teachers see their own lessons (any status)
      where.teacherId = userId;
      if (query.status) {
        where.status = query.status;
      }
    }

    if (query.subjectId) {
      where.subjectId = query.subjectId;
    }
    if (query.difficulty) {
      where.difficulty = query.difficulty;
    }

    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [lessons, total] = await Promise.all([
      prisma.lesson.findMany({
        where,
        include: {
          subject: { select: { id: true, name: true, color: true } },
          chapters: {
            select: { id: true, chapterNumber: true, title: true, xpReward: true },
            orderBy: { chapterNumber: "asc" },
          },
          _count: { select: { progress: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.lesson.count({ where }),
    ]);

    res.json({
      lessons,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("getLessons error:", error);
    res.status(500).json({ message: "Failed to fetch lessons" });
  }
};

/**
 * Get draft lessons awaiting teacher approval
 */
export const getDraftLessons = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;

    const lessons = await prisma.lesson.findMany({
      where: {
        teacherId,
        status: "DRAFT",
      },
      include: {
        subject: { select: { id: true, name: true, color: true } },
        session: { select: { id: true, actualStart: true, actualEnd: true } },
        chapters: {
          select: { id: true, chapterNumber: true, title: true, xpReward: true, summary: true },
          orderBy: { chapterNumber: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(lessons);
  } catch (error) {
    console.error("getDraftLessons error:", error);
    res.status(500).json({ message: "Failed to fetch draft lessons" });
  }
};

/**
 * Get a single lesson with full details
 */
export const getLessonDetail = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const lessonId = req.params.lessonId;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        subject: { select: { id: true, name: true, color: true } },
        session: { select: { id: true, actualStart: true, actualEnd: true, transcriptText: true } },
        chapters: {
          orderBy: { chapterNumber: "asc" },
        },
      },
    });

    if (!lesson) {
      res.status(404).json({ message: "Lesson not found" });
      return;
    }

    // Students can only view approved lessons
    if (userRole === "STUDENT" && lesson.status !== "APPROVED") {
      res.status(403).json({ message: "Lesson not available" });
      return;
    }

    // Teachers can only view their own lessons
    if (userRole === "TEACHER" && lesson.teacherId !== userId) {
      res.status(403).json({ message: "Access denied" });
      return;
    }

    res.json(lesson);
  } catch (error) {
    console.error("getLessonDetail error:", error);
    res.status(500).json({ message: "Failed to fetch lesson detail" });
  }
};

/**
 * Approve a draft lesson (Teacher only)
 */
export const approveLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const body = req.body as ApproveLessonInput;

    const lesson = await prisma.lesson.findUnique({
      where: { id: body.lessonId },
    });

    if (!lesson) {
      res.status(404).json({ message: "Lesson not found" });
      return;
    }

    if (lesson.teacherId !== teacherId) {
      res.status(403).json({ message: "You can only approve your own lessons" });
      return;
    }

    if (lesson.status !== "DRAFT") {
      res.status(400).json({ message: "Only draft lessons can be approved" });
      return;
    }

    const updatedLesson = await prisma.lesson.update({
      where: { id: body.lessonId },
      data: {
        status: "APPROVED",
        approvedBy: teacherId,
        approvedAt: new Date(),
        isPublished: true,
      },
      include: {
        subject: { select: { id: true, name: true } },
        chapters: { select: { id: true, title: true } },
      },
    });

    // Notify via Socket.IO
    io?.to(`teacher:${teacherId}`).emit("lesson:approved", {
      lessonId: updatedLesson.id,
      title: updatedLesson.title,
    });

    res.json({
      success: true,
      message: "Lesson approved and published",
      lesson: updatedLesson,
    });
  } catch (error) {
    console.error("approveLesson error:", error);
    res.status(500).json({ message: "Failed to approve lesson" });
  }
};

/**
 * Reject a draft lesson (Teacher only)
 */
export const rejectLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const teacherId = req.user!.id;
    const body = req.body as RejectLessonInput;

    const lesson = await prisma.lesson.findUnique({
      where: { id: body.lessonId },
    });

    if (!lesson) {
      res.status(404).json({ message: "Lesson not found" });
      return;
    }

    if (lesson.teacherId !== teacherId) {
      res.status(403).json({ message: "You can only reject your own lessons" });
      return;
    }

    if (lesson.status !== "DRAFT") {
      res.status(400).json({ message: "Only draft lessons can be rejected" });
      return;
    }

    const updatedLesson = await prisma.lesson.update({
      where: { id: body.lessonId },
      data: {
        status: "REJECTED",
        rejectionReason: body.reason,
        isPublished: false,
      },
    });

    res.json({
      success: true,
      message: "Lesson rejected",
      lesson: updatedLesson,
    });
  } catch (error) {
    console.error("rejectLesson error:", error);
    res.status(500).json({ message: "Failed to reject lesson" });
  }
};

// ═════════════════════════════════════════════════════
// STUDENT PROGRESS & XP
// ═════════════════════════════════════════════════════

/**
 * Get student's XP, level, and streak info
 */
export const getStudentXP = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;

    let studentXP = await prisma.studentXP.findUnique({
      where: { studentId },
    });

    // Create if not exists
    if (!studentXP) {
      studentXP = await prisma.studentXP.create({
        data: { studentId },
      });
    }

    res.json(studentXP);
  } catch (error) {
    console.error("getStudentXP error:", error);
    res.status(500).json({ message: "Failed to fetch student XP" });
  }
};

/**
 * Get student's lesson progress
 */
export const getStudentProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;

    const progress = await prisma.studentLessonProgress.findMany({
      where: { studentId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            totalXP: true,
            totalDurationMin: true,
            subject: { select: { name: true, color: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    res.json(progress);
  } catch (error) {
    console.error("getStudentProgress error:", error);
    res.status(500).json({ message: "Failed to fetch student progress" });
  }
};

/**
 * Start a lesson (creates progress record)
 */
export const startLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const body = req.body as StartLessonInput;

    // Check lesson exists and is approved
    const lesson = await prisma.lesson.findUnique({
      where: { id: body.lessonId },
      include: { chapters: { orderBy: { chapterNumber: "asc" } } },
    });

    if (!lesson || lesson.status !== "APPROVED") {
      res.status(404).json({ message: "Lesson not available" });
      return;
    }

    // Upsert progress
    const progress = await prisma.studentLessonProgress.upsert({
      where: {
        studentId_lessonId: { studentId, lessonId: body.lessonId },
      },
      create: {
        studentId,
        lessonId: body.lessonId,
        lastAccessedAt: new Date(),
      },
      update: {
        lastAccessedAt: new Date(),
      },
    });

    // Update lesson enrollment count
    await prisma.lesson.update({
      where: { id: body.lessonId },
      data: { studentsEnrolled: { increment: progress.createdAt === progress.updatedAt ? 1 : 0 } },
    });

    res.json({
      success: true,
      progress,
      chapters: lesson.chapters,
    });
  } catch (error) {
    console.error("startLesson error:", error);
    res.status(500).json({ message: "Failed to start lesson" });
  }
};

/**
 * Complete a chapter and earn XP
 */
export const completeChapter = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const body = req.body as CompleteChapterInput;

    // Get chapter with lesson info
    const chapter = await prisma.chapter.findUnique({
      where: { id: body.chapterId },
      include: {
        lesson: {
          include: { chapters: { select: { id: true } } },
        },
      },
    });

    if (!chapter) {
      res.status(404).json({ message: "Chapter not found" });
      return;
    }

    // Check chapter is not already completed
    const existingProgress = await prisma.studentChapterProgress.findUnique({
      where: {
        studentId_chapterId: { studentId, chapterId: body.chapterId },
      },
    });

    if (existingProgress?.status === "COMPLETED") {
      res.json({
        success: true,
        message: "Chapter already completed",
        xpEarned: 0,
      });
      return;
    }

    const xpEarned = chapter.xpReward;

    // Update chapter progress
    await prisma.studentChapterProgress.upsert({
      where: {
        studentId_chapterId: { studentId, chapterId: body.chapterId },
      },
      create: {
        studentId,
        chapterId: body.chapterId,
        status: "COMPLETED",
        xpEarned,
        timeSpentMin: body.timeSpentMin,
        startedAt: new Date(),
        completedAt: new Date(),
      },
      update: {
        status: "COMPLETED",
        xpEarned,
        timeSpentMin: { increment: body.timeSpentMin },
        completedAt: new Date(),
      },
    });

    // Update lesson progress
    const completedChapters = await prisma.studentChapterProgress.count({
      where: {
        studentId,
        chapter: { lessonId: chapter.lessonId },
        status: "COMPLETED",
      },
    });

    const totalChapters = chapter.lesson.chapters.length;
    const progressPercent = Math.round((completedChapters / totalChapters) * 100);
    const isLessonCompleted = completedChapters >= totalChapters;

    await prisma.studentLessonProgress.update({
      where: {
        studentId_lessonId: { studentId, lessonId: chapter.lessonId },
      },
      data: {
        chaptersCompleted: completedChapters,
        progressPercent,
        xpEarned: { increment: xpEarned },
        timeSpentMin: { increment: body.timeSpentMin },
        isCompleted: isLessonCompleted,
        completedAt: isLessonCompleted ? new Date() : undefined,
      },
    });

    // Update student total XP
    const updatedXP = await prisma.studentXP.upsert({
      where: { studentId },
      create: {
        studentId,
        totalXP: xpEarned,
        dailyXPEarned: xpEarned,
        lastActivityDate: new Date(),
      },
      update: {
        totalXP: { increment: xpEarned },
        dailyXPEarned: { increment: xpEarned },
        lastActivityDate: new Date(),
      },
    });

    // Check for achievements
    const newAchievements = await checkAndUnlockAchievements(studentId, updatedXP.totalXP);

    // Update lesson completion rate
    if (isLessonCompleted) {
      const completedCount = await prisma.studentLessonProgress.count({
        where: { lessonId: chapter.lessonId, isCompleted: true },
      });
      const enrolledCount = await prisma.studentLessonProgress.count({
        where: { lessonId: chapter.lessonId },
      });
      
      await prisma.lesson.update({
        where: { id: chapter.lessonId },
        data: {
          completionRate: enrolledCount > 0 ? (completedCount / enrolledCount) * 100 : 0,
        },
      });
    }

    // Emit XP update via Socket
    io?.to(`user:${studentId}`).emit("xp:earned", {
      xpEarned,
      totalXP: updatedXP.totalXP,
      chapterId: body.chapterId,
      lessonCompleted: isLessonCompleted,
      newAchievements,
    });

    res.json({
      success: true,
      xpEarned,
      totalXP: updatedXP.totalXP,
      progressPercent,
      lessonCompleted: isLessonCompleted,
      newAchievements,
    });
  } catch (error) {
    console.error("completeChapter error:", error);
    res.status(500).json({ message: "Failed to complete chapter" });
  }
};

/**
 * Rate a completed lesson
 */
export const rateLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const body = req.body as RateLessonInput;

    // Check student has completed the lesson
    const progress = await prisma.studentLessonProgress.findUnique({
      where: {
        studentId_lessonId: { studentId, lessonId: body.lessonId },
      },
    });

    if (!progress) {
      res.status(400).json({ message: "You must start the lesson before rating" });
      return;
    }

    // Update rating
    await prisma.studentLessonProgress.update({
      where: {
        studentId_lessonId: { studentId, lessonId: body.lessonId },
      },
      data: {
        rating: body.rating,
        ratedAt: new Date(),
      },
    });

    // Recalculate lesson average rating
    const ratings = await prisma.studentLessonProgress.aggregate({
      where: { lessonId: body.lessonId, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.lesson.update({
      where: { id: body.lessonId },
      data: {
        rating: ratings._avg.rating || 0,
        ratingCount: ratings._count.rating,
      },
    });

    res.json({
      success: true,
      message: "Rating submitted",
    });
  } catch (error) {
    console.error("rateLesson error:", error);
    res.status(500).json({ message: "Failed to rate lesson" });
  }
};

// ═════════════════════════════════════════════════════
// ACHIEVEMENTS
// ═════════════════════════════════════════════════════

/**
 * Get all achievements with student's unlock status
 */
export const getAchievements = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;

    const achievements = await prisma.achievement.findMany({
      where: { isHidden: false },
      include: {
        studentAchievements: {
          where: { studentId },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const formatted = achievements.map((ach) => ({
      ...ach,
      unlocked: ach.studentAchievements.length > 0,
      unlockedAt: ach.studentAchievements[0]?.unlockedAt ?? null,
      isNew: ach.studentAchievements[0]?.isNew ?? false,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("getAchievements error:", error);
    res.status(500).json({ message: "Failed to fetch achievements" });
  }
};

/**
 * Get student's unlocked achievements
 */
export const getStudentAchievements = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;

    const achievements = await prisma.studentAchievement.findMany({
      where: { studentId },
      include: {
        achievement: true,
      },
      orderBy: { unlockedAt: "desc" },
    });

    res.json(achievements);
  } catch (error) {
    console.error("getStudentAchievements error:", error);
    res.status(500).json({ message: "Failed to fetch student achievements" });
  }
};

/**
 * Mark achievement as seen (remove "new" badge)
 */
export const markAchievementSeen = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;
    const achievementId = req.params.achievementId;

    await prisma.studentAchievement.updateMany({
      where: { studentId, achievementId },
      data: { isNew: false },
    });

    res.json({ success: true });
  } catch (error) {
    console.error("markAchievementSeen error:", error);
    res.status(500).json({ message: "Failed to mark achievement seen" });
  }
};

// ═════════════════════════════════════════════════════
// DASHBOARD
// ═════════════════════════════════════════════════════

/**
 * Get student dashboard data (XP, progress, recent lessons)
 */
export const getStudentDashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = req.user!.id;

    const [studentXP, recentProgress, newAchievements, availableLessons] = await Promise.all([
      // Get or create XP record
      prisma.studentXP.upsert({
        where: { studentId },
        create: { studentId },
        update: {},
      }),
      // Recent lesson progress
      prisma.studentLessonProgress.findMany({
        where: { studentId },
        include: {
          lesson: {
            select: {
              id: true,
              title: true,
              totalXP: true,
              subjectColor: true,
              subject: { select: { name: true, color: true } },
              chapters: { select: { id: true } },
            },
          },
        },
        orderBy: { lastAccessedAt: "desc" },
        take: 5,
      }),
      // New (unseen) achievements
      prisma.studentAchievement.findMany({
        where: { studentId, isNew: true },
        include: { achievement: true },
      }),
      // Available lessons count
      prisma.lesson.count({
        where: { status: "APPROVED", isPublished: true },
      }),
    ]);

    res.json({
      xp: studentXP,
      recentProgress,
      newAchievements,
      availableLessonsCount: availableLessons,
    });
  } catch (error) {
    console.error("getStudentDashboard error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard" });
  }
};

// ═════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═════════════════════════════════════════════════════

/**
 * Check and unlock achievements based on current progress
 */
async function checkAndUnlockAchievements(
  studentId: string,
  totalXP: number
): Promise<Array<{ id: string; name: string; xpReward: number }>> {
  const newlyUnlocked: Array<{ id: string; name: string; xpReward: number }> = [];

  // Get all achievements not yet unlocked by this student
  const eligibleAchievements = await prisma.achievement.findMany({
    where: {
      studentAchievements: {
        none: { studentId },
      },
    },
  });

  // Get student stats
  const [lessonsCompleted, currentStreak] = await Promise.all([
    prisma.studentLessonProgress.count({
      where: { studentId, isCompleted: true },
    }),
    prisma.studentXP.findUnique({
      where: { studentId },
      select: { currentStreak: true },
    }),
  ]);

  for (const achievement of eligibleAchievements) {
    let shouldUnlock = false;

    // Check XP milestone
    if (achievement.xpRequired && totalXP >= achievement.xpRequired) {
      shouldUnlock = true;
    }

    // Check lessons completed
    if (achievement.lessonsRequired && lessonsCompleted >= achievement.lessonsRequired) {
      shouldUnlock = true;
    }

    // Check streak
    if (
      achievement.streakRequired &&
      currentStreak?.currentStreak &&
      currentStreak.currentStreak >= achievement.streakRequired
    ) {
      shouldUnlock = true;
    }

    if (shouldUnlock) {
      await prisma.studentAchievement.create({
        data: {
          studentId,
          achievementId: achievement.id,
          xpAwarded: achievement.xpReward,
          isNew: true,
        },
      });

      // Award XP for the achievement
      await prisma.studentXP.update({
        where: { studentId },
        data: { totalXP: { increment: achievement.xpReward } },
      });

      newlyUnlocked.push({
        id: achievement.id,
        name: achievement.name,
        xpReward: achievement.xpReward,
      });
    }
  }

  return newlyUnlocked;
}
