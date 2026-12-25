import { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  // Independent package identity: installs alongside the legacy SCOC Bahri app.
  appId: 'com.scoc.bahri',
  appName: 'SCOC Bahri',
  webDir: 'www',
  android: { allowMixedContent: false }
};
export default config;
