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
