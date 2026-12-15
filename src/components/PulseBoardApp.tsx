'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ToolCall } from '@tensorpass/aiconnect';
import { AiChatPopup, AiSearch, useAiConnect } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle, ChatTurn } from '@tensorpass/aiconnect-react';
import { COPILOT_SYSTEM_PROMPT, SEARCH_SYSTEM_PROMPT, TOOL_LABELS } from '@/lib/chatPolicy';
import { AREAS, STATUSES } from '@/lib/roadmapData';
import type { RoadmapItem, RoadmapStatus } from '@/lib/roadmapData';

const STATUS_COLORS: Record<RoadmapStatus, { bg: string; fg: string }> = {
  shipped: { bg: 'var(--emerald-soft)', fg: 'var(--emerald)' },
  in_progress: { bg: 'var(--blue-soft)', fg: 'var(--blue)' },
  planned: { bg: 'var(--purple-soft)', fg: 'var(--purple)' },
  under_review: { bg: 'var(--amber-soft)', fg: 'var(--amber)' },
};

function VoteApprovalPreview({ call }: { call: ToolCall }) {
  const slug = String(call.arguments.slug ?? '');
  const urgency = String(call.arguments.urgency ?? 'important');
  const useCase = String(call.arguments.useCase ?? '');
  return (
    <div style={{
      marginTop: 8,
      padding: '10px 12px',
      borderRadius: 10,
      background: 'var(--surface-subtle)',
      border: '1px solid var(--border)',
      fontSize: '0.84rem',
      lineHeight: 1.45,
    }}>
      <div><strong>Feature:</strong> <code>{slug}</code> · <strong>Urgency:</strong> {urgency.replaceAll('_', ' ')}</div>
      {useCase ? <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>&ldquo;{useCase}&rdquo;</div> : null}
    </div>
  );
}

