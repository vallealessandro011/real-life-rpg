# Real Life RPG · Sorgenti

Gioco in italiano, in HTML, CSS e JavaScript puro. Stato del gioco, regole e guida tecnica sono in PROGETTO.md. Le novità sono nel README.md della cartella principale.

## Modificare il gioco

1. Modifica i file in `src`. `layout.html` è un modello con segnaposto: va ricostruito prima di aprirlo.
2. Da questa cartella esegui `python3 build.py` (`py build.py` su Windows). Basta Python 3.8 o successivo.
3. Esegui i test con `node tests/motore.test.js`.
4. Apri `dist/sito/index.html` e prova la modifica.
5. Copia il contenuto di `dist/sito` nella cartella principale del repository e cancella `dist`.
6. Aggiorna PROGETTO.md e le novità, poi carica su main. GitHub Pages pubblica da solo.

`Blocchi-Traguardi.html` è il primo prototipo, tenuto come riferimento visivo. Non contiene le funzioni attuali.

## Lavorare con un'AI

Dalle accesso al repository e usa un messaggio come questo:

> Leggi sorgenti/PROGETTO.md. Modifica i file in sorgenti/src mantenendo lo stile pixel art e i due temi. Tutti i numeri delle regole stanno in REGOLE. Non far perdere progressi ai giocatori. Dopo la modifica esegui build.py e i test, prova la pagina e aggiorna PROGETTO.md e le novità nel README.md. La mia richiesta è …
