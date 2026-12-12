# GitRealms website

Sito ufficiale italiano/inglese di GitRealms, pubblicato su **https://gitrealms.github.io**. Il software vive in [GitRealms/Git-Realms](https://github.com/GitRealms/Git-Realms).

## Sviluppo

Servono Node.js 24 e npm (`nvm use` se usi nvm).

```sh
npm ci
npm run dev
```

Il sito viene generato come HTML statico in italiano e inglese. I contenuti sono in `src/content.ts`, la configurazione in `src/config.ts`, lo stile in `src/styles.css`. Usa il logo fantasy e le icone ufficiali provenienti dal repository software, conservati in `public/assets/`.

La sezione Installazione distingue l’app pronta, installabile dal browser senza Node.js, dall’avvio locale dei sorgenti con Node.js e due comandi. Il download ZIP punta al tag `appRelease`, lo stesso della PWA pubblicata: aggiornando quel valore si aggiornano insieme app e collegamento ai sorgenti. Non è un installer desktop. La sezione introduttiva racconta l’origine del progetto e l’ispirazione visiva a Baldur’s Gate II, mantenendo la gestione del gioco al tavolo.

## Pubblicazione

Il workflow Website compila e testa il minisito, scarica la release software indicata da `appRelease`, la compila con base `/app/` e pubblica tutto su GitHub Pages. Il codice della PWA rimane nel suo repository. La PWA usa un service worker limitato a `/app/`, senza intercettare il minisito.

Per aggiornare l'app pubblicata, cambia `appRelease` in `src/config.ts` con un tag ufficiale esistente e apri una PR. Per aggiornare solo il sito, modifica i suoi contenuti: non occorre una nuova versione del software.

In Settings → Pages, la sorgente deve essere **GitHub Actions**. Dopo il merge e i controlli superati, la pubblicazione su `main` è automatica.

## Verifiche locali complete

```sh
npm run lint
npm run format:check
npm test
npm run build
node --experimental-strip-types scripts/build-app.ts /percorso/al/checkout/GitRealms
node --experimental-strip-types scripts/include-app.ts /percorso/al/checkout/GitRealms
npm run test:e2e
```

Il checkout software deve corrispondere al tag scelto e avere già le dipendenze installate. I test browser verificano lingue, tastiera, mobile, contenuti senza JavaScript e riapertura offline della PWA. `npm run check` verifica il solo sito: per i test della PWA è necessario includerla nella build come sopra.

## Donate e marchio

Imposta un URL HTTPS in `donateUrl` per attivare il pulsante di sostegno. Finché non è configurato, il sito propone di contribuire su GitHub.

Il logo fantasy originale e le icone sono riutilizzati senza modificarli. L'icona `public/assets/icon-512.png` è disponibile anche per il profilo dell'organizzazione GitHub; l'avatar si aggiorna dalle impostazioni dell'organizzazione con un account owner.

Gli screenshot mostrano la mappa di Daggerford creata dal progetto, con appunti e pin dimostrativi. La vista giocatori affianca metà dello screenshot diurno e metà di quello notturno tramite CSS: è un confronto delle varianti, non uno schermo diviso durante il gioco.

Per aggiornarli, avvia la PWA locale su `http://localhost:4173` ed esegui `node scripts/capture-demo.mjs /percorso/a/daggerford/maps`. Lo script legge esclusivamente `01_daggerford_giorno.png` e `01_daggerford_notte.png`: non importa metadati o appunti della campagna e non modifica i file originali. Nel repository vengono pubblicati solo gli screenshot ottimizzati.

## Licenza

[MIT](LICENSE). Campagne, mappe e materiali importati dagli utenti non fanno parte di questo repository.
