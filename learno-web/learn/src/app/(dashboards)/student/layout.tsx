import { RoleProtected } from '@/components/auth/RoleProtected';
import { DashboardLayout } from '@/components/dashboard/student/DashboardLayout';
import { ThemeProvider } from '@/components/ThemeProvider';
import { getStudentCondition } from '@/lib/getStudentCondition';

export const metadata = {
  title: 'Student Dashboard - Learno',
  description:
    'Learno Student Portal - track lessons, progress, focus, and quizzes.',
};

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const condition = await getStudentCondition();

  return (
    <RoleProtected allowedRoles={['STUDENT']}>
      <ThemeProvider condition={condition}>
        <DashboardLayout>{children}</DashboardLayout>
      </ThemeProvider>
    </RoleProtected>
  );
}
