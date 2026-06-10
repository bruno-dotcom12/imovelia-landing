# ImovelIA Cinematic Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a one-page dark-cinematic landing site (pt-BR) for ImovelIA with an Apple-style scroll-scrubbed drone video hero, live data from the production API with static fallback, deployed to Vercel as a separate project.

**Architecture:** Vite + vanilla TypeScript static site. GSAP ScrollTrigger drives a pinned hero that scrubs `video.currentTime` through an all-intra-encoded drone video, plus scroll reveals/counters below. A small data layer fetches top-3 + counts from the backend with a 2 s timeout and a baked-in snapshot fallback.

**Tech Stack:** Vite 6, TypeScript, GSAP 3 (ScrollTrigger), Vitest, ffmpeg (video prep), Vercel (deploy).

**Project root:** `/Users/brunoarantes/imovelia-landing` (git repo already initialized, spec committed).

## Facts established during planning (do not re-derive)

- **API base:** `https://imovelia-backend-production.up.railway.app/api`
- **`GET /api/empreendimentos?ordenarPor=score&porPagina=3`** → `{ total, pagina, porPagina, totalPaginas, empreendimentos: [{ id, nome, co, bairro, pm, T, verd, var12, ano, q, imgs }] }`
- **`GET /api/empreendimentos/bairros`** → plain array `[{ nome, total }, ...]`
- **⚠️ The production API is currently DOWN** (Railway → Supabase "fetch failed", probably a paused free-tier Supabase project). The fallback path is therefore the one you'll see live during development. Do not "fix" the backend beyond the CORS task; outage is a separate concern flagged to Bruno.
- **Snapshot data (from `imovelia-backend/data/empreendimentos.json`):** 86 empreendimentos, 48 bairros. Top 3 by score: Vizcaya Itaim (T=81, Itaim Bibi, pm=30050000, var12=3.9, "RECOMENDADO ULTRA-LUXO", Lucio/Bolsa de Imóveis), Even Arizona 1002 (T=80, Cidade Monções, pm=2972000, var12=11.8, RECOMENDADO, Even), MRV Ritmos da Barra (T=80, Barra Funda, pm=260868, var12=11.5, RECOMENDADO, MRV).
- **Brand:** accent `#5577F5`, fonts Inter / Instrument Serif (italic display) / JetBrains Mono; favicon is an inline SVG with italic serif "iA" on a `#5577F5` rounded square.
- **The 12 score dimensions** (from the live site): Core 1-5: Preço relativo, Construtora, Localização, Valorização histórica, Obras futuras. Investimento 6-9: Rental yield, Viabilidade financeira, Liquidez de saída, Risco de obra. Cidadania 10-12: Segurança do entorno, Qualidade urbana, Risco ambiental.
- **Video candidates (Pexels, free license):**
  - https://www.pexels.com/video/drone-footage-of-buildings-at-night-8494852/ (night/twilight city — primary candidate)
  - https://www.pexels.com/video/aerial-view-of-sao-paulo-skyline-with-skyscrapers-30342861/ (São Paulo skyline)
- **Local env:** node v20.20.2, npm 10.8.2, Homebrew present, **ffmpeg NOT installed** (install via brew in Task 4).
- Backend repo (for the CORS task): `/Users/brunoarantes/imovelia-backend`, branch `main`.

---

### Task 1: Scaffold the Vite project

**Files:**
- Create: `package.json`, `tsconfig.json`, `.gitignore`, `index.html` (minimal shell — replaced in Task 5), `src/main.ts` (stub — replaced in Task 6), `src/style.css` (empty — filled in Task 5)

- [ ] **Step 1: Write config files**

`package.json`:
```json
{
  "name": "imovelia-landing",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "gsap": "^3.12.5"
  },
  "devDependencies": {
    "typescript": "~5.6.2",
    "vite": "^6.0.0",
    "vitest": "^2.1.8"
  }
}
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

`.gitignore`:
```
node_modules
dist
.vercel
.DS_Store
```

`index.html` (minimal shell for now):
```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ImóvelIA — A cidade inteira, analisada</title>
  </head>
  <body>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/main.ts` (stub):
```ts
import './style.css';

console.log('imovelia-landing ok');
```

`src/style.css`: create empty file.

- [ ] **Step 2: Install dependencies**

Run: `cd /Users/brunoarantes/imovelia-landing && npm install`
Expected: `node_modules` created, no errors.

- [ ] **Step 3: Verify dev server boots**

Run: `cd /Users/brunoarantes/imovelia-landing && timeout 10 npx vite --port 5180 & sleep 4 && curl -s http://localhost:5180 | grep -c "main.ts"`
Expected: `1` (page served, script tag present). Server exits via timeout.

- [ ] **Step 4: Verify tests run (no tests yet)**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run --passWithNoTests`
Expected: exits 0, "No test files found".

- [ ] **Step 5: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add -A
git commit -m "chore: scaffold Vite + TypeScript project"
```

---

### Task 2: Formatting helpers (TDD)

**Files:**
- Create: `src/data/format.ts`
- Test: `src/data/format.test.ts`

- [ ] **Step 1: Write the failing tests**

`src/data/format.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import { formatarPreco, formatarVariacao } from './format';

describe('formatarPreco', () => {
  it('formata milhões com vírgula pt-BR', () => {
    expect(formatarPreco(2_972_000)).toBe('R$ 2,97 mi');
  });
  it('formata milhões redondos sem casas decimais', () => {
    expect(formatarPreco(3_000_000)).toBe('R$ 3 mi');
  });
  it('formata valores altos', () => {
    expect(formatarPreco(30_050_000)).toBe('R$ 30,05 mi');
  });
  it('formata centenas de milhares como mil', () => {
    expect(formatarPreco(260_868)).toBe('R$ 261 mil');
  });
  it('formata valores baixos por extenso', () => {
    expect(formatarPreco(950)).toBe('R$ 950');
  });
});

describe('formatarVariacao', () => {
  it('adiciona sinal de mais e sufixo', () => {
    expect(formatarVariacao(11.8)).toBe('+11,8% / 12m');
  });
  it('mantém sinal negativo', () => {
    expect(formatarVariacao(-2.4)).toBe('-2,4% / 12m');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run`
