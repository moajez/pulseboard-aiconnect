import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { checkToolResult } from '@tensorpass/aiconnect';
import type { GuardPolicy } from '@tensorpass/aiconnect';
import { z } from 'zod';
import {
  AREAS,
  RELEASES,
  STATUSES,
  getItemBySlug,
  recordFeatureVote,
  searchItems,
} from '@/lib/roadmapData';

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 64_000;
const RATE_LIMIT = 60;
const WINDOW_MS = 60_000;

const SERVER_GUARD_POLICY: GuardPolicy = {
  denyPatterns: ['\\bpostgres\\b', '\\bsk-[a-zA-Z0-9]{16,}\\b', '__pulseboardItems'],
  withholdPatterns: [],
};

const rateWindows = new Map<string, { start: number; count: number }>();

function checkRateLimit(address: string, now = Date.now()): { ok: boolean; retryAfter: number } {
  for (const [key, entry] of rateWindows) {
    if (now - entry.start < WINDOW_MS) {
      break;
    }
    rateWindows.delete(key);
  }
  const existing = rateWindows.get(address);
  if (existing) {
    existing.count += 1;
    const retryAfter = Math.max(1, Math.ceil((existing.start + WINDOW_MS - now) / 1000));
    return { ok: existing.count <= RATE_LIMIT, retryAfter };
  }
  if (rateWindows.size >= 5_000) {
    return { ok: false, retryAfter: 30 };
  }
  rateWindows.set(address, { start: now, count: 1 });
  return { ok: true, retryAfter: 0 };
}

function safeJsonResult(payload: unknown) {
  const text = JSON.stringify(payload);
  const verdict = checkToolResult(text, SERVER_GUARD_POLICY);
  if (!verdict.ok) {
    return {
      isError: true,
      content: [{ type: 'text' as const, text: 'Result withheld by server output policy.' }],
    };
  }
  return {
    content: [{ type: 'text' as const, text }],
  };
}

function buildMcpServer(): McpServer {
  const server = new McpServer({
    name: 'pulseboard-roadmap',
    version: '1.0.0',
  });

  server.registerTool(
    'list_roadmap_filters',
    {
      title: 'List roadmap filters',
      description:
        'List the accepted product areas, roadmap statuses, and release tags on PulseBoard. Call this once before filtering search_roadmap_items.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async () =>
      safeJsonResult({
        areas: AREAS,
        statuses: STATUSES,
        releases: RELEASES,
      }),
  );

  server.registerTool(
    'search_roadmap_items',
    {
      title: 'Search roadmap items',
      description:
        'Search PulseBoard roadmap features and changelog releases by keyword, product area, status, or release tag. Send only filters the visitor asked for; if nothing matches, relax one filter and search again.',
      inputSchema: {
        query: z
          .string()
          .max(80)
          .optional()
          .describe('Optional keyword matching a feature title, summary, or specification. Omit for all items.'),
        area: z
          .enum(['sdk-core', 'ai-wallet', 'mcp-server', 'analytics', 'enterprise'])
          .optional()
          .describe(
            'Optional product area: sdk-core (SDK & protocols), ai-wallet (Wallet & onboarding), mcp-server (MCP tools & tasks), analytics (Demand insights), or enterprise (Approval gates & 2FA). Leave out unless requested.',
          ),
        status: z
          .enum(['shipped', 'in_progress', 'planned', 'under_review'])
          .optional()
          .describe(
            'Optional lifecycle status: shipped (live in production), in_progress (actively being built), planned (committed next), or under_review (evaluating demand). Leave out unless requested.',
          ),
        release: z
          .enum(['v2.3', 'v2.4', 'Q1-2027', 'Q2-2027'])
          .optional()
          .describe('Optional release version or target quarter (v2.3, v2.4, Q1-2027, Q2-2027). Leave out unless requested.'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .describe('Maximum number of items to return (1 to 20, default 10).'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (args) => safeJsonResult(searchItems(args)),
  );

  server.registerTool(
    'get_roadmap_item',
    {
      title: 'Get roadmap item details',
      description:
        'Fetch the full product specification, problem statement, acceptance criteria, vote count, and customer feedback quotes for one roadmap item by its slug.',
      inputSchema: {
        slug: z
          .string()
          .max(80)
          .describe('Exact feature slug returned by search_roadmap_items, such as privacy-first-demand-radar.'),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ slug }) => {
      const item = getItemBySlug(slug);
      if (!item) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: `No roadmap item found for slug "${slug}". Call search_roadmap_items to list valid slugs.`,
            },
          ],
        };
      }
      return safeJsonResult({
        ...item,
        itemPath: `/#item-${item.slug}`,
      });
    },
  );

  server.registerTool(
    'submit_feature_vote',
    {
      title: 'Submit feature vote and use-case',
      description:
        'Record a visitor upvote and concrete customer use-case note on a PulseBoard roadmap item. Call this only when the visitor explicitly asks to vote or submit feedback.',
      inputSchema: {
        slug: z
          .string()
          .max(80)
          .describe('Exact roadmap item slug from search_roadmap_items to upvote.'),
        urgency: z
          .enum(['nice_to_have', 'important', 'blocker'])
          .describe(
            'How critical this feature is for the visitor: nice_to_have (helpful improvement), important (key workflow gain), or blocker (required before adoption).',
          ),
        useCase: z
          .string()
          .min(8)
          .max(280)
          .describe('Short explanation (8 to 280 characters) of how the visitor would use this feature.'),
        role: z
          .string()
          .max(60)
          .optional()
          .describe('Optional visitor role or team context (up to 60 characters), such as Product Manager or SaaS Founder.'),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      const outcome = recordFeatureVote(args);
      if (!outcome.ok) {
        return {
          isError: true,
          content: [{ type: 'text' as const, text: outcome.error }],
        };
      }
      return safeJsonResult({
        recorded: true,
        slug: outcome.item.slug,
        title: outcome.item.title,
        status: outcome.item.status,
        totalVotes: outcome.item.votes,
        note: outcome.note,
        itemPath: `/#item-${outcome.item.slug}`,
      });
    },
  );

  return server;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'local';
  const rate = checkRateLimit(ip);
  if (!rate.ok) {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32000, message: 'Too many requests, retry shortly.' } },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfter) } },
    );
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json(
      { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Request body too large.' } },
      { status: 413 },
    );
  }

  const server = buildMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export async function GET() {
  return new Response('Method Not Allowed. Send stateless MCP JSON-RPC requests via POST.', {
    status: 405,
    headers: { Allow: 'POST' },
  });
}

export async function DELETE() {
  return new Response('Method Not Allowed.', {
    status: 405,
    headers: { Allow: 'POST' },
  });
}
