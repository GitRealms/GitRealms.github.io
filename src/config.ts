export const site = {
  origin: 'https://gitrealms.github.io',
  repository: 'https://github.com/GitRealms/Git-Realms',
  bestiary: 'https://github.com/GitRealms/DnD-Database',
  databaseFile: 'DND-Database.json',
  organization: 'https://github.com/GitRealms',
  appPath: '/app/',
  appRelease: 'v0.4.2',
  // Temporary preview of the MCP-enabled app PR. Switch back to appRelease after merge.
  appRef: 'codex/world-api-mcp',
  donateUrl: 'https://ko-fi.com/gitrealms',
} as const;
export type Language = 'it' | 'en';

const sourceRefType = site.appRef.startsWith('v') ? 'tags' : 'heads';
export const sourceZip = `${site.repository}/archive/refs/${sourceRefType}/${site.appRef}.zip`;

export const bestiaryDownload = `/downloads/${site.databaseFile}`;
