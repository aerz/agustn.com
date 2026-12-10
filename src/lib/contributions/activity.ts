import { GITHUB_USERNAME } from '@data/contact';

export type Day = {
  date: string;
  count: number;
  level: number;
};

export type Week = Day[];

export type Month = {
  label: string;
  week: number;
};

type DateRange = {
  from: string;
  to: string;
};

export type Activity = DateRange & {
  total: number;
  weeks: Week[];
  months: Month[];
};

const ACTIVITY_URL = `https://github.com/users/${GITHUB_USERNAME}/contributions`;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10_000;
const MIN_DAYS = 350;

export async function getActivity(): Promise<Activity | null> {
  try {
    const response = await fetch(ACTIVITY_URL, {
      headers: {
        'User-Agent': 'agustn.com',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`GitHub responded with ${response.status}`);
    }

    const activity = parseActivity(await response.text());

    if (!activity) {
      throw new Error('Could not read the activity');
    }

    return activity;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`GitHub activity unavailable: ${message}`);
    return null;
  }
}

function parseActivity(html: string): Activity | null {
  const total = parseTotal(html);
  if (total === null) return null;

  const days = parseDays(html);
  if (!days) return null;

  const range = getDateRange(days);
  if (!range) return null;

  const weeks = groupWeeks(days, range);

  return {
    total,
    weeks,
    months: buildMonths(weeks),
    ...range,
  };
}

function parseTotal(html: string): number | null {
  const match = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s*contributions/,
  );
  const total = Number(match?.[1]?.replace(/,/g, '') ?? NaN);

  return Number.isFinite(total) ? total : null;
}

function parseTooltips(html: string): Map<string, string> {
  const tooltips = new Map<string, string>();
  const pattern =
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;

  for (const match of html.matchAll(pattern)) {
    const [, id, text] = match;
    if (id && text) tooltips.set(id, text.trim());
  }

  return tooltips;
}

function parseDays(html: string): Day[] | null {
  const tooltips = parseTooltips(html);
  const days: Day[] = [];
  const cellPattern = /<td\b[^>]*>/g;

  for (const match of html.matchAll(cellPattern)) {
    const tag = match[0];
    const date = tag.match(/\bdata-date="([^"]+)"/)?.[1];
    const levelValue = tag.match(/\bdata-level="(\d)"/)?.[1];

    if (!date || levelValue === undefined) continue;

    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const tooltip = id ? (tooltips.get(id) ?? '') : '';
    const noActivity = tooltip.startsWith('No contributions');
    const countMatch = tooltip.match(/^([\d,]+)/);

    if (!noActivity && !countMatch) return null;

    const count = noActivity ? 0 : Number(countMatch?.[1]?.replace(/,/g, ''));

    days.push({
      date,
      count,
      level: Math.max(0, Math.min(4, Number(levelValue))),
    });
  }

  if (days.length < MIN_DAYS) return null;

  return days.sort((a, b) => a.date.localeCompare(b.date));
}

function getDateRange(days: Day[]): DateRange | null {
  const first = days[0];
  const last = days[days.length - 1];

  if (!first || !last) return null;

  return { from: first.date, to: last.date };
}

function groupWeeks(days: Day[], range: DateRange): Week[] {
  const firstTime = Date.parse(`${range.from}T00:00:00Z`);
  const lastTime = Date.parse(`${range.to}T00:00:00Z`);
  const weekCount = Math.floor((lastTime - firstTime) / WEEK_MS) + 1;
  const weeks: Week[] = Array.from({ length: weekCount }, () => []);

  for (const day of days) {
    const weekIndex = Math.floor(
      (Date.parse(`${day.date}T00:00:00Z`) - firstTime) / WEEK_MS,
    );
    weeks[weekIndex]?.push(day);
  }

  return weeks;
}

function buildMonths(weeks: Week[]): Month[] {
  const months: Month[] = [];
  let lastKey = '';

  for (const [weekIndex, week] of weeks.entries()) {
    const firstDay = week[0];
    if (!firstDay) continue;

    const key = firstDay.date.slice(0, 7);
    if (key === lastKey) continue;
    lastKey = key;

    months.push({
      label: new Date(`${firstDay.date}T00:00:00Z`).toLocaleString('en-US', {
        month: 'short',
        timeZone: 'UTC',
      }),
      week: weekIndex,
    });
  }

  return months.filter(
    (month, index) => (months[index + 1]?.week ?? Infinity) - month.week >= 3,
  );
}
