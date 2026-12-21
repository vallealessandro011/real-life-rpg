const shelves=[
['Corpo','boots',1,'#ffb25d',[
['Corsa','Corri al tuo ritmo','minuti',15,45,120],
['Nuoto','Nuota al tuo ritmo','minuti',15,45,120],
['Arrampicata','Pratica la tecnica in palestra di arrampicata','minuti',15,45,120],
['Bicicletta','Pedala su un percorso a scelta','minuti',15,45,120],
['Camminata','Cammina all’aperto','minuti',20,60,150],
['Sport di squadra','Allenati con la tua squadra','minuti',20,60,150],
['Forza','Dedica del tempo alla tua routine di forza','minuti',15,45,120],
['Danza','Prova una coreografia','minuti',15,45,120],
['Altro sport','Pratica il tuo sport preferito','minuti',15,45,120]]],
['Mente','book',0,'#6acff6',[
['Lettura','Leggi oltre al capitolo della base','minuti',15,45,150],
['Scacchi','Studia posizioni e analizza le tue partite','minuti',15,45,150],
['Lingue','Pratica una lingua a scelta','minuti',15,45,150],
['Studio','Studia senza interruzioni digitali','minuti',20,60,150],
['Logica','Risolvi problemi di logica','minuti',15,45,150]]],
['Creatività','chest',5,'#eda6ef',[
['Pittura','Dipingi un soggetto libero','minuti',15,45,150],
['Scrittura','Lavora a una storia o a una poesia','minuti',15,45,150],
['Disegno','Disegna dal vero','minuti',15,45,150],
['Musica','Studia o componi un brano','minuti',15,45,150],
['Fotografia','Scatta e seleziona foto a tema','minuti',15,45,150]]],
['Benessere','bottle',4,'#a3de73',[
['Cura personale','Completa una routine extra di cura personale, distinta dalla base','giorni',3,7],
['Relax','Fai una pausa consapevole senza schermi','minuti',15,45,120],
['Diario','Scrivi una riflessione di 15 minuti','giorni',1,3,7],
['Sonno','Prepara la sera con 15 minuti senza schermi','giorni',1,3,7]]],
['Esplorazione','map',2,'#59dab7',[
['Città','Esplora una zona che conosci poco','minuti',20,60,150],
['Natura','Osserva e annota piante o animali','minuti',15,45,120],
['Cultura','Visita luoghi di interesse e prendi appunti','minuti',20,60,150]]],
['Liberarsi dai vizi','shield',3,'#acb8ff',[
['Social','Riserva un’ora senza social','giorni',1,3,7],
['Notifiche','Studia o crea per 30 minuti con notifiche silenziate','giorni',1,3,7],
['Abitudini','Dedica 15 minuti a un’alternativa a un’abitudine che vuoi lasciare','giorni',1,3,7]]],
['Relazioni','group',4,'#f59694',[
['Amicizie','Dedica tempo a una conversazione senza distrazioni','minuti',15,45,120],
['Comunità','Contribuisci a un progetto collettivo','minuti',20,60,150],
['Aiuto','Aiuta qualcuno in un compito concreto','minuti',15,45,120]]],
['Vita pratica','block',4,'#f6d07c',[
['Cucina','Prepara una ricetta nuova','minuti',20,60,150],
['Casa','Riordina uno spazio o fai manutenzione','minuti',15,45,120],
['Organizzazione','Pianifica e organizza i tuoi impegni','minuti',15,45]]],
['Progetti','gem',0,'#83baef',[
['Programmazione','Sviluppa una funzione del tuo progetto','minuti',20,60,150],
['Artigianato','Costruisci o ripara un oggetto','minuti',20,60,150],
['Ricerca','Confronta fonti e sintetizza ciò che impari','minuti',15,45,150]]]
];
const rates=[15,30,60],losses=[5,15,30],tiers=['Facile','Media','Difficile'],catalogue=[
 {id:0,c:0,j:0,d:1,name:'Corri 5 km entro domenica',qty:5,unit:'km'},
 {id:1,c:1,j:2,d:2,name:'30 minuti di inglese per 5 giorni',qty:5,unit:'giorni'}
];
shelves.forEach((s,c)=>s[4].forEach(([label,name,unit,...goals],j)=>goals.forEach((qty,d)=>catalogue.push({id:catalogue.length,c,j,d,name,qty,unit}))));

// Rami delle sfide: ogni disciplina ha sfide esclusive che si aprono completando sfide della stessa disciplina
// (Ramo II dopo 3, Ramo III dopo 8: vedi REGOLE.rami). Sono visibili solo a chi ha aperto il ramo.
const ramiSpeciali={
 'Corsa':['Ripetute: alterna 1 minuto veloce e 2 lenti','Lungo lento in una sola uscita','Corsa in salita o su sterrato'],
 'Nuoto':['Nuota alternando gli stili','Nuota senza pause','Tecnica: virate e respirazione bilaterale'],
 'Forza':['Allenamento a circuito','Migliora un esercizio fondamentale','Programma di forza completo'],
 'Lettura':['Leggi un genere che non scegli mai','Leggi e scrivi una recensione','Leggi un classico'],
 'Lingue':['Conversa con un madrelingua','Guarda film in lingua originale senza sottotitoli','Scrivi un testo e fattelo correggere'],
 'Scacchi':['Studia un’apertura nuova','Analizza le partite perse','Risolvi problemi di finale'],
 'Scrittura':['Scrivi un racconto breve','Riscrivi un tuo testo migliorandolo','Lavora a un progetto lungo'],
 'Disegno':['Disegna una figura umana dal vero','Disegna un luogo all’aperto','Disegna una tavola completa'],
 'Social':['Due ore al giorno senza social','Giornate intere senza social','Una settimana senza social']
};
const round5=x=>Math.max(5,Math.round(x/5)*5);
shelves.forEach((s,c)=>s[4].forEach(([label,desc,unit,...goals],j)=>{
 const top=goals[goals.length-1],mid=goals[Math.min(1,goals.length-1)],days=unit==='giorni',sp=ramiSpeciali[label]||[];
 [[2,1,sp[0]||desc+' · ritmo avanzato',days?Math.min(7,mid+2):round5(mid*1.5)],
  [2,2,sp[1]||desc+' · sfida avanzata',days?7:round5(top*1.5)],
  [3,2,sp[2]||desc+' · maestria',days?7:round5(top*2.5)]]
 .forEach(([ramo,d,name,qty])=>catalogue.push({id:catalogue.length,c,j,d,name,qty,unit,ramo}))
}));
