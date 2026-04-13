import "dotenv/config";
import bcrypt from "bcrypt";
import { DEFAULT_NEURO_TEST_TEMPLATES } from "../src/modules/neuro/neuro.templates.js";

const XP_LEVEL_STEP = 120;

const IDS = {
  school: "test-school-1",
  class4A: "seed-class-4a",
  class2B: "seed-class-2b",
  class3C: "seed-class-3c",
  timetableTodayLive: "seed-timetable-today-live",
  timetableTodayLiveHistory: "seed-timetable-today-live-history",
  timetableMathMon: "seed-timetable-math-mon",
  timetableMathWed: "seed-timetable-math-wed",
  timetableMathFri: "seed-timetable-math-fri",
  timetableHistoryTue: "seed-timetable-history-tue",
  timetableHistoryThu: "seed-timetable-history-thu",
  timetableLangMon: "seed-timetable-lang-mon",
  timetableLangThu: "seed-timetable-lang-thu",
  lessonFractions: "seed-lesson-fractions",
  lessonReading: "seed-lesson-reading-support",
  lessonCalm: "seed-lesson-calm-study-routine",
} as const;

type NeuroConditionCode =
  | "ADHD"
  | "ASD"
  | "DYSLEXIA"
  | "DYSCALCULIA"
  | "ANXIETY"
  | "DEPRESSION"
  | "DEFAULT";

interface SeedStudent {
  fullName: string;
  email: string;
  dateOfBirth: string;
  classId: string;
  seatNumber: number;
  condition: NeuroConditionCode;
  confidence: number;
  notes: string;
  metrics: {
    totalXP: number;
    currentStreak: number;
    longestStreak: number;
    dailyXPEarned: number;
    dailyLessonsDone: number;
    averageEngagement: number;
    averageConcentration: number;
  };
  lessonProgress?: {
    lessonId: string;
    completedChapterNumbers: number[];
    progressPercent: number;
    rating?: number;
    totalTimeMin: number;
  };
  focusSession?: {
    challengeKey: string;
    source: "FOCUS_MODE" | "BRAIN_CHALLENGE" | "QUIZ";
    subject: string;
    xpEarned: number;
    durationSec: number;
    engagementScore: number;
    concentrationScore: number;
  };
  settings: {
    urgentAlerts: boolean;
    environmentWarnings: boolean;
    sessionSummaries: boolean;
    weeklyReports: boolean;
    soundAlerts: boolean;
  };
}

