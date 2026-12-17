'use client';

import { useEffect } from 'react';
import { initReveal } from '@/lib/reveal';

export default function Reveal() {
  useEffect(() => initReveal(), []);
  return null;
}
