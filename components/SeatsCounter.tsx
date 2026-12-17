'use client';

import { useEffect, useState } from 'react';

export const SEATS_REFRESH = 'seats:refresh';

export default function SeatsCounter({ label }: { label: string }) {
  const [seats, setSeats] = useState<{ left: number; capacity: number } | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch('/api/seats');
        if (!r.ok) return;
        const d = await r.json();
        if (alive && Number.isFinite(d.left) && Number.isFinite(d.capacity)) setSeats(d);
      } catch {}
    };
    load();
    window.addEventListener(SEATS_REFRESH, load);
    return () => { alive = false; window.removeEventListener(SEATS_REFRESH, load); };
  }, []);

  return (
    <div id="seats" hidden={!seats}>
      <dt hidden></dt>
      <dd className="mono"><span id="seats-n">{seats ? `${seats.left} / ${seats.capacity} ${label}` : ''}</span></dd>
    </div>
  );
}