Expected: FAIL — cannot resolve `./format`.

- [ ] **Step 3: Write the implementation**

`src/data/format.ts`:
```ts
// Formatação numérica pt-BR para preços e variações.

export function formatarPreco(valor: number): string {
  if (valor >= 1_000_000) {
    const mi = valor / 1_000_000;
    const casas = Number.isInteger(Number(mi.toFixed(2))) ? 0 : 2;
    return `R$ ${mi.toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: 2,
    })} mi`;
  }
  if (valor >= 1_000) {
    return `R$ ${Math.round(valor / 1_000)} mil`;
  }
  return `R$ ${valor.toLocaleString('pt-BR')}`;
}

export function formatarVariacao(pct: number): string {
  const sinal = pct > 0 ? '+' : '';
  return `${sinal}${pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% / 12m`;
}
```

Note: `formatarPreco(3_000_000)` → `mi = 3`, `casas = 0` → "R$ 3 mi". `formatarPreco(2_972_000)` → `mi = 2.972` → toLocaleString with max 2 digits → "2,97". The negative sign from `toLocaleString` for -2.4 is the ASCII hyphen-minus in Node's pt-BR locale; if the test fails with a Unicode minus (U+2212), normalize in the function: `.replace('−', '-')`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run`
Expected: 7 passed.

- [ ] **Step 5: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add src/data/format.ts src/data/format.test.ts
git commit -m "feat: pt-BR price and variation formatters"
```

---

### Task 3: Data layer — types, fallback snapshot, API client (TDD)

**Files:**
- Create: `src/data/types.ts`, `src/data/fallback.ts`, `src/data/api.ts`
- Test: `src/data/api.test.ts`

- [ ] **Step 1: Write types and fallback snapshot**

`src/data/types.ts`:
```ts
export interface Empreendimento {
  id: number;
  nome: string;
  co: string;       // construtora
  bairro: string;
  pm: number;       // preço mediano (R$)
  T: number;        // score 0-100
  verd: string;     // veredito ("RECOMENDADO", ...)
  var12: number;    // valorização 12m (%)
  ano: number;      // ano de entrega
  q: string;        // descrição de quartos
}

export interface DadosLanding {
  total: number;        // empreendimentos analisados
  totalBairros: number; // bairros cobertos
  top3: Empreendimento[];
  aoVivo: boolean;      // true = veio da API; false = snapshot local
}
```

`src/data/fallback.ts` (snapshot real de `imovelia-backend/data/empreendimentos.json`, 2026-06-10):
```ts
import type { DadosLanding } from './types';

export const FALLBACK: Omit<DadosLanding, 'aoVivo'> = {
  total: 86,
  totalBairros: 48,
  top3: [
    {
      id: 95,
      nome: 'Vizcaya Itaim',
      co: 'Lucio/Bolsa de Imóveis',
      bairro: 'Itaim Bibi',
      pm: 30_050_000,
      T: 81,
      verd: 'RECOMENDADO ULTRA-LUXO',
      var12: 3.9,
      ano: 2026,
      q: '4 suítes / Maison / Triplex Penthouse',
    },
    {
      id: 1,
      nome: 'Even Arizona 1002',
      co: 'Even',
      bairro: 'Cidade Monções',
      pm: 2_972_000,
      T: 80,
      verd: 'RECOMENDADO',
      var12: 11.8,
      ano: 2028,
      q: '4 dorms / 3-4 suítes',
    },
    {
      id: 2,
      nome: 'MRV Ritmos da Barra',
      co: 'MRV',
      bairro: 'Barra Funda',
      pm: 260_868,
      T: 80,
      verd: 'RECOMENDADO',
      var12: 11.5,
      ano: 2026,
      q: '2 dorms com varanda',
    },
  ],
};
```

- [ ] **Step 2: Write the failing tests**

`src/data/api.test.ts`:
```ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { carregarDados } from './api';
import { FALLBACK } from './fallback';

function respostaOk(corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

const LISTA = {
  total: 87,
  pagina: 1,
  porPagina: 3,
  totalPaginas: 29,
  empreendimentos: FALLBACK.top3,
};
const BAIRROS = Array.from({ length: 49 }, (_, i) => ({ nome: `Bairro ${i}`, total: 1 }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('carregarDados', () => {
  it('retorna dados ao vivo quando a API responde', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      url.includes('/bairros') ? respostaOk(BAIRROS) : respostaOk(LISTA),
    ));
    const dados = await carregarDados();
    expect(dados.aoVivo).toBe(true);
    expect(dados.total).toBe(87);
    expect(dados.totalBairros).toBe(49);
    expect(dados.top3).toHaveLength(3);
    expect(dados.top3[0].nome).toBe('Vizcaya Itaim');
  });

  it('cai no snapshot quando a API falha', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new TypeError('fetch failed');
    }));
    const dados = await carregarDados();
    expect(dados.aoVivo).toBe(false);
    expect(dados.total).toBe(FALLBACK.total);
    expect(dados.top3).toEqual(FALLBACK.top3);
  });

  it('cai no snapshot quando a API responde erro HTTP', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"erro":"x"}', { status: 500 })));
    const dados = await carregarDados();
    expect(dados.aoVivo).toBe(false);
  });

  it('cai no snapshot quando a API demora mais que o timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('aborted', 'AbortError')),
        );
      }),
    ));
    const promessa = carregarDados();
    await vi.advanceTimersByTimeAsync(2100);
    const dados = await promessa;
    expect(dados.aoVivo).toBe(false);
    vi.useRealTimers();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run src/data/api.test.ts`
Expected: FAIL — cannot resolve `./api`.

- [ ] **Step 4: Write the implementation**

`src/data/api.ts`:
```ts
import { FALLBACK } from './fallback';
import type { DadosLanding, Empreendimento } from './types';

