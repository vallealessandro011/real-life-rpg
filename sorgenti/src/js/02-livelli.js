/* Sfide a cinque livelli: Principiante, Base, Intermedio, Avanzato, Esperto (REGOLE.livelliSfida).
   Ogni riga: livelli (le parti di una sfida sono separate da « + » e cominciano con la quantità) e tre rami.
   Dal terzo livello la sfida ha una variante per ramo, che aggiunge la parte indicata accanto al nome del ramo.
   L'identificativo dipende da categoria, disciplina, livello e ramo: si possono cambiare i testi, non l'ordine. */
// discipline aggiunte in fondo alla categoria, dopo la creazione del vecchio catalogo per non spostarne gli identificativi
shelves[1][4].push(['Scoperte','Informati su qualcosa di nuovo','temi'],['Comunicazione','Parla, spiega, argomenta','interventi']);
shelves[3][4].push(['Emozioni','Riconosci e gestisci quello che provi','giorni'],['Valori e scopo','Chiarisci cosa conta per te e agisci di conseguenza','scelte']);
shelves[8][4].push(['Carriera','Fai crescere il tuo lavoro','passi'],['Soldi','Tieni sotto controllo i tuoi soldi','giorni']);
shelves[3][4].push(['Doccia fredda','Chiudi la doccia con l’acqua fredda','giorni']);
shelves[4][4].push(['Avventura','Escursioni, campeggio e posti nuovi','uscite'],['Orientamento','Trova la strada senza navigatore','percorsi']);
shelves[5][4].push(['Senza telefono','Passa ore e giornate senza telefono','giorni']);
shelves[7][4].push(['Primo soccorso','Impara a intervenire in un’emergenza','tecniche']);
// discipline che hanno cambiato nome: il vecchio resta valido nelle sfide create dal gruppo
const nuoviNomi={relax:'Meditazione',artigianato:'Fai da te',abitudini:'Liberarsi dai vizi'},nomeAttuale=x=>nuoviNomi[String(x).trim().toLowerCase()]||x;
shelves.forEach(s=>s[4].forEach(v=>v[0]=nomeAttuale(v[0])));
// discipline tolte dal gioco: le vede solo chi ha già dei progressi. Non si cancellano, per non spostare gli identificativi
const nascosteQ=new Set(Object.entries({0:['Danza'],1:['Scacchi','Logica','Scoperte'],3:['Emozioni','Valori e scopo'],4:['Città','Natura','Cultura'],
 6:['Amicizie','Comunità','Aiuto'],7:['Casa','Organizzazione'],8:['Programmazione','Ricerca','Carriera','Soldi']})
 .flatMap(([c,nomi])=>nomi.map(n=>c+':'+shelves[c][4].findIndex(v=>v[0]===n))));
