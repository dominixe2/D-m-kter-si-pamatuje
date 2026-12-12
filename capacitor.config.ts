import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cz.dominik.dumkterysipamatuje',
  appName: 'Dům, který si pamatuje',
  webDir: 'www',
  server: {
    url: 'https://dum-ktery-si-pamatuje-c6lm3k.v2.appdeploy.ai/',
    cleartext: false,
    androidScheme: 'https',
    allowNavigation: [
      'dum-ktery-si-pamatuje-c6lm3k.v2.appdeploy.ai',
      'api-v2.appdeploy.ai',
    ],
  },
  android: { allowMixedContent: false },
};

export default config;