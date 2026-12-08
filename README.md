# ImóvelIA — Landing

**Live:** https://imovelia-landing.vercel.app · **App:** https://imovelia.vercel.app

The landing page for ImóvelIA, an independent guide to new residential developments in São Paulo. The hero is a night drone shot of the city that plays forward and backward as you scroll, and the numbers on the page come from the live API, with local data as a fallback.

## How the scroll video works

Scrubbing a normal video by scroll stutters, because the browser has to decode from the last keyframe every time you seek. The hero video is re-encoded all-intra (every frame is a keyframe, H.264 with `g=1`), in 1080p and 720p, so any frame can be shown instantly. GSAP ScrollTrigger maps the scroll position to `currentTime`.

## Stack

Vite, TypeScript, GSAP (ScrollTrigger), Vitest. Deployed on Vercel.

## Development

```bash
npm install
npm run dev    # http://localhost:5173
npm test       # vitest
npm run build  # type check + production build
```

The hero video lives in `public/video/`. It is from Pexels, by ArtHouse Studio; see `public/video/CREDITS.md`.
