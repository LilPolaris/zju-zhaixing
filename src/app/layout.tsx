import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './globals.css';

import { ColorSchemeScript } from '@mantine/core';
import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { AppShellLayout } from '@/components/shell/AppShellLayout';
import { MantineThemeProvider } from '@/components/shell/MantineThemeProvider';
import { accessStatus, canReview, getCurrentUser } from '@/lib/auth';
import { getShellMeta } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'ZJU 摘星课程导航 | 浙江大学生物医学工程与仪器科学学院学生会',
  description:
    '《生仪摘星手册【课程学业指导手册】（2026版）》官方配套课程评价与学习资料共享平台',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  const accessible = accessStatus(user, 'catalog') === 200;
  const shellUser = user && accessible
    ? { displayName: user.nickname || '浙大同学', isMock: user.isMock, canReview: canReview(user) }
    : null;
  const shellMeta = accessible ? await getShellMeta() : { totalCourses: 0 };

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <MantineThemeProvider>
          <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <AppShellLayout
              user={shellUser}
              totalCourses={shellMeta.totalCourses}
            >
              {children}
            </AppShellLayout>
          </Suspense>
        </MantineThemeProvider>
      </body>
    </html>
  );
}
