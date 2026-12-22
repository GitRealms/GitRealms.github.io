# GitRealms website

Sito ufficiale italiano/inglese di GitRealms, pubblicato su **https://gitrealms.github.io**. Il software vive in [GitRealms/Git-Realms](https://github.com/GitRealms/Git-Realms).

## Sviluppo

Servono Node.js 24 e npm (`nvm use` se usi nvm).

```sh
npm ci
npm run dev
```

Il sito viene generato come HTML statico in italiano e inglese. I contenuti sono in `src/content.ts`, la configurazione in `src/config.ts`, lo stile in `src/styles.css`. Usa il logo fantasy e le icone ufficiali provenienti dal repository software, conservati in `public/assets/`.

La sezione Installazione distingue l’app pronta, installabile dal browser senza Node.js, dall’avvio locale dei sorgenti con Node.js e due comandi. Il download ZIP punta sempre al branch `main` dell’app. Non è un installer desktop. La sezione introduttiva racconta l’origine del progetto e l’ispirazione visiva a Baldur’s Gate II, mantenendo la gestione del gioco al tavolo.

## Pubblicazione

Il workflow Website compila e testa solo il minisito e lo pubblica su GitHub Pages. La PWA viene pubblicata separatamente dal workflow del repository `Git-Realms`, all’indirizzo stabile `https://gitrealms.github.io/Git-Realms/`, direttamente da `main`. I due service worker restano quindi separati.

Per aggiornare l’app pubblicata basta fare merge su `main` nel repository `Git-Realms`: il deploy dell’app parte automaticamente. Il sito non deve essere ricostruito. Per aggiornare solo il sito, modifica i suoi contenuti e usa il suo workflow.

In Settings → Pages, la sorgente deve essere **GitHub Actions**. Dopo il merge e i controlli superati, la pubblicazione su `main` è automatica.

## Verifiche locali complete

```sh
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e
```

I test browser verificano lingue, tastiera, mobile, contenuti senza JavaScript e collegamenti all’app. I test della PWA vivono nel repository software e vengono eseguiti dal workflow di deploy dell’app.

## Donate e marchio

Imposta un URL HTTPS in `donateUrl` per attivare il pulsante di sostegno. Finché non è configurato, il sito propone di contribuire su GitHub.

Il logo fantasy originale e le icone sono riutilizzati senza modificarli. L'icona `public/assets/icon-512.png` è disponibile anche per il profilo dell'organizzazione GitHub; l'avatar si aggiorna dalle impostazioni dell'organizzazione con un account owner.

Il sito mostra sempre il collegamento alla versione `latest` dell’app. Gli screenshot mostrano la barra unica della mappa, il conteggio mappe, il toggle sole/luna e la scelta Poligono/Pennello per rivelare o coprire la nebbia. Gli strumenti Stanza non sono più presenti. Il menu laterale dà accesso al mondo, alle immagini e alle animazioni. L’anteprima Taccuino mostra la scheda contestuale di un NPC, con stato del mondo, fatti attuali e materiali collegati.

Gli screenshot mostrano le rovine di Valdombra: una mappa originale giorno/notte con dungeon, caverne e spazi all’aperto. Porte segrete, trappole, nebbia e appunti dimostrativi sono renderizzati dalla PWA reale. La console Master, il taccuino e il selettore delle creature hanno screenshot distinti in italiano e inglese. I nuovi menu Campagna/Database sono in alto; gli strumenti di mappa e i menu Aggiungi pin/Aggiungi area sono nella barra sinistra. Dietro lo schermo e i drawer condividono larghezza e tipografia. I pin usano simboli per atteggiamento e conservano i ritratti nelle schede. La homepage presenta schede condivise fra pin e mappe, fatti concreti e materiali immagini/PDF presentabili ai giocatori. La vista giocatori affianca metà dello screenshot diurno e metà di quello notturno tramite CSS: è un confronto delle varianti, non uno schermo diviso durante il gioco.

Le mappe sorgente storiche sono in `demo/maps/`; gli screenshot usano la demo effettivamente inclusa nella versione pubblicata. Dopo aver compilato sito e PWA come sopra, avvia `npm run preview` ed esegui `node scripts/capture-dungeon.mjs` in un secondo terminale. Lo script apre la demo Valdombra inclusa nella PWA in un contesto browser isolato, verifica che porte, trappole nascoste e informazioni NPC restino private e salva gli screenshot JPEG 1600×900 in `public/assets/`. Le anteprime PNG e lo ZIP importabile vengono salvati in `output/previews/`, esclusa da Git. Non legge né modifica campagne personali. Vedi [demo/README.md](demo/README.md).

## Licenza

[MIT](LICENSE). Campagne, mappe e materiali importati dagli utenti non fanno parte di questo repository.

## Database

Il sito non incorpora una copia dell’app e non espone una versione fissata: il pulsante apre sempre l’ultima build pubblicata dal branch `main`.

La sezione Database offre un solo download JSON con creature, oggetti, incantesimi, trucchetti e divinità Forgotten Realms. La copia in `public/downloads/` proviene dal [repository DnD-Database](https://github.com/GitRealms/DnD-Database) e include i ritratti incorporati. Licenze e provenienza sono indicate nella pagina e nei file di crediti.

Le immagini della sezione sono ritratti originali riutilizzati dalla collection; il tab Database mostra il vero selettore dell’app, con filtro Collection, GS e scelta della creatura personalizzata sulla mappa. Per aggiornare gli screenshot usa lo script di cattura puntando a una build locale con `GITREALMS_CAPTURE_URL`.
