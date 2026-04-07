import { DashboardLayout } from '@/components/dashboard/student/DashboardLayout';
import { RoleProtected } from '@/components/auth/RoleProtected';

export const metadata = {
  title: 'Student Dashboard - Learno',
  description:
    'Learno Student Portal - track lessons, progress, focus, and quizzes.',
};

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleProtected allowedRoles={['STUDENT']}>
      <DashboardLayout>{children}</DashboardLayout>
    </RoleProtected>
  );
}
