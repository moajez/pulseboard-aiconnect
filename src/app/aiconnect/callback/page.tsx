import type { Metadata } from 'next';
import { SignInCallback } from './SignInCallback';

export const metadata: Metadata = {
  title: 'Connecting AI Account | PulseBoard',
  robots: { index: false, follow: false },
};

export default function CallbackPage() {
  return <SignInCallback />;
}
