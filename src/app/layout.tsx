import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './globals.css';

import { ColorSchemeScript } from '@mantine/core';
import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { AppShellLayout } from '@/components/shell/AppShellLayout';
import { MantineThemeProvider } from '@/components/shell/MantineThemeProvider';
import { getCurrentUser } from '@/lib/auth';
import { getShellMeta } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'ZJU 摘星课程导航 | 浙江大学生物医学工程与仪器科学学院学生会',
  description:
    '《生仪摘星手册【课程学业指导手册】（2026版）》官方配套课程评价与学习资料共享平台',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [user, shellMeta] = await Promise.all([
    getCurrentUser().catch(() => null),
    getShellMeta().catch(() => ({ totalCourses: 0, pendingReviews: 0 })),
  ]);

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <MantineThemeProvider>
          <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <AppShellLayout
              user={user}
              totalCourses={shellMeta.totalCourses}
              pendingReviews={shellMeta.pendingReviews}
            >
              {children}
            </AppShellLayout>
          </Suspense>
        </MantineThemeProvider>
      </body>
    </html>
  );
}