const API = 'https://imovelia-backend-production.up.railway.app/api';
const TIMEOUT_MS = 2_000;

interface RespostaLista {
  total: number;
  empreendimentos: Empreendimento[];
}

async function buscarJSON<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export async function carregarDados(): Promise<DadosLanding> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const [lista, bairros] = await Promise.all([
      buscarJSON<RespostaLista>(
        `${API}/empreendimentos?ordenarPor=score&porPagina=3`,
        ctrl.signal,
      ),
      buscarJSON<{ nome: string; total: number }[]>(
        `${API}/empreendimentos/bairros`,
        ctrl.signal,
      ),
    ]);
    return {
      total: lista.total,
      totalBairros: bairros.length,
      top3: lista.empreendimentos.slice(0, 3),
      aoVivo: true,
    };
  } catch {
    return { ...FALLBACK, aoVivo: false };
  } finally {
    clearTimeout(timer);
  }
}
```

- [ ] **Step 5: Run all tests to verify they pass**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run`
Expected: 11 passed (7 format + 4 api).

- [ ] **Step 6: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add src/data/
git commit -m "feat: data layer with live API fetch, 2s timeout and static fallback"
```

---

### Task 4: Video asset pipeline (ffmpeg)

**Files:**
- Create: `public/video/hero-1080.mp4`, `public/video/hero-720.mp4`, `public/video/hero-poster.jpg`, `public/video/CREDITS.md`

- [ ] **Step 1: Install ffmpeg**

Run: `brew install ffmpeg`
Expected: ffmpeg installed; verify with `ffmpeg -version | head -1`.

- [ ] **Step 2: Get direct download URLs for both Pexels candidates**

Pexels embeds direct file URLs in the page HTML. For each candidate page, extract the highest-quality `videos.pexels.com/video-files/...mp4` link:

```bash
mkdir -p /tmp/imovelia-video
curl -sL "https://www.pexels.com/video/drone-footage-of-buildings-at-night-8494852/" \
  | grep -oE 'https://videos\.pexels\.com/video-files/[^"]+\.mp4' | sort -u | head -10
curl -sL "https://www.pexels.com/video/aerial-view-of-sao-paulo-skyline-with-skyscrapers-30342861/" \
  | grep -oE 'https://videos\.pexels\.com/video-files/[^"]+\.mp4' | sort -u | head -10
```

Expected: a list of mp4 URLs per video (variants like `hd_1920_1080_30fps.mp4`, `uhd_3840_2160_30fps.mp4`). Pick the **1080p or higher** variant of each. If the grep finds nothing (Pexels markup changed or blocks curl), fall back to the Pexels API-free `https://www.pexels.com/download/video/<ID>/` redirect: `curl -sIL https://www.pexels.com/download/video/8494852/ | grep -i location`. If both fail, search Coverr/Mixkit: `https://mixkit.co/free-stock-video/drone/` and pick a night-city aerial.

- [ ] **Step 3: Download both candidates and extract preview frames**

```bash
cd /tmp/imovelia-video
curl -sL -o cand-night.mp4 "<URL_1080P_DO_8494852>"
curl -sL -o cand-sp.mp4 "<URL_1080P_DO_30342861>"
ffmpeg -y -i cand-night.mp4 -vf "select=eq(n\,30)" -frames:v 1 preview-night.jpg
ffmpeg -y -i cand-sp.mp4 -vf "select=eq(n\,30)" -frames:v 1 preview-sp.jpg
ffprobe -v quiet -show_entries format=duration,size -of default=nw=1 cand-night.mp4
ffprobe -v quiet -show_entries format=duration,size -of default=nw=1 cand-sp.mp4
```

View both preview JPGs (Read tool). **Pick the more cinematic one for a dark page**: prefer night/dusk, slow steady camera motion, city scale. Decision rule if ambiguous: use `cand-night.mp4` (night footage composites better on the near-black design). The unpicked file is discarded.

- [ ] **Step 4: Encode all-intra scrub variants + poster**

All-intra (`-g 1`) makes every frame a keyframe so `video.currentTime` seeks instantly in both directions — this is what makes scroll-scrubbing smooth. Trim to the best ~12 s (inspect the preview frames / adjust `-ss` if the start is weak; default `-ss 0`).

```bash
cd /Users/brunoarantes/imovelia-landing
mkdir -p public/video
ffmpeg -y -ss 0 -t 12 -i /tmp/imovelia-video/<ESCOLHIDO>.mp4 -an \
  -vf "scale=1920:-2:flags=lanczos,fps=30" \
  -c:v libx264 -g 1 -keyint_min 1 -crf 27 -preset slow -pix_fmt yuv420p \
  -movflags +faststart public/video/hero-1080.mp4
ffmpeg -y -ss 0 -t 12 -i /tmp/imovelia-video/<ESCOLHIDO>.mp4 -an \
  -vf "scale=1280:-2:flags=lanczos,fps=30" \
  -c:v libx264 -g 1 -keyint_min 1 -crf 29 -preset slow -pix_fmt yuv420p \
  -movflags +faststart public/video/hero-720.mp4
ffmpeg -y -i public/video/hero-1080.mp4 -frames:v 1 -q:v 3 public/video/hero-poster.jpg
ls -la public/video/
```

Expected sizes: hero-1080 ≤ 14 MB, hero-720 ≤ 7 MB. **If larger, raise CRF by 2 and re-encode until under budget** (all-intra is expensive; CRF up to 31 still looks fine in motion on a dark page).

- [ ] **Step 5: Write attribution file**

`public/video/CREDITS.md`:
```markdown
# Créditos de vídeo

Vídeo do hero: cortesia de Pexels (licença Pexels — uso livre, atribuição não
obrigatória mas apreciada).

- Fonte: <URL da página Pexels do vídeo escolhido>
- Autor: <nome do autor na página>
- Processamento: corte de 12 s, sem áudio, re-encode all-intra (H.264, g=1)
  em 1080p e 720p para scrubbing por scroll.
```
Fill in the real URL/author of the picked video.

