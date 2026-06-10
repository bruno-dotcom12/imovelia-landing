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
