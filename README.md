# Amber prototype

A working web version of **Amber**, the writing app for novelists I designed for Cleft AI.
The Figma file has desktop (macOS) and iPhone designs. This prototype turns the desktop flows
into a web app so people can try them in a browser.

**Live:** https://itsamatterofflow.github.io/amber-prototype/

**Landing page:** https://itsamatterofflow.github.io/amber-prototype/landing-page/

## Try this

A first visit opens straight into **Another World**, a demo novel with 8 chapters, notes and
sources. Use the Demo button (bottom left) to switch to other states, including a first visit
with no workspaces.

1. **Create a New Workspace**, pick **Fiction Novel**, edit the starter prompt and save it.
2. Open **Another World** (Demo button, bottom left, "Full demo workspace").
3. Hover a paragraph and click **¶** for Ask a Question, Edit and Author, or Write with Voice.
4. Type `Replace instances of Kat to Kate`, then **Undo**.
5. Press **Ctrl K** (or Cmd K) and ask about restaurants or character names.
6. Select a few words to get **Edit with Amber**.
7. Add, rename and delete sections. Add, pin and delete notes. Add a source. View stats.

The AI is faked: answers are canned and there is no network call. Type `fail` to see the error state.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # also writes 404.html and landing-page/index.html (scripts/pages.mjs)
```

`/components` (dev only) shows every component in its Figma states.

## Landing page

`/landing-page` is the marketing page (`src/pages/Landing.jsx`). The Amber window in the hero works:
it reuses the prototype's Ask bar, menus, notes and recording bar on an in-memory novel
(`src/pages/landing/useNovel.js`), so it never changes the demo workspace. The last line a visitor
types shows up in every scene below it.

Before launch, swap the example writers, prices, trial terms and email address, and set `APP_STORE`
in `Landing.jsx` to Amber's own App Store link.

## QA

```bash
node scripts/qa/flow.mjs http://localhost:5173 qa-shots   # click-through, one screenshot per step
node scripts/qa/a11y.mjs http://localhost:5173            # axe, light and dark
node scripts/qa/landing.mjs http://localhost:5173 qa-shots    # landing page: flow, axe, 5 widths
node scripts/qa/shoot.mjs http://localhost:5173 out novel light /@1440x900
```

## Stack

Vite, React 19, React Router, Motion, plain CSS with tokens from Figma variables
(`src/styles/tokens.css`), ESLint with jsx-a11y, Prettier. Deploys to GitHub Pages from `main`.
