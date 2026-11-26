# Mood UI

Live examples of mood recognition in interface components.

Live demo: https://mood-ui-demo.vercel.app

Five small scenes show what an interface can do when it notices frustration, confusion, or a lost user:

- a locked pay button
- a save that takes too long
- a photo that looks clickable but is not
- a password that will not work
- a setting that is hard to find

Run it locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The site uses a local detector by default. To switch to Jakub Antalik's real model, see `MODEL_SETUP.md`.

Mood recognition by [Jakub Antalik](https://libraries.dev/mood-recognition).
