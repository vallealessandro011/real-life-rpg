# Real Life RPG · Guida per lo sviluppo

## Stato del gioco

Aggiornato al 21 dicembre 2026. L'elenco delle novità è nel README.md della cartella principale.

Un gioco di miglioramento personale tra amici, online con account e gruppo (vedi «Gioco online»). Interfaccia italiana larga al massimo 390 px, tema chiaro e scuro, sprite a blocchi, comandi tattili e barra inferiore fissa. Blocchi-Traguardi.html è il primo prototipo: resta solo come riferimento visivo e non viene aggiornato.

- **Oggi**: missioni della base, XP del giorno, serie, scudi, esenzioni, Registro XP e sfide accettate.
- **Sfide**: catalogo, sfide in corso, Imprese, sfide segrete e creazione di sfide del gruppo. Il catalogo ha 4 ambiti e 31 discipline, ognuna con cinque livelli e tre rami.
  - Corpo: Corsa, Nuoto, Arrampicata, Bicicletta, Camminata, Sport di squadra, Forza, Altro sport, Cura personale
  - Mente: Lettura, Lingue, Studio, Comunicazione, Pittura, Scrittura, Disegno, Musica, Fotografia
  - Spirito: Meditazione, Diario, Sonno, Doccia fredda, Social, Notifiche, Liberarsi dai vizi, Senza telefono
  - Abilità: Cucina, Primo soccorso, Fai da te, Avventura, Orientamento
- **Percorsi**: mappa interattiva dei progressi veri. Ogni ramo ha anche quattro traguardi cumulativi con XP personali (bronzo 15, argento 30, oro 60, cristallo 100); ognuno rivela una sfida segreta.
- **Gruppo**: classifica del mese, archivio delle stagioni, arena e bestiario. Il boss attivo è lo Spettro glaciale.
- **Profilo**: avatar, sei statistiche per categoria, trofei, calendario di ogni attività, inventario e Armadio.

## Architettura

Nel file unico cerca i nomi delle funzioni. Nel pacchetto dei sorgenti il layout è in src/layout.html, lo stile in src/app.css e le definizioni SVG in src/sprites.svg.inc. La licenza del font è nel commento iniziale del CSS. I quattro WebP dei boss e il font WOFF2 sono in assets. Le sagome vengono ritagliate nel browser usando coordinate specifiche per le immagini fornite.

La mappa dei Percorsi ha stile e modello propri in src/mappa.css e src/mappa.html.

I file in src/js sono concatenati in ordine alfabetico in un unico script classico. Condividono lo stesso ambito. Non eseguirli separatamente. Mantieni l’ordine delle inizializzazioni e i segnaposto delimitati da @@. La ricostruzione richiede solo Python, senza npm. Il gioco online usa l’SDK di Firebase, caricato dalla rete.

| File in src/js | Responsabilità e punti di ingresso |
|---|---|
| 00-regole.js | REGOLE (tutti i numeri del gioco) e RPG, il motore: base, sfide, serie, livelli, cancelli, decadimento, scudi, medaglie, stagioni e pacchi. Nessun accesso al DOM |
| 01-oggi.js | Dialoghi, missioni, dashboard(), score(), paths |
| 02-catalogo.js | shelves, vecchio catalogo e tariffe delle sfide create dal gruppo |
| 02-livelli.js | Sfide a cinque livelli e rami, discipline nascoste |
| 03-ambiti.js | I quattro ambiti mostrati nel gioco e le discipline che contengono |
| 03-sfide.js | saveQ(), loadQ(), picker(), choose(), budget(), iscrizioni |
| 04-obiettivi.js | drawGoals() e obiettivi liberi |
| 05-percorsi.js | regions(), mapView(), syncR(), secretList(), soglie e premi |
| 06-profilo.js | earned(), profile(), statistiche e trofei |
| 07-stagioni.js | season(), classifiche, archivio e riferimenti ai boss |
| 08-creazione.js | newJob(), newCat(), importQ(), checkV(), premi personalizzati |
| 09-arena.js | scene(), selectBeast(), rendering dei boss su canvas |
| 09-mappa.js | Mappa dei Percorsi: datiMappa(), mappa.apri(), stili Orbite e Costellazioni |
| 10-armadio.js | dress(), applyLook(), renderRack(), casetta, inventario e salvataggio |
| 10-calendario.js | Calendario del profilo (missioni, sfide, vizi), serie per attività, scelta dei vizi |
| 11-navigazione.js | nav() e URL con hash. La prima nav() parte in fondo a 12-motore-ui.js |
| 12-motore-ui.js | Collega il motore all’interfaccia: paintHero(), paintDay(), registro XP, esenzioni, editor delle missioni, medaglie, pacco del mese, syncChallenges(), Impresa |
| 13-online.js | Accesso, salvataggio online e classifica con Firebase |

