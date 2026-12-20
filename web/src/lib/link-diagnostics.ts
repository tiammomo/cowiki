import type { BrokenLink } from '@/api';
import { isSearchableConceptPath } from './okf-pages.ts';
import type { LinkablePage } from './wikilinks.ts';

export interface BrokenLinkGroup {
  sourcePath: string;
  sourceTitle: string;
  targets: string[];
}

export type LinkDiagnosticsMode = 'loading' | 'error' | 'clean' | 'broken';

export function linkDiagnosticsMode(state: {
  loading: boolean;
  error: string;
  count: number;
}): LinkDiagnosticsMode {
  if (state.loading) return 'loading';
  if (state.error) return 'error';
  return state.count === 0 ? 'clean' : 'broken';
}

export function brokenLinkSummary(count: number): string {
  if (count === 0) return 'No broken links';
  return `${count} broken ${count === 1 ? 'link' : 'links'}`;
}

export function groupBrokenLinks(links: BrokenLink[]): BrokenLinkGroup[] {
  const groups = new Map<string, BrokenLinkGroup>();
  for (const link of links) {
    const existing = groups.get(link.source_path);
    if (existing) {
      existing.targets.push(link.target);
    } else {
      groups.set(link.source_path, {
        sourcePath: link.source_path,
        sourceTitle: link.source_title,
        targets: [link.target],
      });
    }
  }
  return [...groups.values()];
}

function nameKey(value: string): string {
  return value.trim().normalize('NFC').toLowerCase();
}

// Allow one edit for short names and at most two for longer names.
// Work on code points so one supplementary character counts as one edit.
function spellingDistance(target: string[], name: string): number {
  const candidate = Array.from(nameKey(name));
  const size = Math.max(target.length, candidate.length);
  const limit = size >= 6 ? 2 : 1;
  if (target.length === candidate.length && target.every((c, i) => c === candidate[i])) return 0;
  if (Math.min(target.length, candidate.length) < 2 || size > 128
      || Math.abs(target.length - candidate.length) > limit) return Infinity;

  const row = Array.from({ length: candidate.length + 1 }, (_, i) => i);
  for (let i = 0; i < target.length; i++) {
    let diagonal = row[0];
    row[0] = i + 1;
    let best = row[0];
    for (let j = 0; j < candidate.length; j++) {
      const previous = row[j + 1];
      row[j + 1] = Math.min(row[j] + 1, previous + 1, diagonal + Number(target[i] !== candidate[j]));
      best = Math.min(best, row[j + 1]);
      diagonal = previous;
    }
    if (best > limit) return Infinity;
  }
  return row[candidate.length] <= limit ? row[candidate.length] : Infinity;
}

// Called only for expanded rows. Suggestions never participate in link resolution.
export function suggestPagePaths(target: string, pages: LinkablePage[], sourcePath: string): string[] {
  const basename = (path: string) => path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/i, '');
  const wanted = Array.from(nameKey(basename(target)));
  if (!wanted.length) return [];
  const matches: { path: string; distance: number }[] = [];
  for (const { path, title } of pages) {
    if (path === sourcePath || !isSearchableConceptPath(path)) continue;
    const file = basename(path);
    let distance = spellingDistance(wanted, file);
    if (distance > 0 && title && title !== file) distance = Math.min(distance, spellingDistance(wanted, title));
    if (Number.isFinite(distance)) matches.push({ path, distance });
  }
  return matches.sort((a, b) => a.distance - b.distance || a.path.localeCompare(b.path))
    .slice(0, 3).map(({ path }) => path);
}
