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
