# Valdombra — scena dimostrativa

Le due mappe originali, generate per GitRealms, rappresentano la stessa area di giorno e di notte: rovine, caverne e un cortile all’aperto. Non contengono screenshot o materiali di Baldur’s Gate né dati di campagne personali. Sono distribuite con la licenza MIT del repository.

## Usare le mappe

Nella PWA crea una campagna e importa entrambi i PNG di `maps/`. I suffissi `_day` e `_night` li abbinano alla stessa mappa. Porte, trappole e nebbia sono elementi configurati nell’app e non sono disegnati nei PNG.

## Riprodurre gli screenshot

Segui le istruzioni nel README principale per compilare il sito e includere la PWA della versione pubblicata. Avvia `npm run preview`, poi, in un secondo terminale:

```sh
node scripts/capture-dungeon.mjs
```

Lo script usa Chrome in un contesto isolato e apre la campagna Valdombra inclusa in GitRealms 0.3.1: NPC, luoghi, fatti, legami, documento e geometrie provengono dalla stessa demo che si prova nell’app. Verifica che segreti e dati NPC restino privati. Produce console Master, taccuino e selettore del bestiario in italiano e inglese, oltre alle viste giocatori giorno/notte in `public/assets/`. Le traduzioni del contenuto fittizio sono applicate soltanto alla copia isolata usata per gli screenshot inglesi. Anteprime aggiuntive e campagna ZIP importabile rimangono in `output/previews/`, esclusa da Git.

Per usare una PWA locale diversa, imposta `GITREALMS_CAPTURE_URL` con il suo indirizzo. L’argomento facoltativo indica la cartella delle anteprime. `PLAYWRIGHT_CHANNEL` permette di scegliere un browser diverso da Chrome. La campagna aperta nel browser personale non viene toccata.
