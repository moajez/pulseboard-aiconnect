'use client';

import type { ReactNode } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';

const client = new AiConnect({
  siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY || undefined,
  signInCallback: '/aiconnect/callback',
});

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AiConnectProvider client={client} locale="en">
      {children}
    </AiConnectProvider>
  );
}
