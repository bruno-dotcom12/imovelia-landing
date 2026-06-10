export function initHero(_reduzido: boolean): void {
  // Filme de scroll implementado na sequência (GSAP ScrollTrigger).
  const primeira = document.querySelector<HTMLElement>('.hero-linha[data-etapa="0"]');
  if (primeira) primeira.style.visibility = 'visible';
}
