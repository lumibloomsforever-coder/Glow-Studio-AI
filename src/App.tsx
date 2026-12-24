/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Check, ArrowDownRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ValueSteps } from './components/ValueSteps';
import { EverythingAboutSection } from './components/EverythingAboutSection';
import { PricingSection } from './components/PricingSection';
import { TransformationStudio } from './components/TransformationStudio';
import { LookbookSection } from './components/LookbookSection';
import { OperatingSystemLayout } from './components/OperatingSystemLayout';
import { SalonMemberPass } from './components/SalonMemberPass';
import { LuxuryTransitionLoader } from './components/LuxuryTransitionLoader';
import {
  createSectionTransition,
  createWelcomeTransition,
  type TransitionConfig,
} from './data/transitions';
import { GreetingBanner } from './components/GreetingBanner';
import { SavedProjectsVaultDrawer } from './components/SavedProjectsVaultDrawer';
import {
  SpotlightWalkthroughTour,
  LUMIGLOW_TOUR_KEY,
} from './components/SpotlightWalkthroughTour';
import {
  TopLeftWorkspaceDock,
  type LastWorkRecord,
} from './components/TopLeftWorkspaceDock';
import {
  LumiGlowCopilot,
  type CopilotNavTarget,
} from './components/LumiGlowCopilot';
import { DashboardHome } from './components/workspace/DashboardHome';
import { EmptyChairCampaigns } from './components/workspace/EmptyChairCampaigns';
import { GoogleReviewAutopilot } from './components/workspace/GoogleReviewAutopilot';
import { LeadQuizModule } from './components/workspace/LeadQuizModule';
import { StylistLeaderboard } from './components/workspace/StylistLeaderboard';
import { CompetitorGapRadar } from './components/workspace/CompetitorGapRadar';
import { MarginSimulator } from './components/workspace/MarginSimulator';
import { MyPublicLookbook } from './components/workspace/MyPublicLookbook';
import { BrandSettings } from './components/workspace/BrandSettings';
import { SEED_LOOKBOOK } from './data/samples';
import {
  supabase,
  isSupabaseConfigured,
  fetchLookbookEntries,
  deleteLookbookEntryFromSupabase,
  fetchSalonLeads,
  mapSupabaseUser,
  signOutSalonMember,
  GUEST_AUTH_USER,
  type SalonAuthUser,
} from './lib/supabase';
import type {
  AppMode,
  LookbookEntry,
  MarketingPage,
  SalonBrandProfile,
  SalonLead,
  WorkspaceView,
} from './types';

const BRAND_STORAGE_KEY = 'glowstudio_brand_profile_v2';
const METRICS_STORAGE_KEY = 'glowstudio_workspace_metrics_v1';
const LEADS_STORAGE_KEY = 'glowstudio_salon_leads_v1';
const LAST_WORK_STORAGE_KEY = 'lumiglow_last_work_v1';
const GUEST_SESSION_KEY = 'lumiglow_guest_session';

const WORKSPACE_VIEW_LABELS: Record<WorkspaceView, string> = {
  overview: 'Executive Home',
  studio: 'Before & After Studio',
  'virtual-chair': '360° AI Glow-Up',
  'empty-chair': 'Empty-Chair Promos',
  'google-review': 'Google Review Replies',
  'lead-quiz': 'Bridal Lead Quiz',
  leaderboard: 'Team Leaderboard',
  'competitor-radar': 'Competitor Radar',
  'margin-simulator': 'Profit Calculator',
  'my-lookbook': 'Saved Lookbook',
  settings: 'Brand & Branches',
};

