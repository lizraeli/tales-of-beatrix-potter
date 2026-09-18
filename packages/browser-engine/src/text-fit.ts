export type TextFitter = {
  fit: () => void;
  destroy: () => void;
};

export function createTextFitter(
  root: HTMLElement,
  scrollContainer: HTMLElement,
): TextFitter {
  function fit(): void {
    const styles = getComputedStyle(scrollContainer);
    const availableWidth =
      scrollContainer.clientWidth -
      Number.parseFloat(styles.paddingLeft) -
      Number.parseFloat(styles.paddingRight);

    if (availableWidth <= 0) {
      return;
    }

    root.querySelectorAll<HTMLElement>('[data-nowrap="true"]').forEach((block) => {
      block.style.fontSize = block.dataset.baseFontSize ?? '';
      block.style.wordSpacing = '';
      const width = block.scrollWidth;
      const fontSize = Number.parseFloat(getComputedStyle(block).fontSize);
      if (width <= 0 || fontSize <= 0) {
        return;
      }

      if (width > availableWidth || block.dataset.fill === 'true') {
        block.style.fontSize = `${fontSize * (availableWidth / width)}px`;
      }
    });
  }

  const observer =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
  observer?.observe(scrollContainer);

  if (document.fonts) {
    void document.fonts.ready.then(fit);
  }

  return {
    fit,
    destroy() {
      observer?.disconnect();
    },
  };
}
