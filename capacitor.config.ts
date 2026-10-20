import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mathmatch.app',
  appName: 'Math Match',
  webDir: 'dist',

  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      style: 'DARK',
      hidden: false,
      initialViewportFitValueHint: 'cover'
    }
  }
};

export default config;