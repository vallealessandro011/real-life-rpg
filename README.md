# Real Life RPG

Un gioco di miglioramento personale tra amici: missioni quotidiane, sfide settimanali, percorsi e classifica del gruppo.

**Gioca:** https://vallealessandro011.github.io/real-life-rpg/

## Dove trovare le cose

- `sorgenti/PROGETTO.md`: stato del gioco, regole e guida tecnica. È il documento da leggere, o da dare alla propria AI, prima di una modifica.
- `sorgenti/src`: il codice da modificare. Tutti i numeri delle regole sono in `REGOLE`, dentro `sorgenti/src/js/00-regole.js`.
- I file nella cartella principale sono il gioco pubblicato: li crea `sorgenti/build.py`, non vanno modificati a mano.

Le modifiche che cambiano la gara (punteggi, penalità, oggetti, classifica) si decidono prima insieme. Nessuna modifica deve far perdere progressi.

## Novità

### 21 dicembre 2026

**Missioni e XP**
- Ogni missione vale XP fissi: 10 facile, 15 media, 20 difficile, fino a 100 al giorno.
- Le missioni scelte il primo giorno valgono subito. In Oggi il riquadro «Da domani» mostra quelle in arrivo.

**Sfide**
- Cinque livelli, da Principiante a Esperto, con tre rami dall'Intermedio e una prova d'ingresso per chi ha già esperienza. Massimo 5 sfide a settimana.
- La settimana si chiude da sola domenica a mezzanotte. Un avviso rosso compare se ci si iscrive tardi.
- Per superare il livello 20 si completa un'Impresa a scelta tra dieci.

**Ambiti e discipline**
- Quattro ambiti: Corpo, Mente, Spirito, Abilità, con 31 discipline.
- Nuove: Doccia fredda, Senza telefono, Primo soccorso, Avventura, Orientamento.
- Cura personale, con la skincare, è in Corpo.
- Liberarsi dai vizi è in Spirito: si scelgono i vizi da lasciare e si segna ogni giorno com'è andata.
- Alcune discipline sono state tolte dal catalogo, tra cui Scacchi, Scoperte e Danza. Chi aveva già dei progressi le vede ancora.

**Percorsi**
- Mappa interattiva collegata ai progressi veri, con due stili a scelta: Orbite e Costellazioni.

**Profilo**
- Il calendario ha un pulsante per ogni attività, con giorni fatti, serie in corso, serie migliore e mesi passati.
- L'Armadio è una casetta con giorno, notte e lampada. Il tasto Salva è sempre visibile e gli effetti degli oggetti stanno in un riquadro da aprire.
