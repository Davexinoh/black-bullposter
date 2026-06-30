# 🐂 Black Bullposter

**Forge viral $ANSEM bull posts + matching memes. One-click post to X.**

Premium glassmorphism tool built for the $ANSEM degen community.

## Current Status (v1 — Ready)

- Prompt-based generation + 4 template categories (Bull Cases, Shitpost Roasts, FOMO Inducers, Random Energy)
- SURPRISE ME button
- Side-by-side editable tweet text + beautiful meme visual (glassmorphism)
- Edit Text, Regenerate Meme, Mix Templates
- One-click POST TO X (X Web Intent) — auto-tracks to leaderboard with real user
- **Real Login with X** via Auth.js (shows real name, @handle + avatar from X)
- Demo accounts available while setting up keys
- Live Leaderboard (updates with your real X handle + engagement)
- Personal post counter + "My Posts" (localStorage)
- Meme PNG download
- $ANSEM is always enforced

v1 core loop is complete and feels premium. Real AI text + images coming next.

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS with custom glassmorphism design system
- Framer Motion, Sonner (toasts), html2canvas
- Pure client-side for rapid iteration

## Development

```bash
cd black-bullposter
npm run dev
```

Open http://localhost:3000

### Real X Login Setup

1. Copy `.env.example` → `.env.local`
2. Go to https://developer.x.com → create an app with OAuth 2.0
3. Add the callback URL: `http://localhost:3000/api/auth/callback/twitter`
4. Fill `TWITTER_CLIENT_ID`, `TWITTER_CLIENT_SECRET`, and generate a `NEXTAUTH_SECRET`
5. Restart the dev server

You can still use the **demo accounts** while setting this up.

## Next (Roadmap)

- [x] Real X OAuth using Supabase Auth (simpler Twitter login)
- [x] Deployed to Vercel
- [ ] Real AI-powered text generation (Grok preferred)
- [ ] Real meme image generation (Flux or similar)
- [ ] Proper database + tracked posts (Neon)

## Deploy to Vercel

1. Push to GitHub
2. Import project on Vercel
3. Add env vars for Supabase (Twitter auth):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase: enable Twitter provider with your X Client ID/Secret.
5. In X developer portal: set callback to your Supabase callback URL (https://<project>.supabase.co/auth/v1/callback)
6. Deploy

The app is fully static + serverless ready.

**Rule:** Every generated post **must** contain `$ANSEM`.

## Deploy

```bash
vercel
```

Built for the culture. Let's send it.