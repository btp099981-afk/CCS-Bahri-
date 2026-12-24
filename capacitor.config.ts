import { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  // Deliberately distinct Android application ID so this installs as a
  // separate app instead of conflicting with the previous SCOC Bahri package.
  appId: 'org.scocbahri.church.mobile',
  appName: 'SCOC Bahri',
  webDir: 'www',
  android: { allowMixedContent: false }
};
export default config;
