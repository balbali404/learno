import { GuardianShell } from '@/components/dashboard/guardian/GuardianShell';

export const metadata = {
  title: 'Guardian Dashboard - Learno',
  description:
    'Learno Guardian Portal - track child engagement, progress, and teacher communication.',
};

export default function GuardianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GuardianShell>{children}</GuardianShell>;
}