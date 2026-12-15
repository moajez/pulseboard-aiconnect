export type RoadmapStatus = 'shipped' | 'in_progress' | 'planned' | 'under_review';
export type ProductArea = 'sdk-core' | 'ai-wallet' | 'mcp-server' | 'analytics' | 'enterprise';
export type VoteUrgency = 'nice_to_have' | 'important' | 'blocker';

export interface FeedbackNote {
  id: string;
  role: string;
  urgency: VoteUrgency;
  useCase: string;
  createdAt: string;
}

export interface RoadmapItem {
  slug: string;
  title: string;
  summary: string;
  problemStatement: string;
  status: RoadmapStatus;
  area: ProductArea;
  release: string;
  votes: number;
  acceptanceCriteria: string[];
  feedback: FeedbackNote[];
  updatedAt: string;
}

export const AREAS: { id: ProductArea; label: string; description: string }[] = [
  { id: 'sdk-core', label: 'SDK & Wire Protocols', description: 'Core client, tool loop, guards, and existing AI SDK adapters' },
  { id: 'ai-wallet', label: 'Wallet & Sign-In UX', description: 'Desktop extension, iOS/Android handoff, and web account onboarding' },
  { id: 'mcp-server', label: 'MCP Tools & Tasks', description: 'Streamable HTTP MCP tooling, long-running tasks, and output schemas' },
  { id: 'analytics', label: 'Product Insights', description: 'Privacy-preserving tool demand, conversion funnels, and guard metrics' },
  { id: 'enterprise', label: 'Trust & Approval Gates', description: 'Tool approval cards, passkey/2FA verification, and manager cosigning' },
];

export const STATUSES: { id: RoadmapStatus; label: string; description: string }[] = [
  { id: 'shipped', label: 'Shipped', description: 'Live in production and available in the published npm packages' },
  { id: 'in_progress', label: 'In Progress', description: 'Actively being engineered and tested for the next release' },
  { id: 'planned', label: 'Planned', description: 'Scoped and committed on the upcoming quarterly roadmap' },
  { id: 'under_review', label: 'Under Review', description: 'Evaluating customer demand and technical design proposals' },
];

export const RELEASES = ['v2.3', 'v2.4', 'Q1-2027', 'Q2-2027'] as const;

