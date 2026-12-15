import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: 'PulseBoard — Zero-Bill AI Product Roadmap & Feedback Portal (TensorPass AI Connect)',
  description:
    'Interactive Product Roadmap, Changelog & Customer Feedback Portal where visitors search specs and submit gated upvotes on their own ChatGPT, Claude, Gemini, or OpenRouter account via TensorPass AI Connect + MCP.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
