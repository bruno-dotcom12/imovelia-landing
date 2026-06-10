# ImovelIA Cinematic Landing — Design Spec

**Date:** 2026-06-10
**Status:** Approved by Bruno (pending written-spec review)
**Project:** `imovelia-landing` — new standalone repo, deployed to its own Vercel URL

## Goal

A one-page, dark-cinematic landing site in pt-BR featuring a scroll-driven motion
video (drone skyline footage scrubbed by scroll). Its job: make ImovelIA feel like
a serious, powerful product within 30 seconds of scrolling, then push visitors to
the existing app at https://imovelia.vercel.app.

The existing app and its deployment are untouched. The landing is a separate
project that links to the app; the main domain can be repointed later.

## Decisions made during brainstorming

| Question | Decision |
|---|---|
| Scope | New landing only; existing app stays as-is (option A) |
| Motion approach | Apple-style video scrub from a real video asset (option A) |
| Video source | Free stock drone footage from the web (Pexels/Coverr/Mixkit) — no paid/AI generation |
| Mood | Dark cinematic: near-black bg, video glowing through, light type, one accent color |
| Integration | Separate project + repo + Vercel deploy (option B) |
| Data | Live from backend API with static fallback (option A) |
| Stack | Vite + vanilla TypeScript + GSAP ScrollTrigger (option A) |

## Page structure (single page, top to bottom)

1. **Hero — scroll film.** Pinned section lasting ~4 viewport-heights of scroll.
   Full-screen drone footage of a city skyline at dusk/night, scrubbed
   frame-accurately by scroll position (`video.currentTime` driven by GSAP
   ScrollTrigger). Sequential headline overlays fade in/out at scroll milestones:
   - "A cidade inteira, analisada."
   - "87 empreendimentos. 12 dimensões. Zero corretor."
   - CTA: "Explorar empreendimentos" → app.
   Fixed minimal nav: logo + "Abrir o app" button.
2. **Live stats strip.** Animated counters triggered on scroll-into-view:
   empreendimentos analisados, dimensões do score, bairros cobertos. Values from API.
3. **Como funciona.** Three steps — Busque → Analise → Decida — as cards revealing
   on scroll with stagger.
4. **Metodologia.** The 12-dimension scoring model visualized: weight bars animate
   in on scroll. Echoes the transparency positioning of the current site.
5. **Destaques.** Top 3 empreendimentos by score (live): nome, bairro, preço,
   score badge, verdict (e.g. RECOMENDADO).
6. **Final CTA.** Full-bleed looping video moment + "Explorar empreendimentos"
   button → https://imovelia.vercel.app.
7. **Footer.** Transparency note + links.

## Video pipeline

1. Search free stock sources (Pexels, Coverr, Mixkit) for drone footage of
   São Paulo at night/dusk. Fallback if no good SP shot: a generic dramatic
   night skyline.
2. Download the highest-resolution variant.
3. Local ffmpeg processing:
   - Trim to ~10–15 s, strip audio.
   - Re-encode **all-intra** (`-g 1`, every frame a keyframe) H.264 — required
     for smooth bidirectional `currentTime` scrubbing.
   - Two variants: 1080p (desktop) and 720p (mobile), bitrate-tuned to keep
     total page weight reasonable.
4. Files ship in the repo `/public`; served by Vercel CDN. Video preloads with
   a poster frame so the hero never flashes empty.

## Tech

- **Build:** Vite, vanilla TypeScript, single page. No framework runtime.
- **Animation:** GSAP + ScrollTrigger (scrub, pinning, reveals, counters).
- **Deploy:** Vercel static.
- **Fonts/design detail:** chosen at implementation time following the project's
  frontend-design quality bar (distinctive, non-generic; dark theme, one accent).

## Data layer

- Production API base URL discovered from the deployed frontend bundle.
- Endpoints used: `GET /api/empreendimentos?ordenarPor=T&porPagina=3` (top 3) and
  totals/bairros counts from list/bairros endpoints.
- **Backend change (one line, in `imovelia-backend`):** add the landing's origin
  to the CORS allowlist (`CORS_ORIGIN` env var or `server.js` list) and redeploy.
- **Fallback:** a static snapshot (top 3 + counts, generated from
  `imovelia-backend/data/empreendimentos.json`) baked into the bundle. Fetch has
  a 2 s timeout; on failure or timeout the snapshot renders. Sections are never
  empty.

## Accessibility & mobile

- `prefers-reduced-motion`: no pinning, no scrub; video plays as a subtle ambient
  loop, content uses simple fades.
- Mobile: 720p video variant, scrub works with touch scrolling; layout single-column.
- Headlines are real HTML text (selectable, SEO-visible), not baked into video.

## Error handling

- API failure/timeout → static snapshot (above).
- Video file failure → poster image stays as static hero background; page remains
  fully usable.

## Verification

- Run dev server; scroll-test desktop and mobile viewports (screenshots).
- Verify reduced-motion behavior with emulation.
- Lighthouse: target 90+ performance despite video payload.
- Confirm live API data renders and fallback path works (simulate offline).

## Out of scope

- Rebuilding the app (map/listings/filters).
- Repointing the imovelia.vercel.app domain.
- Any backend change beyond the CORS allowlist line.
