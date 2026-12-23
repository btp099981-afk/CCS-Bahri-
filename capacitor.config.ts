import { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'org.scocbahri.church',
  appName: 'SCOC Bahri',
  webDir: 'www',
  server: { url: 'https://scoc-bahri.onrender.com', cleartext: false, allowNavigation: ['scoc-bahri.onrender.com'] },
  android: { allowMixedContent: false }
};
export default config;
