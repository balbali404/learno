import "dotenv/config";
import bcrypt from "bcrypt";

async function main() {
  const { default: prisma } = await import("../src/config/prisma.js");
  console.log("Seeding database with MVP test data...");

  // 1. Password hashing
  const passwordAdmin = await bcrypt.hash("Admin123!", 12);
  const passwordUser = await bcrypt.hash("Password123!", 12);

  // 2. Create the SUPER_ADMIN (platform admin)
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

  console.log(`✅ Super Admin created: ${superAdmin.email}`);

  // 3. Create a School
  const school = await prisma.school.upsert({
    where: { id: "test-school-1" },
    update: {},
    create: {
      id: "test-school-1",
      name: "Springfield High School",
    },
  });

  console.log(`✅ School created: ${school.name}`);

  // 4. Create School Admin
  const schoolAdmin = await prisma.user.upsert({
    where: { email: "principal@springfield.edu" },
    update: { role: "SCHOOL_ADMIN", password: passwordAdmin, schoolId: school.id },
    create: {
      email: "principal@springfield.edu",
      fullName: "Principal Skinner",
      password: passwordAdmin,
      role: "SCHOOL_ADMIN",
      schoolId: school.id,
    },
  });

  // 5. Create Teachers
  const teacher1 = await prisma.user.upsert({
    where: { email: "edna@springfield.edu" },
    update: { role: "TEACHER", password: passwordUser, schoolId: school.id },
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
    update: { role: "TEACHER", password: passwordUser, schoolId: school.id },
    create: {
      email: "hoover@springfield.edu",
      fullName: "Elizabeth Hoover",
      password: passwordUser,
      role: "TEACHER",
      schoolId: school.id,
    },
  });

  // 6. Create Guardian
  const guardian = await prisma.user.upsert({
    where: { email: "homer@simpsons.com" },
    update: { role: "GUARDIAN", password: passwordUser },
    create: {
      email: "homer@simpsons.com",
      fullName: "Homer Simpson",
      password: passwordUser,
      role: "GUARDIAN",
    },
  });

  // 7. Create Students
  const student1 = await prisma.user.upsert({
    where: { email: "bart@simpsons.com" },
    update: { role: "STUDENT", password: passwordUser, schoolId: school.id },
    create: {
      email: "bart@simpsons.com",
      fullName: "Bart Simpson",
      password: passwordUser,
      role: "STUDENT",
      schoolId: school.id,
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "lisa@simpsons.com" },
    update: { role: "STUDENT", password: passwordUser, schoolId: school.id },
    create: {
      email: "lisa@simpsons.com",
      fullName: "Lisa Simpson",
      password: passwordUser,
      role: "STUDENT",
      schoolId: school.id,
    },
  });

  // 8. Seed neuro condition catalog
  const neuroConditions: Array<{ code: "ADHD" | "ASD" | "DYSLEXIA" | "DYSCALCULIA" | "ANXIETY" | "DEPRESSION" | "DEFAULT"; label: string; description: string }> = [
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

  for (const condition of neuroConditions) {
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

  console.log("✅ Neuro condition catalog seeded");

  // 9. Link Guardian to Students and create default neuro profiles
  await prisma.studentNeuroProfile.upsert({
    where: { studentId: student1.id },
    update: { activeCondition: "DEFAULT", sourceNotes: "Seed default profile" },
    create: {
      studentId: student1.id,
      activeCondition: "DEFAULT",
      sourceNotes: "Seed default profile",
    },
  });

  await prisma.studentNeuroProfile.upsert({
    where: { studentId: student2.id },
    update: { activeCondition: "DEFAULT", sourceNotes: "Seed default profile" },
    create: {
      studentId: student2.id,
      activeCondition: "DEFAULT",
      sourceNotes: "Seed default profile",
    },
  });

  await prisma.guardianStudent.upsert({
    where: {
      guardianId_studentId: { guardianId: guardian.id, studentId: student1.id },
    },
    update: {},
    create: { guardianId: guardian.id, studentId: student1.id },
  });

  await prisma.guardianStudent.upsert({
    where: {
      guardianId_studentId: { guardianId: guardian.id, studentId: student2.id },
    },
    update: {},
    create: { guardianId: guardian.id, studentId: student2.id },
  });

  console.log(`✅ Users created (1 School Admin, 2 Teachers, 1 Guardian, 2 Students)`);

  // 10. Create Subjects
  const mathSubject = await prisma.subject.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "Mathematics" } },
    update: {},
    create: { name: "Mathematics", schoolId: school.id },
  });

  const historySubject = await prisma.subject.upsert({
    where: { schoolId_name: { schoolId: school.id, name: "History" } },
    update: {},
    create: { name: "History", schoolId: school.id },
  });

  // 10. Create Classes
  const class4A = await prisma.class.create({
    data: { name: "Class 4A", schoolId: school.id },
  });

  const class2B = await prisma.class.create({
    data: { name: "Class 2B", schoolId: school.id },
  });

  // 11. Enroll Students with seat numbers
  await prisma.studentClass.create({
    data: { studentId: student1.id, classId: class4A.id, seatNumber: 1 },
  });

  await prisma.studentClass.create({
    data: { studentId: student2.id, classId: class2B.id, seatNumber: 1 },
  });

  console.log(`✅ Academic structure (Subjects, Classes, Enrollments) created!`);

  // 12. Create Timetable entries (teacher → class → subject → day/time)
  await prisma.timetable.create({
    data: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "MONDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.create({
    data: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "WEDNESDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.create({
    data: {
      teacherId: teacher1.id,
      classId: class4A.id,
      subjectId: mathSubject.id,
      day: "FRIDAY",
      startTime: new Date("1970-01-01T09:00:00"),
      endTime: new Date("1970-01-01T10:00:00"),
    },
  });

  await prisma.timetable.create({
    data: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "TUESDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
  });

  await prisma.timetable.create({
    data: {
      teacherId: teacher2.id,
      classId: class2B.id,
      subjectId: historySubject.id,
      day: "THURSDAY",
      startTime: new Date("1970-01-01T10:00:00"),
      endTime: new Date("1970-01-01T11:00:00"),
    },
  });

  console.log(`✅ Timetable entries created (Teacher1 → Math 4A Mon/Wed/Fri, Teacher2 → History 2B Tue/Thu)`);

  // 13. Create sample conversations & messages
  const [pA, pB] = [guardian.id, teacher1.id].sort();
  const conversation = await prisma.conversation.create({
    data: {
      participantA: pA,
      participantB: pB,
      lastMessageAt: new Date(),
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: guardian.id,
      content: "Hi Mrs. Krabappel, I noticed Bart has been struggling in math. Can we discuss?",
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      senderId: teacher1.id,
      content: "Hello Homer, yes I'd be happy to discuss. Bart needs more practice with fractions.",
    },
  });

  console.log(`✅ Sample conversation & messages created (Guardian ↔ Teacher)`);

  // 14. Create notification preferences for teachers
  await prisma.notificationPreference.create({
    data: { userId: teacher1.id },
  });

  console.log(`✅ Notification preferences created for Teacher 1`);

  console.log("\n🚀 Seeding Complete! Here are your test logins:");
  console.log("-------------------------------------------------");
  console.log("🏢 SUPER_ADMIN:   admin@learno.com             (pw: Admin123!)");
  console.log("🏫 SCHOOL_ADMIN:  principal@springfield.edu     (pw: Admin123!)");
  console.log("👨‍🏫 TEACHER 1:     edna@springfield.edu          (pw: Password123!)");
  console.log("👨‍🏫 TEACHER 2:     hoover@springfield.edu        (pw: Password123!)");
  console.log("👨‍👦 GUARDIAN:      homer@simpsons.com            (pw: Password123!)");
  console.log("👦 STUDENT 1:     bart@simpsons.com              (pw: Password123!)");
  console.log("👧 STUDENT 2:     lisa@simpsons.com              (pw: Password123!)");
  console.log("-------------------------------------------------");
  console.log("ID References:");
  console.log(`School ID: ${school.id}`);
  console.log(`Class 4A ID: ${class4A.id}`);
  console.log(`Class 2B ID: ${class2B.id}`);
  console.log(`Teacher 1 ID: ${teacher1.id}`);
  console.log(`Teacher 2 ID: ${teacher2.id}`);
  console.log(`Guardian ID: ${guardian.id}`);
  console.log(`Conversation ID: ${conversation.id}`);
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