## Dati salvati

Tutto si salva nel browser e, con l'accesso fatto, anche online.

| Chiave locale | Contenuto |
|---|---|
| realLife.motore.1 | Stato del motore: giornate, base, registro XP, medaglie, oggetti, livelli delle sfide, calendari e vizi |
| realLife.challenges.2026-12-21 | Sfide accettate nella settimana e loro progressi (la data nel nome è fissa) |
| realLife.progression.1 | Traguardi cumulativi dei Percorsi e sfide segrete |
| realLife.forge.1 | Categorie e sfide create dal gruppo |
| realLife.wardrobe.v1 | Aspetto dell'avatar |
| realLife.mappa.stile | Stile scelto per la mappa |
| realLife.cloud.* | Account collegato e ora dell'ultimo salvataggio, non si caricano online |

Il gioco usa indici di array per diverse identità. Cambiare l’ordine di categorie, discipline o oggetti richiede una conversione dei dati salvati. Una modifica non deve mai far perdere progressi ai giocatori.

## Limiti attuali

- Gli obiettivi liberi aggiunti a mano restano fino al ricaricamento.
- Bauli e incroci della mappa si scoprono ma non danno premi.
- Le sfide create si passano agli altri con un codice da copiare.

## In attesa della decisione del gruppo

- Unire i 6 livelli di categoria del Profilo e i bonus degli oggetti nei quattro ambiti.
- Premi dei bauli e XP degli incroci.

## Verifica prima di pubblicare

1. `python3 build.py` e `node tests/motore.test.js` dalla cartella sorgenti.
2. Apri dist/sito/index.html e prova le pagine toccate, nei due temi, a 360 e 390 px. La console non deve mostrare errori e il menu non deve coprire l’ultima scheda.
3. Ricarica la pagina su un indirizzo interno (per esempio `#percorsi/elenco`): deve aprirsi senza errori.
4. Se cambiano i dati salvati, prova con un salvataggio della versione precedente: i progressi devono restare.
5. Copia dist/sito nella cartella principale, cancella dist, aggiorna questo file e le novità nel README.md, poi carica su main.
6. Controlla in GitHub → Actions che la pubblicazione sia riuscita.

## Motore delle regole (dicembre 2026)

Tutti i numeri sono in `REGOLE`, in cima a src/js/00-regole.js: cambiali lì e ricostruisci.

