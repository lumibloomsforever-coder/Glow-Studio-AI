import React, { useState } from 'react';
import {
  Sparkles,
  Loader2,
  Check,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  UserCheck,
  Copy,
  AlertCircle,
} from 'lucide-react';
import type {
  QuizRecommendation,
  SalonBrandProfile,
  SalonLead,
} from '../../types';
import { saveSalonLeadToSupabase } from '../../lib/supabase';
import { buildFallbackQuizRecommendation } from '../../utils/aiFallbacks';

interface LeadQuizModuleProps {
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  leads: SalonLead[];
  onLeadCaptured: (lead: SalonLead, syncedToSupabase: boolean) => void;
}

const HAIR_GOALS = [
  'Caramel or Beige Balayage',
  'Frizz-Free Glass Keratin',
  'Zero-Brass Gloss & Shine',
  'Volume & Face-Framing Cut',
  'Deep Bond Repair & Scalp Care',
  'Root Touch-Up & Blending',
];

const BRIDAL_GOALS = [
  'Soft-Glam South Asian Bridal',
  'Dewy Glass-Skin Prep',
  'Reception / Sangeet Glam',
  'Custom Lip & Blush Matching',
  'Pre-Bridal Glow Countdown',
  'Bridal Hair & Draping Trial',
];

const TIMELINES = [
  'This Week',
  'Within 30 Days',
  '1 – 3 Months Away',
  'Wedding Season (3+ Months)',
];

const BUDGETS = [
  '₹4,000 – ₹8,000',
  '₹8,000 – ₹15,000',
  '₹15,000 – ₹28,000',
  '₹28,000+ Luxury Bridal',
];