export function PulseBoardApp({ initialItems }: { initialItems: RoadmapItem[] }) {
  const { state, openPicker } = useAiConnect();
  const chatRef = useRef<AiModuleHandle>(null);
  const [items, setItems] = useState<RoadmapItem[]>(initialItems);
  const [statusFilter, setStatusFilter] = useState<RoadmapStatus | 'all'>('all');
  const [chatOpen, setChatOpen] = useState(false);
  const [votingSlug, setVotingSlug] = useState<string | null>(null);

  const refreshRoadmap = useCallback(async () => {
    try {
      const res = await fetch('/api/roadmap');
      if (res.ok) {
        const data = (await res.json()) as { items: RoadmapItem[] };
        setItems(data.items);
      }
    } catch {
      // Keep existing items if offline.
    }
  }, []);

  // Poll lightly while chat is open so approved AI votes reflect on the board immediately.
  useEffect(() => {
    if (!chatOpen) {
      return;
    }
    const id = setInterval(() => void refreshRoadmap(), 3000);
    return () => clearInterval(id);
  }, [chatOpen, refreshRoadmap]);

  const askCopilot = (prompt: string) => {
    setChatOpen(true);
    setTimeout(() => chatRef.current?.ask(prompt), 60);
  };

  const quickVote = async (slug: string) => {
    setVotingSlug(slug);
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          urgency: 'important',
          useCase: 'Upvoted directly from the PulseBoard roadmap.',
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { items: RoadmapItem[] };
        setItems(data.items);
      }
    } finally {
      setVotingSlug(null);
    }
  };

  const renderVoteCard = (turn: ChatTurn) => {
    const voteCall = turn.tools.find(
      (t) => t.call.name === 'submit_feature_vote' && t.result && !t.result.startsWith('Tool error:'),
    );
    if (!voteCall?.result) {
      return null;
    }
    try {
      const parsed = JSON.parse(voteCall.result) as { recorded?: boolean; title?: string; totalVotes?: number };
      if (!parsed.recorded) {
        return null;
      }
      return (
        <div style={{
          marginTop: 8,
          padding: '10px 12px',
          borderRadius: 10,
          background: 'var(--emerald-soft)',
          color: 'var(--emerald)',
          fontSize: '0.84rem',
          fontWeight: 500,
        }}>
          Vote recorded on <strong>{parsed.title}</strong> (now {parsed.totalVotes} votes)
        </div>
      );
    } catch {
      return null;
    }
  };

  const visibleItems = statusFilter === 'all' ? items : items.filter((item) => item.status === statusFilter);
  const totalVotes = items.reduce((sum, item) => sum + item.votes, 0);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 72 }}>
      <header style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}>
        <div className="container" style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'var(--accent)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}>P</span>
            <div>
              <strong style={{ fontSize: '1rem' }}>PulseBoard</strong>
              <span className="hide-mobile" style={{ marginLeft: 8, fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                Visitor-Powered AI Roadmap · $0 Site API Bill
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={openPicker}
              style={{
                padding: '7px 12px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: state.status === 'connected' ? 'var(--emerald-soft)' : 'var(--surface-subtle)',
                color: state.status === 'connected' ? 'var(--emerald)' : 'var(--text)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {state.status === 'connected'
                ? `Connected: ${state.providerName}`
                : 'Connect Your AI'}
            </button>

            <button
              type="button"
              onClick={() => setChatOpen(true)}
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                border: 'none',
                background: 'var(--accent)',
                color: '#fff',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Ask Copilot
            </button>
          </div>
        </div>
      </header>

      <main className="container" style={{ paddingTop: 32 }}>
        <section style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: '28px 24px',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 24,
        }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              padding: '3px 10px',
              borderRadius: 999,
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
            }}>
              Built with @tensorpass/aiconnect + MCP
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>
              {items.length} roadmap specs · {totalVotes} community votes · stateless <code>/api/mcp</code>
            </span>
          </div>

          <h1 style={{ margin: '0 0 8px', fontSize: '1.65rem', letterSpacing: '-0.02em' }}>
            Explore our product roadmap on your own AI account
          </h1>
          <p style={{ margin: '0 0 18px', color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: 720 }}>
            Search shipped releases, inspect acceptance criteria, or submit an approved feature vote using AI Wallet
            (ChatGPT, Claude, Gemini) or OpenRouter — with zero provider API keys on this server.
          </p>

          <AiSearch
            mcp="/api/mcp"
            system={SEARCH_SYSTEM_PROMPT}
            placeholder="Ask the roadmap: What shipped in v2.4? What is planned for Q1-2027?"
            suggestions={[
              'What shipped in v2.4?',
              'Which analytics features are planned for Q1-2027?',
              'What problem does Demand Radar solve?',
            ]}
            toolLabels={TOOL_LABELS}
            credit={{}}
          />
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            style={{
              padding: '6px 13px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: statusFilter === 'all' ? 'var(--text)' : 'var(--surface)',
              color: statusFilter === 'all' ? 'var(--surface)' : 'var(--text-muted)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            All ({items.length})
          </button>
          {STATUSES.map((st) => {
            const count = items.filter((i) => i.status === st.id).length;
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                style={{
                  padding: '6px 13px',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: active ? 'var(--text)' : 'var(--surface)',
                  color: active ? 'var(--surface)' : 'var(--text-muted)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {st.label} ({count})
              </button>
            );
          })}
        </div>

        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
          gap: 16,
        }}>
          {visibleItems.map((item) => {
            const badge = STATUS_COLORS[item.status];
            const areaLabel = AREAS.find((a) => a.id === item.area)?.label ?? item.area;
            const statusLabel = STATUSES.find((s) => s.id === item.status)?.label ?? item.status;
            return (
              <article
                key={item.slug}
                id={`item-${item.slug}`}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '18px 18px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: badge.bg,
                      color: badge.fg,
                    }}>
                      {statusLabel} · {item.release}
                    </span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>{areaLabel}</span>
                  </div>

                  <h2 style={{ margin: '0 0 6px', fontSize: '1.02rem', lineHeight: 1.35 }}>{item.title}</h2>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    {item.summary}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  borderTop: '1px solid var(--border)',
                  gap: 8,
                }}>
                  <button
                    type="button"
                    disabled={votingSlug === item.slug}
                    onClick={() => void quickVote(item.slug)}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--surface-subtle)',
                      color: 'var(--text)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ▲ {item.votes}
                  </button>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => askCopilot(`Show me the full spec and acceptance criteria for ${item.slug}.`)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                        color: 'var(--text-muted)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                      }}
                    >
                      Spec
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        askCopilot(
                          `Upvote ${item.slug} as important with use-case: "Needed for our customer-facing portal."`,
                        )
                      }
                      style={{
                        padding: '5px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--accent-border)',
                        background: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Vote via AI
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      <AiChatPopup
        ref={chatRef}
        open={chatOpen}
        onOpenChange={(next) => {
          setChatOpen(next);
          if (!next) {
            void refreshRoadmap();
          }
        }}
        title="PulseBoard Copilot"
        intro="Ask about shipped releases, active specs, or submit an approved feature vote on your own AI account."
        placeholder="Ask about the roadmap or upvote a feature…"
        mcp="/api/mcp"
        system={COPILOT_SYSTEM_PROMPT}
        toolLabels={TOOL_LABELS}
        suggestions={[
          'Summarize everything shipped in v2.4',
          'Compare the Q1-2027 planned features',
          'Upvote privacy-first-demand-radar as important for tracking zero-result searches',
        ]}
        approval={{
          mode: 'ask',
          rules: [{ tool: 'submit_feature_vote', effect: 'ask' }],
        }}
        approvalDetails={(call) => (call.name === 'submit_feature_vote' ? <VoteApprovalPreview call={call} /> : undefined)}
        renderToolResults={renderVoteCard}
        credit={{}}
      />
    </div>
  );
}
