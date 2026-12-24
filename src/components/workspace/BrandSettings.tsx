import React, { useState, useEffect } from 'react';
import { Check, Save, Plus, X } from 'lucide-react';
import type { BrandTone, SalonBrandProfile } from '../../types';

interface BrandSettingsProps {
  brandProfile: SalonBrandProfile;
  onSaveProfile: (next: SalonBrandProfile) => void;
}

const BRAND_TONES: BrandTone[] = [
  'Luxury & Editorial',
  'Warm & Friendly',
  'Trendy & Gen-Z',
];

export const BrandSettings: React.FC<BrandSettingsProps> = ({
  brandProfile,
  onSaveProfile,
}) => {
  const [form, setForm] = useState<SalonBrandProfile>(brandProfile);
  const [newBranch, setNewBranch] = useState('');
  const [newStylist, setNewStylist] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(brandProfile);
  }, [brandProfile]);

  const handleAddBranch = () => {
    const clean = newBranch.trim();
    if (!clean || form.branches.includes(clean)) return;
    setForm((prev) => ({ ...prev, branches: [...prev.branches, clean] }));
    setNewBranch('');
  };

  const handleAddStylist = () => {
    const clean = newStylist.trim();
    if (!clean || form.stylists.includes(clean)) return;
    setForm((prev) => ({ ...prev, stylists: [...prev.stylists, clean] }));
    setNewStylist('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHandle = form.instagramHandle.trim()
      ? form.instagramHandle.trim().startsWith('@')
        ? form.instagramHandle.trim()
        : `@${form.instagramHandle.trim()}`
      : '';
    const nextProfile: SalonBrandProfile = {
      salonName: form.salonName.trim() || 'Maison Kaur Hair Studio',
      city: form.city.trim() || 'Ludhiana, Punjab',
      instagramHandle: cleanedHandle,
      whatsappNumber: form.whatsappNumber.trim(),
      brandTone: form.brandTone,
      branches:
        form.branches.length > 0
          ? form.branches
          : ['Sarabha Nagar Flagship', 'Model Town Studio'],
      stylists:
        form.stylists.length > 0
          ? form.stylists
          : ['Rhea Kaur', 'Simran Gill', 'Meera Kapoor'],
    };
    onSaveProfile(nextProfile);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="vintage-scallop-card w-full max-w-[860px] rounded-[26px] bg-[#DEC6CE]/55 p-4 sm:p-8 space-y-6"
    >
      <div className="border-b border-[#B2969B]/55 pb-4">
        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267]">
          Workspace Defaults · Multi-Branch &amp; Stylist Roster
        </p>
        <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
          Brand &amp; Branch Settings
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="bs-name"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Salon Brand Name
          </label>
          <input
            id="bs-name"
            type="text"
            value={form.salonName}
            onChange={(e) => setForm({ ...form, salonName: e.target.value })}
            className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="bs-city"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Primary City / Region
          </label>
          <input
            id="bs-city"
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="bs-handle"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            Instagram Handle
          </label>
          <input
            id="bs-handle"
            type="text"
            value={form.instagramHandle}
            onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
            className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="bs-wa"
            className="mb-1.5 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]"
          >
            WhatsApp Booking Number
          </label>
          <input
            id="bs-wa"
            type="tel"
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2.5 text-[14px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
        </div>
      </div>

      {/* Default Tone */}
      <div>
        <span className="mb-2 block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]">
          Default Brand Tone
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {BRAND_TONES.map((tone) => {
            const active = form.brandTone === tone;
            return (
              <button
                key={tone}
                type="button"
                onClick={() => setForm({ ...form, brandTone: tone })}
                className={`rounded-full border px-4 py-2.5 text-[12px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#C88F98] bg-[#C88F98] text-white shadow-sm'
                    : 'border-[#B2969B] bg-[#F6EFEA] text-[#3D2C30]'
                }`}
              >
                {tone}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Branch Locations */}
      <div className="border-t border-[#B2969B]/50 pt-5 space-y-3">
        <span className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]">
          Franchise Branches (Top Switcher)
        </span>
        <div className="flex flex-wrap gap-2">
          {form.branches.map((branch) => (
            <span
              key={branch}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-3.5 py-1.5 text-[12px] font-semibold text-[#3D2C30]"
            >
              {branch}
              {form.branches.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove ${branch}`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      branches: prev.branches.filter((b) => b !== branch),
                    }))
                  }
                  className="text-[#7D6267] hover:text-[#8E3545] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap sm:flex-nowrap gap-2 max-w-[420px]">
          <input
            type="text"
            value={newBranch}
            onChange={(e) => setNewBranch(e.target.value)}
            placeholder="Add branch name (e.g. South Delhi Studio)"
            className="min-w-0 flex-1 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[13px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddBranch}
            className="inline-flex items-center gap-1 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-4 py-2 text-[11px] font-semibold uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Stylist Roster */}
      <div className="border-t border-[#B2969B]/50 pt-5 space-y-3">
        <span className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-[#634B50]">
          Stylist Roster (For Attribution &amp; Leaderboard)
        </span>
        <div className="flex flex-wrap gap-2">
          {form.stylists.map((stylist) => (
            <span
              key={stylist}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-3.5 py-1.5 text-[12px] font-semibold text-[#3D2C30]"
            >
              {stylist}
              {form.stylists.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove ${stylist}`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      stylists: prev.stylists.filter((s) => s !== stylist),
                    }))
                  }
                  className="text-[#7D6267] hover:text-[#8E3545] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap sm:flex-nowrap gap-2 max-w-[420px]">
          <input
            type="text"
            value={newStylist}
            onChange={(e) => setNewStylist(e.target.value)}
            placeholder="Add stylist name"
            className="min-w-0 flex-1 rounded-full border border-[#B2969B] bg-[#F6EFEA] px-4 py-2 text-[13px] text-[#3D2C30] focus:border-[#C88F98] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddStylist}
            className="inline-flex items-center gap-1 rounded-full border border-[#3D2C30] bg-[#3D2C30] px-4 py-2 text-[11px] font-semibold uppercase text-[#F6EFEA] hover:bg-[#C88F98] hover:border-[#C88F98] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B2969B]/50 pt-5">
        <span className="text-[12px] font-medium text-[#634B50]">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#3D2C30]">
              <Check className="h-4 w-4 text-[#C88F98]" />
              Saved! Branches, stylists &amp; brand defaults updated.
            </span>
          ) : (
            'Saved automatically to your salon profile.'
          )}
        </span>

        <button
          type="submit"
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#C88F98] px-7 py-3 text-[12px] font-semibold tracking-[0.08em] uppercase text-white shadow-[0_10px_24px_rgba(200,143,152,0.4)] hover:bg-[#B37781] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>
    </form>
  );
};