const STUDENT_SEEDS: SeedStudent[] = [
  {
    fullName: "Bart Simpson",
    email: "bart@simpsons.com",
    dateOfBirth: "2012-04-01",
    classId: IDS.class4A,
    seatNumber: 1,
    condition: "ADHD",
    confidence: 0.86,
    notes: "Seed profile for ADHD-oriented dashboard preview",
    metrics: {
      totalXP: 460,
      currentStreak: 3,
      longestStreak: 6,
      dailyXPEarned: 45,
      dailyLessonsDone: 1,
      averageEngagement: 58,
      averageConcentration: 51,
    },
    lessonProgress: {
      lessonId: IDS.lessonFractions,
      completedChapterNumbers: [1, 2],
      progressPercent: 67,
      rating: 4,
      totalTimeMin: 34,
    },
    focusSession: {
      challengeKey: "seed-focus-bart-1",
      source: "FOCUS_MODE",
      subject: "Mathematics",
      xpEarned: 28,
      durationSec: 980,
      engagementScore: 56,
      concentrationScore: 49,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: true,
      sessionSummaries: true,
      weeklyReports: true,
      soundAlerts: false,
    },
  },
  {
    fullName: "Lisa Simpson",
    email: "lisa@simpsons.com",
    dateOfBirth: "2013-05-09",
    classId: IDS.class2B,
    seatNumber: 1,
    condition: "DEFAULT",
    confidence: 0.7,
    notes: "Seed profile for neutral dashboard baseline",
    metrics: {
      totalXP: 780,
      currentStreak: 8,
      longestStreak: 11,
      dailyXPEarned: 72,
      dailyLessonsDone: 2,
      averageEngagement: 84,
      averageConcentration: 88,
    },
    lessonProgress: {
      lessonId: IDS.lessonCalm,
      completedChapterNumbers: [1, 2],
      progressPercent: 100,
      rating: 5,
      totalTimeMin: 42,
    },
    focusSession: {
      challengeKey: "seed-focus-lisa-1",
      source: "QUIZ",
      subject: "History",
      xpEarned: 40,
      durationSec: 860,
      engagementScore: 88,
      concentrationScore: 91,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: true,
      sessionSummaries: true,
      weeklyReports: true,
      soundAlerts: false,
    },
  },
  {
    fullName: "Maya Reed",
    email: "maya.dyslexia@student.learno.com",
    dateOfBirth: "2011-11-15",
    classId: IDS.class3C,
    seatNumber: 2,
    condition: "DYSLEXIA",
    confidence: 0.93,
    notes: "Seed profile for dyslexia dashboard readability preview",
    metrics: {
      totalXP: 610,
      currentStreak: 5,
      longestStreak: 9,
      dailyXPEarned: 50,
      dailyLessonsDone: 1,
      averageEngagement: 72,
      averageConcentration: 76,
    },
    lessonProgress: {
      lessonId: IDS.lessonReading,
      completedChapterNumbers: [1, 2, 3],
      progressPercent: 100,
      rating: 5,
      totalTimeMin: 47,
    },
    focusSession: {
      challengeKey: "seed-focus-maya-1",
      source: "BRAIN_CHALLENGE",
      subject: "Language Arts",
      xpEarned: 33,
      durationSec: 1020,
      engagementScore: 74,
      concentrationScore: 79,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: false,
      sessionSummaries: true,
      weeklyReports: true,
      soundAlerts: false,
    },
  },
  {
    fullName: "Noah Carter",
    email: "noah.anxiety@student.learno.com",
    dateOfBirth: "2012-08-22",
    classId: IDS.class3C,
    seatNumber: 3,
    condition: "ANXIETY",
    confidence: 0.89,
    notes: "Seed profile for anxiety-support dashboard preview",
    metrics: {
      totalXP: 340,
      currentStreak: 2,
      longestStreak: 4,
      dailyXPEarned: 22,
      dailyLessonsDone: 1,
      averageEngagement: 61,
      averageConcentration: 57,
    },
    lessonProgress: {
      lessonId: IDS.lessonCalm,
      completedChapterNumbers: [1],
      progressPercent: 50,
      rating: 4,
      totalTimeMin: 24,
    },
    focusSession: {
      challengeKey: "seed-focus-noah-1",
      source: "FOCUS_MODE",
      subject: "Wellbeing",
      xpEarned: 18,
      durationSec: 760,
      engagementScore: 60,
      concentrationScore: 55,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: true,
      sessionSummaries: true,
      weeklyReports: false,
      soundAlerts: false,
    },
  },
  {
    fullName: "Samir Farouk",
    email: "samir.asd@student.learno.com",
    dateOfBirth: "2011-03-27",
    classId: IDS.class4A,
    seatNumber: 2,
    condition: "ASD",
    confidence: 0.88,
    notes: "Seed profile for ASD calm-visual dashboard preview",
    metrics: {
      totalXP: 390,
      currentStreak: 4,
      longestStreak: 7,
      dailyXPEarned: 35,
      dailyLessonsDone: 1,
      averageEngagement: 64,
      averageConcentration: 68,
    },
    lessonProgress: {
      lessonId: IDS.lessonFractions,
      completedChapterNumbers: [1],
      progressPercent: 33,
      rating: 4,
      totalTimeMin: 20,
    },
    focusSession: {
      challengeKey: "seed-focus-samir-1",
      source: "FOCUS_MODE",
      subject: "Mathematics",
      xpEarned: 20,
      durationSec: 880,
      engagementScore: 66,
      concentrationScore: 70,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: false,
      sessionSummaries: true,
      weeklyReports: false,
      soundAlerts: false,
    },
  },
  {
    fullName: "Leila Nassar",
    email: "leila.dyscalculia@student.learno.com",
    dateOfBirth: "2012-01-19",
    classId: IDS.class4A,
    seatNumber: 3,
    condition: "DYSCALCULIA",
    confidence: 0.91,
    notes: "Seed profile for dyscalculia dashboard numeracy-support preview",
    metrics: {
      totalXP: 420,
      currentStreak: 3,
      longestStreak: 5,
      dailyXPEarned: 30,
      dailyLessonsDone: 1,
      averageEngagement: 63,
      averageConcentration: 60,
    },
    lessonProgress: {
      lessonId: IDS.lessonFractions,
      completedChapterNumbers: [1, 2],
      progressPercent: 67,
      rating: 4,
      totalTimeMin: 37,
    },
    focusSession: {
      challengeKey: "seed-focus-leila-1",
      source: "BRAIN_CHALLENGE",
      subject: "Mathematics",
      xpEarned: 24,
      durationSec: 900,
      engagementScore: 62,
      concentrationScore: 58,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: true,
      sessionSummaries: true,
      weeklyReports: false,
      soundAlerts: false,
    },
  },
  {
    fullName: "Omar Hassan",
    email: "omar.depression@student.learno.com",
    dateOfBirth: "2011-10-04",
    classId: IDS.class2B,
    seatNumber: 2,
    condition: "DEPRESSION",
    confidence: 0.87,
    notes: "Seed profile for depression-support dashboard warm-tone preview",
    metrics: {
      totalXP: 300,
      currentStreak: 2,
      longestStreak: 4,
      dailyXPEarned: 18,
      dailyLessonsDone: 1,
      averageEngagement: 54,
      averageConcentration: 56,
    },
    lessonProgress: {
      lessonId: IDS.lessonCalm,
      completedChapterNumbers: [1],
      progressPercent: 50,
      rating: 4,
      totalTimeMin: 22,
    },
    focusSession: {
      challengeKey: "seed-focus-omar-1",
      source: "FOCUS_MODE",
      subject: "Wellbeing",
      xpEarned: 16,
      durationSec: 740,
      engagementScore: 53,
      concentrationScore: 55,
    },
    settings: {
      urgentAlerts: true,
      environmentWarnings: true,
      sessionSummaries: true,
      weeklyReports: false,
      soundAlerts: false,
    },
  },
];

