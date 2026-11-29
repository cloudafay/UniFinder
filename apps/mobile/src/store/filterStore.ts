import { create } from 'zustand';
import type { DiscoverFilters } from '@unifinder/shared';

const DEFAULT_FILTERS: DiscoverFilters = {
  sameUniversityOnly: false,
  minAge: 18,
  maxAge: 28,
  maxDistanceKm: 50,
  minResonanceScore: 0,
  photoVerifiedOnly: false,
  hasMusicOnly: false,
  limit: 15,
};

interface FilterState {
  filters: DiscoverFilters;
  updateFilters: (patch: Partial<DiscoverFilters>) => void;
  resetFilters: () => void;
  activeCount: () => number;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  filters: DEFAULT_FILTERS,
  updateFilters: (patch) => set((s) => ({ filters: { ...s.filters, ...patch } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
  activeCount: () => {
    const f = get().filters;
    let count = 0;
    if (f.sameUniversityOnly) count++;
    if (f.universityDomain) count++;
    if (f.department) count++;
    if (f.intents && f.intents.length > 0) count++;
    if (f.minResonanceScore > 0) count++;
    if (f.photoVerifiedOnly) count++;
    if (f.hasMusicOnly) count++;
    if (f.maxDistanceKm < 50) count++;
    return count;
  },
}));
