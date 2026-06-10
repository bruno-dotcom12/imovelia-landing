export function initReveals(_reduzido: boolean): void {
  document.querySelectorAll<HTMLElement>('.contador').forEach((el) => {
    el.textContent = el.dataset.valor ?? '0';
  });
}
