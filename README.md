# Room Designer — AI Interior Design

Redesign any room photo with AI. Upload a picture of your bedroom, pick a style and palette, and Gemini's image model returns a photorealistic redesign while preserving the existing layout (windows, doors, electrical panels, room geometry).

Built with Next.js 16, React 19, Tailwind CSS v4, and Google Gemini `gemini-3.1-flash-image-preview` (a.k.a. "Nano Banana" 3.1).

## Features

- Upload any room photo (drag & drop or click to browse)
- Pick from 6 interior styles: Scandinavian, Modern, Industrial, Japandi, Bohemian, Traditional
- Toggle furniture/elements: wardrobe, desk, plants, rug, curtains, bookshelf, pendant light, armchair
- Choose from 6 curated color palettes
- Add free-form custom instructions
- Before / after slider comparison
- Session history (last 10 generations) with thumbnail navigation
- One-click PNG download
- Strict layout preservation prompt (window, door frame, utility panels are kept in place)

## Local development

```bash
npm install
cp .env.local.example .env.local   # then add your API key
npm run dev
```

Open http://localhost:3000.

### Required environment variable

| Variable | Description |
| --- | --- |
| `GOOGLE_AI_API_KEY` | Google AI Studio API key with access to Gemini image preview models. Get one at <https://aistudio.google.com/apikey>. `GOOGLE_API_KEY` is also accepted as a fallback. |

## Deploying to Vercel

1. Push this repo to GitHub (already done if you cloned via the v0 / Vercel flow).
2. Import the project in Vercel (or click "Publish" from v0).
3. Under **Project Settings → Environment Variables**, add:
   - `GOOGLE_AI_API_KEY` = `<your Google AI Studio key>`
4. Redeploy. The `/api/generate` route runs on Vercel's serverless runtime — no extra config needed.

The `next.config.ts` only sets the Turbopack root; nothing else is required for deployment.

## Optional: Claude Code workflow with `banana-claude`

This project pairs nicely with the [banana-claude](https://github.com/AgriciDaniel/banana-claude) Claude Code skill, which gives Claude the same Gemini image generation capability used by this app — useful for iterating on design prompts, generating reference imagery, or batch-generating variations from the CLI while you work on the UI.

Install it once on your dev machine:

```bash
# Inside Claude Code
/plugin marketplace add AgriciDaniel/banana-claude
/plugin install banana-claude@banana-claude-marketplace
/banana setup
```

Then, from any Claude Code session in this repo:

```bash
/banana generate "scandinavian bedroom redesign reference, oak parquet, sage linen"
/banana edit ./public/sample-room.jpg "remove the clutter on the desk"
/banana chat
```

Banana-Claude uses the **same** `GOOGLE_AI_API_KEY` you set up for the web app, so a single key covers both surfaces. See the [banana-claude README](https://github.com/AgriciDaniel/banana-claude) for the full command list.

## Project structure

```
app/
├── api/generate/route.ts     # Server route — calls Gemini image preview
├── components/
│   ├── ImageUpload.tsx       # Drag & drop / file picker
│   ├── DesignControls.tsx    # Style, furniture, palette, custom prompt
│   ├── BeforeAfter.tsx       # Slider compare
│   └── HistoryPanel.tsx      # Session history thumbnails
├── lib/buildPrompt.ts        # Style/palette/furniture → Gemini prompt
├── layout.tsx
└── page.tsx                  # Main app shell
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
