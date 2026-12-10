export const CONTRIBUTION_LEVELS = [
  {
    level: 0,
    opacity: 0.08,
    label: 'Highlight days with no contributions',
  },
  {
    level: 1,
    opacity: 0.2,
    label: 'Highlight days with few contributions',
  },
  {
    level: 2,
    opacity: 0.4,
    label: 'Highlight days with some contributions',
  },
  {
    level: 3,
    opacity: 0.6,
    label: 'Highlight days with many contributions',
  },
  {
    level: 4,
    opacity: 0.85,
    label: 'Highlight days with the most contributions',
  },
] as const;

export type ContributionLevel = (typeof CONTRIBUTION_LEVELS)[number]['level'];

const LEVEL_VALUES = new Set<number>(
  CONTRIBUTION_LEVELS.map(({ level }) => level),
);

export const isContributionLevel = (
  value: number,
): value is ContributionLevel => LEVEL_VALUES.has(value);

export const parseContributionLevel = (
  value: string | undefined,
): ContributionLevel | null => {
  const level = Number(value);

  return isContributionLevel(level) ? level : null;
};
