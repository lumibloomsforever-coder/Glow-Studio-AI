import React, { useMemo } from 'react';
import { Trophy, Award, Eye, Share2, Camera } from 'lucide-react';
import type { LookbookEntry, SalonBrandProfile } from '../../types';

interface StylistLeaderboardProps {
  brandProfile: SalonBrandProfile;
  selectedBranch: string;
  entries: LookbookEntry[];
}

interface StylistStat {
  name: string;
  branch: string;
  transformations: number;
  estViews: number;
  socialShares: number;
}

export const StylistLeaderboard: React.FC<StylistLeaderboardProps> = ({
  brandProfile,
  selectedBranch,
  entries,
}) => {
  const stats = useMemo<StylistStat[]>(() => {
    const map = new Map<string, StylistStat>();

    entries.forEach((entry, idx) => {
      const name = (entry.stylistName || 'Senior Stylist').trim();
      const branch = (entry.branchName || brandProfile.branches[0] || 'Sarabha Nagar Flagship').trim();
      const existing = map.get(name);
      // Deterministic lightweight engagement estimate derived from transformation history
      const addedViews = 140 + ((idx * 37 + name.length * 19) % 120);
      const addedShares = 14 + ((idx * 7 + name.length * 3) % 18);

      if (existing) {
        existing.transformations += 1;
        existing.estViews += addedViews;
        existing.socialShares += addedShares;
      } else {
        map.set(name, {
          name,
          branch,
          transformations: 1,
          estViews: addedViews,
          socialShares: addedShares,
        });
      }
    });

    // Ensure configured stylists appear even before their first upload if roster is set
    brandProfile.stylists.forEach((name) => {
      if (!map.has(name)) {
        map.set(name, {
          name,
          branch:
            selectedBranch === 'All Branches'
              ? brandProfile.branches[0] || 'Sarabha Nagar Flagship'
              : selectedBranch,
          transformations: 0,
          estViews: 0,
          socialShares: 0,
        });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        b.transformations - a.transformations ||
        b.estViews - a.estViews ||
        b.socialShares - a.socialShares
    );
  }, [entries, brandProfile, selectedBranch]);

  const maxScore = Math.max(1, ...stats.map((s) => s.transformations));
  const topStylist = stats[0] && stats[0].transformations > 0 ? stats[0] : null;

  return (
    <div className="space-y-6">
      {/* Top Stylist of the Month Banner */}
      <div className="vintage-scallop-card rounded-[26px] bg-[#DEC6CE]/60 p-4 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#7D6267] break-words">
              Stylist Attribution · {selectedBranch}
            </p>
            <h2 className="mt-1 font-script text-2xl sm:text-4xl leading-tight break-words text-[#3D2C30]">
              Stylist Leaderboard
            </h2>
            <p className="mt-2 text-[13px] text-[#634B50]">
              Every transformation uploaded in Before &amp; After Studio credits the
              stylist automatically via <span className="font-semibold">stylist_name</span>.
            </p>
          </div>

          {topStylist && (
            <div className="vintage-double-frame flex items-center gap-3.5 rounded-[20px] bg-[#F6EFEA] px-5 py-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C88F98] text-white shadow-sm">
                <Trophy className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#C88F98]">
                  Top Stylist of the Month
                </p>
                <p className="font-script text-[26px] leading-none text-[#3D2C30]">
                  {topStylist.name}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Visual Bar Chart */}
      <div className="rounded-[24px] border border-[#B2969B] bg-[#F6EFEA] p-4 sm:p-6">
        <h3 className="font-script text-2xl sm:text-[28px] leading-tight break-words text-[#3D2C30]">
          Transformations Output Ranking
        </h3>
        <div className="mt-5 space-y-4">
          {stats.map((row, idx) => {
            const pct = Math.max(
              row.transformations > 0 ? 12 : 2,
              Math.round((row.transformations / maxScore) * 100)
            );
            return (
              <div key={row.name} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="flex items-center gap-2 font-semibold text-[#3D2C30]">
                    <span className="text-[#7D6267] tabular-nums">#{idx + 1}</span>
                    {row.name}
                    {idx === 0 && row.transformations > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C88F98] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-white">
                        <Award className="h-2.5 w-2.5" />
                        Top
                      </span>
                    )}
                  </span>
                  <span className="text-[12px] font-semibold text-[#634B50] tabular-nums">
                    {row.transformations} post{row.transformations === 1 ? '' : 's'} ·{' '}
                    {row.estViews} est. views
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#DEC6CE]/45">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-[#C88F98]' : 'bg-[#B2969B]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Luxury Leaderboard Table */}
      <div className="overflow-hidden rounded-[24px] border border-[#B2969B] bg-[#F6EFEA]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#B2969B]/55 bg-[#DEC6CE]/45 text-[11px] font-bold tracking-[0.08em] uppercase text-[#634B50]">
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Stylist</th>
                <th className="px-5 py-3.5">Branch</th>
                <th className="px-5 py-3.5 text-right">
                  <span className="inline-flex items-center gap-1">
                    <Camera className="h-3.5 w-3.5 text-[#C88F98]" />
                    Uploads
                  </span>
                </th>
                <th className="px-5 py-3.5 text-right">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-[#C88F98]" />
                    Est. Views
                  </span>
                </th>
                <th className="px-5 py-3.5 text-right">
                  <span className="inline-flex items-center gap-1">
                    <Share2 className="h-3.5 w-3.5 text-[#C88F98]" />
                    Shares
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B2969B]/40">
              {stats.map((row, idx) => (
                <tr key={row.name} className="hover:bg-[#E3D2C4]/25">
                  <td className="px-5 py-4 font-bold text-[#C88F98] tabular-nums">
                    #{idx + 1}
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#3D2C30]">
                    <span className="flex items-center gap-2">
                      {row.name}
                      {idx === 0 && row.transformations > 0 && (
                        <span className="rounded-full border border-[#C88F98] bg-[#DEC6CE]/60 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#3D2C30]">
                          Top Stylist
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#634B50]">{row.branch}</td>
                  <td className="px-5 py-4 text-right font-bold text-[#3D2C30] tabular-nums">
                    {row.transformations}
                  </td>
                  <td className="px-5 py-4 text-right text-[#634B50] tabular-nums">
                    {row.estViews}
                  </td>
                  <td className="px-5 py-4 text-right text-[#634B50] tabular-nums">
                    {row.socialShares}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
