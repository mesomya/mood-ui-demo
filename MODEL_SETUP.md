# Switching to Jakub's real model

The five scenes are built and work with a local detector. To use the real
Mood recognition model, do this once.

## 1. Download the files

1. Open https://libraries.dev/mood-recognition
2. Make a free account (no card needed).
3. Open the **Install** tab.
4. Download both ZIPs:
   - the React kit (`MoodRecognition-React-…zip`)
   - the model (`MoodRecognition-…zip`, about 142 KB)

## 2. Put them in the project

- Unzip the React kit into `src/mood-recognition/`.
  The folder should contain the kit's `index.ts` and the rest of its source.
- Put `MoodRecognition.json` in the same folder.

## 3. Switch one export

Rename `src/mood/OfficialMoodProvider.tsx.example` to
`src/mood/OfficialMoodProvider.tsx`.

Then replace `src/mood/index.tsx` with:

```tsx
"use client";

export {
  OfficialMoodProvider as MoodProvider,
  useOfficialMood as useMood,
} from "./OfficialMoodProvider";
```

## 4. Test

```bash
npm run dev
```

Open the site and try the scenes. The live label in the bottom-right corner
should now come from the real model.

## Licence, in plain words

- Free for personal and non-commercial projects.
- A commercial release, client work, ads or paid products need Libraries.dev
  Pro (currently $9/month).
- The model must stay inside the site bundle. Do not put it in a public GitHub
  repository or share it as a file. Keep this repo private, or add
  `src/mood-recognition/` to `.gitignore`.

The model is a beta. It can read a blocked checkout as "lost", and short lost
searches can stay under its line. Each scene has a page-known fallback so the
story still works when the model is unsure.
