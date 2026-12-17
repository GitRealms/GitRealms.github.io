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

Gli screenshot sono acquisiti con GitRealms 0.3.1: mostrano la barra unica della mappa, il conteggio mappe, il toggle sole/luna e la scelta Poligono/Pennello per rivelare o coprire la nebbia. Gli strumenti Stanza non sono più presenti. Il menu laterale dà accesso al taccuino di campagna, alle immagini e alle animazioni. L’anteprima Taccuino mostra la scheda contestuale di un NPC, con fatti attuali e materiali collegati. La pubblicazione richiede che il tag `v0.3.1` sia già disponibile nel repository software.

Gli screenshot mostrano le rovine di Valdombra: una mappa originale giorno/notte con dungeon, caverne e spazi all’aperto. Porte segrete, trappole, nebbia e appunti dimostrativi sono renderizzati dalla PWA reale. La console Master, il taccuino e il selettore delle creature hanno screenshot distinti in italiano e inglese. I nuovi menu Campagna/Database sono in alto; gli strumenti di mappa e i menu Aggiungi pin/Aggiungi area sono nella barra sinistra. Dietro lo schermo e i drawer condividono larghezza e tipografia. I pin usano simboli per atteggiamento e conservano i ritratti nelle schede. La homepage presenta schede condivise fra pin e mappe, fatti concreti e materiali immagini/PDF presentabili ai giocatori. La vista giocatori affianca metà dello screenshot diurno e metà di quello notturno tramite CSS: è un confronto delle varianti, non uno schermo diviso durante il gioco.

Le mappe sorgente storiche sono in `demo/maps/`; gli screenshot usano la demo effettivamente inclusa nella versione pubblicata. Dopo aver compilato sito e PWA come sopra, avvia `npm run preview` ed esegui `node scripts/capture-dungeon.mjs` in un secondo terminale. Lo script apre la demo Valdombra inclusa nella PWA in un contesto browser isolato, verifica che porte, trappole nascoste e informazioni NPC restino private e salva gli screenshot JPEG 1600×900 in `public/assets/`. Le anteprime PNG e lo ZIP importabile vengono salvati in `output/previews/`, esclusa da Git. Non legge né modifica campagne personali. Vedi [demo/README.md](demo/README.md).

## Licenza

[MIT](LICENSE). Campagne, mappe e materiali importati dagli utenti non fanno parte di questo repository.

## Database e versione 0.3.1

La versione dell’app è visibile accanto all’invito principale, nelle anteprime e nella sezione Progetto; tutti i valori e i link ai sorgenti derivano da `appRelease`.

La sezione Database presenta la collection **DND-2014-Starter**, con schede illustrate dal SRD 5.1 e voci homebrew originali, nomi e descrizioni IT/EN. La sezione offre anche il download diretto del catalogo oggetti SRD 2024 con prezzi e categorie. Il pulsante scarica direttamente un JSON con i ritratti incorporati, senza account o passaggi su GitHub. La copia in `public/downloads/` è il pacchetto 0.2.0 del [repository DnD-Database](https://github.com/GitRealms/DnD-Database); i dati sorgente, le collection e i prompt sono mantenuti lì. Licenze e provenienza sono indicate nella pagina e nei file di crediti.

Le immagini della sezione sono ritratti originali riutilizzati dalla collection; il tab Database mostra il vero selettore dell’app, con filtro Collection, GS e scelta della creatura personalizzata sulla mappa. Per aggiornare gli screenshot usa lo script di cattura dopo aver incluso la PWA nella build, poi ricompila il sito e riesegui `include-app.ts` per includere i JPEG appena acquisiti e ripristinare `/app/` dopo la build.
