import { TeacherShell } from '@/components/dashboard/teacher/TeacherShell';

export const metadata = {
  title: 'Teacher Dashboard – Learno',
  description: 'Learno Teacher Portal – Monitor student engagement, session analytics, and classroom environment.',
};

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <TeacherShell>{children}</TeacherShell>;
}
