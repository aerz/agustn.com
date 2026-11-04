import { execFileSync } from 'node:child_process';

/** @param {string[]} args */
const readGit = (...args) =>
  execFileSync('git', args, { encoding: 'utf8' }).trim();

if (readGit('rev-parse', '--is-shallow-repository') === 'true') {
  throw new Error(
    'Footer metadata requires a complete Git history during the build.',
  );
}

const commitCount = Number(readGit('rev-list', '--count', 'HEAD'));
const commitDate = readGit('log', '-1', '--format=%cs', 'HEAD');
const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(commitDate);

if (!Number.isSafeInteger(commitCount) || !dateParts) {
  throw new Error('Could not read footer metadata from Git.');
}

const updatedYear = Number(dateParts[1]);
const updatedDate = new Date(
  Date.UTC(updatedYear, Number(dateParts[2]) - 1, Number(dateParts[3])),
);

export const siteMetadata = {
  commitCount,
  updatedMonth: new Intl.DateTimeFormat('en-US', {
    month: 'short',
    timeZone: 'UTC',
  }).format(updatedDate),
  updatedYear,
};