- [ ] **Step 6: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add public/video/
git commit -m "feat: scroll-scrub hero video assets (all-intra 1080p/720p + poster)"
```

---

### Task 5: Full page markup and design CSS

**Files:**
- Modify: `index.html` (replace entirely)
- Modify: `src/style.css` (replace entirely)

Design language: near-black `#07080C`, brand accent `#5577F5`, Instrument Serif italic for display lines (matches the "iA" logo), JetBrains Mono for labels/numbers, Inter for body. No card-grid-of-cards clutter; generous spacing; one accent color.

- [ ] **Step 1: Write the full `index.html`**

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ImóvelIA — A cidade inteira, analisada</title>
    <meta
      name="description"
      content="Análise independente de empreendimentos em São Paulo: 12 dimensões, pesos públicos, zero corretor. Gratuito."
    />
    <link
      rel="icon"
      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%235577F5'/%3E%3Ctext x='50' y='68' font-family='Georgia, serif' font-style='italic' font-size='60' fill='white' text-anchor='middle'%3EiA%3C/text%3E%3C/svg%3E"
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <nav class="nav">
      <a class="nav-logo" href="#topo" aria-label="ImóvelIA">
        <span class="logo-badge">iA</span>
        <span class="logo-nome">Imóvel<em>IA</em></span>
      </a>
      <a class="nav-cta" href="https://imovelia.vercel.app">Abrir o app</a>
    </nav>

    <!-- ── HERO: filme de scroll ───────────────────────────── -->
    <section id="hero" aria-label="Apresentação">
      <video
        id="hero-video"
        aria-hidden="true"
        muted
        playsinline
        preload="auto"
        poster="/video/hero-poster.jpg"
      ></video>
      <div class="hero-veu" aria-hidden="true"></div>

      <div class="hero-conteudo">
        <div class="hero-linha" data-etapa="0">
          <p class="eyebrow mono">São Paulo · análise independente</p>
          <h1 class="display">A cidade inteira,<br /><em>analisada.</em></h1>
        </div>
        <div class="hero-linha" data-etapa="1">
          <p class="display">
            <em class="acento">86</em> empreendimentos.<br />
            <em class="acento">12</em> dimensões.<br />
            Zero corretor.
          </p>
        </div>
        <div class="hero-linha hero-linha-final" data-etapa="2">
          <p class="display">Decida com <em>dados</em>,<br />não com discurso.</p>
          <a class="botao" href="https://imovelia.vercel.app">Explorar empreendimentos</a>
        </div>
      </div>

      <p class="hero-dica mono" aria-hidden="true">role para explorar ↓</p>
    </section>

    <main id="topo">
      <!-- ── STATS ─────────────────────────────────────────── -->
      <section class="stats" aria-label="Números">
        <div class="stats-grid">
          <div class="stat reveal">
            <span class="stat-num mono"><span class="contador" id="stat-total" data-valor="86">0</span></span>
            <span class="stat-rotulo">empreendimentos analisados</span>
          </div>
          <div class="stat reveal">
            <span class="stat-num mono"><span class="contador" id="stat-dimensoes" data-valor="12">0</span></span>
            <span class="stat-rotulo">dimensões no score</span>
          </div>
          <div class="stat reveal">
            <span class="stat-num mono"><span class="contador" id="stat-bairros" data-valor="48">0</span></span>
            <span class="stat-rotulo">bairros cobertos</span>
          </div>
        </div>
        <p class="stats-fonte mono" id="fonte-dados">dados ao vivo da nossa API</p>
      </section>

      <!-- ── COMO FUNCIONA ─────────────────────────────────── -->
      <section class="secao" id="como-funciona" aria-labelledby="t-como">
        <p class="eyebrow mono reveal">Como funciona</p>
        <h2 class="titulo reveal" id="t-como">Três passos.<br /><em>Nenhuma conversa de vendedor.</em></h2>
        <div class="passos">
          <article class="passo reveal">
            <span class="passo-num mono">01</span>
            <h3>Busque</h3>
            <p>Filtre por bairro, preço/m², financiamento, metrô. Mapa e lista, sem cadastro.</p>
          </article>
          <article class="passo reveal">
            <span class="passo-num mono">02</span>
            <h3>Analise</h3>
            <p>Cada empreendimento recebe um score 0–100 em 12 dimensões, com pesos públicos por perfil.</p>
          </article>
          <article class="passo reveal">
            <span class="passo-num mono">03</span>
            <h3>Decida</h3>
            <p>Compare lado a lado e decida com dados oficiais — FipeZAP, TJSP, Metrô, Reclame Aqui.</p>
          </article>
        </div>
      </section>

      <!-- ── METODOLOGIA ───────────────────────────────────── -->
      <section class="secao" id="metodologia" aria-labelledby="t-met">
        <p class="eyebrow mono reveal">Metodologia aberta</p>
        <h2 class="titulo reveal" id="t-met"><em>12 dimensões.</em><br />Pesos públicos e auditáveis.</h2>
        <p class="secao-sub reveal">
          Cada dimensão pontua de 0 a 100 com dados oficiais. Os pesos mudam conforme o seu
          perfil — morar, investir ou MCMV — e estão todos publicados no app.
        </p>
        <div class="dimensoes">
          <div class="dim-grupo reveal">
            <h3 class="dim-grupo-titulo mono">Core</h3>
            <div class="dim" data-nome="Preço relativo"><span>Preço relativo</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim" data-nome="Construtora"><span>Construtora</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim" data-nome="Localização"><span>Localização</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim" data-nome="Valorização histórica"><span>Valorização histórica</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim" data-nome="Obras futuras"><span>Obras futuras</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
          </div>
          <div class="dim-grupo reveal">
            <h3 class="dim-grupo-titulo mono">Investimento</h3>
            <div class="dim"><span>Rental yield</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim"><span>Viabilidade financeira</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim"><span>Liquidez de saída</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim"><span>Risco de obra</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
          </div>
          <div class="dim-grupo reveal">
            <h3 class="dim-grupo-titulo mono">Cidadania</h3>
            <div class="dim"><span>Segurança do entorno</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim"><span>Qualidade urbana</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
            <div class="dim"><span>Risco ambiental</span><div class="dim-barra"><div class="dim-barra-fill" data-peso="100"></div></div></div>
          </div>
        </div>
      </section>

      <!-- ── DESTAQUES ─────────────────────────────────────── -->
      <section class="secao" id="destaques" aria-labelledby="t-dest">
        <p class="eyebrow mono reveal">Destaques de hoje</p>
        <h2 class="titulo reveal" id="t-dest">Os <em>3 maiores scores</em><br />da cidade agora.</h2>
        <div class="destaques-grid" id="destaques-grid">
          <!-- preenchido por src/render.ts -->
        </div>
      </section>

      <!-- ── CTA FINAL ─────────────────────────────────────── -->
      <section class="cta-final" id="cta-final" aria-labelledby="t-cta">
        <div class="cta-fundo" aria-hidden="true"></div>
        <h2 class="display reveal" id="t-cta">O seu próximo endereço,<br /><em>sem achismo.</em></h2>
        <a class="botao botao-grande reveal" href="https://imovelia.vercel.app">Explorar empreendimentos</a>
        <p class="cta-nota mono reveal">gratuito · sem cadastro · metodologia pública</p>
      </section>
    </main>

    <footer class="rodape">
      <p>
        ImóvelIA — análise independente de imóveis em São Paulo.
        Dados oficiais (FipeZAP, Metrô SP, TJSP, Reclame Aqui), pesos públicos, sem comissão.
      </p>
      <p class="mono">
        <a href="https://imovelia.vercel.app">app</a> ·
        <a href="https://imovelia.vercel.app">metodologia</a> ·
        <a href="mailto:contato@imovelia.com.br">contato</a>
      </p>
    </footer>

    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 2: Write the full `src/style.css`**

