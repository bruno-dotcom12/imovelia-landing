import './style.css';
import { carregarDados } from './data/api';
import { renderizar } from './render';
import { initHero } from './scroll/hero';
import { initReveals } from './scroll/reveals';

const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

initHero(reduzido);

carregarDados().then((dados) => {
  renderizar(dados);
  initReveals(reduzido);
});
