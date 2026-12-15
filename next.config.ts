import type { NextConfig } from 'next';
import { LOCAL_CONNECT_SOURCES } from '@tensorpass/aiconnect/local-connection';

const connectSources = [
  "'self'",
  'https://openrouter.ai',
  'https://plan.tensorpass.app',
  ...LOCAL_CONNECT_SOURCES,
];

const cspHeader = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src ${connectSources.join(' ')}`,
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
