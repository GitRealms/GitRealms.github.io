export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  databaseFile: 'DND-Database.json',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.4.2',
  // Exact MCP-enabled app revision; replace with the merge commit or release tag after merge.
  appRef: '09e79110734eb40664c705700a8b085ae923bd6d',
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