const livelliSfide={
0:{
'Corsa':[['3 uscite da 20 minuti, alternando corsa e cammino','2 uscite tranquille + 1 uscita con 20 minuti di corsa continua','2 uscite tranquille + 1 uscita da 5 km senza fermarti','2 uscite tranquille + 1 uscita da 10 km','3 uscite tranquille + 1 uscita da 16 km'],
 [['Velocità','1 uscita con ripetute veloci'],['Distanza','1 uscita a ritmo lento e costante'],['Sterrato','1 uscita su sentiero o in salita']]],
'Nuoto':[['2 nuotate da 300 metri, con pause','2 nuotate da 600 metri','2 nuotate da 1.000 metri','3 nuotate da 1.500 metri','3 nuotate da 2.000 metri'],
 [['Stili','1 nuotata con almeno due stili'],['Fondo','1 nuotata senza pause lunghe'],['Tecnica','1 nuotata con esercizi di tecnica']]],
'Arrampicata':[['5 vie facili','2 sessioni + 8 vie in tutto','2 sessioni + 1 via più difficile del solito','3 sessioni, una sola tecnica','3 sessioni + 1 via progetto portata a termine'],
 [['Boulder','1 blocco nuovo risolto'],['Corda','1 via lunga con la corda'],['Tecnica','1 esercizio di equilibrio o di piedi']]],
'Bicicletta':[['2 uscite da 30 minuti + 1 uscita da 15 km','2 uscite da 45 minuti + 1 uscita da 30 km','2 uscite da 60 minuti + 1 uscita da 50 km','2 uscite da 60 minuti + 1 uscita da 75 km','2 uscite da 60 minuti + 1 uscita da 100 km'],
 [['Distanza','1 percorso mai fatto prima'],['Salita','1 uscita con una salita lunga'],['Fuoristrada','1 uscita su sterrato']]],
'Camminata':[['5 giorni da 5.000 passi','5 giorni da 7.000 passi','6 giorni da 8.000 passi','6 giorni da 10.000 passi','7 giorni da 10.000 passi + 1 escursione da 15 km'],
 [['Passi','1 giorno con 2.000 passi in più'],['Trekking','1 camminata su un sentiero'],['Passo veloce','1 camminata veloce da 30 minuti']]],
'Sport di squadra':[['1 allenamento o partita','2 allenamenti','2 allenamenti + 1 partita','3 allenamenti + 1 partita','4 allenamenti + 1 partita'],
 [['Tecnica','1 gesto tecnico ripetuto 50 volte'],['Atletica','1 seduta di forza o scatti'],['Partite','1 obiettivo personale per la partita']]],
'Forza':[['2 allenamenti completi, 8-12 ripetizioni','3 allenamenti completi','3 allenamenti + 1 esercizio con più carico o più ripetizioni','4 allenamenti divisi per gruppi muscolari','5 allenamenti di un programma scritto'],
 [['Corpo libero','1 variante più difficile a corpo libero'],['Pesi','1 esercizio con i pesi curato nella tecnica'],['Forza massima','1 seduta con carichi alti e poche ripetizioni']]],
'Danza':[['60 minuti di pratica + 4 passi base','90 minuti di pratica + 1 sequenza breve','150 minuti di pratica + 1 coreografia intera','200 minuti di pratica + 2 coreografie','270 minuti di pratica + 1 esibizione o video'],
 [['Coreografia','1 passaggio inventato da te'],['Improvvisazione','1 brano ballato senza preparazione'],['Coppia','1 sessione con un’altra persona']]],
'Altro sport':[['75 minuti di pratica','150 minuti di pratica','200 minuti di pratica','250 minuti di pratica','300 minuti di pratica'],
 [['Tecnica','1 gesto migliorato e annotato'],['Resistenza','1 sessione più lunga del solito'],['Gara','1 prova cronometrata o partita']]]},
1:{
'Lettura':[['50 pagine','75 pagine + 1 riassunto di 3 righe','100 pagine + 1 riassunto di 5 righe','150 pagine + 1 recensione','200 pagine + 1 confronto tra due libri'],
 [['Narrativa','1 personaggio descritto in 5 righe'],['Saggi','3 idee da mettere in pratica'],['Classici','1 passo importante trascritto e commentato']]],
'Lingue':[['90 minuti di pratica + 30 parole nuove','150 minuti di pratica + 1 testo di 80 parole','210 minuti di pratica + 1 conversazione di 15 minuti','300 minuti di pratica + 2 conversazioni di 30 minuti','420 minuti di pratica + 1 film senza sottotitoli + 1 testo corretto da altri'],
 [['Conversazione','1 conversazione su un tema nuovo'],['Ascolto','2 podcast o video senza sottotitoli'],['Scrittura','1 testo di 150 parole']]],
'Studio':[['90 minuti di studio + 3 giorni diversi','180 minuti di studio + 4 giorni diversi + 1 autoverifica','300 minuti di studio + 5 giorni diversi + 2 autoverifiche','420 minuti di studio + 3 autoverifiche + 1 ripasso di argomenti vecchi','600 minuti di studio + 1 simulazione d’esame o prova pratica'],
 [['Memoria','20 domande e risposte scritte da te'],['Concentrazione','3 sessioni con il telefono in un’altra stanza'],['Spiegare','1 argomento spiegato a qualcuno']]],
'Scoperte':[['1 tema nuovo + 3 cose imparate','1 tema nuovo + 3 fonti diverse','1 tema nuovo + 4 fonti confrontate + 1 sintesi di una pagina','2 temi nuovi + 6 fonti confrontate + 1 discussione con qualcuno','8 fonti confrontate + 1 guida condivisa con il gruppo'],
 [['Scienza e tecnologia','1 esperimento o studio reale capito a fondo'],['Storia e società','1 evento collegato al presente'],['Economia e attualità','1 notizia verificata su più fonti']]],
'Comunicazione':[['1 audio di 2 minuti su un tema','2 audio di 3 minuti + 1 riascolto con appunti','1 discorso di 5 minuti davanti a qualcuno','2 discorsi di 5 minuti + 1 parere ricevuto','1 discorso di 10 minuti davanti a più persone + 2 pareri ricevuti'],
 [['Parlare in pubblico','1 discorso provato in piedi e senza leggere'],['Argomentare','1 tesi difesa con 3 motivi'],['Ascoltare','1 conversazione in cui fai soprattutto domande']]]},
2:{
'Pittura':[['60 minuti di pittura + 1 soggetto con 3 colori','120 minuti di pittura + 2 studi di luce','180 minuti di pittura + 1 quadro finito','270 minuti di pittura + 2 quadri sullo stesso tema','360 minuti di pittura + 1 opera con i suoi studi'],
 [['Acquerello','1 prova di sfumatura ad acqua'],['Acrilico e olio','1 prova di strati e velature'],['Digitale','1 pennello o effetto nuovo']]],
'Scrittura':[['700 parole','1500 parole','3000 parole + 1 revisione','5000 parole + 1 parere esterno','7000 parole + 1 testo finito e condiviso'],
 [['Racconti','1 dialogo riuscito'],['Poesia','1 poesia'],['Romanzo','1 scheda di un personaggio o di una scena']]],
'Disegno':[['60 minuti di disegno + 1 pagina di linee e forme','120 minuti di disegno + 5 oggetti dal vero','180 minuti di disegno + 1 scena in prospettiva','270 minuti di disegno + 3 figure umane','360 minuti di disegno + 1 tavola completa'],
 [['Dal vero','1 luogo disegnato sul posto'],['Figura','5 pose veloci'],['Fantasia','1 personaggio inventato']]],
'Musica':[['60 minuti di pratica + 1 melodia','120 minuti di pratica + 1 brano semplice','180 minuti di pratica + 1 brano a tempo','270 minuti di pratica + 2 brani registrati','360 minuti di pratica + 1 brano difficile suonato davanti a qualcuno'],
 [['Repertorio','1 brano ripassato a memoria'],['Composizione','8 battute scritte da te'],['Teoria','1 argomento di teoria applicato a un brano']]],
'Fotografia':[['20 scatti + 3 foto scelte','1 tema + 5 foto scelte','2 uscite + 8 foto elaborate','1 racconto in 10 foto','1 progetto di 12 foto con titolo e testo'],
 [['Ritratto','1 ritratto concordato con la persona'],['Strada','1 scena di vita quotidiana'],['Natura','1 soggetto naturale con luce del mattino o della sera']]]},
3:{
'Cura personale':[['4 giorni di skincare, mattina e sera','5 giorni di skincare, mattina e sera','6 giorni di skincare, mattina e sera','7 giorni di skincare, mattina e sera','7 giorni di skincare, mattina e sera + 1 abitudine nuova per il corpo'],
 [['Pelle','1 trattamento in più, per esempio una maschera o uno scrub'],['Postura','3 pause per la postura'],['Alimentazione','3 giorni con frutta e verdura a ogni pasto']]],
'Meditazione':[['4 giorni con 5 minuti di meditazione','5 giorni con 10 minuti di meditazione','6 giorni con 13 minuti di meditazione','7 giorni con 15 minuti di meditazione','7 giorni con 20 minuti di meditazione'],
 [['Concentrazione','1 meditazione senza guida'],['Respiro','2 esercizi di respirazione lenta'],['Cammino','2 meditazioni camminando, all’aperto']]],
'Diario':[['3 giorni con 3 righe','5 giorni con 5 righe','5 giorni con 10 righe','4 giorni con 15 minuti di scrittura','7 giorni di diario + 1 rilettura della settimana'],
 [['Gratitudine','3 cose per cui sei grato'],['Riflessione','1 decisione ripensata'],['Obiettivi','1 obiettivo diviso in passi']]],
'Sonno':[['3 notti a letto entro l’orario scelto','4 notti da almeno 7 ore','5 notti da almeno 7 ore, senza schermi nell’ultima mezz’ora','6 notti da almeno 7 ore, con orari entro 1 ora','7 notti da almeno 7 ore, con orari entro 30 minuti'],
 [['Orari','2 giorni di festa con la stessa sveglia'],['Preparazione','3 sere con un rito prima di dormire'],['Risveglio','3 mattine alzandoti alla prima sveglia']]],
'Emozioni':[['3 giorni con un’emozione e la sua causa scritte','5 giorni con un’emozione e la sua causa scritte','5 giorni con un’emozione e la sua causa scritte + 1 reazione gestita in modo diverso','6 giorni con un’emozione e la sua causa scritte + 1 conversazione sincera su come stai','7 giorni con un’emozione e la sua causa scritte + 1 situazione difficile affrontata con calma'],
 [['Riconoscere','3 emozioni descritte con parole precise'],['Gestire','2 pause di respiro prima di rispondere'],['Esprimere','1 bisogno detto con chiarezza a qualcuno']]],
'Valori e scopo':[['3 valori importanti per te, scritti e spiegati','3 valori importanti per te, riletti + 1 scelta coerente con un valore','60 minuti di riflessione scritta + 2 scelte coerenti con i tuoi valori','1 obiettivo di vita scritto + 3 scelte coerenti con i tuoi valori','1 progetto di lungo periodo avviato + 1 bilancio scritto del tuo ultimo anno'],
 [['Valori','1 abitudine confrontata con i tuoi valori'],['Direzione','1 passo verso un obiettivo lontano'],['Coraggio','1 cosa importante che rimandavi per paura']]],
'Doccia fredda':[['3 giorni con 15 secondi di acqua fredda a fine doccia','5 giorni con 30 secondi di acqua fredda a fine doccia','5 giorni con 60 secondi di acqua fredda a fine doccia','6 giorni con 90 secondi di acqua fredda a fine doccia','7 giorni con 120 secondi di acqua fredda a fine doccia'],
 [['Mattina','2 docce fredde appena sveglio'],['Respiro','2 docce fredde con il respiro lento e regolare'],['Resistenza','1 doccia fredda con 30 secondi in più']]]},
4:{
'Città':[['1 via o piazza mai vista','60 minuti in un quartiere nuovo','2 zone nuove + 1 mappa disegnata','1 itinerario a tema di 2 ore','1 itinerario fatto provare a un amico'],
 [['Quartieri','1 abitante o negoziante con cui parlare'],['Storia','1 storia del luogo ricostruita'],['Cibo','1 specialità locale assaggiata']]],
'Natura':[['60 minuti nel verde','120 minuti nel verde','150 minuti nel verde + 5 specie riconosciute','200 minuti nel verde + 1 sentiero nuovo','300 minuti nel verde + 1 uscita di mezza giornata'],
 [['Sentieri','1 percorso seguito con la mappa'],['Piante e animali','3 osservazioni annotate'],['Cielo','1 alba, tramonto o cielo stellato']]],
'Cultura':[['1 visita o documentario','1 visita + 5 appunti','1 visita da 90 minuti, preparata prima','2 visite collegate tra loro','1 visita guidata da te per qualcuno'],
 [['Arte','1 opera descritta in 5 righe'],['Scienza','1 fenomeno spiegato con parole tue'],['Storia','1 linea del tempo del luogo']]],
'Avventura':[['2 uscite da 1 ora in posti nuovi','1 escursione da 8 km','1 escursione da 12 km con 400 metri di salita + 1 zaino preparato con acqua, mappa e strato caldo','1 escursione da 15 km con 700 metri di salita + 1 pasto preparato all’aperto','2 giorni di cammino + 1 notte fuori'],
 [['Trekking','1 sentiero mai fatto prima'],['Campeggio','1 tenda, fornello o riparo montato e provato'],['Posti nuovi','1 posto mai visto raccontato al gruppo']]],
'Orientamento':[['10 simboli di una mappa riconosciuti + 1 percorso di 30 minuti senza navigatore','2 percorsi nuovi senza navigatore','5 punti trovati con mappa e bussola','8 punti trovati con mappa e bussola + 1 strada alternativa preparata prima','10 punti trovati con mappa e bussola, entro un tempo scelto + 1 percorso creato per gli altri'],
 [['Città','1 itinerario a piedi fatto a memoria'],['Natura','2 volte la tua posizione trovata senza GPS'],['Velocità','1 percorso ripetuto in meno tempo']]]},
5:{
'Social':[['3 giorni con 30 minuti in meno del solito','5 giorni con massimo 90 minuti','6 giorni con massimo 60 minuti','7 giorni con massimo 45 minuti','7 giorni con massimo 30 minuti'],
 [['Meno tempo','2 giorni con 10 minuti in meno del limite'],['Giorni liberi','1 giorno intero senza social'],['App tolte','1 app tolta dal telefono per la settimana']]],
'Notifiche':[['5 app con le notifiche spente','3 giorni con notifiche solo 3 volte al giorno','5 giorni con notifiche solo 3 volte al giorno','7 giorni con notifiche solo 3 volte al giorno','7 giorni con notifiche solo 3 volte al giorno + 7 blocchi da 2 ore a telefono lontano'],
 [['Lavoro e studio','2 sessioni in modalità non disturbare'],['Sera','3 sere senza notifiche dopo cena'],['Fine settimana','1 giorno del weekend senza notifiche']]],
'Liberarsi dai vizi':[['5 giorni segnando ogni volta che cedi al vizio scelto','3 giorni con un’alternativa pronta al posto del vizio','4 giorni senza il vizio scelto','6 giorni senza il vizio scelto','7 giorni senza il vizio scelto'],
 [['Sostituire','2 alternative nuove provate'],['Ridurre','1 situazione a rischio evitata'],['Smettere','1 persona informata del tuo obiettivo']]],
'Senza telefono':[['2 giorni con 2 ore di fila senza telefono','4 giorni con 2 ore di fila senza telefono','5 giorni con 3 ore di fila senza telefono','4 giorni con 3 ore di fila senza telefono + 1 giorno intero senza telefono','5 giorni con 3 ore di fila senza telefono + 2 giorni interi senza telefono'],
 [['Notte','3 notti con il telefono fuori dalla camera'],['Compagnia','2 pasti o uscite con il telefono spento'],['Mattina','3 mattine senza telefono per la prima ora']]]},
6:{
'Amicizie':[['1 ora con qualcuno, senza telefono','2 ore insieme, senza telefono + 1 messaggio a chi non senti da tempo','3 ore insieme, senza telefono + 1 attività proposta da te','4 ore insieme, senza telefono + 2 persone diverse','5 ore insieme, senza telefono + 1 incontro di gruppo organizzato da te'],
 [['Vecchi amici','1 persona ritrovata'],['Nuove conoscenze','1 persona conosciuta meglio'],['Famiglia','1 momento dedicato a un familiare']]],
'Comunità':[['3 iniziative vicine scoperte','1 iniziativa a cui partecipi','2 ore di contributo','4 ore di contributo','1 attività organizzata da te'],
 [['Volontariato','1 turno con un’associazione'],['Quartiere','1 problema del quartiere affrontato'],['Online','1 contributo utile a una comunità online']]],
'Aiuto':[['1 favore concreto','2 favori a persone diverse','2 ore di aiuto','3 ore di aiuto','5 ore di aiuto a una persona o a un progetto'],
 [['Insegnare','1 cosa insegnata'],['Fare','1 lavoro pratico finito'],['Ascoltare','1 ascolto senza dare consigli']]]},
7:{
'Cucina':[['1 piatto nuovo','3 pasti cucinati da zero','5 pasti cucinati da zero + 1 ricetta nuova','7 pasti cucinati da zero + 1 menu della settimana','7 pasti cucinati da zero + 1 cena completa per 4 persone'],
 [['Tradizione','1 ricetta di famiglia o della tua zona'],['Mondo','1 piatto di un altro paese'],['Dolci','1 dolce fatto in casa']]],
'Casa':[['1 cassetto o mensola in ordine','1 stanza in ordine','1 stanza in ordine + 1 piccola riparazione','2 stanze in ordine + 5 cose inutili date via','1 miglioramento della casa portato a termine'],
 [['Ordine','1 posto fisso per le cose fuori posto'],['Riparazioni','1 oggetto rotto sistemato'],['Meno cose','5 oggetti venduti, donati o riciclati']]],
'Organizzazione':[['3 giorni con 3 priorità scritte','5 giorni con 3 priorità scritte','1 settimana pianificata + 1 revisione la domenica','1 settimana pianificata + 7 giorni con 3 priorità scritte','1 settimana pianificata + 7 giorni con 3 priorità scritte + 1 obiettivo del mese'],
 [['Tempo','2 blocchi di tempo protetti'],['Scadenze','1 pratica o scadenza sistemata in anticipo'],['Obiettivi','1 passo avanti misurabile']]],
'Primo soccorso':[['3 tecniche studiate e provate + 1 chiamata al 112 simulata con un amico, senza chiamare','10 minuti di massaggio cardiaco su un cuscino, a 100-120 compressioni al minuto + 1 posizione laterale di sicurezza provata','3 emergenze simulate con un amico + 1 cassetta di primo soccorso controllata','5 emergenze simulate con un amico + 3 defibrillatori della tua zona trovati','1 corso con istruttore o ripasso pratico completo + 1 lezione breve fatta a qualcuno'],
 [['Rianimazione','5 minuti di massaggio cardiaco a ritmo'],['Ferite e traumi','2 fasciature o medicazioni provate'],['Prevenzione','2 rischi eliminati in casa, in auto o nello zaino']]]},
8:{
'Programmazione':[['90 minuti di programmazione + 1 esercizio finito','150 minuti di programmazione + 3 esercizi finiti','240 minuti di programmazione + 1 funzione che funziona','360 minuti di programmazione + 1 funzione con i test','480 minuti di programmazione + 1 versione usata da altri'],
 [['Siti','1 pagina migliorata'],['Giochi','1 meccanica di gioco provata'],['Automazioni','1 compito ripetitivo automatizzato']]],
'Fai da te':[['60 minuti di lavoro + 1 tecnica imparata','120 minuti di lavoro + 1 oggetto semplice','180 minuti di lavoro + 1 oggetto utile','270 minuti di lavoro + 1 riparazione difficile','360 minuti di lavoro + 1 oggetto progettato da te'],
 [['Legno','1 incastro o finitura'],['Tessuti','1 cucitura nuova'],['Elettronica','1 circuito funzionante']]],
'Carriera':[['1 obiettivo di lavoro scritto + 1 passo concreto','2 passi concreti + 1 curriculum o profilo aggiornato','3 passi concreti + 1 conversazione con chi fa quel lavoro','180 minuti di formazione + 2 contatti o candidature','300 minuti di formazione + 1 risultato presentato a qualcuno'],
 [['Competenze','1 competenza nuova messa in pratica'],['Contatti','1 persona del settore conosciuta'],['Guida','1 decisione o attività di gruppo guidata da te']]],
'Soldi':[['3 giorni con tutte le spese segnate','7 giorni con tutte le spese segnate + 1 spesa inutile tagliata','7 giorni con tutte le spese segnate + 1 bilancio del mese','7 giorni con tutte le spese segnate + 1 somma messa da parte + 1 confronto tra due offerte','7 giorni con tutte le spese segnate + 1 piano di risparmio a 12 mesi'],
 [['Risparmio','1 giorno senza spese non necessarie'],['Bilancio','1 categoria di spesa con un tetto rispettato'],['Educazione finanziaria','1 argomento sui soldi studiato da due fonti']]]}
};
// avvertenze mostrate sopra i livelli
const avvertenzeQ={
'Doccia fredda':'Se hai problemi di cuore o di pressione, o sei in gravidanza, chiedi prima al medico. Comincia con poca acqua fredda a fine doccia e fermati se ti senti male.',
'Primo soccorso':'Le sfide servono ad allenarsi e non sostituiscono un corso con istruttore. In un’emergenza vera chiama il 112.',
'Liberarsi dai vizi':'Scegli un vizio, per esempio il fumo, e lavora su quello. Per una dipendenza da alcol o altre sostanze parla prima con un medico: smettere di colpo può essere pericoloso.',
'Senza telefono':'Avvisa chi potrebbe cercarti e tieni il telefono raggiungibile per le emergenze.',
'Avventura':'Controlla il meteo, di’ a qualcuno dove vai e scegli percorsi adatti a te.'};
const ID_LIVELLI=RPG.ID_LIVELLI,livelliQ=new Map();
const partiQ=testo=>testo.split(' + ').map(p=>{const [,n,t]=p.match(/^(\d+) (.+)$/);return {n:+n,t,u:t.match(/^[^\s,]+/)[0]}});
for(const [c,discipline] of Object.entries(livelliSfide))for(const [label,[testi,rami]] of Object.entries(discipline)){
 const j=shelves[c][4].findIndex(v=>v[0]===label);
 testi.forEach((testo,l)=>(l<2?[null]:rami).forEach((ramo,r)=>{
  const id=ID_LIVELLI+c*2000+j*20+l*4+r,liv=REGOLE.livelliSfida[l],name=testo+(ramo?' + '+ramo[1]:'');
  livelliQ.set(id,{id,c:+c,j,liv:l,r,ramoNome:ramo?ramo[0]:'',d:l,name:name.replaceAll(' + ',', '),parti:partiQ(name),qty:100,unit:'%',xp:liv.xp,pen:liv.pen})
 }))
}
const ramiQ=(c,j)=>livelliSfide[c]?.[shelves[c][4][j]?.[0]]?.[1]||null;
