import { describe, expect, it } from 'vitest';
import { useCampusStore } from './campusStore';
import { computeCampusLevel, useProfileStore } from './profileStore';

describe('CampusStore & ProfileStore Regresyon Testleri', () => {
  it('markStoryViewed idempotent çalışır (sonsuz döngü regresyonu koruması)', () => {
    const store = useCampusStore.getState();
    const initialGroup = store.storyGroups[0]!;
    const initialSlide = initialGroup.slides[0]!;
    const initialViews = initialSlide.viewCount;

    store.markStoryViewed(initialGroup.userId, initialSlide.id);
    const afterFirst = useCampusStore.getState().storyGroups;
    const firstSlide = afterFirst[0]!.slides[0]!;
    expect(firstSlide.viewed).toBe(true);
    expect(firstSlide.viewCount).toBe(initialViews + 1);

    // İkinci çağrı aynı referansı korumalı ve görüntülenme sayısını artırmamalı
    useCampusStore.getState().markStoryViewed(initialGroup.userId, initialSlide.id);
    const afterSecond = useCampusStore.getState().storyGroups;
    expect(afterSecond).toBe(afterFirst);
    expect(afterSecond[0]!.slides[0]!.viewCount).toBe(initialViews + 1);
  });

  it('reactToStory emoji sayacını artırır', () => {
    const group = useCampusStore.getState().storyGroups[0]!;
    const slide = group.slides[0]!;
    const before = slide.reactions['🔥'] ?? 0;

    useCampusStore.getState().reactToStory(group.userId, slide.id, '🔥');
    const after = useCampusStore.getState().storyGroups[0]!.slides[0]!.reactions['🔥'];
    expect(after).toBe(before + 1);
  });

  it('Gamification XP ve Seviye hesabı asla geriye düşmez', () => {
    const initial = useProfileStore.getState().profile;
    expect(initial.level).toBe(computeCampusLevel(initial.xpPoints));

    const gained = useCampusStore.getState().progressTask('send_signal');
    expect(gained).toBe(40);

    const nextXp = initial.xpPoints + gained;
    const nextLevel = computeCampusLevel(nextXp);
    expect(nextLevel).toBeGreaterThanOrEqual(initial.level);
    expect(computeCampusLevel(450)).toBe(4);
  });

  it('Kampüs Boost 30 dk süre başlatır ve kotayı düşürür', () => {
    const beforeRemaining = useCampusStore.getState().boostsRemaining;
    const ok = useCampusStore.getState().activateBoost();
    expect(ok).toBe(true);
    expect(useCampusStore.getState().boostsRemaining).toBe(beforeRemaining - 1);
    expect(useCampusStore.getState().boostExpiresAt).not.toBeNull();
  });
});
