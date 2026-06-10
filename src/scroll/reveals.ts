import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Animações de entrada das seções abaixo do hero.
// Chamado DEPOIS de renderizar() — os cards de destaque já existem no DOM.
export function initReveals(reduzido: boolean): void {
  const contadores = document.querySelectorAll<HTMLElement>('.contador');
  const barras = document.querySelectorAll<HTMLElement>('.dim-barra-fill');

  if (reduzido) {
    contadores.forEach((el) => { el.textContent = el.dataset.valor ?? '0'; });
    barras.forEach((el) => { el.style.width = `${el.dataset.peso ?? 100}%`; });
    return;
  }

  gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 48,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 84%' },
    });
  });

  contadores.forEach((el) => {
    const alvo = Number(el.dataset.valor ?? 0);
    const obj = { n: 0 };
    gsap.to(obj, {
      n: alvo,
      duration: 1.6,
      ease: 'power2.out',
      snap: { n: 1 },
      onUpdate: () => { el.textContent = String(Math.round(obj.n)); },
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });

  barras.forEach((el, i) => {
    gsap.to(el, {
      width: `${el.dataset.peso ?? 100}%`,
      duration: 1.1,
      ease: 'power3.inOut',
      delay: (i % 12) * 0.06,
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });
}
