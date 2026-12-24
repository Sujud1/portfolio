# Portfolio

My personal website: **https://sujud1.github.io/portfolio/**

An illustrated character of me breathes, blinks and moves a little. Scroll into her laptop to read about me and see my projects, each with a small live demo.

## How it works

- Plain HTML, CSS and JavaScript. No frameworks and no build step.
- **The character** (`character.js`): head positions in one image, plus a map of how each point moves between them. A small WebGL shader blends the nearest positions and adds breathing and blinking. Without WebGL, or with reduced motion turned on, a still picture is shown.
- **The project demos** (`demos.js`): replays and a network simulation that you can break with a button. They run only while they are on screen.
- **The terminal** in the corner understands a few commands. Try `help`.

## Run it locally

```
python -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works, but the character stays still, because browsers block WebGL images from local files.

## Credits

- The character was generated with Gemini and animated with RIFE and Real-ESRGAN. The site was built with Claude.
- Driver monitor demo: clips by Clément Bucco-Lechat (CC BY-SA 3.0) and FC SEOUL (CC BY 3.0). The demo is CC BY-SA 3.0.
- Photo: Apollo 11 crew, NASA (public domain).
- Fonts: Playfair Display, DM Sans and JetBrains Mono (SIL Open Font License).
