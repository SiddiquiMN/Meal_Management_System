import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "net.endowtech.endowmeal",
  appName: "EndowMeal",
  webDir: "public",
  server: {
    // The APK opens the running EndowMeal backend. Override for staging/production:
    // CAP_SERVER_URL=https://meal.example.com npx cap sync android
    url: process.env.CAP_SERVER_URL ?? "http://192.168.68.118:3000",
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;
