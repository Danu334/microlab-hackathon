'use client';

import { useEffect } from 'react';
import { restoreScroll } from '@/lib/scroll-restore';

export default function Scene3D() {
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    import('@/lib/scene/scene').then(async ({ initScene }) => {
      if (cancelled) return;
      const c = await initScene();
      if (cancelled) c(); else { cleanup = c; requestAnimationFrame(restoreScroll); }
    }).catch(e => { console.warn('3D scene disabled:', e); if (!cancelled) restoreScroll(); });
    return () => { cancelled = true; cleanup?.(); };
  }, []);

  // .glow sits behind the canvas; .fx (viewfinder brackets, HUD, grain, vignette) on top. Driven by scene.ts.
  return (
    <div id="stage3d" aria-hidden="true">
      <div className="glow"></div>
      <canvas></canvas>
      <div className="fx">
        <i className="vf tl"></i><i className="vf tr"></i><i className="vf bl"></i><i className="vf br"></i>
        <div className="hud mono"><span>01 cube</span><span>02 esp32</span><span>03 parts</span><em>0000</em></div>
      </div>
      <div className="labels"></div>
    </div>
  );
}
