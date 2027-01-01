# Junto mobile

Expo app for iOS and Android. Expo changes a lot between SDKs: check the docs for
the major version of `expo` in `package.json`
(`https://docs.expo.dev/versions/v<major>.0.0/`, index at https://docs.expo.dev/llms.txt)
instead of relying on memory.

- Routes live in `src/app/` (Expo Router): every file there is a screen, and `_layout.tsx` files define navigators. Keep everything else outside it.
- Add packages with `pnpm --filter @junto/mobile exec expo install <package>`, which picks the version that fits the SDK. The Expo docs use `npx`, which fails here.
- `ios/` and `android/` are generated and ignored by git. Don't create or edit them; configure native behaviour in `app.json`.
- The app doesn't run in Expo Go, because it has native libraries that Expo Go doesn't include. After adding one or changing `app.json`, build again with `pnpm --filter @junto/mobile android`.
- `react-dom` is only there to satisfy a peer dependency at React's exact version. The app has no web target.
