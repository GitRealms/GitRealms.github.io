export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  databaseFile: 'DND-Database.json',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.5.1',
  // Pin the embedded app to the 0.5.1 merge commit until the release tag is published.
  appRef: '82cf8c3c42249fe76d393dd382b8c6b1b98d5d3d',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

const sourceRef = site.appRef.startsWith('v')
  ? `refs/tags/${site.appRef}`
  : /^[0-9a-f]{40}$/i.test(site.appRef)
    ? site.appRef
    : `refs/heads/${site.appRef}`;
export const sourceZip = `${site.repository}/archive/${sourceRef}.zip`;

export const bestiaryDownload = `/downloads/${site.databaseFile}`;
