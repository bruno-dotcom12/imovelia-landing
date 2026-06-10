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
