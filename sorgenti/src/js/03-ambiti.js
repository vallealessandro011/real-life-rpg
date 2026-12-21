/* I quattro ambiti che si vedono nel gioco. Raccolgono le categorie interne (shelves), che restano com'erano
   perché sfide, progressi e XP già salvati si riferiscono alla loro posizione.
   nuove = categoria interna in cui finiscono le discipline create dal gruppo. Le categorie create dal gruppo restano ambiti a sé. */
const ambiti=[
 {nome:'Corpo',sotto:'Forza e resistenza',ico:'corpo',colore:'#ffb25d',scaffali:[0]},
 {nome:'Mente',sotto:'Conoscenza e creatività',ico:'mente',colore:'#6acff6',scaffali:[1,2]},
 {nome:'Spirito',sotto:'Disciplina e costanza',ico:'spirito',colore:'#a3de73',scaffali:[3,5,6]},
 {nome:'Abilità',sotto:'Saper fare',ico:'abilita',colore:'#f6d07c',scaffali:[7,8,4],nuove:4}
];
const missioniNascoste=new Set(['amici','presenza','progetto']); // non si scelgono più, ma restano a chi le ha già
const ambitiQ=()=>[...ambiti,...shelves.slice(9).map((s,i)=>({nome:s[0],sotto:'',ico:s[1],colore:s[3],scaffali:[9+i]}))];
// discipline che si vedono in un ambito diverso da quello della loro categoria interna: Cura personale sta in Corpo
const spostateQ={'3:0':0};
const casaQ=(c,j)=>spostateQ[c+':'+j]??c;
const ambitoDi=(c,j)=>ambitiQ().find(a=>a.scaffali.includes(casaQ(c,j)));
const tutteQ=scaffali=>shelves.flatMap((s,c)=>s[4].map((v,j)=>({c,j,nome:v[0]}))).filter(v=>scaffali.includes(casaQ(v.c,v.j))).sort((a,b)=>scaffali.indexOf(casaQ(a.c,a.j))-scaffali.indexOf(casaQ(b.c,b.j)));
const partecipiA=(c,j)=>RPG.joined().some(x=>ambitoDi(c,j).scaffali.includes(x));
const disciplineQ=scaffali=>tutteQ(scaffali).filter(v=>!hiddenQ(v.c,v.j)||v.c===shelf&&v.j===discipline);
