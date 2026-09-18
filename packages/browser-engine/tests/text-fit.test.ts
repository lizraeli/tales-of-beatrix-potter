import { describe, expect, it } from 'vitest';

import { createTextFitter } from '../src/text-fit';

describe('text fitting', () => {
  it('shrinks nowrap blocks to the scroll container width', () => {
    const scrollContainer = document.createElement('main');
    const root = document.createElement('article');
    const block = document.createElement('p');
    block.dataset.nowrap = 'true';
    block.dataset.baseFontSize = '20px';
    block.style.fontSize = '20px';
    root.appendChild(block);
    scrollContainer.appendChild(root);
    document.body.appendChild(scrollContainer);
    Object.defineProperty(scrollContainer, 'clientWidth', { value: 500 });
    Object.defineProperty(block, 'scrollWidth', { value: 1_000 });

    const fitter = createTextFitter(root, scrollContainer);
    fitter.fit();

    expect(block.style.fontSize).toBe('10px');
    fitter.destroy();
  });
});
