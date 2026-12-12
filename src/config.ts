export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.1.1',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

export const sourceZip = `${site.repository}/archive/refs/tags/${site.appRelease}.zip`;
