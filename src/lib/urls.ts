const FILE_EXTENSION =
  /\.(?:xml|txt|html|css|js|json|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|pdf)$/i;

export const normalizePath = (path: string) => {
  const normalized = path.replace(/\/+$/, '').replace(/^\/+/, '/');

  return normalized || '/';
};

export const withTrailingSlash = (path: string) => {
  if (path === '/') return '/';

  const separatorIndex = path.search(/[?#]/);
  const pathname = separatorIndex === -1 ? path : path.slice(0, separatorIndex);
  const suffix = separatorIndex === -1 ? '' : path.slice(separatorIndex);
  const normalizedPathname = pathname.replace(/^\/+/, '/').replace(/\/+$/, '');

  if (FILE_EXTENSION.test(normalizedPathname)) {
    return `${normalizedPathname}${suffix}`;
  }

  return `${normalizedPathname}/${suffix}`;
};

export const getCanonicalURL = (pathname: string, site: URL) =>
  new URL(withTrailingSlash(pathname), site);

export const getNavAriaCurrent = (currentPath: string, href: string) => {
  const current = normalizePath(currentPath);
  const target = normalizePath(href);

  return current === target
    ? 'page'
    : current.startsWith(`${target}/`)
      ? 'location'
      : undefined;
};
