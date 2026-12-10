import {
  getWeeklyRotationKey,
  seededShuffle,
  weeklyPick,
  weeklySample,
} from './weekly-random';

describe('weekly-random', () => {
  const week = '2025-W10';
  const items = ['a', 'b', 'c', 'd', 'e'];

  it('stable shuffle for same week + scope', () => {
    expect(seededShuffle(items, `nizam:${week}:x`)).toEqual(
      seededShuffle(items, `nizam:${week}:x`),
    );
  });

  it('changes shuffle when week key changes', () => {
    const a = weeklySample(items, 5, 'home-gallery', week);
    const b = weeklySample(items, 5, 'home-gallery', '2025-W11');
    expect(a).not.toEqual(b);
  });

  it('weeklyPick returns one item', () => {
    const pick = weeklyPick(items, 'home-category-ring', week);
    expect(pick).toBeDefined();
    expect(items).toContain(pick!);
  });

  it('getWeeklyRotationKey returns W format', () => {
    expect(getWeeklyRotationKey(new Date('2025-03-10'))).toMatch(/^\d{4}-W\d{2}$/);
  });
});