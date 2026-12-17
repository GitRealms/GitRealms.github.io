export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  bestiaryCollection: 'DND-2014-Starter',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.4.0',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

export const sourceZip = `${site.repository}/archive/refs/tags/${site.appRelease}.zip`;

export const bestiaryDownload = `/downloads/${site.bestiaryCollection}.json`;

export const itemsDownload = '/downloads/SRD-2024-Items.json';
