const email = 'hello@agustn.com';
const X_HANDLE = '@aerz_';

export const GITHUB_USERNAME = 'aerz';

export const CONTACT_EMAIL = {
  value: email,
  href: `mailto:${email}`,
};

export const CONTACT_GITHUB = {
  label: 'GitHub',
  href: `https://github.com/${GITHUB_USERNAME}`,
};

export const CONTACT_X = {
  label: 'X / Twitter',
  href: `https://x.com/${X_HANDLE.slice(1)}`,
  handle: X_HANDLE,
};

export const CONTACT_SOCIALS = [CONTACT_GITHUB, CONTACT_X];