- **Base**: fino a 8 missioni, tutte scelte dalle categorie a cui si partecipa (`REGOLE.missioniTipi`). `REGOLE.baseComune` permette di aggiungere missioni uguali per tutti, per ora è vuota. Ogni missione vale XP fissi secondo la difficoltà: facile 10, media 15, difficile 20 (`REGOLE.puntiMissione`, `diffPassi` e il campo `diff` delle missioni). 100 XP è il tetto giornaliero: raggiunto il tetto, le missioni rimaste non danno e non tolgono XP. `state.puntiDal` segna da quale giorno valgono gli XP fissi; prima i pesi dividevano 100 XP e lo storico resta calcolato così. Le modifiche valgono dal giorno dopo e in Oggi compaiono sotto «Da domani». Eccezione: il primo giorno di gioco, finché nessuna missione è spuntata, tutte le scelte valgono subito (`RPG.startsToday()`).
- **Penalità**: una missione mancata in un giorno feriale toglie il 25% del suo valore alla chiusura della giornata. Le giornate passate si chiudono da sole all’apertura dell’app.
- **Weekend ed esenzioni**: niente penalità. Esenzioni con motivo scritto, 4 al mese (più quelle vinte con i pacchi).
- **Serie**: un giorno è valido dal 50% della base. Weekend ed esenzioni non la interrompono. Moltiplicatore sui guadagni ×1,1 / ×1,25 / ×1,5 a 7 / 30 / 100 giorni, calcolato a inizio giornata.
- **Sfide**: cinque livelli, Principiante +15/−5, Base +30/−15, Intermedio +45/−20, Avanzato +60/−30, Esperto +90/−45 (`REGOLE.livelliSfida`). Una per disciplina, al massimo 5 a settimana (`REGOLE.maxSfide`). Al massimo 150 XP al giorno dalle sfide in classifica. La settimana si chiude da sola domenica a mezzanotte (`rollWeek()` in 03-sfide.js): le mancate tolgono XP, i progressi passano ai Percorsi e le iscrizioni si azzerano. Chi si iscrive con meno di metà settimana davanti vede un avviso rosso (`lateQ()`). Le personali non entrano in classifica e non hanno penalità.
- **Livelli**: il salto dal livello L al successivo costa 20 × L^1,5 XP. Ranghi ogni 10 livelli. Ogni categoria ha un livello suo (10 × L^1,5).
- **Cancelli**: il livello 20 richiede un’Impresa a scelta tra quelle di `REGOLE.imprese` (almeno una per categoria). Si sceglie (`state.impresaScelta`), si completa una volta sola per cancello e vale +300 XP. Chi aveva già completato la Mezza maratona ha il cancello aperto. Altri cancelli si aggiungono in `REGOLE.cancelli` e `REGOLE.imprese`.
- **Decadimento**: dal 4º giorno feriale consecutivo senza missioni, −5% del salto di livello al giorno, mai sotto l’inizio del rango. Non tocca la classifica.
- **Medaglie**: gradi I–V a 7, 30, 100, 180, 365 giorni completati per ogni missione, con XP personali.
- **Stagione e pacchi**: la classifica somma gli XP del mese (base, sfide, Imprese, penalità). Il pacco dipende dalla percentuale della base nei giorni feriali: Comune 50%, Raro 65%, Epico 80%, Leggendario 90%, Mitico 97%. I premi arrivano alla fine del mese.
- **Scudi**: annullano una penalità dal Registro XP.

Il registro XP è una lista di movimenti con chiave univoca (`base:data:missione`, `sfida:settimana:id`, …): nessun premio può essere accreditato due volte. Lo stato del motore è salvato nella chiave locale `realLife.motore.1`. La copia online è gestita da 13-online.js.

Senza accesso il motore crea uno storico dimostrativo. Con un account nuovo `RPG.newGame()` fa partire tutti da zero, e la classifica mostra i giocatori veri del gruppo.

Test del motore: `node tests/motore.test.js` (36 test, Node 18 o successivo).

## Oggetti dell’Armadio con effetti

La stanza dell’Armadio è una casetta (svg `.cottage` in layout.html, regole in fondo ad app.css): giorno e notte seguono il tema, la lampada si tocca. Il tasto Salva resta visibile sopra la barra quando l’oggetto è indossabile; gli effetti attivi stanno in un riquadro da aprire.

Gli oggetti sono in `REGOLE.oggetti` (chiave `slot:variante` dell’Armadio). Ognuno ha nome, rarità, effetto e condizione di sblocco.

