import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  ArrowRight,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { SalonBrandProfile, WorkspaceView } from '../types';

export type CopilotNavTarget = WorkspaceView | 'public-lookbook';

interface CopilotAction {
  label: string;
  target: CopilotNavTarget;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  actions?: CopilotAction[];
}

interface LumiGlowCopilotProps {
  brandProfile: SalonBrandProfile;
  userFirstName: string;
  onNavigate: (target: CopilotNavTarget) => void;
}

const PROMPT_CHIPS = [
  'Write a festive WhatsApp offer',
  'Help me fill slow Tuesday slots',
  'Open Bridal Lead Quiz',
];

function buildLocalFallback(
  prompt: string,
  salonName: string,
  city: string
): { reply: string; actions: CopilotAction[] } {
  const lower = prompt.toLowerCase();
  const cityShort = city.split(',')[0]?.trim() || 'your city';

  if (lower.includes('quiz') || lower.includes('bridal lead')) {
    return {
      reply: `Your Bridal & Hair Matchmaker Quiz is ready to share in your Instagram bio for ${salonName}. Every submission saves client goals, budget, and WhatsApp details so you can follow up in one tap.`,
      actions: [
        { label: 'Open Bridal Lead Quiz', target: 'lead-quiz' },
        { label: 'View Public Lookbook', target: 'public-lookbook' },
      ],
    };
  }

  if (lower.includes('tuesday') || lower.includes('slow') || lower.includes('empty')) {
    return {
      reply: `For slow Tuesdays at ${salonName} (${cityShort}), skip discounting your main ticket and add a complimentary ₹180 Gloss Finish or Scalp Ritual for bookings between 11 AM–3 PM. Send a warm 3-slot reminder to VIP past clients to fill chairs fast while keeping full margin.`,
      actions: [
        { label: 'Open Empty-Chair Promos', target: 'empty-chair' },
        { label: 'Open Margin Simulator', target: 'margin-simulator' },
      ],
    };
  }

  if (lower.includes('whatsapp') || lower.includes('festive') || lower.includes('offer')) {
    return {
      reply: `Here's a ready-to-send festive message:\n\n"Festive glow slots are now open at ${salonName} in ${cityShort}. Book your Color or Bridal Prep this week and enjoy a complimentary Glass-Shine Gloss ritual. Only 3 chairs left — reply BOOK to reserve yours."`,
      actions: [
        { label: 'Open Empty-Chair Promos', target: 'empty-chair' },
        { label: 'Open Before & After Studio', target: 'studio' },
      ],
    };
  }

  if (lower.includes('margin') || lower.includes('profit') || lower.includes('price')) {
    return {
      reply: `Let's protect ${salonName}'s chair-hour profit! Check your real net margin after consumable cost and stylist commission, then build high-perceived-value add-on bundles instead of cutting prices.`,
      actions: [
        { label: 'Open Margin Simulator', target: 'margin-simulator' },
        { label: 'Open Competitor Radar', target: 'competitor-radar' },
      ],
    };
  }

  if (lower.includes('review') || lower.includes('google') || lower.includes('seo')) {
    return {
      reply: `Paste any recent client review inside Google Review Replies to craft a warm, ${cityShort}-focused SEO reply plus a weekly Google Maps post for ${salonName}.`,
      actions: [{ label: 'Open Google Review Replies', target: 'google-review' }],
    };
  }

  return {
    reply: `I'm here to help ${salonName} grow in ${cityShort}! Ask me for a WhatsApp promo, Reel hook, slow-day campaign, or jump straight into any studio tool below.`,
    actions: [
      { label: 'Open Before & After Studio', target: 'studio' },
      { label: 'Open 360° AI Glow-Up Studio', target: 'virtual-chair' },
    ],
  };
}

const VALID_TARGETS = new Set<CopilotNavTarget>([
  'overview',
  'studio',
  'virtual-chair',
  'empty-chair',
  'google-review',
  'lead-quiz',
  'leaderboard',
  'competitor-radar',
  'margin-simulator',
  'my-lookbook',
  'settings',
  'public-lookbook',
]);

