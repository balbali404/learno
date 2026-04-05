// API Types based on API_DOCS.md

// ==================== Common Types ====================
export type UserRole = 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT' | 'GUARDIAN';
export type EnrollmentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type SessionStatus = 'RECORDING' | 'WAITING_UPLOAD' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type EngagementBand = 'LOW' | 'MEDIUM' | 'HIGH';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type LessonStatus = 'DRAFT' | 'APPROVED' | 'REJECTED';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

// ==================== User & Auth Types ====================
export interface UserProfile {
  avatarUrl?: string | null;
  phone?: string | null;
  bio?: string | null;
}

export interface School {
  id: string;
  name: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  dateOfBirth?: string;
  schoolId?: string | null;
  createdAt?: string;
  school?: School | null;
  profile?: UserProfile | null;
  age?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface ProfileUpdateRequest {
  fullName?: string;
  dateOfBirth?: string;
  avatarUrl?: string;
  phone?: string;
  bio?: string;
}

// ==================== School Management Types ====================
export interface Teacher {
  id: string;
  fullName: string;
  email: string;
  role: 'TEACHER';
  createdAt: string;
  profile?: UserProfile | null;
}

export interface Class {
  id: string;
  name: string;
  schoolId?: string;
  createdAt?: string;
  _count?: {
    students: number;
  };
}

export interface Subject {
  id: string;
  name: string;
  schoolId?: string;
  color?: string;
}

export interface Enrollment {
  id: string;
  status: EnrollmentStatus;
  seatNumber?: number;
  enrolledAt?: string;
  student?: {
    id: string;
    fullName: string;
    email: string;
    dateOfBirth?: string;
    profile?: UserProfile;
  };
  class?: Class;
}

export interface TimetableEntry {
  id: string;
  teacherId?: string;
  classId?: string;
  subjectId?: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  teacher?: { id: string; fullName: string };
  class?: Class;
  subject?: Subject;
  durationMinutes?: number;
}

// ==================== Teacher Dashboard Types ====================
export interface TeacherDashboardResponse {
  teacher: User;
  unreadNotifications: number;
  unreadMessages: number;
  nextSession?: TimetableEntry | null;
  totalClasses: number;
}

export interface TeacherClass {
  id: string;
  name: string;
  studentCount: number;
  subjects: string[];
  schedules: {
    day: DayOfWeek;
    startTime: string;
    endTime: string;
  }[];
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPreferences {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  sessionAlerts: boolean;
  weeklyReport: boolean;
}

// ==================== Guardian Types ====================
export interface GuardianStudent {
  id: string;
  fullName: string;
  email: string;
  dateOfBirth?: string;
  schoolId?: string;
  school?: School;
  enrollment?: {
    id: string;
    status: EnrollmentStatus;
    seatNumber?: number;
    class?: Class;
  };
  profile?: UserProfile;
}

export interface StudentProgress {
  xp: {
    totalXP: number;
    level: number;
  };
  recentLessons: {
    id: string;
    status: string;
    score?: number;
    lesson: {
      id: string;
      title: string;
      subject: { name: string };
    };
  }[];
  recentAchievements: {
    id: string;
    unlockedAt: string;
    achievement: {
      id: string;
      name: string;
      description: string;
      icon?: string;
      xpReward: number;
    };
  }[];
}

// ==================== Student Types ====================
export interface StudentXP {
  id: string;
  studentId: string;
  totalXP: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  dailyXPEarned: number;
  lastActivityDate?: string;
}

export interface LessonProgress {
  id: string;
  studentId?: string;
  lessonId: string;
  chaptersCompleted: number;
  progressPercent: number;
  xpEarned: number;
  timeSpentMin?: number;
  isCompleted: boolean;
  completedAt?: string;
  rating?: number;
  lesson?: {
    id: string;
    title: string;
    totalXP: number;
    totalDurationMin?: number;
    subjectColor?: string;
    subject?: Subject;
    chapters?: Chapter[];
  };
}

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  content?: string;
  summary?: string;
  durationMin?: number;
  readingTimeSec?: number;
  xpReward: number;
  keyInsight?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  status: LessonStatus;
  difficulty?: Difficulty;
  gradeLevel?: number;
  totalXP: number;
  totalDurationMin?: number;
  learningObjectives?: string[];
  keyVocabulary?: string[];
  subject?: Subject;
  session?: Session;
  chapters?: Chapter[];
  _count?: {
    progress: number;
  };
}

export interface StudentDashboardResponse {
  xp: StudentXP;
  recentProgress: LessonProgress[];
  newAchievements: {
    id: string;
    achievementId: string;
    isNew: boolean;
    achievement: Achievement;
  }[];
  availableLessonsCount: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
  xpReward: number;
  category?: string;
  isHidden?: boolean;
  sortOrder?: number;
  xpRequired?: number;
  lessonsRequired?: number;
  streakRequired?: number;
  unlocked?: boolean;
  unlockedAt?: string;
  isNew?: boolean;
}

// ==================== Learno AI Session Types ====================
export interface Session {
  id: string;
  teacherId: string;
  status: SessionStatus;
  startType?: 'AUTO' | 'MANUAL';
  actualStart?: string;
  actualEnd?: string;
  scheduledDurationMinutes?: number;
  durationMinutes?: number;
  engagementScore?: number;
  engagementBand?: EngagementBand;
  teacherRatio?: number;
  studentRatio?: number;
  teacherMinutes?: number;
  studentMinutes?: number;
  silenceCount?: number;
  longestSilenceSec?: number;
  totalSilenceSec?: number;
  transcriptText?: string;
  class?: Class;
  subject?: Subject;
  timetable?: TimetableEntry;
  recording?: {
    id: string;
    filePath?: string;
  };
  lessonSummary?: {
    id: string;
    title: string;
    summary: string;
    fullContent?: string;
    wordCount?: number;
    estimatedReadMinutes?: number;
  };
  teacherAdvice?: {
    id: string;
    overallScore: number;
    overallFeedback: string;
    recommendations: string[];
  };
  alerts?: SessionAlert[];
  _count?: {
    alerts: number;
  };
}

export interface SessionAlert {
  id: string;
  sessionId?: string;
  alertType: string;
  message: string;
  severity: AlertSeverity;
  data?: Record<string, unknown>;
  createdAt: string;
}

export interface StartSessionRequest {
  timetableId?: string;
  classId: string;
  subjectId: string;
  courseName?: string;
  roomId?: string;
  scheduledDurationMinutes?: number;
  autoStart?: boolean;
}

// ==================== Messages Types ====================
export interface Conversation {
  id: string;
  otherUser: {
    id: string;
    fullName: string;
    role: UserRole;
    profile?: UserProfile;
  };
  lastMessage?: Message;
  lastMessageAt?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  createdAt: string;
}

// ==================== Admin Dashboard Types ====================
export interface AdminDashboardStats {
  totalStudents: number;
  totalTeachers: number;
  activeClasses: number;
  pendingEnrollments: number;
  alertsToday: number;
  teachersActive: number;
}

export interface SchoolAnalytics {
  engagementTrend: {
    date: string;
    engagement: number;
    attention: number;
  }[];
  attentionByClass: {
    className: string;
    attention: number;
  }[];
  environmentMetrics: {
    noise: number;
    co2: number;
    light: number;
    temperature: number;
  };
}

// ==================== WebSocket Event Types ====================
export interface WSTeacherEvent {
  type: 'connected' | 'upcoming_session' | 'auto_start_alert' | 'auto_start_countdown' |
        'session_auto_started' | 'auto_start_failed' | 'auto_stop_alert' | 'auto_stop_countdown' |
        'session_auto_stopped' | 'session_extended' | 'active_session';
  data?: {
    countdown?: number;
    session_id?: string;
    timetable_id?: string;
    class_name?: string;
    subject_name?: string;
    minutes?: number;
    message?: string;
  };
}

export interface WSSessionEvent {
  type: 'session_state' | 'progress' | 'alert' | 'status' | 'error';
  data?: {
    progress?: number;
    status?: string;
    message?: string;
    alert?: SessionAlert;
    error?: string;
  };
}

// ==================== API Response Wrappers ====================
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}
