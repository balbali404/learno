export type Role =
  | "SUPER_ADMIN"
  | "SCHOOL_ADMIN"
  | "TEACHER"
  | "STUDENT"
  | "GUARDIAN";

export type EnrollmentStatus = "PENDING" | "APPROVED" | "REJECTED";

export type LessonStatus = "DRAFT" | "APPROVED" | "REJECTED" | "ARCHIVED";

export type SessionStatus =
  | "PENDING"
  | "RECORDING"
  | "WAITING_UPLOAD"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED";

export interface UserProfile {
  avatarUrl: string | null;
  phone?: string | null;
  bio?: string | null;
}

export interface BasicUser {
  id: string;
  fullName: string;
  email?: string;
  role: Role;
  schoolId?: string | null;
  profile?: UserProfile | null;
}

export interface ClassRef {
  id: string;
  name: string;
}

export interface SubjectRef {
  id: string;
  name: string;
  color?: string;
}

export interface TimetableEntry {
  id: string;
  teacherId?: string;
  classId: string;
  subjectId: string;
  day: string;
  startTime: string;
  endTime: string;
  class?: ClassRef;
  subject?: SubjectRef;
}

export interface TeacherDashboard {
  teacher: BasicUser | null;
  unreadNotifications: number;
  unreadMessages: number;
  nextSession: TimetableEntry | null;
  totalClasses: number;
}

export interface TeacherClassSummary {
  id: string;
  name: string;
  studentCount: number;
  subjects: string[];
  schedules: Array<{ day: string; startTime: string; endTime: string }>;
}

export interface TeacherStudentEnrollment {
  id: string;
  status?: EnrollmentStatus;
  seatNumber?: number | null;
  student: BasicUser;
  class?: ClassRef;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationFeedResponse {
  notifications: NotificationItem[];
  unreadCount: number;
}

export interface TeacherSettings {
  id: string;
  userId: string;
  urgentAlerts: boolean;
  environmentWarnings: boolean;
  sessionSummaries: boolean;
  weeklyReports: boolean;
  soundAlerts: boolean;
}

export interface TeacherProfile extends BasicUser {
  createdAt?: string;
  school?: { id: string; name: string } | null;
  profile?: UserProfile | null;
}

export interface LearnoSession {
  id: string;
  teacherId: string;
  classId?: string | null;
  subjectId?: string | null;
  status: SessionStatus;
  startType?: string;
  actualStart?: string | null;
  actualEnd?: string | null;
  createdAt?: string;
  durationMinutes?: number | null;
  engagementScore?: number | null;
  engagementBand?: string | null;
  teacherRatio?: number | null;
  studentRatio?: number | null;
  teacherMinutes?: number | null;
  studentMinutes?: number | null;
  class?: ClassRef | null;
  subject?: SubjectRef | null;
  _count?: { alerts: number };
}

export interface SessionHistoryItem {
  id: string;
  status: SessionStatus;
  startType: string;
  createdAt: string;
  actualStart?: string | null;
  actualEnd?: string | null;
  durationMinutes?: number | null;
  engagementScore?: number | null;
  engagementBand?: string | null;
  teacherRatio?: number | null;
  studentRatio?: number | null;
  lessonPdfPath?: string | null;
  advicePdfPath?: string | null;
  sessionJsonPath?: string | null;
  transcriptText?: string | null;
  errorMessage?: string | null;
  class?: ClassRef | null;
  subject?: SubjectRef | null;
  teacher: {
    id: string;
    fullName: string;
    email: string;
  };
  _count?: {
    alerts: number;
  };
}

export interface SessionHistoryResponse {
  summary: {
    total: number;
    recording: number;
    processing: number;
    waitingUpload: number;
    completed: number;
    failed: number;
    withPdf: number;
    averageEngagement: number;
  };
  sessions: SessionHistoryItem[];
}

export interface LessonChapter {
  id: string;
  chapterNumber: number;
  title: string;
  summary?: string | null;
  content?: string;
  xpReward?: number;
  durationMin?: number;
  readingTimeSec?: number;
  keyInsight?: string | null;
  keyPoints?: unknown;
  createdAt?: string;
  updatedAt?: string;
}

export interface LessonItem {
  id: string;
  title: string;
  description?: string | null;
  status: LessonStatus;
  difficulty?: string;
  totalXP?: number;
  totalDurationMin?: number;
  rating?: number;
  ratingCount?: number;
  studentsEnrolled?: number;
  completionRate?: number;
  subjectColor?: string | null;
  createdAt?: string;
  approvedAt?: string | null;
  subject?: SubjectRef | null;
  session?: {
    id: string;
    class?: ClassRef | null;
    subject?: SubjectRef | null;
  } | null;
  chapters?: LessonChapter[];
  studentProgress?: {
    progressPercent?: number;
    chaptersCompleted?: number;
    isCompleted?: boolean;
    completedChapterIds?: string[];
  };
  learningObjectives?: string[];
  keyVocabulary?: Array<string | { term: string; definition?: string }>;
  pdfPath?: string | null;
  _count?: { progress?: number };
}

export interface StudentXP {
  id?: string;
  studentId?: string;
  totalXP: number;
  currentLevel?: number;
  level?: number;
  xpToNextLevel?: number;
  currentStreak?: number;
  longestStreak?: number;
  dailyXPEarned?: number;
  dailyLessonsDone?: number;
  lastActivityDate?: string | null;
}

export interface StudentLessonProgress {
  id: string;
  lessonId: string;
  chaptersCompleted: number;
  progressPercent: number;
  xpEarned: number;
  timeSpentMin?: number;
  lastAccessedAt?: string | null;
  isCompleted: boolean;
  completedAt?: string | null;
  rating?: number | null;
  createdAt?: string;
  updatedAt?: string;
  lesson?: LessonItem;
}

export interface ConversationItem {
  id: string;
  otherUser: BasicUser;
  lastMessage: MessageItem | null;
  lastMessageAt: string | null;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  status: "SENT" | "DELIVERED" | "READ";
  createdAt: string;
}

export interface ParticipantItem {
  id: string;
  fullName: string;
  role: Role;
  profile?: { avatarUrl: string | null };
  context?: {
    students: string[];
    classes: string[];
    subjects: string[];
  };
}

export interface GuardianStudent {
  id: string;
  fullName: string;
  email: string;
  dateOfBirth?: string | null;
  schoolId?: string | null;
  school?: { id: string; name: string } | null;
  enrollment?: {
    id: string;
    status: EnrollmentStatus;
    seatNumber?: number | null;
    class?: ClassRef | null;
  } | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiErrorShape {
  message?: string;
  error?: string;
  details?: unknown;
}
