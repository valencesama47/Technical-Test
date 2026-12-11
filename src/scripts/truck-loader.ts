const IDLE_TIMEOUT_MS = 2000;

function supportsWebGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    // Browsers cap live WebGL contexts; release the probe before three.js creates its own.
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

function whenIdle(callback: () => void): void {
  if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
  else setTimeout(callback, 200);
}

function whenLoaded(callback: () => void): void {
  if (document.readyState === 'complete') callback();
  else window.addEventListener('load', callback, { once: true });
}

// three.js is only fetched after the page has loaded and gone idle so it never competes with the LCP image.
export function scheduleTruckScene(): void {
  const container = document.querySelector<HTMLElement>('[data-truck-scene]');
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !supportsWebGl()) return;

  whenLoaded(() =>
    whenIdle(() => {
      import('./truck-scene')
        .then(({ mountTruckScene }) => mountTruckScene(container))
        .catch((error: unknown) => {
          // The static illustration stays in place; report so the failure is not invisible.
          console.error('Truck scene failed to load', error);
        });
    }),
  );
}
