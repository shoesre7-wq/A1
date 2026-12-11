import { flushSync } from 'react-dom';

/**
 * Checks whether the browser supports discrete `overlay` top-layer exit transitions.
 */
function supportsDiscreteOverlayExit(): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false;
  return CSS.supports('transition-behavior', 'allow-discrete') && CSS.supports('overlay', 'auto');
}

/**
 * Closes a native `<dialog>` gracefully, playing its CSS exit animation
 * even on browsers without discrete `overlay` transition support.
 */
export function closeTopLayerDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || !dialog.open) return;

  if (supportsDiscreteOverlayExit()) {
    dialog.close();
    return;
  }

  if (dialog.hasAttribute('data-closing')) return;
  dialog.setAttribute('data-closing', '');

  const animations = typeof dialog.getAnimations === 'function' ? dialog.getAnimations() : [];
  if (animations.length === 0) {
    dialog.removeAttribute('data-closing');
    dialog.close();
    return;
  }

  Promise.allSettled(animations.map((a) => a.finished)).finally(() => {
    dialog.removeAttribute('data-closing');
    if (dialog.open) {
      dialog.close();
    }
  });
}

/**
 * Runs a same-document View Transition progressively when supported and
 * when the user does not prefer reduced motion. Always executes `update()`
 * immediately as a safe fallback.
 */
export function runViewTransition(update: () => void, onFinished?: () => void) {
  if (typeof document === 'undefined') {
    update();
    onFinished?.();
    return;
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const startVT = (document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  }).startViewTransition;

  if (!startVT || prefersReduced) {
    update();
    onFinished?.();
    return;
  }

  try {
    const transition = startVT.call(document, () => {
      flushSync(() => {
        update();
      });
    });
    if (onFinished) {
      transition.finished.finally(onFinished);
    }
  } catch {
    update();
    onFinished?.();
  }
}
