/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Check, ArrowDownRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ValueSteps } from './components/ValueSteps';
import { TransformationStudio } from './components/TransformationStudio';
import { LookbookSection } from './components/LookbookSection';
import { SEED_LOOKBOOK } from './data/samples';
import {
  isSupabaseConfigured,
  fetchLookbookEntries,
  deleteLookbookEntryFromSupabase,
} from './lib/supabase';
import type { LookbookEntry } from './types';

export default function App() {
  const [savedEntries, setSavedEntries] = useState<LookbookEntry[]>([]);
  const [isLoadingLookbook, setIsLoadingLookbook] = useState<boolean>(
    isSupabaseConfigured
  );
  const [toast, setToast] = useState<{ title: string } | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    setIsLoadingLookbook(true);

    fetchLookbookEntries()
      .then((rows) => {
        if (!active) return;
        setSavedEntries(rows);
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

  const scrollTo = useCallback((selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSaveToLookbook = useCallback((entry: LookbookEntry) => {
    setSavedEntries((prev) => [
      entry,
      ...prev.filter((item) => item.id !== entry.id),
    ]);
    setToast({ title: entry.title });
    setTimeout(() => {
      setToast((current) => (current?.title === entry.title ? null : current));
    }, 5500);
  }, []);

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

  const allEntries = [...savedEntries, ...SEED_LOOKBOOK];

  return (
    <div className="min-h-screen bg-[#F6EFEA] text-[#3D2C30]">
      <Navbar onTryStudio={() => scrollTo('#live-studio')} />

      <main>
        <HeroSection
          onLaunchStudio={() => scrollTo('#live-studio')}
          onExploreLookbook={() => scrollTo('#client-lookbook')}
        />

        <ValueSteps />

        <TransformationStudio onSaveToLookbook={handleSaveToLookbook} />

        <LookbookSection
          entries={allEntries}
          isLoading={isLoadingLookbook}
          onDeleteEntry={handleDeleteEntry}
        />
      </main>

      {/* Vintage Romantic Footer */}
      <footer className="border-t border-[#B2969B]/60 bg-[#F6EFEA] py-12">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-script text-[32px] leading-none text-[#3D2C30]">
              GlowStudio AI
            </p>
            <p className="mt-2 text-[13px] text-[#7D6267]">
              Editorial transformation marketing for hair salons, bridal artists &amp; spas.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-7 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#634B50]">
            <button
              type="button"
              onClick={() => scrollTo('#how-it-works')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#live-studio')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Live Studio
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#client-lookbook')}
              className="hover:text-[#C88F98] transition-colors cursor-pointer"
            >
              Client Lookbook
            </button>
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-[1200px] border-t border-[#B2969B]/45 px-6 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[12px] text-[#7D6267]">
          <span>© 2026 GlowStudio AI. All rights reserved.</span>
          <span>Crafted for romantic modern beauty ateliers.</span>
        </div>
      </footer>

      {/* Save Confirmation Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-4 rounded-full border border-[#DEC6CE] bg-[#3D2C30] px-5 py-3 text-[#F6EFEA] shadow-[0_18px_48px_rgba(61,44,48,0.3)]"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white">
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <div className="text-[12px]">
            <p className="font-semibold leading-tight uppercase tracking-[0.06em]">
              Added to Lookbook
            </p>
            <p className="mt-0.5 text-[12px] text-[#F6EFEA]/80">{toast.title}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              scrollTo('#client-lookbook');
            }}
            className="ml-1 inline-flex items-center gap-1 border-b border-[#C88F98] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#DEC6CE] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            View
            <ArrowDownRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
