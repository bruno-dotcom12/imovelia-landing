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