export const LumiGlowCopilot: React.FC<LumiGlowCopilotProps> = ({
  brandProfile,
  userFirstName,
  onNavigate,
}) => {
  const [open, setOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi ${userFirstName || 'Stylist'}! I'm your LumiGlow AI Copilot for ${
        brandProfile.salonName || 'your salon'
      }. Ask me to draft a festive WhatsApp promo, fill quiet weekday chairs, or jump straight to any tool.`,
      actions: [
        { label: 'Open Before & After Studio', target: 'studio' },
        { label: 'Open Margin Simulator', target: 'margin-simulator' },
      ],
    },
  ]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, isSending]);

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    // Quick direct navigation shortcut if user asks explicitly to open Bridal Lead Quiz
    if (clean.toLowerCase() === 'open bridal lead quiz') {
      const local = buildLocalFallback(
        clean,
        brandProfile.salonName,
        brandProfile.city
      );
      window.setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: local.reply,
            actions: local.actions,
          },
        ]);
        setIsSending(false);
        onNavigate('lead-quiz');
      }, 250);
      return;
    }

    try {
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          brandTone: brandProfile.brandTone,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        reply?: string;
        actions?: Array<{ label?: string; target?: string }>;
      };

      const safeActions: CopilotAction[] = Array.isArray(data.actions)
        ? data.actions
            .filter(
              (a): a is { label: string; target: CopilotNavTarget } =>
                typeof a?.label === 'string' &&
                a.label.trim().length > 0 &&
                typeof a?.target === 'string' &&
                VALID_TARGETS.has(a.target as CopilotNavTarget)
            )
            .slice(0, 2)
        : [];

      const fallback = buildLocalFallback(
        clean,
        brandProfile.salonName,
        brandProfile.city
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            typeof data.reply === 'string' && data.reply.trim()
              ? data.reply.trim()
              : fallback.reply,
          actions: safeActions.length > 0 ? safeActions : fallback.actions,
        },
      ]);
    } catch {
      const fallback = buildLocalFallback(
        clean,
        brandProfile.salonName,
        brandProfile.city
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallback.reply,
          actions: fallback.actions,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-3">
      {/* Sleek Glassmorphic Copilot Drawer */}
      {open && (
        <section
          role="dialog"
          aria-label="LumiGlow AI Copilot"
          className="flex h-[min(500px,calc(100vh-156px))] md:h-[min(520px,calc(100vh-120px))] w-[calc(100vw-2rem)] sm:w-[360px] flex-col overflow-hidden rounded-[26px] border border-[#B2969B]/80 bg-[#F6EFEA]/94 shadow-[0_24px_60px_rgba(61,44,48,0.24)] backdrop-blur-lg ring-1 ring-[#DEC6CE]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#B2969B]/50 bg-gradient-to-r from-[#DEC6CE]/75 via-[#F6EFEA]/85 to-[#E3D2C4]/75 px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white ring-2 ring-[#E3D2C4]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-script text-[22px] leading-none text-[#3D2C30] truncate">
                  LumiGlow AI Copilot
                </p>
                <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7D6267]">
                  {brandProfile.salonName} · {brandProfile.city.split(',')[0]}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close Copilot"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#B2969B]/75 bg-[#F6EFEA] text-[#3D2C30] hover:bg-[#DEC6CE]/55 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-wrap rounded-[18px] px-3.5 py-2.5 text-[13px] leading-[1.5] ${
                    msg.role === 'user'
                      ? 'bg-[#3D2C30] text-[#F6EFEA] rounded-br-sm'
                      : 'border border-[#B2969B]/55 bg-white/85 text-[#3D2C30] rounded-bl-sm shadow-[0_4px_14px_rgba(61,44,48,0.05)]'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.actions.map((action) => (
                      <button
                        key={`${msg.id}-${action.target}-${action.label}`}
                        type="button"
                        onClick={() => {
                          onNavigate(action.target);
                          setOpen(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#C88F98] bg-[#DEC6CE]/50 px-3 py-1 text-[11px] font-semibold text-[#3D2C30] hover:bg-[#C88F98] hover:text-white transition-colors cursor-pointer"
                      >
                        {action.label}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isSending && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DEC6CE] bg-white/80 px-3.5 py-2 text-[12px] text-[#634B50]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C88F98]" />
                Thinking for {brandProfile.salonName}...
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* 3 Quick-Action Prompt Chips */}
          <div className="border-t border-[#B2969B]/40 bg-[#E3D2C4]/30 px-3.5 py-2.5">
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendMessage(chip)}
                  className="rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-2.5 py-1 text-[10.5px] font-semibold text-[#3D2C30] hover:border-[#C88F98] hover:bg-[#DEC6CE]/45 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#B2969B]/55 bg-[#F6EFEA] px-3.5 py-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about salon growth..."
              className="flex-1 rounded-full border border-[#B2969B] bg-white/85 px-4 py-2 text-[13px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/25"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!input.trim() || isSending}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white shadow-sm hover:bg-[#B37781] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Trigger Row: Hovering Pill Bubble + Luxury Mirror/Wand Button */}
      <div className="flex items-center gap-2.5">
        {!open && !bubbleDismissed && (
          <div className="group hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#B2969B]/80 bg-[#E3D2C4]/95 pl-4 pr-2 py-2 text-[12px] font-semibold text-[#3D2C30] shadow-[0_10px_28px_rgba(61,44,48,0.16)] backdrop-blur-sm animate-float-gentle">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="whitespace-nowrap cursor-pointer"
            >
              How may I help you?
            </button>
            <button
              type="button"
              aria-label="Dismiss greeting"
              onClick={() => setBubbleDismissed(true)}
              className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[#7D6267] hover:bg-[#F6EFEA] hover:text-[#3D2C30] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          data-tour="copilot-orb"
          aria-label={open ? 'Close LumiGlow AI Copilot' : 'Open LumiGlow AI Copilot'}
          onClick={() => setOpen((prev) => !prev)}
          className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D69CA5] via-[#C88F98] to-[#A66E78] text-white shadow-[0_14px_34px_rgba(61,44,48,0.28)] ring-2 ring-[#E3D2C4] ring-offset-2 ring-offset-[#F6EFEA] transition-transform duration-200 hover:scale-105 cursor-pointer"
        >
          {open ? (
            <X className="h-5 w-5 stroke-[2.2]" />
          ) : (
            /* Bespoke Sparkling Beauty Mirror & Wand Emblem */
            <svg
              viewBox="0 0 40 40"
              aria-hidden="true"
              className="h-7 w-7"
              fill="none"
            >
              {/* Oval Vintage Mirror */}
              <ellipse
                cx="18"
                cy="16"
                rx="8.5"
                ry="10.5"
                stroke="#F6EFEA"
                strokeWidth="2"
                fill="#F6EFEA"
                fillOpacity="0.18"
              />
              <ellipse
                cx="18"
                cy="16"
                rx="5.8"
                ry="7.6"
                stroke="#E3D2C4"
                strokeWidth="1"
                strokeOpacity="0.85"
              />
              {/* Mirror Handle */}
              <path
                d="M18 26.5 V34"
                stroke="#F6EFEA"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M15.2 28.5 H20.8"
                stroke="#E3D2C4"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Sparkle Wand Stars */}
              <path
                d="M31 6 L32.2 9.8 L36 11 L32.2 12.2 L31 16 L29.8 12.2 L26 11 L29.8 9.8 Z"
                fill="#F6EFEA"
              />
              <path
                d="M30 22 L30.7 24.1 L32.8 24.8 L30.7 25.5 L30 27.6 L29.3 25.5 L27.2 24.8 L29.3 24.1 Z"
                fill="#E3D2C4"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