```css
/* ── Tokens ─────────────────────────────────────────────── */
:root {
  --bg: #07080c;
  --bg-2: #0d0f16;
  --linha: rgba(255, 255, 255, 0.08);
  --texto: #f2f4f8;
  --texto-2: #8b93a7;
  --acento: #5577f5;
  --acento-claro: #8ca3ff;
  --serif: 'Instrument Serif', georgia, serif;
  --sans: 'Inter', system-ui, sans-serif;
  --mono: 'JetBrains Mono', ui-monospace, monospace;
  --larg: min(1120px, calc(100vw - 48px));
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html { scroll-behavior: smooth; }

body {
  background: var(--bg);
  color: var(--texto);
  font-family: var(--sans);
  font-size: 17px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

::selection { background: var(--acento); color: #fff; }

.mono {
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--texto-2);
}

a { color: inherit; }

/* ── Tipografia de display ──────────────────────────────── */
.display {
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(2.6rem, 7vw, 5.2rem);
  line-height: 1.04;
  letter-spacing: -0.01em;
  overflow-wrap: break-word;
}
.display em { font-style: italic; }
.display .acento, .titulo .acento { color: var(--acento-claro); }

.titulo {
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(2rem, 4.5vw, 3.4rem);
  line-height: 1.08;
}
.titulo em { font-style: italic; color: var(--acento-claro); }

.eyebrow { margin-bottom: 18px; color: var(--acento-claro); }

/* ── Nav ────────────────────────────────────────────────── */
.nav {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px clamp(20px, 4vw, 48px);
  background: linear-gradient(rgba(7, 8, 12, 0.75), transparent);
}
.nav-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.05rem;
}
.logo-badge {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--acento);
  font-family: var(--serif);
  font-style: italic;
  font-size: 1rem;
  color: #fff;
}
.logo-nome em { font-family: var(--serif); font-style: italic; }
.nav-cta {
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  padding: 9px 18px;
  border: 1px solid var(--linha);
  border-radius: 999px;
  background: rgba(13, 15, 22, 0.6);
  backdrop-filter: blur(12px);
  transition: border-color 0.25s, background 0.25s;
}
.nav-cta:hover { border-color: var(--acento); background: rgba(85, 119, 245, 0.15); }

/* ── Hero ───────────────────────────────────────────────── */
#hero {
  position: relative;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
}
#hero-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-veu {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 110%, rgba(85, 119, 245, 0.18), transparent 55%),
    linear-gradient(rgba(7, 8, 12, 0.55), rgba(7, 8, 12, 0.35) 45%, var(--bg) 98%);
}
.hero-conteudo {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
  padding: 0 24px;
}
.hero-linha {
  grid-area: 1 / 1;
  visibility: hidden; /* GSAP autoAlpha controla; JS de fallback exibe a 1ª */
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}
.hero-dica {
  position: absolute;
  bottom: 26px;
  left: 50%;
  transform: translateX(-50%);
  animation: pulso 2.4s ease-in-out infinite;
}
@keyframes pulso { 50% { opacity: 0.35; } }

/* ── Botões ─────────────────────────────────────────────── */
.botao {
  display: inline-block;
  padding: 14px 30px;
  border-radius: 999px;
  background: var(--acento);
  color: #fff;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  box-shadow: 0 8px 36px rgba(85, 119, 245, 0.35);
  transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
}
.botao:hover {
  transform: translateY(-2px);
  background: #6b89ff;
  box-shadow: 0 12px 44px rgba(85, 119, 245, 0.5);
}
.botao-grande { padding: 18px 40px; font-size: 1.05rem; }

/* ── Seções ─────────────────────────────────────────────── */
main { position: relative; z-index: 1; background: var(--bg); }
.secao {
  width: var(--larg);
  margin: 0 auto;
  padding: clamp(90px, 12vw, 150px) 0;
  border-top: 1px solid var(--linha);
}
.secao-sub { max-width: 560px; margin-top: 20px; color: var(--texto-2); }

/* ── Stats ──────────────────────────────────────────────── */
.stats { width: var(--larg); margin: 0 auto; padding: clamp(70px, 9vw, 110px) 0 60px; }
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}
.stat { display: flex; flex-direction: column; gap: 6px; }
.stat-num {
  font-size: clamp(2.8rem, 6vw, 4.6rem);
  font-weight: 500;
  color: var(--acento-claro);
  line-height: 1;
}
.stat-rotulo { color: var(--texto-2); font-size: 0.95rem; }
.stats-fonte { margin-top: 34px; }

/* ── Passos ─────────────────────────────────────────────── */
.passos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
  margin-top: 56px;
}
.passo {
  padding: 30px 26px;
  border: 1px solid var(--linha);
  border-radius: 18px;
  background: linear-gradient(160deg, var(--bg-2), rgba(13, 15, 22, 0.4));
  transition: border-color 0.3s, transform 0.3s;
}
.passo:hover { border-color: rgba(85, 119, 245, 0.45); transform: translateY(-4px); }
.passo-num { color: var(--acento-claro); }
.passo h3 {
  font-family: var(--serif);
  font-size: 1.7rem;
  font-weight: 400;
  margin: 14px 0 10px;
}
.passo p { color: var(--texto-2); font-size: 0.95rem; }

/* ── Dimensões ──────────────────────────────────────────── */
.dimensoes {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
  margin-top: 56px;
}
.dim-grupo-titulo { margin-bottom: 18px; color: var(--acento-claro); }
.dim { margin-bottom: 16px; font-size: 0.92rem; }
.dim span { display: block; margin-bottom: 7px; color: var(--texto); }
.dim-barra {
  height: 3px;
  border-radius: 2px;
  background: var(--linha);
  overflow: hidden;
}
.dim-barra-fill {
  width: 0;
  height: 100%;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--acento), var(--acento-claro));
}

/* ── Destaques ──────────────────────────────────────────── */
.destaques-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
  margin-top: 56px;
}
.card-destaque {
  position: relative;
  padding: 30px 26px;
  border: 1px solid var(--linha);
  border-radius: 18px;
  background: linear-gradient(160deg, var(--bg-2), rgba(13, 15, 22, 0.4));
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: border-color 0.3s, transform 0.3s;
}
.card-destaque:hover { border-color: rgba(85, 119, 245, 0.45); transform: translateY(-4px); }
.card-rank { color: var(--acento-claro); }
.card-score {
  position: absolute;
  top: 24px;
  right: 26px;
  font-family: var(--mono);
  color: var(--acento-claro);
}
.card-score span { font-size: 1.9rem; font-weight: 500; }
.card-score small { color: var(--texto-2); }
.card-nome {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.55rem;
  line-height: 1.15;
  padding-right: 70px;
}
.card-meta { text-transform: none; letter-spacing: 0.04em; }
.card-linha {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
  color: var(--texto-2);
  border-top: 1px solid var(--linha);
  padding-top: 10px;
}
.card-linha strong { color: var(--texto); font-weight: 600; }
.card-verd {
  margin-top: 6px;
  align-self: flex-start;
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(85, 119, 245, 0.5);
  color: var(--acento-claro);
}

/* ── CTA final ──────────────────────────────────────────── */
.cta-final {
  position: relative;
  text-align: center;
  padding: clamp(120px, 16vw, 200px) 24px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 34px;
  border-top: 1px solid var(--linha);
}
.cta-fundo {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 50% 120%, rgba(85, 119, 245, 0.22), transparent 60%),
    url('/video/hero-poster.jpg') center/cover;
  opacity: 0.25;
  z-index: -1;
}
.cta-nota { margin-top: -10px; }

/* ── Rodapé ─────────────────────────────────────────────── */
.rodape {
  width: var(--larg);
  margin: 0 auto;
  padding: 44px 0 60px;
  border-top: 1px solid var(--linha);
  display: flex;
  justify-content: space-between;
  gap: 24px;
  color: var(--texto-2);
  font-size: 0.85rem;
}
.rodape a { color: var(--texto-2); }
.rodape a:hover { color: var(--texto); }

/* ── Responsivo ─────────────────────────────────────────── */
@media (max-width: 820px) {
  .stats-grid, .passos, .dimensoes, .destaques-grid { grid-template-columns: 1fr; }
  .rodape { flex-direction: column; }
  .card-destaque { max-width: 480px; }
}
```

