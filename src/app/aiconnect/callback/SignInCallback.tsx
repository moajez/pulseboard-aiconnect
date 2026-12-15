'use client';

import { useEffect } from 'react';
import { finishSignIn } from '@tensorpass/aiconnect/callback';

export function SignInCallback() {
  useEffect(() => {
    finishSignIn();
  }, []);

  return (
    <main style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      color: '#475569',
      fontSize: '0.95rem',
    }}>
      <p>Completing your AI account connection…</p>
    </main>
  );
}