- **Rarità e forza**: Comune +3%, Raro +7%, Epico +12%, Leggendario +20% (o +8% su tutte le categorie). Le riduzioni delle penalità vanno dal 10% al 25%.
- **Tipi di effetto**: `xp` (missioni e sfide di una categoria), `sfide` (solo sfide), `penalita` (riduce le penalità), `traguardi` (XP delle medaglie). `cat: null` vale per tutte le categorie.
- **Tetti**: al massimo +30% su un singolo guadagno e −50% su una penalità, qualunque combinazione si indossi.
- **Quando valgono**: sui guadagni registrati mentre l’oggetto è indossato. Cambiare oggetti non ricalcola il passato.
- **Sblocco**: serie, livello generale, livello di categoria, medaglie di una categoria, Imprese, pacchi mensili, boss del gruppo, premi delle sfide create. Il motore controlla le condizioni dopo ogni azione e avvisa quando un oggetto si sblocca.
- Le varianti di base (la prima di ogni slot) non hanno effetti e restano sempre disponibili.

## Sfide, Oggi e Percorsi collegati

- **Partecipare a una categoria** (Sfide → categoria → riquadro «Partecipa») vuol dire avere almeno una sua missione quotidiana nella base. Solo così ci si può iscrivere alle sfide di quella categoria. Il traguardo ({v} in `missioniTipi`) sale ogni 5 livelli della categoria: per esempio Lettura 10 → 15 → 20 → 30 → 45 minuti.
- **La mia base** (in Oggi) mostra gli 8 spazi. Ogni spazio si cambia o si rimuove gratis una volta per stagione, poi costa 50 XP (`REGOLE.costoCambio`). Le aggiunte negli spazi liberi sono gratuite.
- **Livelli e rami**: i testi sono in `02-livelli.js`. Ogni sfida è fatta di parti («2 uscite tranquille + 1 uscita da 5 km») e si completa quando tutte lo sono; `recordsQ[id]` contiene una quantità per parte. Un livello si apre con 2, 3, 4 e 6 settimane completate di quello prima. Dall'Intermedio ci sono tre rami: si comincia da uno, gli altri si aprono quando il primo arriva ad Avanzato. `RPG.skill()` conta le settimane e `RPG.skillOpen()` dice cosa è aperto, leggendo solo `state.completate`.
- **Identificativi**: 10000 + categoria × 2000 + disciplina × 20 + livello × 4 + ramo. Il vecchio catalogo e i vecchi rami (`02-catalogo.js`) restano solo per le sfide già salvate e per non spostare quelle create dal gruppo. Le vecchie sfide completate contano per i primi due livelli.
- **Prova d'ingresso**: una volta per disciplina (`state.prove`) si può tentare una sfida Intermedio, senza penalità.
- **Quattro ambiti** (`03-ambiti.js`): Corpo, Mente, Spirito, Abilità. Sono i gruppi che si vedono in Sfide, Percorsi e nella base; raccolgono le 9 categorie interne (`shelves`), che restano invariate perché identificativi, progressi e XP salvati si riferiscono a quelle. Partecipare a un ambito vuol dire avere una missione di una qualunque delle sue categorie interne. Le categorie create dal gruppo restano ambiti a sé. `spostateQ` mostra una disciplina in un ambito diverso da quello della sua categoria interna (Cura personale in Corpo).
- **Mappa** (`09-mappa.js`, `mappa.css`, `mappa.html`): è la schermata `#percorsi`. Vive in uno shadow DOM, così stili e nomi non si mescolano con il resto. `datiMappa()` legge ambiti, discipline e livelli veri; `mappa.apri()` la ridisegna a ogni apertura e fa lampeggiare i nodi cambiati. `#percorsi/mappa/c/j` apre una disciplina, `#percorsi/elenco` è il vecchio elenco. I due stili (Orbite e Costellazioni) si scelgono in basso e la scelta resta in `realLife.mappa.stile`. Bauli e incroci (`incrociMappa`) si scoprono ma non danno ancora premi: serve l'ok del gruppo.
- **Discipline nascoste** (`nascosteQ`): Amicizie, Comunità, Aiuto, Carriera, Soldi, Programmazione, Danza, Emozioni, Valori e scopo, Città, Natura, Cultura, Casa, Organizzazione, Scacchi, Logica, Scoperte, Ricerca. Le vede solo chi ha già dei progressi. `missioniNascoste` fa lo stesso con le missioni quotidiane.
- **Nomi cambiati** (`nuoviNomi`): Relax è diventato Meditazione, Artigianato è diventato Fai da te, Abitudini è diventato Liberarsi dai vizi. Il vecchio nome vale ancora nelle sfide create dal gruppo.
- I livelli di categoria del Profilo e i bonus degli oggetti usano ancora i 6 percorsi di `REGOLE.categorie`: unirli nei quattro ambiti cambia la gara, quindi serve l'ok del gruppo.
- **Aggiungere discipline**: sempre in fondo, con `push` in `02-livelli.js`, e una riga in `aggiunteCatalogo` (`05-percorsi.js`) che sposta i progressi delle discipline create dal gruppo. `state.catalogo` (ora 4, uguale a `REGOLE.versioneCatalogo`) segna l'ultima conversione fatta.
- In Percorsi ogni disciplina mostra l'albero dei livelli (`skillHTML()`) e i traguardi cumulativi.

