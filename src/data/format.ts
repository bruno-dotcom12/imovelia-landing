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