function buildWhatsAppChatUrl(lead: SalonLead, salonName: string): string {
  const digits = lead.whatsappNumber.replace(/\D/g, '');
  const text = encodeURIComponent(
    `Hi ${lead.name}! This is ${salonName} (${lead.branchName}). We loved your matchmaker quiz result for "${lead.recommendedPackage}" (${lead.budgetRange}). Would you like to reserve a private consultation slot this week?`
  );
  return digits.length >= 8
    ? `https://wa.me/${digits}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export const LeadQuizModule: React.FC<LeadQuizModuleProps> = ({
  brandProfile,
  selectedBranch,
  leads,
  onLeadCaptured,
}) => {
  const [subTab, setSubTab] = useState<'quiz' | 'inbox'>('quiz');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [quizType, setQuizType] = useState<'hair' | 'bridal'>('bridal');
  const [goals, setGoals] = useState<string[]>([]);
  const [eventTimeline, setEventTimeline] = useState(TIMELINES[1]);
  const [budgetRange, setBudgetRange] = useState(BUDGETS[1]);
  const [leadBranch, setLeadBranch] = useState(
    selectedBranch === 'All Branches'
      ? brandProfile.branches[0] || 'Sarabha Nagar Flagship'
      : selectedBranch
  );

  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendation, setRecommendation] = useState<QuizRecommendation | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const goalOptions = quizType === 'bridal' ? BRIDAL_GOALS : HAIR_GOALS;

  const toggleGoal = (goal: string) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleGenerateRecommendation = async () => {
    setError(null);
    setIsRecommending(true);
    const chosenGoals = goals.length > 0 ? goals : [goalOptions[0]];
    try {
      const res = await fetch('/api/lead-quiz-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          salonName: brandProfile.salonName,
          city: brandProfile.city,
          branchName: leadBranch,
          quizType,
          goals: chosenGoals,
          eventTimeline,
          budgetRange,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.recommendation) {
        throw new Error(payload?.error || 'Using studio fallback');
      }
      setRecommendation(payload.recommendation as QuizRecommendation);
      setStep(4);
    } catch {
      const fallback = buildFallbackQuizRecommendation({
        salonName: brandProfile.salonName,
        city: brandProfile.city,
        branchName: leadBranch,
        quizType,
        goals: chosenGoals,
        eventTimeline,
        budgetRange,
      });
      setRecommendation(fallback);
      setStep(4);
    } finally {
      setIsRecommending(false);
    }
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientWhatsapp.trim()) {
      setError('Please enter both your name and WhatsApp number.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const { saved, syncedToSupabase } = await saveSalonLeadToSupabase({
        name: clientName.trim(),
        whatsappNumber: clientWhatsapp.trim(),
        quizType,
        goals: goals.length > 0 ? goals : [goalOptions[0]],
        recommendedPackage:
          recommendation?.packageName ||
          (quizType === 'bridal' ? 'Royal Bridal Glow' : 'Signature Gloss Ritual'),
        budgetRange: recommendation?.estimatedBudget || budgetRange,
        eventTimeline,
        branchName: leadBranch,
      });
      onLeadCaptured(saved, syncedToSupabase);
      setSubmittedNotice(
        syncedToSupabase
          ? 'Saved directly to your Supabase Captured Leads Inbox!'
          : 'Captured in your Leads Inbox for this session. Connect Supabase salon_leads table for cloud sync.'
      );
      setClientName('');
      setClientWhatsapp('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save lead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetQuiz = () => {
    setStep(1);
    setGoals([]);
    setRecommendation(null);
    setSubmittedNotice(null);
    setError(null);
  };

  const handleCopyQuizLink = async () => {
    const link = `${window.location.origin}/#lead-quiz`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = link;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Sub-view Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex max-w-full flex-wrap rounded-[24px] sm:rounded-full border border-[#B2969B] bg-[#DEC6CE]/45 p-1 gap-1">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`rounded-full px-3.5 sm:px-5 py-2 text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] uppercase transition-all cursor-pointer ${
              subTab === 'quiz'
                ? 'bg-[#C88F98] text-white shadow-sm'
                : 'text-[#634B50] hover:text-[#3D2C30]'
            }`}
          >
            Customer Bio-Link Quiz Preview
          </button>
          <button
            type="button"
            onClick={() => setSubTab('inbox')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 sm:px-5 py-2 text-[10px] sm:text-[11px] font-semibold tracking-[0.05em] uppercase transition-all cursor-pointer ${
              subTab === 'inbox'
                ? 'bg-[#C88F98] text-white shadow-sm'
                : 'text-[#634B50] hover:text-[#3D2C30]'
            }`}
          >
            Captured Leads Inbox
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                subTab === 'inbox'
                  ? 'bg-white/25 text-white'
                  : 'bg-[#F6EFEA] text-[#3D2C30]'
              }`}
            >
              {leads.length}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyQuizLink}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30] hover:border-[#C88F98] cursor-pointer"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5 text-[#C88F98]" /> : <Copy className="h-3.5 w-3.5" />}
          {copiedLink ? 'Bio Link Copied' : 'Copy Quiz Bio Link'}
        </button>
      </div>

      {subTab === 'quiz' ? (
        <div className="vintage-scallop-card mx-auto w-full max-w-[740px] rounded-[28px] bg-[#DEC6CE]/50 p-4 sm:p-8">
          {/* Progress indicator */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#B2969B]/55 pb-4">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#7D6267] break-words">
                {brandProfile.salonName} · Step {step} of 4
              </p>
              <h2 className="mt-0.5 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
                Bridal &amp; Hair Matchmaker Quiz
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <span
                  key={s}
                  className={`h-2 rounded-full transition-all ${
                    s <= step ? 'w-7 bg-[#C88F98]' : 'w-2 bg-[#F6EFEA]'
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-[14px] border border-[#9E424F]/45 bg-[#FAF0F2] px-4 py-2.5 text-[12px] text-[#6E2330]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Select Hair or Bridal */}
          {step === 1 && (
            <div className="space-y-6">
              <p className="text-center text-[15px] font-medium text-[#3D2C30]">
                What transformation are you dreaming about?
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizType('bridal');
                    setGoals([]);
                  }}
                  className={`rounded-[22px] border-2 p-4 sm:p-6 text-left transition-all cursor-pointer ${
                    quizType === 'bridal'
                      ? 'border-[#C88F98] bg-[#F6EFEA] shadow-[0_10px_24px_rgba(200,143,152,0.28)]'
                      : 'border-[#B2969B]/60 bg-[#F6EFEA]/65 hover:border-[#C88F98]'
                  }`}
                >
                  <p className="font-script text-[28px] sm:text-[30px] leading-none text-[#3D2C30]">
                    Bridal &amp; Glam
                  </p>
                  <p className="mt-2 text-[13px] text-[#634B50]">
                    Wedding makeup, pre-bridal skin glow, lip shade matching &amp; sangeet styling.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizType('hair');
                    setGoals([]);
                  }}
                  className={`rounded-[22px] border-2 p-4 sm:p-6 text-left transition-all cursor-pointer ${
                    quizType === 'hair'
                      ? 'border-[#C88F98] bg-[#F6EFEA] shadow-[0_10px_24px_rgba(200,143,152,0.28)]'
                      : 'border-[#B2969B]/60 bg-[#F6EFEA]/65 hover:border-[#C88F98]'
                  }`}
                >
                  <p className="font-script text-[28px] sm:text-[30px] leading-none text-[#3D2C30]">
                    Hair Color &amp; Ritual
                  </p>
                  <p className="mt-2 text-[13px] text-[#634B50]">
                    Dimensional balayage, glossy keratin smoothing, bond repair &amp; cuts.
                  </p>
                </button>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.38)] hover:bg-[#B37781] cursor-pointer"
                >
                  Next: Pick Goals
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Pick Hair/Skin Goals */}
          {step === 2 && (
            <div className="space-y-6">
              <p className="text-center text-[15px] font-medium text-[#3D2C30]">
                Select your top {quizType === 'bridal' ? 'bridal glow' : 'hair'} goals
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {goalOptions.map((g) => {
                  const active = goals.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`flex items-center justify-between rounded-full border px-5 py-3 text-[13px] font-semibold transition-all cursor-pointer ${
                        active
                          ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-sm'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30] hover:border-[#C88F98]'
                      }`}
                    >
                      <span>{g}</span>
                      {active && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold uppercase text-[#634B50] hover:text-[#3D2C30] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white hover:bg-[#B37781] cursor-pointer"
                >
                  Next: Timeline &amp; Budget
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Timeline, Budget & Branch */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#634B50]">
                  Preferred Branch
                </p>
                <div className="flex flex-wrap gap-2">
                  {brandProfile.branches.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setLeadBranch(b)}
                      className={`rounded-full border px-4 py-2 text-[12px] font-semibold cursor-pointer ${
                        leadBranch === b
                          ? 'border-[#3D2C30] bg-[#3D2C30] text-[#F6EFEA]'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#634B50]">
                  When is your appointment or event?
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TIMELINES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setEventTimeline(t)}
                      className={`rounded-full border px-4 py-2 text-[12px] font-semibold cursor-pointer ${
                        eventTimeline === t
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[#634B50]">
                  Comfort Budget Range
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BUDGETS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudgetRange(b)}
                      className={`rounded-full border px-4 py-2 text-[12px] font-semibold cursor-pointer ${
                        budgetRange === b
                          ? 'border-[#C88F98] bg-[#C88F98] text-white'
                          : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold uppercase text-[#634B50] hover:text-[#3D2C30] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={isRecommending}
                  onClick={handleGenerateRecommendation}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.4)] hover:bg-[#B37781] cursor-pointer disabled:opacity-60"
                >
                  {isRecommending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Matching Package…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Reveal My AI Match
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: AI Package Recommendation + Lead Capture */}
          {step === 4 && recommendation && (
            <div className="space-y-6">
              <div className="vintage-double-frame rounded-[22px] bg-[#F6EFEA] p-4 sm:p-6">
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                  Your Tailored Match · {leadBranch}
                </p>
                <h3 className="mt-1 font-script text-[34px] leading-none text-[#3D2C30]">
                  {recommendation.packageName}
                </h3>
                <p className="mt-2 text-[14px] italic text-[#634B50]">
                  “{recommendation.tagline}”
                </p>
                <ul className="mt-4 space-y-1.5 text-[13px] text-[#3D2C30]">
                  {recommendation.includedServices.map((srv, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C88F98]" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#B2969B]/45 pt-3 text-[12px]">
                  <span className="font-bold text-[#3D2C30]">
                    Estimated: {recommendation.estimatedBudget}
                  </span>
                  <span className="text-[#7D6267]">{recommendation.bookingTip}</span>
                </div>
              </div>

              {submittedNotice ? (
                <div className="rounded-[20px] border border-[#C88F98] bg-[#F6EFEA] p-5 text-center space-y-3">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#C88F98] text-white">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <p className="font-script text-[28px] leading-none text-[#3D2C30]">
                    Request Received!
                  </p>
                  <p className="text-[13px] text-[#634B50]">{submittedNotice}</p>
                  <div className="flex flex-wrap justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSubTab('inbox')}
                      className="rounded-full bg-[#3D2C30] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#F6EFEA] cursor-pointer"
                    >
                      Open Captured Leads Inbox
                    </button>
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="rounded-full border border-[#B2969B] bg-[#F6EFEA] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#3D2C30] cursor-pointer"
                    >
                      Take Quiz Again
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitLead} className="space-y-4">
                  <p className="text-[13px] font-semibold text-[#3D2C30]">
                    Lock in this recommendation &amp; get priority chair availability on WhatsApp:
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      value={clientWhatsapp}
                      onChange={(e) => setClientWhatsapp(e.target.value)}
                      placeholder="WhatsApp Number (+91 ...)"
                      className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] placeholder:text-[#B2969B] focus:border-[#C88F98] focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="text-[12px] font-semibold uppercase text-[#634B50] hover:text-[#3D2C30] cursor-pointer"
                    >
                      Start Over
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_8px_20px_rgba(200,143,152,0.4)] hover:bg-[#B37781] cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MessageCircle className="h-4 w-4" />
                      )}
                      Send to Salon &amp; Reserve Slot
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      ) : (
        /* CAPTURED LEADS INBOX */
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
                Scope: {selectedBranch}
              </p>
              <h2 className="font-script text-[32px] leading-none text-[#3D2C30]">
                Captured Leads Inbox
              </h2>
            </div>
            <span className="text-[12px] font-semibold text-[#634B50]">
              {leads.length} lead{leads.length === 1 ? '' : 's'}
            </span>
          </div>

          {leads.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-[#B2969B] bg-[#F6EFEA] px-6 py-14 text-center">
              <p className="font-script text-[30px] text-[#3D2C30]">
                No leads captured for {selectedBranch} yet
              </p>
              <p className="mt-2 text-[13px] text-[#634B50]">
                Test the Customer Bio-Link Quiz Preview to submit a sample bridal or hair lead.
              </p>
              <button
                type="button"
                onClick={() => setSubTab('quiz')}
                className="mt-5 rounded-full bg-[#C88F98] px-6 py-2.5 text-[12px] font-semibold uppercase text-white cursor-pointer"
              >
                Open Quiz Preview
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {leads.map((lead) => (
                <article
                  key={lead.id}
                  className="vintage-double-frame flex flex-col justify-between rounded-[22px] bg-[#F6EFEA] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#C88F98]">
                          {lead.quizType === 'bridal' ? 'Bridal Match' : 'Hair Match'} ·{' '}
                          {lead.branchName}
                        </span>
                        <h3 className="mt-0.5 font-script text-[26px] leading-none text-[#3D2C30]">
                          {lead.name}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-[#7D6267]">
                        {lead.createdAt}
                      </span>
                    </div>

                    <p className="mt-3 text-[13px] font-bold text-[#3D2C30]">
                      Matched: {lead.recommendedPackage}
                    </p>
                    <p className="mt-1 text-[12px] text-[#634B50]">
                      {lead.budgetRange} · {lead.eventTimeline}
                    </p>
                    {lead.goals.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {lead.goals.map((g) => (
                          <span
                            key={g}
                            className="rounded-full border border-[#B2969B]/60 bg-[#DEC6CE]/35 px-2.5 py-0.5 text-[10px] font-semibold text-[#3D2C30]"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#B2969B]/45 pt-3">
                    <span className="text-[12px] font-semibold text-[#634B50] break-all">
                      {lead.whatsappNumber}
                    </span>
                    <a
                      href={buildWhatsAppChatUrl(lead, brandProfile.salonName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C88F98] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-white hover:bg-[#B37781] transition-colors shrink-0"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
