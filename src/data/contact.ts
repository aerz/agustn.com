const email = 'hello@agustn.com';

export const CONTACT_EMAIL = {
  value: email,
  href: `mailto:${email}`,
};

export const CONTACT_GITHUB = {
  label: 'GitHub',
  href: 'https://github.com/aerz',
};

const contactX = {
  label: 'X / Twitter',
  href: 'https://x.com/aerz_',
};

export const CONTACT_SOCIALS = [CONTACT_GITHUB, contactX];
