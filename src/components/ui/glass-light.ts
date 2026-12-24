import type { PointerEvent } from 'react';

// Move the reflected highlight across the glass and rotate only its artwork.
// The hit targets and text stay on the page plane.
export const glassLight = {
  onPointerMove({ currentTarget: panel, clientX, clientY, pointerType }: PointerEvent<HTMLElement>) {
    if (pointerType !== 'mouse' || document.documentElement.dataset.motion === 'off') return;
    const bounds = panel.getBoundingClientRect();
    const x = (clientX - bounds.left) / bounds.width;
    const y = (clientY - bounds.top) / bounds.height;
    panel.style.setProperty('--glint-x', x * 100 + '%');
    panel.style.setProperty('--glint-y', y * 100 + '%');
    panel.style.setProperty('--tilt', (x - 0.5) * 24 + 'deg');
    panel.style.setProperty('--lift', (0.5 - y) * 22 + 'deg');
  },
  onPointerLeave({ currentTarget: panel }: PointerEvent<HTMLElement>) {
    for (const key of ['--glint-x', '--glint-y', '--tilt', '--lift']) panel.style.removeProperty(key);
  },
};
