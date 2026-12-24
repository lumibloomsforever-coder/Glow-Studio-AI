import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Search,
  Sparkles,
  MessageCircle,
  BookOpen,
  Scissors,
  UserCheck,
  MapPin,
  ArrowRight,
  Database,
} from 'lucide-react';
import type { LookbookEntry, SalonLead } from '../types';

interface SavedProjectsVaultDrawerProps {
  open: boolean;
  onClose: () => void;
  lookbookEntries: LookbookEntry[];
  leads: SalonLead[];
  onOpenLookbookView: () => void;
  onOpenLeadQuiz: () => void;
  onOpenStudio: () => void;
}

type VaultTab = 'all' | 'transformations' | 'leads';

function sanitizeWhatsAppHref(phone: string, text: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const SavedProjectsVaultDrawer: React.FC<SavedProjectsVaultDrawerProps> = ({
  open,
  onClose,
  lookbookEntries,
  leads,
  onOpenLookbookView,
  onOpenLeadQuiz,
  onOpenStudio,
}) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<VaultTab>('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLookbook = useMemo(() => {
    if (!normalizedQuery) return lookbookEntries;
    return lookbookEntries.filter((item) => {
      const hay = [
        item.title,
        item.serviceCategory,
        item.stylistName,
        item.salonName,
        item.branchName,
        item.city,
        item.analysis?.technique,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [lookbookEntries, normalizedQuery]);

  const filteredLeads = useMemo(() => {
    if (!normalizedQuery) return leads;
    return leads.filter((lead) => {
      const hay = [
        lead.name,
        lead.recommendedPackage,
        lead.quizType,
        lead.branchName,
        lead.budgetRange,
        lead.eventTimeline,
        lead.goals.join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [leads, normalizedQuery]);

  if (!open) return null;

  const showTransformations = tab === 'all' || tab === 'transformations';
  const showLeads = tab === 'all' || tab === 'leads';
  const totalMatches =
    (showTransformations ? filteredLookbook.length : 0) +
    (showLeads ? filteredLeads.length : 0);

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-start"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Projects Vault"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#3D2C30]/50 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-r border-[#B2969B] bg-[#F6EFEA] shadow-[16px_0_50px_rgba(61,44,48,0.22)]">
        {/* Header */}
        <div className="border-b border-[#B2969B]/55 bg-[#E3D2C4]/55 px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#C88F98]">
                <Database className="h-3 w-3" />
                Saved Projects Vault
              </p>
              <h2 className="mt-1 font-script text-[30px] leading-none text-[#3D2C30]">
                Transformations &amp; Leads
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close Saved Projects Vault"
              onClick={onClose}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:bg-[#DEC6CE]/55 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B2969B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by service, stylist, or client..."
              className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] py-2.5 pl-10 pr-4 text-[13px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none focus:ring-2 focus:ring-[#C88F98]/25"
            />
          </div>

          {/* Filter Tabs */}
          <div className="mt-3 flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${lookbookEntries.length + leads.length})` },
                { id: 'transformations', label: `Lookbook (${lookbookEntries.length})` },
                { id: 'leads', label: `Leads (${leads.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#C88F98] text-white shadow-xs'
                    : 'border border-[#B2969B]/65 bg-[#F6EFEA] text-[#634B50] hover:border-[#C88F98] hover:text-[#3D2C30]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {totalMatches === 0 && (
            <div className="rounded-[22px] border border-[#B2969B]/60 bg-[#DEC6CE]/25 p-6 text-center">
              <Sparkles className="mx-auto h-6 w-6 text-[#C88F98]" />
              <p className="mt-2 font-script text-[24px] leading-tight text-[#3D2C30]">
                {normalizedQuery ? 'No matching items found' : 'Your vault is ready'}
              </p>
              <p className="mt-1.5 text-[13px] text-[#634B50]">
                {normalizedQuery
                  ? 'Try searching another service, stylist name, or clearing the search box.'
                  : 'Save a Before & After card or capture a Bridal Quiz lead to see it here.'}
              </p>
              {!normalizedQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStudio();
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-white hover:bg-[#B37781] cursor-pointer"
                >
                  Create Transformation
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Saved Transformations Section */}
          {showTransformations && filteredLookbook.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#7D6267]">
                  <BookOpen className="h-3.5 w-3.5 text-[#C88F98]" />
                  Saved Lookbook ({filteredLookbook.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLookbookView();
                  }}
                  className="text-[11px] font-semibold text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                >
                  Manage All →
                </button>
              </div>

              <div className="space-y-3">
                {filteredLookbook.map((item) => (
                  <article
                    key={item.id}
                    className="flex items-center gap-3 rounded-[18px] border border-[#B2969B]/60 bg-white/75 p-2.5 shadow-[0_6px_18px_rgba(61,44,48,0.05)]"
                  >
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-[#DEC6CE] bg-[#E3D2C4]">
                      <img
                        src={item.afterImage}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-[#3D2C30]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] font-semibold text-[#C88F98]">
                        {item.serviceCategory}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] text-[#7D6267]">
                        {item.stylistName && (
                          <span className="inline-flex items-center gap-1">
                            <Scissors className="h-2.5 w-2.5 text-[#C88F98]" />
                            {item.stylistName}
                          </span>
                        )}
                        {item.branchName && (
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-2.5 w-2.5 text-[#B2969B]" />
                            {item.branchName}
                          </span>
                        )}
                      </div>
                    </div>
                    {item.isSupabase && (
                      <span className="shrink-0 rounded-full bg-[#DEC6CE]/55 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.04em] text-[#3D2C30]">
                        Synced
                      </span>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Captured Leads Section */}
          {showLeads && filteredLeads.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#7D6267]">
                  <UserCheck className="h-3.5 w-3.5 text-[#C88F98]" />
                  Captured Salon Leads ({filteredLeads.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLeadQuiz();
                  }}
                  className="text-[11px] font-semibold text-[#C88F98] hover:text-[#3D2C30] cursor-pointer"
                >
                  Open Inbox →
                </button>
              </div>

              <div className="space-y-3">
                {filteredLeads.map((lead) => {
                  const waHref = sanitizeWhatsAppHref(
                    lead.whatsappNumber,
                    `Hi ${lead.name}! Thanks for trying our beauty matchmaker quiz. We'd love to book your ${lead.recommendedPackage} consultation!`
                  );
                  return (
                    <article
                      key={lead.id}
                      className="rounded-[18px] border border-[#B2969B]/60 bg-[#DEC6CE]/28 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-[#3D2C30]">
                            {lead.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11.5px] font-semibold text-[#C88F98]">
                            {lead.recommendedPackage}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full border border-[#B2969B]/70 bg-[#F6EFEA] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#3D2C30]">
                          {lead.quizType}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#634B50]">
                        <span>{lead.budgetRange}</span>
                        <span>· {lead.eventTimeline}</span>
                        <span>· {lead.branchName}</span>
                      </div>

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#3D2C30] px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#F6EFEA] hover:bg-[#C88F98] transition-colors"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp Lead
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
};