- [ ] **Step 3: Visual check**

Run dev server (`npx vite --port 5180`, background) and load `http://localhost:5180`. The hero shows the poster-backed video element with all hero lines hidden (CSS `visibility: hidden` — expected until Task 7 wires GSAP; temporarily verify markup by checking the DOM, not visuals). Sections below render with correct dark styling. Take a screenshot if browser tooling is available; otherwise `curl -s http://localhost:5180 | grep -c 'hero-linha'` → expected `3`.

- [ ] **Step 4: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add index.html src/style.css
git commit -m "feat: full landing markup and dark cinematic design system"
```

---

### Task 6: Render module + entry wiring

**Files:**
- Create: `src/render.ts`
- Modify: `src/main.ts` (replace stub)

- [ ] **Step 1: Write `src/render.ts`**

```ts
import type { DadosLanding } from './data/types';
import { formatarPreco, formatarVariacao } from './data/format';

function definirContador(id: string, valor: number): void {
  const el = document.getElementById(id);
  if (el) el.dataset.valor = String(valor);
}

export function renderizar(dados: DadosLanding): void {
  definirContador('stat-total', dados.total);
  definirContador('stat-dimensoes', 12);
  definirContador('stat-bairros', dados.totalBairros);

  const grid = document.getElementById('destaques-grid');
  if (grid) {
    grid.innerHTML = dados.top3
      .map(
        (e, i) => `
      <article class="card-destaque reveal">
        <p class="card-rank mono">Nº ${i + 1} · score</p>
        <p class="card-score"><span>${e.T}</span><small>/100</small></p>
        <h3 class="card-nome">${e.nome}</h3>
        <p class="card-meta mono">${e.bairro} · ${e.co} · ${e.ano}</p>
        <p class="card-linha"><span>Preço mediano</span><strong>${formatarPreco(e.pm)}</strong></p>
        <p class="card-linha"><span>Valorização</span><strong>${formatarVariacao(e.var12)}</strong></p>
        <span class="card-verd">${e.verd}</span>
      </article>`,
      )
      .join('');
  }

  const fonte = document.getElementById('fonte-dados');
  if (fonte && !dados.aoVivo) fonte.textContent = 'dados de referência (snapshot local)';
}
```

- [ ] **Step 2: Replace `src/main.ts`**

```ts
import './style.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { carregarDados } from './data/api';
import { renderizar } from './render';
import { initHero } from './scroll/hero';
import { initReveals } from './scroll/reveals';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

