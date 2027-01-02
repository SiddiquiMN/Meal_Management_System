# EndowMeal Android APK

## Debug APK

The current debug APK is available at:

```text
EndowMeal-debug.apk
```

It is a Capacitor Android wrapper around the EndowMeal web application.

## Important: backend connection

The APK is not an offline database app. It opens the EndowMeal backend at:

```text
http://192.168.68.118:3000
```

For phone testing:

1. Connect the phone and computer to the same Wi-Fi.
2. Start the server so it accepts LAN connections:

   ```bash
   npm run dev -- -H 0.0.0.0
   ```

3. If Windows Firewall asks, allow Node.js on the private network.
4. Install `EndowMeal-debug.apk` on the Android phone.
5. Open EndowMeal from the phone.

If the computer's IP changes, update the URL in `capacitor.config.ts`:

```ts
server: {
  url: "http://YOUR-PC-IP:3000",
  cleartext: true,
}
```

Then rebuild:

```bash
npx cap sync android
npm run mobile:apk
```

The rebuilt APK will be at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## Production APK

Before sharing the app outside the office network, deploy EndowMeal to an HTTPS domain and build with:

```powershell
$env:CAP_SERVER_URL = "https://meal.your-domain.com"
npx cap sync android
npm run mobile:apk
```

The debug APK is for internal testing. A Play Store release needs a signed release keystore and an `.aab` build.
