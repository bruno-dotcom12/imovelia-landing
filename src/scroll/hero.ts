import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Filme de scroll: o hero fica fixo por 4 alturas de tela enquanto o
// vídeo avança/retrocede com o scroll e as headlines se revezam.
export function initHero(reduzido: boolean): void {
  const video = document.querySelector<HTMLVideoElement>('#hero-video');
  if (!video) return;

  const fonte = matchMedia('(max-width: 768px)').matches
    ? '/video/hero-720.mp4'
    : '/video/hero-1080.mp4';
  video.src = fonte;
  video.load();

  const linhas = gsap.utils.toArray<HTMLElement>('.hero-linha');

  if (reduzido) {
    // Sem scrub: vídeo vira loop ambiente e só a 1ª headline aparece.
    video.loop = true;
    video.autoplay = true;
    video.play().catch(() => {});
    gsap.set(linhas[0], { autoAlpha: 1 });
    return;
  }

  const montar = (): void => {
    const duracao = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : 12;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: '+=400%',
        scrub: 0.6,
        pin: true,
        anticipatePin: 1,
      },
    });

    // Scrub do vídeo ao longo de toda a timeline (duração total = 1).
    tl.fromTo(video, { currentTime: 0 }, { currentTime: duracao, duration: 1 }, 0);

    // Headlines: etapa i ocupa ~30% do progresso; a última permanece.
    linhas.forEach((linha, i) => {
      const inicio = 0.04 + i * 0.32;
      tl.fromTo(
        linha,
        { autoAlpha: 0, y: 44 },
        { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power2.out' },
        inicio,
      );
      if (i < linhas.length - 1) {
        tl.to(
          linha,
          { autoAlpha: 0, y: -44, duration: 0.07, ease: 'power2.in' },
          inicio + 0.22,
        );
      }
    });

    // Dica "role para explorar" some assim que o scroll começa.
    tl.to('.hero-dica', { autoAlpha: 0, duration: 0.04 }, 0.02);
  };

  let montado = false;
  const montarUmaVez = (): void => {
    if (montado) return;
    montado = true;
    montar();
  };

  if (video.readyState >= 1) montarUmaVez();
  else {
    video.addEventListener('loadedmetadata', montarUmaVez, { once: true });
    // Vídeo indisponível: o filme de headlines roda mesmo assim sobre o poster.
    video.addEventListener('error', montarUmaVez, { once: true });
  }
}