initHero(reduzido);

carregarDados().then((dados) => {
  renderizar(dados);
  initReveals(reduzido);
  // Os cards injetados mudam a altura da página; re-mede os triggers.
  ScrollTrigger.refresh();
});
```

Note: `./scroll/hero` and `./scroll/reveals` don't exist yet — create both as minimal placeholders **in this task** so the build passes, then fill them in Tasks 7–8:

`src/scroll/hero.ts` (minimal version, completed in Task 7):
```ts
export function initHero(_reduzido: boolean): void {
  // Filme de scroll implementado na sequência (GSAP ScrollTrigger).
  const primeira = document.querySelector<HTMLElement>('.hero-linha[data-etapa="0"]');
  if (primeira) primeira.style.visibility = 'visible';
}
```

`src/scroll/reveals.ts` (minimal version, completed in Task 8):
```ts
export function initReveals(_reduzido: boolean): void {
  document.querySelectorAll<HTMLElement>('.contador').forEach((el) => {
    el.textContent = el.dataset.valor ?? '0';
  });
}
```

- [ ] **Step 3: Verify build + behavior**

Run: `cd /Users/brunoarantes/imovelia-landing && npm run build`
Expected: tsc passes, vite build succeeds.

Run dev server and check the destaques grid renders 3 cards (API is down → fallback path → footer note "dados de referência"). Console must show no errors. Check: `curl -s http://localhost:5180` serves; for DOM verification use browser tooling if available, else proceed (covered by unit tests + Task 9 verification).

- [ ] **Step 4: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add src/
git commit -m "feat: render live/fallback data into stats and destaques"
```

---

### Task 7: Hero scroll film (GSAP video scrub)

**Files:**
- Modify: `src/scroll/hero.ts` (replace minimal version)

- [ ] **Step 1: Write the full implementation**

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Filme de scroll: o hero fica fixo por 4 alturas de tela enquanto o
// vídeo avança/retrocede com o scroll e as headlines se revezam.
export function initHero(reduzido: boolean): void {
  const video = document.querySelector<HTMLVideoElement>('#hero-video');
  if (!video) return;

  const fonte = matchMedia('(max-width: 768px)').matches
    ? '/video/hero-720.mp4'
    : '/video/hero-1080.mp4';
  video.src = fonte;
  video.load();

  const linhas = gsap.utils.toArray<HTMLElement>('.hero-linha');

  if (reduzido) {
    // Sem scrub: vídeo vira loop ambiente e só a 1ª headline aparece.
    video.loop = true;
    video.autoplay = true;
    video.play().catch(() => {});
    gsap.set(linhas[0], { autoAlpha: 1 });
    return;
  }

  const montar = (): void => {
    const duracao = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : 12;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: '+=400%',
        scrub: 0.6,
        pin: true,
        anticipatePin: 1,
      },
    });

    // Scrub do vídeo ao longo de toda a timeline (duração total = 1).
    tl.fromTo(video, { currentTime: 0 }, { currentTime: duracao, duration: 1 }, 0);

    // Headlines: etapa i ocupa ~30% do progresso; a última permanece.
    linhas.forEach((linha, i) => {
      const inicio = 0.04 + i * 0.32;
      tl.fromTo(
        linha,
        { autoAlpha: 0, y: 44 },
        { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power2.out' },
        inicio,
      );
      if (i < linhas.length - 1) {
        tl.to(
          linha,
          { autoAlpha: 0, y: -44, duration: 0.07, ease: 'power2.in' },
          inicio + 0.22,
        );
      }
    });

    // Dica "role para explorar" some assim que o scroll começa.
    tl.to('.hero-dica', { autoAlpha: 0, duration: 0.04 }, 0.02);
  };

  let montado = false;
  const montarUmaVez = (): void => {
    if (montado) return;
    montado = true;
    montar();
  };

  if (video.readyState >= 1) montarUmaVez();
  else {
    video.addEventListener('loadedmetadata', montarUmaVez, { once: true });
    // Vídeo indisponível: o filme de headlines roda mesmo assim sobre o poster.
    video.addEventListener('error', montarUmaVez, { once: true });
  }
}
```

- [ ] **Step 2: Verify in browser**

`npm run build` passes. In the dev server: scrolling through the first ~4 screen heights scrubs the video forward; scrolling up scrubs backward; the three headlines fade in/out in sequence; the last one (with CTA button) stays; after the pinned range the page continues to the stats section. No console errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add src/scroll/hero.ts
git commit -m "feat: scroll-scrubbed video hero with pinned headline film"
```

---

### Task 8: Scroll reveals, counters and methodology bars

**Files:**
- Modify: `src/scroll/reveals.ts` (replace minimal version)

- [ ] **Step 1: Write the full implementation**

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Animações de entrada das seções abaixo do hero.
// Chamado DEPOIS de renderizar() — os cards de destaque já existem no DOM.
export function initReveals(reduzido: boolean): void {
  const contadores = document.querySelectorAll<HTMLElement>('.contador');
  const barras = document.querySelectorAll<HTMLElement>('.dim-barra-fill');

  if (reduzido) {
    contadores.forEach((el) => { el.textContent = el.dataset.valor ?? '0'; });
    barras.forEach((el) => { el.style.width = `${el.dataset.peso ?? 100}%`; });
    return;
  }

  gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 48,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 84%' },
    });
  });

  contadores.forEach((el) => {
    const alvo = Number(el.dataset.valor ?? 0);
    const obj = { n: 0 };
    gsap.to(obj, {
      n: alvo,
      duration: 1.6,
      ease: 'power2.out',
      snap: { n: 1 },
      onUpdate: () => { el.textContent = String(Math.round(obj.n)); },
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });

  barras.forEach((el, i) => {
    gsap.to(el, {
      width: `${el.dataset.peso ?? 100}%`,
      duration: 1.1,
      ease: 'power3.inOut',
      delay: (i % 12) * 0.06,
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });
}
```

