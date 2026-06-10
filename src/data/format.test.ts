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
