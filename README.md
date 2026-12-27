# Arc Dial

A rotating number menu for Expo (SDK 58), built with Reanimated, Gesture Handler and SVG.

```bash
npm install
npx expo start
```

Press `a` for Android, `i` for iOS, `w` for web, or scan the QR code with Expo Go.

- `src/data.ts`: items, brand and footer text
- `src/theme.ts`: light and dark colors, fonts
- `src/components/ArcDial.tsx`: the dial. `STEP` sets the angle between numbers, `REST_SCALE` the size of the inactive ones, `SPRING` the snap.