const NEURO_CONDITIONS: Array<{ code: NeuroConditionCode; label: string; description: string }> = [
  {
    code: "DEFAULT",
    label: "Default",
    description: "Neutral default profile until any diagnostic test result is recorded.",
  },
  {
    code: "ADHD",
    label: "ADHD",
    description: "Attention and executive-function support profile.",
  },
  {
    code: "ASD",
    label: "ASD",
    description: "Autism-support profile with sensory-friendly pacing and visuals.",
  },
  {
    code: "DYSLEXIA",
    label: "Dyslexia",
    description: "Reading-support profile.",
  },
  {
    code: "DYSCALCULIA",
    label: "Dyscalculia",
    description: "Numeracy-support profile.",
  },
  {
    code: "ANXIETY",
    label: "Anxiety",
    description: "Low-stimulation and reassurance-oriented profile.",
  },
  {
    code: "DEPRESSION",
    label: "Depression",
    description: "Warm-tone motivation and low-overload profile.",
  },
];

const getLevelFromXP = (totalXP: number): number => {
  return Math.max(1, Math.floor(totalXP / XP_LEVEL_STEP) + 1);
};

const getXPToNextLevel = (totalXP: number): number => {
  const currentLevel = getLevelFromXP(totalXP);
  const nextThreshold = currentLevel * XP_LEVEL_STEP;
  return Math.max(0, nextThreshold - totalXP);
};

const DAY_ORDER = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

type DayCode = (typeof DAY_ORDER)[number];

const getUtcDayCode = (value: Date): DayCode => {
  return DAY_ORDER[value.getUTCDay()];
};

const createUtcTimeFromMinutes = (totalMinutes: number): Date => {
  const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;
  return new Date(Date.UTC(1970, 0, 1, hours, minutes, 0));
};

const getTodayLiveWindow = (value: Date = new Date()) => {
  const currentMinutes = value.getUTCHours() * 60 + value.getUTCMinutes();
  return {
    day: getUtcDayCode(value),
    startTime: createUtcTimeFromMinutes(currentMinutes - 5),
    endTime: createUtcTimeFromMinutes(currentMinutes + 55),
  };
};