const INITIAL_ITEMS: RoadmapItem[] = [
  {
    slug: 'stateless-mcp-task-resumption',
    title: 'Long-Running MCP Tasks with Page-Reload Resumption',
    summary: 'Follow multi-minute MCP tasks over SSE subscriptions and resume in-flight calls seamlessly if the visitor reloads or navigates.',
    problemStatement: 'Deep research, report generation, and export tools can take 2 to 10 minutes. Previously, navigating to another product page lost the running call or risked triggering a duplicate action.',
    status: 'shipped',
    area: 'mcp-server',
    release: 'v2.4',
    votes: 142,
    acceptanceCriteria: [
      'Support MCP 2026-07-28 tasks extension and 2025-11-25 task stores',
      'Persist active taskId by callId in tab sessionStorage until completion',
      'Validate resumed task structuredContent against tool outputSchema',
      'Cancel server task on visitor Stop while leaving it running across page navigation',
    ],
    feedback: [
      {
        id: 'fb-1',
        role: 'Staff Engineer, BI SaaS',
        urgency: 'blocker',
        useCase: 'Our CSV cohort export tool takes 90 seconds; tab reloads used to orphan the job.',
        createdAt: '2026-12-10',
      },
    ],
    updatedAt: '2026-12-14',
  },
  {
    slug: 'two-person-cosign-and-passkey-gate',
    title: 'Cryptographic Approval Tokens with Passkey 2FA & Manager Cosign',
    summary: 'Gate high-stakes write tools behind visitor passkey/OTP verification or asynchronous second-person manager approval.',
    problemStatement: 'Client-side confirmation dialogs alone cannot stop a modified script from calling a refund or account-deletion endpoint directly.',
    status: 'shipped',
    area: 'enterprise',
    release: 'v2.4',
    votes: 118,
    acceptanceCriteria: [
      'Bind HMAC one-time approval tokens to toolName, argument hash, visitorId, and expiry',
      'Support effect: verify (passkey or OTP code) and effect: cosign (second approver)',
      'Fail closed on replayed, expired, or non-boolean store consumption responses',
    ],
    feedback: [
      {
        id: 'fb-2',
        role: 'Fintech PM',
        urgency: 'blocker',
        useCase: 'Required by our security team before exposing billing refund tools to visitor AI models.',
        createdAt: '2026-12-08',
      },
    ],
    updatedAt: '2026-12-13',
  },
  {
    slug: 'zero-key-existing-sdk-drop-in',
    title: 'Drop-In AiConnect.fetch Adapter for OpenAI, Anthropic, Gemini & Vercel AI SDK',
    summary: 'Migrate existing AI apps to visitor-paid inference by swapping one client option without rewriting tool loops or structured output code.',
    problemStatement: 'Teams already using Vercel AI SDK, LangChain, or OpenAI SDK wanted visitor-owned AI accounts without migrating to new UI components.',
    status: 'shipped',
    area: 'sdk-core',
    release: 'v2.3',
    votes: 164,
    acceptanceCriteria: [
      'Translate OpenAI Chat, OpenAI Responses, Anthropic Messages, and Gemini generateContent protocols',
      'Accept and ignore provider-specific sampling and thinking budgets cleanly',
      'Return provider-shaped 400 errors naming unsupported stateful fields',
    ],
    feedback: [
      {
        id: 'fb-3',
        role: 'Indie Founder',
        urgency: 'important',
        useCase: 'Cut our monthly OpenAI bill from $1,400 to $0 in one afternoon.',
        createdAt: '2026-11-29',
      },
    ],
    updatedAt: '2026-12-04',
  },
  {
    slug: 'first-visit-onboarding-preview-mode',
    title: 'Zero-Friction First-Time Connect Preview & Guided Setup States',
    summary: 'Clarify trust boundaries, show sample tool capabilities before install, and guide first-time visitors through wallet or web sign-in in under 20 seconds.',
    problemStatement: 'First-time visitors unfamiliar with bring-your-own-AI hesitate at the connect modal if they do not immediately see that credentials never touch the site.',
    status: 'in_progress',
    area: 'ai-wallet',
    release: 'Q1-2027',
    votes: 97,
    acceptanceCriteria: [
      'Display clear credential-isolation guarantee and active origin badge in picker',
      'Surface explicit timeout and retry guidance if wallet status check stalls',
      'Localize onboarding copy across English, French, Hebrew, Arabic, and Chinese',
    ],
    feedback: [
      {
        id: 'fb-4',
        role: 'Growth PM, Docs Platform',
        urgency: 'important',
        useCase: 'Non-developer visitors convert 2x higher when they understand their ChatGPT Plus plan already covers it.',
        createdAt: '2026-12-12',
      },
    ],
    updatedAt: '2026-12-15',
  },
  {
    slug: 'lazy-mcp-bundle-for-web-components',
    title: 'Sub-10KB Web Component Loader with On-Demand MCP Client Chunking',
    summary: 'Defer loading the MCP client and schema runtime in <aiconnect-chat> until the visitor opens or focuses the assistant.',
    problemStatement: 'Content and e-commerce sites care deeply about Core Web Vitals and want zero unused JavaScript on landing pages where visitors only read content.',
    status: 'in_progress',
    area: 'sdk-core',
    release: 'Q1-2027',
    votes: 83,
    acceptanceCriteria: [
      'Keep initial loader under 10 KB uncompressed (~4 KB gzip)',
      'Fetch MCP client chunk lazily on first interaction with <aiconnect-chat> or <aiconnect-search>',
      'Preserve pre-upgrade .tools and .approval DOM properties set by host scripts',
    ],
    feedback: [
      {
        id: 'fb-5',
        role: 'E-commerce Frontend Lead',
        urgency: 'important',
        useCase: 'Keeps our Lighthouse performance score at 99 across 40,000 product pages.',
        createdAt: '2026-12-11',
      },
    ],
    updatedAt: '2026-12-14',
  },
  {
    slug: 'privacy-first-demand-radar',
    title: 'Demand Radar: Aggregated Zero-PII MCP Tool Intent Analytics',
    summary: 'Help product teams see which filters, zero-result searches, and catalog gaps visitors ask their AI about without logging raw private transcripts.',
    problemStatement: 'Because inference runs between the visitor wallet and their provider, site owners need a privacy-preserving way to spot unmet catalog demand and failing tool queries.',
    status: 'planned',
    area: 'analytics',
    release: 'Q1-2027',
    votes: 131,
    acceptanceCriteria: [
      'Count tool invocations, empty-result rates, and filter distributions on the site MCP server',
      'Never store visitor credentials, account identifiers, or raw personal prompts',
      'Export weekly unmet-demand digest via MCP resource and JSON webhook',
    ],
    feedback: [
      {
        id: 'fb-6',
        role: 'Head of Product, Marketplace',
        urgency: 'important',
        useCase: 'Knowing top zero-match search_products filters tells our merchandising team what inventory to add next.',
        createdAt: '2026-12-09',
      },
    ],
    updatedAt: '2026-12-14',
  },
  {
    slug: 'web-components-custom-tool-cards',
    title: 'Custom Tool Result Cards & Events in <aiconnect-chat> Web Components',
    summary: 'Bring React renderToolResults parity to plain HTML, Shopify, and WordPress sites via declarative templates or custom renderer callbacks.',
    problemStatement: 'React apps can render rich interactive product cards from turn.tools, while static and CMS sites using <aiconnect-chat> currently rely on Markdown links alone.',
    status: 'planned',
    area: 'sdk-core',
    release: 'Q1-2027',
    votes: 76,
    acceptanceCriteria: [
      'Allow host pages to register a renderToolResults function on <aiconnect-chat>',
      'Isolate or style custom cards cleanly alongside shadow-root --aic-* tokens',
      'Provide plain JavaScript example for static sites and Shopify themes',
    ],
    feedback: [
      {
        id: 'fb-7',
        role: 'Shopify App Builder',
        urgency: 'nice_to_have',
        useCase: 'Lets merchants render inline Add-to-Cart cards right beneath AI recommendations.',
        createdAt: '2026-12-13',
      },
    ],
    updatedAt: '2026-12-15',
  },
  {
    slug: 'webmcp-browser-agent-discovery',
    title: 'Automatic WebMCP & .well-known Tool Discovery for Browser Agents',
    summary: 'Publish one MCP catalog that serves both in-page AI Connect modules and external browser or mobile agents automatically.',
    problemStatement: 'Sites want to write their MCP tools once and have both on-page visitors and external personal agents discover public read tools safely.',
    status: 'under_review',
    area: 'mcp-server',
    release: 'Q2-2027',
    votes: 89,
    acceptanceCriteria: [
      'Serve standardized server card metadata under /.well-known/mcp',
      'Enforce strict origin and unfilled header variable checks during discovery',
      'Separate public read-only catalog from session-authenticated visitor tools',
    ],
    feedback: [
      {
        id: 'fb-8',
        role: 'Platform Architect',
        urgency: 'nice_to_have',
        useCase: 'One MCP investment powers our docs search bar and external Claude/TensorPass mobile agents.',
        createdAt: '2026-12-07',
      },
    ],
    updatedAt: '2026-12-12',
  },
];