- [ ] **Step 2: Verify in browser**

`npm run build` passes. In the dev server: stats count up from 0 when scrolled into view; section blocks fade/slide in; the 12 dimension bars sweep in with stagger; destaque cards reveal. No console errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/brunoarantes/imovelia-landing
git add src/scroll/reveals.ts
git commit -m "feat: scroll reveals, animated counters and dimension bars"
```

---

### Task 9: Full verification pass

**Files:** none (verification only).

- [ ] **Step 1: Run the test suite and build**

Run: `cd /Users/brunoarantes/imovelia-landing && npx vitest run && npm run build`
Expected: all tests pass; build succeeds; note `dist/` total size (video dominates — that's expected and CDN-served).

- [ ] **Step 2: Desktop walkthrough**

With the dev server running, walk the full page (screenshots if browser tooling available): hero scrub down AND up, headline sequence, stats counters, como funciona, metodologia bars, destaques (fallback data while API is down), CTA final, footer. Confirm zero console errors.

- [ ] **Step 3: Mobile + reduced-motion checks**

- Mobile: viewport 390×844 — single column sections, 720p video source selected (check the video element's `src` in DOM), scrub works with touch-style scrolling.
- Reduced motion: emulate `prefers-reduced-motion: reduce` (or temporarily hardcode `reduzido = true` in `main.ts`, verify, revert): video plays as ambient loop, no pinning, counters/bars show final values immediately.

- [ ] **Step 4: Fallback and live-data paths**

- Fallback: already exercised (API down). Footer shows "dados de referência (snapshot local)".
- Live path: covered by unit tests (mocked). When the backend is back, re-check visually — not a blocker for deploy.

- [ ] **Step 5: Lighthouse (best effort)**

If Chrome tooling is available: `npx lighthouse http://localhost:5180 --quiet --only-categories=performance,accessibility --chrome-flags="--headless"` — target ≥85 performance (video weight is deferred via `preload` on a poster-first element), ≥95 accessibility. Fix only regressions caused by this plan's code (e.g., missing alt/aria, layout shift), not platform noise.

- [ ] **Step 6: Commit any fixes**

```bash
cd /Users/brunoarantes/imovelia-landing
git add -A
git commit -m "fix: verification pass adjustments"
```
(Skip commit if no changes.)

---

### Task 10: Backend CORS allowlist update

**Files:**
- Modify: `/Users/brunoarantes/imovelia-backend/server.js:20-23`

- [ ] **Step 1: Add the landing origin to the default allowlist**

In `server.js`, change:
```js
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'https://imovelia.vercel.app',
];
```
to:
```js
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5180',
  'https://imovelia.vercel.app',
  'https://imovelia-landing.vercel.app',
];
```
(`localhost:5180` is the landing dev port; if Vercel assigns a different production URL in Task 11, update this line accordingly before pushing.)

- [ ] **Step 2: Sanity-check the backend boots**

Run: `cd /Users/brunoarantes/imovelia-backend && timeout 6 node server.js; true`
Expected: server starts and logs the listening port (Supabase count may log an error while the production DB issue persists — that's pre-existing, not caused by this change).

- [ ] **Step 3: Commit and push (Railway redeploys from GitHub)**

```bash
cd /Users/brunoarantes/imovelia-backend
git add server.js
git commit -m "feat(cors): libera origem da nova landing"
git push origin main
```

---

### Task 11: GitHub repo + Vercel deploy

**Files:**
- Create: `README.md` in `imovelia-landing`

- [ ] **Step 1: Write README**

````markdown
# ImóvelIA — Landing

Landing cinematográfica do ImóvelIA: hero com vídeo controlado pelo scroll
(GSAP ScrollTrigger + vídeo all-intra), dados ao vivo da API com fallback local.

- App: https://imovelia.vercel.app
- Stack: Vite + TypeScript + GSAP · deploy: Vercel

## Desenvolvimento

```bash
npm install
npm run dev    # http://localhost:5173
npm test       # vitest
npm run build  # type-check + build de produção
```

O vídeo do hero está em `public/video/` (créditos em `CREDITS.md`).
````

- [ ] **Step 2: Commit README, create GitHub repo, push**

```bash
cd /Users/brunoarantes/imovelia-landing
git add README.md
git commit -m "docs: README"
gh repo create bruno-dotcom12/imovelia-landing --public --source=. --push
```
If `gh` is not authenticated, ask Bruno to run `! gh auth login` (or create the repo manually and `git push`).

- [ ] **Step 3: Deploy to Vercel (user checkpoint)**

Vercel deploy needs Bruno's account. Two options — ask him to pick:
1. **Dashboard import (recommended):** vercel.com → Add New Project → import `imovelia-landing` from GitHub. Framework preset: Vite. No env vars needed.
2. **CLI:** Bruno runs `! npx vercel login`, then we run `npx vercel --prod --yes` from the project root.

- [ ] **Step 4: Post-deploy check**

- Open the production URL; confirm the hero video loads and scrubs.
- If the assigned URL differs from `https://imovelia-landing.vercel.app`, update `DEFAULT_CORS_ORIGINS` in `imovelia-backend/server.js`, commit, push (repeat Task 10 step 3).
- When the backend outage is resolved, confirm the stats strip switches to live numbers (footer shows "dados ao vivo da nossa API").

---

## Out of scope / flagged

- **Backend outage:** production API returns 500 (Supabase "fetch failed" from Railway — likely a paused free-tier Supabase project; check the Supabase dashboard and restore the project). Not part of this plan; flag to Bruno.
- Repointing imovelia.vercel.app or any change to the existing app.
