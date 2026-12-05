const email = 'hello@agustn.com';

export const GITHUB_USERNAME = 'aerz';

export const CONTACT_EMAIL = {
  value: email,
  href: `mailto:${email}`,
};

export const CONTACT_GITHUB = {
  label: 'GitHub',
  href: `https://github.com/${GITHUB_USERNAME}`,
};

const contactX = {
  label: 'X / Twitter',
  href: 'https://x.com/aerz_',
};

export const CONTACT_SOCIALS = [CONTACT_GITHUB, contactX];