// Global singleton store so route handlers in the same Node worker share live votes during demos.
const globalStore = globalThis as unknown as { __pulseboardItems?: RoadmapItem[] };

function getStore(): RoadmapItem[] {
  if (!globalStore.__pulseboardItems) {
    globalStore.__pulseboardItems = structuredClone(INITIAL_ITEMS);
  }
  return globalStore.__pulseboardItems;
}

export function listAllItems(): RoadmapItem[] {
  return getStore();
}

export interface SearchFilters {
  query?: string;
  area?: ProductArea;
  status?: RoadmapStatus;
  release?: string;
  limit?: number;
}

export function searchItems(filters: SearchFilters) {
  const items = getStore();
  const q = filters.query?.trim().toLowerCase();
  const limit = Math.min(Math.max(filters.limit ?? 10, 1), 20);

  const matched = items.filter((item) => {
    if (filters.area && item.area !== filters.area) {
      return false;
    }
    if (filters.status && item.status !== filters.status) {
      return false;
    }
    if (filters.release && item.release.toLowerCase() !== filters.release.trim().toLowerCase()) {
      return false;
    }
    if (q) {
      const haystack = [
        item.slug,
        item.title,
        item.summary,
        item.problemStatement,
        item.area,
        item.release,
        ...item.acceptanceCriteria,
      ].join(' ').toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    }
    return true;
  });

  return matched
    .toSorted((a, b) => b.votes - a.votes)
    .slice(0, limit)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      status: item.status,
      area: item.area,
      release: item.release,
      votes: item.votes,
      summary: item.summary,
      itemPath: `/#item-${item.slug}`,
    }));
}

export function getItemBySlug(slug: string): RoadmapItem | undefined {
  return getStore().find((item) => item.slug === slug.trim().toLowerCase());
}

export interface VoteInput {
  slug: string;
  urgency: VoteUrgency;
  useCase: string;
  role?: string;
}

export function recordFeatureVote(input: VoteInput): { ok: true; item: RoadmapItem; note: FeedbackNote } | { ok: false; error: string } {
  const item = getItemBySlug(input.slug);
  if (!item) {
    return {
      ok: false,
      error: `No roadmap item exists with slug "${input.slug}". Call search_roadmap_items first to find a valid slug.`,
    };
  }
  const cleanUseCase = input.useCase.trim();
  if (cleanUseCase.length < 8) {
    return {
      ok: false,
      error: 'Please provide a brief useCase of at least 8 characters explaining why this feature matters.',
    };
  }
  const note: FeedbackNote = {
    id: `fb-${Date.now()}`,
    role: input.role?.trim() || 'Product Visitor',
    urgency: input.urgency,
    useCase: cleanUseCase,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  item.votes += 1;
  item.feedback = [note, ...item.feedback].slice(0, 12);
  item.updatedAt = note.createdAt;
  return { ok: true, item, note };
}
