import { Request, Response } from "express";
/**
 * Get all lessons (for teachers: includes drafts; for students: only approved)
 */
export declare const getLessons: (req: Request, res: Response) => Promise<void>;
/**
 * Get draft lessons awaiting teacher approval
 */
export declare const getDraftLessons: (req: Request, res: Response) => Promise<void>;
/**
 * Get a single lesson with full details
 */
export declare const getLessonDetail: (req: Request, res: Response) => Promise<void>;
/**
 * Approve a draft lesson (Teacher only)
 */
export declare const approveLesson: (req: Request, res: Response) => Promise<void>;
/**
 * Reject a draft lesson (Teacher only)
 */
export declare const rejectLesson: (req: Request, res: Response) => Promise<void>;
/**
 * Get student's XP, level, and streak info
 */
export declare const getStudentXP: (req: Request, res: Response) => Promise<void>;
/**
 * Get student's lesson progress
 */
export declare const getStudentProgress: (req: Request, res: Response) => Promise<void>;
/**
 * Start a lesson (creates progress record)
 */
export declare const startLesson: (req: Request, res: Response) => Promise<void>;
/**
 * Complete a chapter and earn XP
 */
export declare const completeChapter: (req: Request, res: Response) => Promise<void>;
/**
 * Rate a completed lesson
 */
export declare const rateLesson: (req: Request, res: Response) => Promise<void>;
/**
 * Get all achievements with student's unlock status
 */
export declare const getAchievements: (req: Request, res: Response) => Promise<void>;
/**
 * Get student's unlocked achievements
 */
export declare const getStudentAchievements: (req: Request, res: Response) => Promise<void>;
/**
 * Mark achievement as seen (remove "new" badge)
 */
export declare const markAchievementSeen: (req: Request, res: Response) => Promise<void>;
/**
 * Save XP from student brain challenge interactions
 */
export declare const completeBrainChallenge: (req: Request, res: Response) => Promise<void>;
/**
 * Get quiz-like performance stats from student's lesson progress
 */
export declare const getStudentQuizStats: (req: Request, res: Response) => Promise<void>;
/**
 * Get lesson engagement analytics derived from student study behavior
 */
export declare const getLessonEngagement: (req: Request, res: Response) => Promise<void>;
/**
 * Get student dashboard data (XP, progress, recent lessons)
 */
export declare const getStudentDashboard: (req: Request, res: Response) => Promise<void>;
export declare const getStudentProfile: (req: Request, res: Response) => Promise<void>;
export declare const getStudentSettings: (req: Request, res: Response) => Promise<void>;
export declare const updateStudentSettings: (req: Request, res: Response) => Promise<void>;
