import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './globals.css';

import { ColorSchemeScript } from '@mantine/core';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AppShellLayout } from '@/components/shell/AppShellLayout';
import { MantineThemeProvider } from '@/components/shell/MantineThemeProvider';
import { getAdminSession } from '@/lib/auth';
import { getModerationMode } from '@/lib/moderation';
import { getShellMeta } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'ZJU 摘星课程导航',
  description: '低门槛、实用化的课程评价与学习资料导航平台',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [admin, shellMeta] = await Promise.all([
    getAdminSession().catch(() => null),
    getShellMeta().catch(() => ({ totalCourses: 0, pendingReviews: 0 })),
  ]);

  const moderationMode = getModerationMode();

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <MantineThemeProvider>
          <AppShellLayout
            admin={admin}
            totalCourses={shellMeta.totalCourses}
            pendingReviews={shellMeta.pendingReviews}
            moderationMode={moderationMode}
          >
            {children}
          </AppShellLayout>
        </MantineThemeProvider>
      </body>
    </html>
  );
}
