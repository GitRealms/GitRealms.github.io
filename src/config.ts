export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  databaseFile: 'DND-Database.json',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.4.2',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

export const sourceZip = `${site.repository}/archive/refs/tags/${site.appRelease}.zip`;

export const bestiaryDownload = `/downloads/${site.databaseFile}`;