Lo stato del motore è alla versione 3: i salvataggi delle versioni precedenti ripartono dalla partita dimostrativa.

## Gioco online (Firebase)

src/js/13-online.js collega il gioco a Firebase. La configurazione del progetto Firebase è già inserita e il gioco è online. Con `FIREBASE_CONFIG = null` torna locale, con la partita dimostrativa.

- **Accesso**: email e password (Firebase Authentication). Al primo accesso si sceglie il nome e il codice del gruppo, e si parte da zero.
- **Dati**: un documento per giocatore in `giocatori/{uid}` con nome, gruppo, riepilogo (livello, XP della stagione, aspetto) e tutti i salvataggi locali del gioco. Ogni modifica viene salvata online dopo 2-3 secondi. Su un altro dispositivo, dopo l’accesso, si scaricano i dati più recenti.
- **Gruppo**: classifica e boss del mese si aggiornano in tempo reale con i giocatori che hanno lo stesso codice gruppo. Il boss si batte quando gli XP di stagione del gruppo arrivano a 2.000 per giocatore (`REGOLE.boss`) e regala uno scudo a testa.
- **Regole di sicurezza**: firestore.rules (da incollare in Firestore → Regole). Ognuno scrive solo i propri dati e legge solo quelli del proprio gruppo. Il codice del gruppo funziona come una password: sceglietelo non indovinabile.

## Pubblicazione e app installabile

`build.py` crea anche **dist/sito/**: index.html più manifest.webmanifest, sw.js e le icone (sorgenti in web/). È la cartella da caricare su GitHub Pages (o su un altro hosting statico). Sul telefono il gioco si installa come app: Android/Chrome → menu ⋮ → Installa app; iPhone/Safari → Condividi → Aggiungi alla schermata Home. Il service worker prova sempre prima la versione online, quindi gli aggiornamenti arrivano subito.

Dopo aver cambiato indirizzo del sito, aggiungere il nuovo dominio in Firebase → Authentication → Impostazioni → Domini autorizzati.

## Calendario e vizi
- `attivitaCal()` crea un pulsante per ogni attività: missioni della base, discipline con sfide attive e vizi scelti. Missione e disciplina con lo stesso nome (`breve` in REGOLE.missioniTipi) sono la stessa attività.
- `RPG.state.calendari` contiene i giorni segnati: `v:<vizio>` a mano, `d:<c>:<j>` quando si aggiorna una sfida o un ramo. I giorni delle missioni si leggono da `RPG.state.giorni`.
- `RPG.state.vizi` contiene i vizi scelti in Liberarsi dai vizi. I vecchi rami Senza sigarette e Senza cannabis (`vizio`) si aprono da lì e conservano i traguardi.
