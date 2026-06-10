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
