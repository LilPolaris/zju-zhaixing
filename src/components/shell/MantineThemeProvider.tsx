'use client';

import { MantineProvider, createTheme } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import type { ReactNode } from 'react';

const theme = createTheme({
  primaryColor: 'qiushi',
  colors: {
    qiushi: [
      '#EEF5FD',
      '#D6E6F8',
      '#B0CEF1',
      '#84B4E9',
      '#5899E0',
      '#2B7DD4',
      '#0B5CAD',
      '#003F88',
      '#00326D',
      '#00234E',
    ],
    amber: [
      '#FEF6E6',
      '#FCEAC6',
      '#F8D791',
      '#F5C157',
      '#F2A20C',
      '#D98B00',
      '#C97A00',
      '#A66300',
      '#824D00',
      '#5E3700',
    ],
  },
  defaultRadius: 'md',
  fontFamily:
    '"Inter", "Noto Sans SC", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", sans-serif',
  fontFamilyMonospace: '"JetBrains Mono", "Cascadia Mono", Consolas, monospace',
});

export function MantineThemeProvider({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme} defaultColorScheme="light">
      <Notifications position="top-right" />
      {children}
    </MantineProvider>
  );
}