async function main() {
  const { default: prisma } = await import("../src/config/prisma.js");
  console.log("Seeding database with dashboard-focused sample data...");

  const passwordAdmin = await bcrypt.hash("Admin123!", 12);
  const passwordUser = await bcrypt.hash("Password123!", 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@learno.com" },
    update: { role: "SUPER_ADMIN", password: passwordAdmin },
    create: {
      email: "admin@learno.com",
      fullName: "Platform Admin",
      password: passwordAdmin,
      role: "SUPER_ADMIN",
    },
  });

  const school = await prisma.school.upsert({
    where: { id: IDS.school },
    update: { name: "Springfield High School" },
    create: {
      id: IDS.school,
      name: "Springfield High School",
    },
  });

  const schoolAdmin = await prisma.user.upsert({
    where: { email: "principal@springfield.edu" },
    update: {
      role: "SCHOOL_ADMIN",
      password: passwordAdmin,
      schoolId: school.id,
      fullName: "Principal Skinner",
    },
    create: {
      email: "principal@springfield.edu",
      fullName: "Principal Skinner",
      password: passwordAdmin,
      role: "SCHOOL_ADMIN",
      schoolId: school.id,
    },
  });

  const teacher1 = await prisma.user.upsert({
    where: { email: "edna@springfield.edu" },
    update: { role: "TEACHER", password: passwordUser, schoolId: school.id, fullName: "Edna Krabappel" },
    create: {
      email: "edna@springfield.edu",
      fullName: "Edna Krabappel",
      password: passwordUser,
      role: "TEACHER",
      schoolId: school.id,
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: "hoover@springfield.edu" },
    update: {
      role: "TEACHER",
      password: passwordUser,
      schoolId: school.id,
      fullName: "Elizabeth Hoover",
    },
    create: {
      email: "hoover@springfield.edu",
      fullName: "Elizabeth Hoover",
      password: passwordUser,
      role: "TEACHER",
      schoolId: school.id,
    },
  });

  const guardian = await prisma.user.upsert({
    where: { email: "homer@simpsons.com" },
    update: { role: "GUARDIAN", password: passwordUser, fullName: "Homer Simpson" },
    create: {
      email: "homer@simpsons.com",
      fullName: "Homer Simpson",
      password: passwordUser,
      role: "GUARDIAN",
    },
  });

  for (const condition of NEURO_CONDITIONS) {
    await prisma.neuroCondition.upsert({
      where: { code: condition.code },
      update: {
        label: condition.label,
        description: condition.description,
        isActive: true,
      },
      create: {
        code: condition.code,
        label: condition.label,
        description: condition.description,
      },
    });
  }

  for (const template of DEFAULT_NEURO_TEST_TEMPLATES) {
    await prisma.neuroTest.upsert({
      where: { key: template.key },
      update: {
        title: template.title,
        description: template.description,
        instructionText: template.instructionText,
        targetCondition: template.targetCondition,
        lifecycle: template.lifecycle,
        version: template.version,
        configJson: template.configJson,
        questionSetJson: template.questionSetJson,
        scoringJson: template.scoringJson,
        estimatedMin: template.estimatedMin,
      },
      create: {
        key: template.key,
        title: template.title,
        description: template.description,
        instructionText: template.instructionText,
        targetCondition: template.targetCondition,
        lifecycle: template.lifecycle,
        version: template.version,
        configJson: template.configJson,
        questionSetJson: template.questionSetJson,
        scoringJson: template.scoringJson,
        estimatedMin: template.estimatedMin,
      },
    });
  }

  const class4A = await prisma.class.upsert({
    where: { id: IDS.class4A },
    update: { name: "Class 4A", schoolId: school.id },
    create: { id: IDS.class4A, name: "Class 4A", schoolId: school.id },
  });

  const class2B = await prisma.class.upsert({
    where: { id: IDS.class2B },
    update: { name: "Class 2B", schoolId: school.id },
    create: { id: IDS.class2B, name: "Class 2B", schoolId: school.id },
  });

  const class3C = await prisma.class.upsert({
    where: { id: IDS.class3C },
    update: { name: "Class 3C Support", schoolId: school.id },
    create: { id: IDS.class3C, name: "Class 3C Support", schoolId: school.id },
  });

  const mathSubject = await prisma.subject.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Mathematics" } },
    update: { color: "#2DD4BF" },
    create: { schoolId: school.id, name: "Mathematics", color: "#2DD4BF" },
  });

  const historySubject = await prisma.subject.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "History" } },
    update: { color: "#F59E0B" },
    create: { schoolId: school.id, name: "History", color: "#F59E0B" },
  });

  const languageArtsSubject = await prisma.subject.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Language Arts" } },
    update: { color: "#60A5FA" },
    create: { schoolId: school.id, name: "Language Arts", color: "#60A5FA" },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableMathMon },
    update: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "MONDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
    create: {
      id: IDS.timetableMathMon,
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "MONDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableMathWed },
    update: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "WEDNESDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
    create: {
      id: IDS.timetableMathWed,
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "WEDNESDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableMathFri },
    update: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "FRIDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
    create: {
      id: IDS.timetableMathFri,
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "FRIDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableHistoryTue },
    update: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "TUESDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
    create: {
      id: IDS.timetableHistoryTue,
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "TUESDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableHistoryThu },
    update: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "THURSDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
    create: {
      id: IDS.timetableHistoryThu,
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "THURSDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableLangMon },
    update: {
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      day: "MONDAY",
      startTime: new Date("1970-01-01T11:00:00"),
      endTime: new Date("1970-01-01T12:00:00"),
    },
    create: {
      id: IDS.timetableLangMon,
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      day: "MONDAY",
      startTime: new Date("1970-01-01T11:00:00"),
      endTime: new Date("1970-01-01T12:00:00"),
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableLangThu },
    update: {
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      day: "THURSDAY",
      startTime: new Date("1970-01-01T11:00:00"),
      endTime: new Date("1970-01-01T12:00:00"),
    },
    create: {
      id: IDS.timetableLangThu,
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      day: "THURSDAY",
      startTime: new Date("1970-01-01T11:00:00"),
      endTime: new Date("1970-01-01T12:00:00"),
    },
  });

  const todayLiveWindow = getTodayLiveWindow();

  await prisma.timetable.upsert({
    where: { id: IDS.timetableTodayLive },
    update: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: todayLiveWindow.day,
      startTime: todayLiveWindow.startTime,
      endTime: todayLiveWindow.endTime,
    },
    create: {
      id: IDS.timetableTodayLive,
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: todayLiveWindow.day,
      startTime: todayLiveWindow.startTime,
      endTime: todayLiveWindow.endTime,
    },
  });

  await prisma.timetable.upsert({
    where: { id: IDS.timetableTodayLiveHistory },
    update: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: todayLiveWindow.day,
      startTime: todayLiveWindow.startTime,
      endTime: todayLiveWindow.endTime,
    },
    create: {
      id: IDS.timetableTodayLiveHistory,
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: todayLiveWindow.day,
      startTime: todayLiveWindow.startTime,
      endTime: todayLiveWindow.endTime,
    },
  });

  const lessonFractions = await prisma.lesson.upsert({
    where: { id: IDS.lessonFractions },
    update: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      title: "Fractions in Daily Life",
      description: "Foundational fractions lesson used in seed dashboard analytics.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 30,
      totalXP: 90,
      subjectColor: mathSubject.color,
    },
    create: {
      id: IDS.lessonFractions,
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      title: "Fractions in Daily Life",
      description: "Foundational fractions lesson used in seed dashboard analytics.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 30,
      totalXP: 90,
      subjectColor: mathSubject.color,
    },
  });

  const lessonReading = await prisma.lesson.upsert({
    where: { id: IDS.lessonReading },
    update: {
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      title: "Reading Strategies for Comprehension",
      description: "Reading-support lesson aligned with dyslexia-friendly workflow.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 36,
      totalXP: 75,
      subjectColor: languageArtsSubject.color,
    },
    create: {
      id: IDS.lessonReading,
      teacherId: teacher2.id,
      classId: class3C.id,
      subjectId: languageArtsSubject.id,
      title: "Reading Strategies for Comprehension",
      description: "Reading-support lesson aligned with dyslexia-friendly workflow.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 36,
      totalXP: 75,
      subjectColor: languageArtsSubject.color,
    },
  });

  const lessonCalm = await prisma.lesson.upsert({
    where: { id: IDS.lessonCalm },
    update: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      title: "Calm Study Routine",
      description: "Self-regulation and pacing lesson for low-overload study habits.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 24,
      totalXP: 70,
      subjectColor: historySubject.color,
    },
    create: {
      id: IDS.lessonCalm,
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      title: "Calm Study Routine",
      description: "Self-regulation and pacing lesson for low-overload study habits.",
      status: "APPROVED",
      isPublished: true,
      totalDurationMin: 24,
      totalXP: 70,
      subjectColor: historySubject.color,
    },
  });

  const lessonChapters = new Map<string, Array<{ id: string; chapterNumber: number; xpReward: number }>>();

  const fractionsChapters = await Promise.all([
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonFractions.id, chapterNumber: 1 } },
      update: {
        title: "Understanding Fractions",
        content: "What fractions are and how to read them.",
        durationMin: 10,
        xpReward: 30,
      },
      create: {
        lessonId: lessonFractions.id,
        chapterNumber: 1,
        title: "Understanding Fractions",
        content: "What fractions are and how to read them.",
        durationMin: 10,
        xpReward: 30,
      },
    }),
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonFractions.id, chapterNumber: 2 } },
      update: {
        title: "Equivalent Fractions",
        content: "Finding equivalent forms for the same value.",
        durationMin: 10,
        xpReward: 30,
      },
      create: {
        lessonId: lessonFractions.id,
        chapterNumber: 2,
        title: "Equivalent Fractions",
        content: "Finding equivalent forms for the same value.",
        durationMin: 10,
        xpReward: 30,
      },
    }),
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonFractions.id, chapterNumber: 3 } },
      update: {
        title: "Fractions in Real Tasks",
        content: "Applying fractions to daily situations and quick exercises.",
        durationMin: 10,
        xpReward: 30,
      },
      create: {
        lessonId: lessonFractions.id,
        chapterNumber: 3,
        title: "Fractions in Real Tasks",
        content: "Applying fractions to daily situations and quick exercises.",
        durationMin: 10,
        xpReward: 30,
      },
    }),
  ]);

  const readingChapters = await Promise.all([
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonReading.id, chapterNumber: 1 } },
      update: {
        title: "Preview Before Reading",
        content: "Use headings and key words to build context.",
        durationMin: 12,
        xpReward: 25,
      },
      create: {
        lessonId: lessonReading.id,
        chapterNumber: 1,
        title: "Preview Before Reading",
        content: "Use headings and key words to build context.",
        durationMin: 12,
        xpReward: 25,
      },
    }),
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonReading.id, chapterNumber: 2 } },
      update: {
        title: "Chunking Sentences",
        content: "Break long text into meaningful visual chunks.",
        durationMin: 12,
        xpReward: 25,
      },
      create: {
        lessonId: lessonReading.id,
        chapterNumber: 2,
        title: "Chunking Sentences",
        content: "Break long text into meaningful visual chunks.",
        durationMin: 12,
        xpReward: 25,
      },
    }),
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonReading.id, chapterNumber: 3 } },
      update: {
        title: "Summarize in Your Words",
        content: "Capture key ideas in short, personal summaries.",
        durationMin: 12,
        xpReward: 25,
      },
      create: {
        lessonId: lessonReading.id,
        chapterNumber: 3,
        title: "Summarize in Your Words",
        content: "Capture key ideas in short, personal summaries.",
        durationMin: 12,
        xpReward: 25,
      },
    }),
  ]);

  const calmChapters = await Promise.all([
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonCalm.id, chapterNumber: 1 } },
      update: {
        title: "Breathing and Setup",
        content: "Prepare your environment and breathing rhythm before study.",
        durationMin: 12,
        xpReward: 35,
      },
      create: {
        lessonId: lessonCalm.id,
        chapterNumber: 1,
        title: "Breathing and Setup",
        content: "Prepare your environment and breathing rhythm before study.",
        durationMin: 12,
        xpReward: 35,
      },
    }),
    prisma.chapter.upsert({
      where: { lessonId_chapterNumber: { lessonId: lessonCalm.id, chapterNumber: 2 } },
      update: {
        title: "Short Focus Cycles",
        content: "Use short cycles and breaks to keep stable attention.",
        durationMin: 12,
        xpReward: 35,
      },
      create: {
        lessonId: lessonCalm.id,
        chapterNumber: 2,
        title: "Short Focus Cycles",
        content: "Use short cycles and breaks to keep stable attention.",
        durationMin: 12,
        xpReward: 35,
      },
    }),
  ]);

  lessonChapters.set(lessonFractions.id, fractionsChapters.map((ch) => ({ id: ch.id, chapterNumber: ch.chapterNumber, xpReward: ch.xpReward })));
  lessonChapters.set(lessonReading.id, readingChapters.map((ch) => ({ id: ch.id, chapterNumber: ch.chapterNumber, xpReward: ch.xpReward })));
  lessonChapters.set(lessonCalm.id, calmChapters.map((ch) => ({ id: ch.id, chapterNumber: ch.chapterNumber, xpReward: ch.xpReward })));

  const students = new Map<string, { id: string; fullName: string; email: string }>();

  for (const seed of STUDENT_SEEDS) {
    const student = await prisma.user.upsert({
      where: { email: seed.email },
      update: {
        fullName: seed.fullName,
        password: passwordUser,
        role: "STUDENT",
        schoolId: school.id,
        dateOfBirth: new Date(seed.dateOfBirth),
      },
      create: {
        fullName: seed.fullName,
        email: seed.email,
        password: passwordUser,
        role: "STUDENT",
        schoolId: school.id,
        dateOfBirth: new Date(seed.dateOfBirth),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
      },
    });

    students.set(seed.email, student);

    await prisma.studentClass.upsert({
      where: { studentId: student.id },
      update: {
        classId: seed.classId,
        status: "APPROVED",
        seatNumber: seed.seatNumber,
      },
      create: {
        studentId: student.id,
        classId: seed.classId,
        status: "APPROVED",
        seatNumber: seed.seatNumber,
      },
    });

    await prisma.guardianStudent.upsert({
      where: {
        guardianId_studentId: {
          guardianId: guardian.id,
          studentId: student.id,
        },
      },
      update: {},
      create: {
        guardianId: guardian.id,
        studentId: student.id,
      },
    });

    await prisma.studentNeuroProfile.upsert({
      where: { studentId: student.id },
      update: {
        activeCondition: seed.condition,
        confidence: seed.confidence,
        sourceNotes: seed.notes,
        updatedByTeacherId: teacher1.id,
      },
      create: {
        studentId: student.id,
        activeCondition: seed.condition,
        confidence: seed.confidence,
        sourceNotes: seed.notes,
        updatedByTeacherId: teacher1.id,
      },
    });

    await prisma.notificationPreference.upsert({
      where: { userId: student.id },
      update: {
        urgentAlerts: seed.settings.urgentAlerts,
        environmentWarnings: seed.settings.environmentWarnings,
        sessionSummaries: seed.settings.sessionSummaries,
        weeklyReports: seed.settings.weeklyReports,
        soundAlerts: seed.settings.soundAlerts,
      },
      create: {
        userId: student.id,
        urgentAlerts: seed.settings.urgentAlerts,
        environmentWarnings: seed.settings.environmentWarnings,
        sessionSummaries: seed.settings.sessionSummaries,
        weeklyReports: seed.settings.weeklyReports,
        soundAlerts: seed.settings.soundAlerts,
      },
    });

    const level = getLevelFromXP(seed.metrics.totalXP);
    const xpToNextLevel = getXPToNextLevel(seed.metrics.totalXP);

    await prisma.studentXP.upsert({
      where: { studentId: student.id },
      update: {
        totalXP: seed.metrics.totalXP,
        currentLevel: level,
        xpToNextLevel,
        currentStreak: seed.metrics.currentStreak,
        longestStreak: seed.metrics.longestStreak,
        dailyXPEarned: seed.metrics.dailyXPEarned,
        dailyLessonsDone: seed.metrics.dailyLessonsDone,
        averageEngagement: seed.metrics.averageEngagement,
        averageConcentration: seed.metrics.averageConcentration,
        lastActivityDate: new Date(),
      },
      create: {
        studentId: student.id,
        totalXP: seed.metrics.totalXP,
        currentLevel: level,
        xpToNextLevel,
        currentStreak: seed.metrics.currentStreak,
        longestStreak: seed.metrics.longestStreak,
        dailyXPEarned: seed.metrics.dailyXPEarned,
        dailyLessonsDone: seed.metrics.dailyLessonsDone,
        averageEngagement: seed.metrics.averageEngagement,
        averageConcentration: seed.metrics.averageConcentration,
        lastActivityDate: new Date(),
      },
    });

    if (seed.lessonProgress) {
      const chapterRows = lessonChapters.get(seed.lessonProgress.lessonId) ?? [];
      const completedNumbers = new Set(seed.lessonProgress.completedChapterNumbers);

      const completedChapters = chapterRows.filter((row) => completedNumbers.has(row.chapterNumber));
      const completedCount = completedChapters.length;
      const xpEarned = completedChapters.reduce((sum, row) => sum + row.xpReward, 0);
      const isCompleted = completedCount >= chapterRows.length;
      const chapterTime = Math.max(1, Math.round(seed.lessonProgress.totalTimeMin / Math.max(1, completedCount)));

      await prisma.studentLessonProgress.upsert({
        where: {
          studentId_lessonId: {
            studentId: student.id,
            lessonId: seed.lessonProgress.lessonId,
          },
        },
        update: {
          chaptersCompleted: completedCount,
          progressPercent: seed.lessonProgress.progressPercent,
          xpEarned,
          timeSpentMin: seed.lessonProgress.totalTimeMin,
          isCompleted,
          completedAt: isCompleted ? new Date() : null,
          rating: seed.lessonProgress.rating ?? null,
          ratedAt: seed.lessonProgress.rating ? new Date() : null,
          lastAccessedAt: new Date(),
        },
        create: {
          studentId: student.id,
          lessonId: seed.lessonProgress.lessonId,
          chaptersCompleted: completedCount,
          progressPercent: seed.lessonProgress.progressPercent,
          xpEarned,
          timeSpentMin: seed.lessonProgress.totalTimeMin,
          isCompleted,
          completedAt: isCompleted ? new Date() : null,
          rating: seed.lessonProgress.rating ?? null,
          ratedAt: seed.lessonProgress.rating ? new Date() : null,
          lastAccessedAt: new Date(),
        },
      });

      for (const chapter of chapterRows) {
        const completed = completedNumbers.has(chapter.chapterNumber);

        await prisma.studentChapterProgress.upsert({
          where: {
            studentId_chapterId: {
              studentId: student.id,
              chapterId: chapter.id,
            },
          },
          update: {
            status: completed ? "COMPLETED" : "NOT_STARTED",
            xpEarned: completed ? chapter.xpReward : 0,
            timeSpentMin: completed ? chapterTime : 0,
            engagementScore: completed ? seed.metrics.averageEngagement : null,
            concentrationScore: completed ? seed.metrics.averageConcentration : null,
            startedAt: completed ? new Date() : null,
            completedAt: completed ? new Date() : null,
          },
          create: {
            studentId: student.id,
            chapterId: chapter.id,
            status: completed ? "COMPLETED" : "NOT_STARTED",
            xpEarned: completed ? chapter.xpReward : 0,
            timeSpentMin: completed ? chapterTime : 0,
            engagementScore: completed ? seed.metrics.averageEngagement : null,
            concentrationScore: completed ? seed.metrics.averageConcentration : null,
            startedAt: completed ? new Date() : null,
            completedAt: completed ? new Date() : null,
          },
        });
      }
    }

    if (seed.focusSession) {
      await prisma.studentFocusSession.upsert({
        where: {
          studentId_challengeKey: {
            studentId: student.id,
            challengeKey: seed.focusSession.challengeKey,
          },
        },
        update: {
          source: seed.focusSession.source,
          subject: seed.focusSession.subject,
          xpEarned: seed.focusSession.xpEarned,
          durationSec: seed.focusSession.durationSec,
          engagementScore: seed.focusSession.engagementScore,
          concentrationScore: seed.focusSession.concentrationScore,
        },
        create: {
          studentId: student.id,
          challengeKey: seed.focusSession.challengeKey,
          source: seed.focusSession.source,
          subject: seed.focusSession.subject,
          xpEarned: seed.focusSession.xpEarned,
          durationSec: seed.focusSession.durationSec,
          engagementScore: seed.focusSession.engagementScore,
          concentrationScore: seed.focusSession.concentrationScore,
        },
      });
    }
  }

  const seededStudentIds = STUDENT_SEEDS.map((student) => students.get(student.email)?.id).filter(
    (value): value is string => Boolean(value),
  );

  await prisma.studentNeuroConditionRecord.deleteMany({
    where: {
      studentId: { in: seededStudentIds },
      sourceType: "SEED_SCRIPT",
    },
  });

  for (const seed of STUDENT_SEEDS) {
    const student = students.get(seed.email);
    if (!student) {
      continue;
    }

    await prisma.studentNeuroConditionRecord.create({
      data: {
        studentId: student.id,
        condition: seed.condition,
        confidence: seed.confidence,
        sourceType: "SEED_SCRIPT",
        notes: seed.notes,
        diagnosedByTeacherId: teacher1.id,
      },
    });
  }

  const [participantA, participantB] = [guardian.id, teacher1.id].sort();
  const conversation = await prisma.conversation.upsert({
    where: {
      participantA_participantB: {
        participantA,
        participantB,
      },
    },
    update: {
      lastMessageAt: new Date(),
    },
    create: {
      participantA,
      participantB,
      lastMessageAt: new Date(),
    },
  });

  const messageCount = await prisma.message.count({
    where: {
      conversationId: conversation.id,
    },
  });

  if (messageCount === 0) {
    await prisma.message.createMany({
      data: [
        {
          conversationId: conversation.id,
          senderId: guardian.id,
          content: "Hi Mrs. Krabappel, Bart is struggling to keep focus in math.",
        },
        {
          conversationId: conversation.id,
          senderId: teacher1.id,
          content: "Thanks for the note. I added support-focused activities and will monitor progress.",
        },
      ],
    });
  }

  await prisma.notificationPreference.upsert({
    where: { userId: teacher1.id },
    update: {},
    create: { userId: teacher1.id },
  });

  console.log("Seed complete.");
  console.log("Test logins:");
  console.log("SUPER_ADMIN:  admin@learno.com (pw: Admin123!)");
  console.log("SCHOOL_ADMIN: principal@springfield.edu (pw: Admin123!)");
  console.log("TEACHER 1:    edna@springfield.edu (pw: Password123!)");
  console.log("TEACHER 2:    hoover@springfield.edu (pw: Password123!)");
  console.log("GUARDIAN:     homer@simpsons.com (pw: Password123!)");
  console.log("STUDENTS:     bart@simpsons.com (ADHD), lisa@simpsons.com (DEFAULT), maya.dyslexia@student.learno.com (DYSLEXIA),");
  console.log("              noah.anxiety@student.learno.com (ANXIETY), samir.asd@student.learno.com (ASD),");
  console.log("              leila.dyscalculia@student.learno.com, omar.depression@student.learno.com");
  console.log("              all with pw: Password123!");

  console.log(`School ID: ${school.id}`);
  console.log(`Class IDs: ${class4A.id}, ${class2B.id}, ${class3C.id}`);
  console.log(`Admin ID: ${schoolAdmin.id}`);
  console.log(`Super Admin ID: ${superAdmin.id}`);
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