function loadLastWork(): LastWorkRecord | null {
  try {
    const raw = localStorage.getItem(LAST_WORK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastWorkRecord>;
    if (
      typeof parsed.view === 'string' &&
      parsed.view in WORKSPACE_VIEW_LABELS &&
      typeof parsed.label === 'string'
    ) {
      return {
        view: parsed.view as WorkspaceView,
        label: parsed.label,
        updatedAt:
          typeof parsed.updatedAt === 'string'
            ? parsed.updatedAt
            : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

const DEFAULT_BRANCHES = ['Sarabha Nagar Flagship', 'Model Town Studio'];
const DEFAULT_STYLISTS = ['Rhea Kaur', 'Simran Gill', 'Meera Kapoor'];

const DEFAULT_BRAND_PROFILE: SalonBrandProfile = {
  salonName: 'Maison Kaur Hair Studio',
  city: 'Ludhiana, Punjab',
  instagramHandle: '@maisonkaurstudio',
  whatsappNumber: '+91 98765 43210',
  brandTone: 'Luxury & Editorial',
  branches: DEFAULT_BRANCHES,
  stylists: DEFAULT_STYLISTS,
};

function loadBrandProfile(): SalonBrandProfile {
  try {
    const raw = localStorage.getItem(BRAND_STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_PROFILE;
    const parsed = JSON.parse(raw) as Partial<SalonBrandProfile>;
    return {
      salonName:
        typeof parsed.salonName === 'string' && parsed.salonName.trim()
          ? parsed.salonName
          : DEFAULT_BRAND_PROFILE.salonName,
      city:
        typeof parsed.city === 'string' && parsed.city.trim()
          ? parsed.city
          : DEFAULT_BRAND_PROFILE.city,
      instagramHandle:
        typeof parsed.instagramHandle === 'string'
          ? parsed.instagramHandle
          : DEFAULT_BRAND_PROFILE.instagramHandle,
      whatsappNumber:
        typeof parsed.whatsappNumber === 'string'
          ? parsed.whatsappNumber
          : DEFAULT_BRAND_PROFILE.whatsappNumber,
      brandTone:
        parsed.brandTone === 'Luxury & Editorial' ||
        parsed.brandTone === 'Warm & Friendly' ||
        parsed.brandTone === 'Trendy & Gen-Z'
          ? parsed.brandTone
          : DEFAULT_BRAND_PROFILE.brandTone,
      branches:
        Array.isArray(parsed.branches) && parsed.branches.length > 0
          ? parsed.branches.map(String)
          : DEFAULT_BRANCHES,
      stylists:
        Array.isArray(parsed.stylists) && parsed.stylists.length > 0
          ? parsed.stylists.map(String)
          : DEFAULT_STYLISTS,
    };
  } catch {
    return DEFAULT_BRAND_PROFILE;
  }
}

interface WorkspaceMetrics {
  kitsGenerated: number;
  campaignsGenerated: number;
  lookbookViews: number;
}

function loadMetrics(): WorkspaceMetrics {
  try {
    const raw = localStorage.getItem(METRICS_STORAGE_KEY);
    if (!raw) return { kitsGenerated: 0, campaignsGenerated: 0, lookbookViews: 142 };
    const parsed = JSON.parse(raw) as Partial<WorkspaceMetrics>;
    return {
      kitsGenerated: Number(parsed.kitsGenerated) || 0,
      campaignsGenerated: Number(parsed.campaignsGenerated) || 0,
      lookbookViews: Number(parsed.lookbookViews) || 142,
    };
  } catch {
    return { kitsGenerated: 0, campaignsGenerated: 0, lookbookViews: 142 };
  }
}

function loadLocalLeads(): SalonLead[] {
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SalonLead[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [authUser, setAuthUser] = useState<SalonAuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [transitionConfig, setTransitionConfig] = useState<TransitionConfig | null>(
    null
  );

  const [appMode, setAppMode] = useState<AppMode>('marketing');
  const [marketingPage, setMarketingPage] = useState<MarketingPage>('home');
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('overview');
  const [selectedBranch, setSelectedBranch] = useState<string>('All Branches');
  const [lastWork, setLastWork] = useState<LastWorkRecord | null>(() => loadLastWork());
  const [vaultOpen, setVaultOpen] = useState<boolean>(false);

  const [brandProfile, setBrandProfile] = useState<SalonBrandProfile>(() =>
    loadBrandProfile()
  );
  const [hasBrandSaved, setHasBrandSaved] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(BRAND_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [metrics, setMetrics] = useState<WorkspaceMetrics>(() => loadMetrics());
  const [tourOpen, setTourOpen] = useState(false);

  const [savedEntries, setSavedEntries] = useState<LookbookEntry[]>([]);
  const [leads, setLeads] = useState<SalonLead[]>(() => loadLocalLeads());
  const [isLoadingLookbook, setIsLoadingLookbook] = useState<boolean>(
    isSupabaseConfigured
  );
  const [toast, setToast] = useState<{
    title: string;
    subtitle: string;
    ctaLabel: string;
    onCta: () => void;
  } | null>(null);

  // Auto-launch the 5-step Spotlight Walkthrough Tour once on first workspace entry
  useEffect(() => {
    if (isAuthLoading || appMode !== 'workspace' || transitionConfig) return;
    try {
      if (localStorage.getItem(LUMIGLOW_TOUR_KEY) !== 'true') {
        const timer = window.setTimeout(() => setTourOpen(true), 420);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore localStorage restrictions
    }
  }, [isAuthLoading, appMode, transitionConfig]);

  // Restore existing Supabase session or persistent guest session on every page load
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          if (!active) return;
          const mapped = mapSupabaseUser(data.session?.user ?? null);
          if (mapped) {
            setAuthUser(mapped);
            setAppMode('workspace');
            if (mapped.salonName) {
              setBrandProfile((prev) => ({
                ...prev,
                salonName: mapped.salonName,
              }));
            }
            return;
          }
        }

        // Fall back to persisted guest session if user chose Guest Preview
        try {
          if (localStorage.getItem(GUEST_SESSION_KEY) === 'true' && active) {
            setAuthUser(GUEST_AUTH_USER);
            setAppMode('workspace');
          }
        } catch {
          // Ignore localStorage access errors
        }
      } catch {
        // Still allow guest session check if Supabase getSession errors transiently
        try {
          if (localStorage.getItem(GUEST_SESSION_KEY) === 'true' && active) {
            setAuthUser(GUEST_AUTH_USER);
            setAppMode('workspace');
          }
        } catch {
          // Ignore
        }
      } finally {
        if (active) setIsAuthLoading(false);
      }
    };

    void restoreSession();

    if (!supabase) {
      return () => {
        active = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        try {
          localStorage.removeItem(GUEST_SESSION_KEY);
        } catch {
          // Ignore
        }
        setAuthUser(null);
        setTransitionConfig(null);
        return;
      }
      if (
        event === 'INITIAL_SESSION' ||
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        const mapped = mapSupabaseUser(session?.user ?? null);
        if (mapped) {
          try {
            localStorage.removeItem(GUEST_SESSION_KEY);
          } catch {
            // Ignore
          }
          setAuthUser(mapped);
          if (mapped.salonName) {
            setBrandProfile((prev) => ({
              ...prev,
              salonName: mapped.salonName,
            }));
          }
        }
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brandProfile));
    } catch {
      // Ignore storage quota issues
    }
  }, [brandProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics));
    } catch {
      // Ignore storage quota issues
    }
  }, [metrics]);

  useEffect(() => {
    try {
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
    } catch {
      // Ignore storage quota issues
    }
  }, [leads]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    setIsLoadingLookbook(true);

    Promise.all([fetchLookbookEntries(), fetchSalonLeads()])
      .then(([rows, remoteLeads]) => {
        if (!active) return;
        setSavedEntries(rows);
        if (remoteLeads.length > 0) {
          setLeads((prev) => {
            const ids = new Set(remoteLeads.map((l) => l.id));
            return [
              ...remoteLeads,
              ...prev.filter((local) => !local.isSupabase && !ids.has(local.id)),
            ];
          });
        }
      })
      .catch(() => {
        // Keep sample lookbook visible if Supabase fetch fails
      })
      .finally(() => {
        if (active) setIsLoadingLookbook(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Multi-branch attribution on seeded cards so franchise switching feels vivid immediately
  const attributedSeeds = useMemo<LookbookEntry[]>(
    () =>
      SEED_LOOKBOOK.map((item, idx) => ({
        ...item,
        stylistName:
          item.stylistName ||
          brandProfile.stylists[idx % brandProfile.stylists.length] ||
          'Senior Stylist',
        branchName:
          item.branchName ||
          brandProfile.branches[idx % brandProfile.branches.length] ||
          'Sarabha Nagar Flagship',
      })),
    [brandProfile.stylists, brandProfile.branches]
  );

  // Module E: Filtered datasets by selected branch
  const filteredSavedEntries = useMemo(() => {
    if (selectedBranch === 'All Branches') return savedEntries;
    return savedEntries.filter(
      (item) => (item.branchName || brandProfile.branches[0]) === selectedBranch
    );
  }, [savedEntries, selectedBranch, brandProfile.branches]);

  const filteredAllEntries = useMemo(() => {
    const merged = [...savedEntries, ...attributedSeeds];
    if (selectedBranch === 'All Branches') return merged;
    return merged.filter((item) => item.branchName === selectedBranch);
  }, [savedEntries, attributedSeeds, selectedBranch]);

  const filteredLeads = useMemo(() => {
    if (selectedBranch === 'All Branches') return leads;
    return leads.filter((lead) => lead.branchName === selectedBranch);
  }, [leads, selectedBranch]);

  const showToast = useCallback(
    (title: string, subtitle: string, ctaLabel: string, onCta: () => void) => {
      setToast({ title, subtitle, ctaLabel, onCta });
      setTimeout(() => {
        setToast((current) => (current?.subtitle === subtitle ? null : current));
      }, 5500);
    },
    []
  );

  const openWorkspace = useCallback(
    (view: WorkspaceView = 'overview') => {
      const shouldTransition = appMode !== 'workspace' || workspaceView !== view;
      setAppMode('workspace');
      setWorkspaceView(view);
      if (shouldTransition) {
        setTransitionConfig(createSectionTransition(view));
      }
      if (view !== 'overview') {
        const record: LastWorkRecord = {
          view,
          label: WORKSPACE_VIEW_LABELS[view],
          updatedAt: new Date().toISOString(),
        };
        setLastWork(record);
        try {
          localStorage.setItem(LAST_WORK_STORAGE_KEY, JSON.stringify(record));
        } catch {
          // Ignore storage quota issues
        }
      }
      if (view === 'my-lookbook') {
        setMetrics((prev) => ({ ...prev, lookbookViews: prev.lookbookViews + 1 }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [appMode, workspaceView]
  );

  const openMarketingPage = useCallback(
    (page: MarketingPage) => {
      const shouldTransition =
        page === 'lookbook' &&
        (appMode !== 'marketing' || marketingPage !== 'lookbook');
      setAppMode('marketing');
      setMarketingPage(page);
      if (shouldTransition) {
        setTransitionConfig(createSectionTransition('public-lookbook'));
      }
      if (page === 'lookbook') {
        setMetrics((prev) => ({ ...prev, lookbookViews: prev.lookbookViews + 1 }));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [appMode, marketingPage]
  );

  const handleSaveToLookbook = useCallback(
    (entry: LookbookEntry) => {
      setSavedEntries((prev) => [
        entry,
        ...prev.filter((item) => item.id !== entry.id),
      ]);
      showToast(
        'Saved to Public Lookbook',
        entry.title,
        'View',
        () => openWorkspace('my-lookbook')
      );
    },
    [openWorkspace, showToast]
  );

  const handleDeleteEntry = useCallback(
    async (id: string) => {
      const target = savedEntries.find((item) => item.id === id);
      if (target?.isSupabase) {
        await deleteLookbookEntryFromSupabase(id);
      }
      setSavedEntries((prev) => prev.filter((item) => item.id !== id));
    },
    [savedEntries]
  );

  const handleLeadCaptured = useCallback(
    (lead: SalonLead, synced: boolean) => {
      setLeads((prev) => [lead, ...prev.filter((item) => item.id !== lead.id)]);
      showToast(
        synced ? 'Lead Saved to Supabase' : 'Lead Captured',
        `${lead.name} · ${lead.recommendedPackage}`,
        'Inbox',
        () => openWorkspace('lead-quiz')
      );
    },
    [openWorkspace, showToast]
  );

  const handleSaveBrandProfile = useCallback(
    (next: SalonBrandProfile) => {
      setBrandProfile(next);
      setHasBrandSaved(true);
      if (
        selectedBranch !== 'All Branches' &&
        !next.branches.includes(selectedBranch)
      ) {
        setSelectedBranch('All Branches');
      }
      showToast(
        'Brand & Branch Settings Saved',
        `${next.salonName} · ${next.branches.length} branches`,
        'Overview',
        () => openWorkspace('overview')
      );
    },
    [selectedBranch, openWorkspace, showToast]
  );

  const incrementKits = useCallback(() => {
    setMetrics((prev) => ({ ...prev, kitsGenerated: prev.kitsGenerated + 1 }));
  }, []);

  const incrementCampaigns = useCallback(() => {
    setMetrics((prev) => ({
      ...prev,
      campaignsGenerated: prev.campaignsGenerated + 1,
    }));
  }, []);

  const handleAuthenticated = useCallback((user: SalonAuthUser) => {
    try {
      localStorage.removeItem(GUEST_SESSION_KEY);
    } catch {
      // Ignore
    }
    setAuthUser(user);
    if (!user.isGuest && user.salonName) {
      setBrandProfile((prev) => ({ ...prev, salonName: user.salonName }));
    }
    setTransitionConfig(createWelcomeTransition(user.firstName));
    setAppMode('workspace');
    setWorkspaceView('overview');
    window.scrollTo({ top: 0 });
  }, []);

  const handleGuestAccess = useCallback(() => {
    try {
      localStorage.setItem(GUEST_SESSION_KEY, 'true');
    } catch {
      // Ignore
    }
    setAuthUser(GUEST_AUTH_USER);
    setTransitionConfig(createWelcomeTransition(GUEST_AUTH_USER.firstName));
    setAppMode('workspace');
    setWorkspaceView('overview');
    window.scrollTo({ top: 0 });
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      localStorage.removeItem(GUEST_SESSION_KEY);
    } catch {
      // Ignore
    }
    await signOutSalonMember();
    setAuthUser(null);
    setTransitionConfig(null);
    setToast(null);
    window.scrollTo({ top: 0 });
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setTransitionConfig(null);
  }, []);

  const handleCopilotNavigate = useCallback(
    (target: CopilotNavTarget) => {
      if (target === 'public-lookbook') {
        openMarketingPage('lookbook');
      } else {
        openWorkspace(target);
      }
    },
    [openMarketingPage, openWorkspace]
  );

  const allPublicEntries = [...savedEntries, ...attributedSeeds];
  const hasCreatedCard = savedEntries.length > 0 || metrics.kitsGenerated > 0;
  const vaultEntries = savedEntries.length > 0 ? savedEntries : attributedSeeds;
  const vaultCount = vaultEntries.length + leads.length;

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6EFEA] px-6 text-center">
        <p className="font-script text-[44px] leading-none text-[#3D2C30]">
          LumiGlow AI
        </p>
        <p className="mt-2 text-[11px] font-bold tracking-[0.16em] uppercase text-[#C88F98]">
          Luxury Salon Growth &amp; Marketing OS
        </p>
        <p className="mt-4 text-[12px] font-semibold tracking-[0.16em] uppercase text-[#B2969B]">
          Restoring your studio session…
        </p>
      </div>
    );
  }

  if (!authUser) {
    return (
      <SalonMemberPass
        onAuthenticated={handleAuthenticated}
        onGuestAccess={handleGuestAccess}
      />
    );
  }

  if (appMode === 'workspace') {
    return (
      <>
        {transitionConfig && (
          <LuxuryTransitionLoader
            config={transitionConfig}
            onComplete={handleTransitionComplete}
          />
        )}

        <OperatingSystemLayout
          user={authUser}
          activeView={workspaceView}
          brandProfile={brandProfile}
          selectedBranch={selectedBranch}
          savedCount={filteredSavedEntries.length}
          leadsCount={filteredLeads.length}
          vaultCount={vaultCount}
          lastWork={lastWork}
          hasBrandSaved={hasBrandSaved}
          hasCreatedCard={hasCreatedCard}
          onBranchChange={setSelectedBranch}
          onSelectView={openWorkspace}
          onOpenPublicLookbook={() => openMarketingPage('lookbook')}
          onOpenVault={() => setVaultOpen(true)}
          onSwitchToMarketing={() => openMarketingPage('home')}
          onSignOut={handleSignOut}
          onStartTour={() => setTourOpen(true)}
        >
          {workspaceView === 'overview' && (
            <DashboardHome
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              transformationsCount={
                filteredSavedEntries.length + metrics.kitsGenerated
              }
              lookbookViews={metrics.lookbookViews}
              leadsCount={filteredLeads.length}
              savedCampaignsCount={metrics.campaignsGenerated}
              onNavigate={openWorkspace}
            />
          )}

          {workspaceView === 'studio' && (
            <TransformationStudio
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              embeddedMode="social-kit"
              onSaveToLookbook={handleSaveToLookbook}
              onKitGenerated={incrementKits}
            />
          )}

          {workspaceView === 'virtual-chair' && (
            <TransformationStudio
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              embeddedMode="consult"
              onSaveToLookbook={handleSaveToLookbook}
            />
          )}

          {workspaceView === 'empty-chair' && (
            <EmptyChairCampaigns
              brandProfile={brandProfile}
              onCampaignGenerated={incrementCampaigns}
            />
          )}

          {workspaceView === 'google-review' && (
            <GoogleReviewAutopilot
              brandProfile={brandProfile}
              onCampaignGenerated={incrementCampaigns}
            />
          )}

          {workspaceView === 'lead-quiz' && (
            <LeadQuizModule
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              leads={filteredLeads}
              onLeadCaptured={handleLeadCaptured}
            />
          )}

          {workspaceView === 'leaderboard' && (
            <StylistLeaderboard
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              entries={filteredAllEntries}
            />
          )}

          {workspaceView === 'competitor-radar' && (
            <CompetitorGapRadar
              brandProfile={brandProfile}
              onCampaignGenerated={incrementCampaigns}
            />
          )}

          {workspaceView === 'margin-simulator' && (
            <MarginSimulator
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              onCampaignGenerated={incrementCampaigns}
            />
          )}

          {workspaceView === 'my-lookbook' && (
            <MyPublicLookbook
              brandProfile={brandProfile}
              savedEntries={filteredSavedEntries}
              isLoading={isLoadingLookbook}
              onDeleteEntry={handleDeleteEntry}
              onGoToStudio={() => openWorkspace('studio')}
              onOpenPublicLookbook={() => openMarketingPage('lookbook')}
            />
          )}

          {workspaceView === 'settings' && (
            <BrandSettings
              brandProfile={brandProfile}
              onSaveProfile={handleSaveBrandProfile}
            />
          )}
        </OperatingSystemLayout>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-24 left-4 right-4 sm:right-auto md:bottom-5 md:left-5 z-50 flex items-center gap-3 sm:gap-4 rounded-2xl sm:rounded-full border border-[#DEC6CE] bg-[#3D2C30] px-4 sm:px-5 py-3 text-[#F6EFEA] shadow-[0_18px_48px_rgba(61,44,48,0.3)]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <div className="text-[12px]">
              <p className="font-semibold leading-tight uppercase tracking-[0.06em]">
                {toast.title}
              </p>
              <p className="mt-0.5 text-[12px] text-[#F6EFEA]/80">{toast.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const action = toast.onCta;
                setToast(null);
                action();
              }}
              className="ml-1 inline-flex items-center gap-1 border-b border-[#C88F98] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#DEC6CE] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {toast.ctaLabel}
              <ArrowDownRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <SavedProjectsVaultDrawer
          open={vaultOpen}
          onClose={() => setVaultOpen(false)}
          lookbookEntries={vaultEntries}
          leads={leads}
          onOpenLookbookView={() => openWorkspace('my-lookbook')}
          onOpenLeadQuiz={() => openWorkspace('lead-quiz')}
          onOpenStudio={() => openWorkspace('studio')}
        />

        <LumiGlowCopilot
          brandProfile={brandProfile}
          userFirstName={authUser.firstName}
          onNavigate={handleCopilotNavigate}
        />

        <SpotlightWalkthroughTour
          open={tourOpen}
          onClose={() => setTourOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6EFEA] text-[#3D2C30]">
      {transitionConfig && (
        <LuxuryTransitionLoader
          config={transitionConfig}
          onComplete={handleTransitionComplete}
        />
      )}

      <Navbar
        user={authUser}
        activePage={marketingPage}
        onSelectPage={openMarketingPage}
        onOpenStudio={() => openWorkspace('overview')}
        onOpenSettings={() => openWorkspace('settings')}
        onSignOut={handleSignOut}
      />

      <GreetingBanner firstName={authUser.firstName} />

      {/* Top-Left Expanded Profile Dock (Main Page Entry) */}
      <div className="flex flex-col lg:flex-row min-w-0">
        <TopLeftWorkspaceDock
          activeView={undefined}
          lastWork={lastWork}
          vaultCount={vaultCount}
          onNavigateView={openWorkspace}
          onOpenPublicLookbook={() => openMarketingPage('lookbook')}
          onOpenVault={() => setVaultOpen(true)}
        />

        <div className="min-w-0 flex-1">
          <main>
            {marketingPage === 'home' && (
              <>
                <HeroSection
                  onLaunchStudio={() => openWorkspace('studio')}
                  onTryChairPreview={() => openWorkspace('virtual-chair')}
                />
            <EverythingAboutSection onOpenTool={(view) => openWorkspace(view)} />
            <ValueSteps />
            <PricingSection onSelectPlan={() => openWorkspace('overview')} />
            <LookbookSection
              entries={allPublicEntries}
              isLoading={isLoadingLookbook}
              onDeleteEntry={handleDeleteEntry}
            />
          </>
        )}

        {marketingPage === 'features' && (
          <>
            <EverythingAboutSection onOpenTool={(view) => openWorkspace(view)} />
            <ValueSteps />
            <TransformationStudio
              brandProfile={brandProfile}
              selectedBranch={selectedBranch}
              onSaveToLookbook={handleSaveToLookbook}
              onKitGenerated={incrementKits}
            />
          </>
        )}

        {marketingPage === 'pricing' && (
          <PricingSection
            standalone
            onSelectPlan={() => openWorkspace('overview')}
          />
        )}

        {marketingPage === 'lookbook' && (
          <LookbookSection
            entries={allPublicEntries}
            isLoading={isLoadingLookbook}
            onDeleteEntry={handleDeleteEntry}
          />
        )}
      </main>

      <footer className="border-t border-[#B2969B]/60 bg-[#F6EFEA] pt-12 pb-24 md:pb-12">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-script text-[32px] leading-none text-[#3D2C30]">
              LumiGlow AI
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#C88F98]">
              Luxury Salon Growth &amp; Marketing OS
            </p>
            <p className="mt-2 text-[13px] text-[#7D6267]">
              Full-stack growth platform for hair salons, bridal artists &amp; multi-branch spas.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#634B50]">
            <button
              type="button"
              onClick={() => openMarketingPage('home')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => openMarketingPage('features')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Why LumiGlow
            </button>
            <button
              type="button"
              onClick={() => openMarketingPage('lookbook')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Live Lookbook
            </button>
            <button
              type="button"
              onClick={() => openMarketingPage('pricing')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => openWorkspace('overview')}
              className="text-[#C88F98] hover:text-[#3D2C30] transition-colors cursor-pointer"
            >
              Open Salon Studio
            </button>
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-[1200px] border-t border-[#B2969B]/45 px-6 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[12px] text-[#7D6267]">
          <span>© 2026 LumiGlow AI. All rights reserved.</span>
          <span>Crafted for romantic modern beauty ateliers.</span>
        </div>
      </footer>
        </div>
      </div>

      <SavedProjectsVaultDrawer
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        lookbookEntries={vaultEntries}
        leads={leads}
        onOpenLookbookView={() => openWorkspace('my-lookbook')}
        onOpenLeadQuiz={() => openWorkspace('lead-quiz')}
        onOpenStudio={() => openWorkspace('studio')}
      />

      <LumiGlowCopilot
        brandProfile={brandProfile}
        userFirstName={authUser.firstName}
        onNavigate={handleCopilotNavigate}
      />
    </div>
  );
}
