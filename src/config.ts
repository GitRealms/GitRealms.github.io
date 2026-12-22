export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  databaseFile: 'DND-Database.json',
  organization: 'https://github.com/GitRealms',
  appPath: 'https://gitrealms.github.io/Git-Realms/',
  appRelease: 'latest',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

export const sourceZip = `${site.repository}/archive/refs/heads/main.zip`;

export const bestiaryDownload = `/downloads/${site.databaseFile}`;
