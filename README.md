<div align="center">

# 🎮 Prydwen Overlay

**Overlay leggero per gacha games che integra [Prydwen.gg](https://www.prydwen.gg/) con rilevamento automatico del gioco.**

Tier list, build e team del tuo gioco — sempre in primo piano, mai d'intralcio.

![Electron](https://img.shields.io/badge/Electron-33-47848F?logo=electron&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## ✨ Cos'è

**Prydwen Overlay** è una piccola finestra trasparente che resta sopra al gioco e mostra
direttamente il sito **Prydwen.gg**, la fonte di riferimento per tier list, guide,
build e team dei principali gacha games.

Appena avvii un gioco supportato, l'overlay **rileva automaticamente** quale stai
giocando e apre la sezione giusta di Prydwen. Niente alt-tab continui: tutto a portata
di click, con una scorciatoia per mostrarlo o nasconderlo all'istante.

## 🚀 Funzionalità

- 🎯 **Rilevamento automatico del gioco** — riconosce il gioco aperto leggendo i processi
  di Windows e carica subito la relativa pagina Prydwen.
- 🪟 **Overlay non ingombrante** — finestra piccola e senza bordi, sempre in primo piano,
  **trascinabile** (dalla barra in alto) e **ridimensionabile** (maniglia in basso a destra).
- ⌨️ **Apri/chiudi con scorciatoia e con pulsante** — tasto rapido globale, pulsanti nella
  barra e icona nella system tray.
- 👻 **Click-through** — rendi l'overlay "trasparente ai click" per interagire con il gioco
  sottostante senza chiuderlo.
- 🕹️ **Selettore manuale** — scegli il gioco a mano (indispensabile per i giochi avviati in
  emulatore, che non sono distinguibili dal processo).
- 🔅 **Opacità regolabile** e **pin** sempre-in-primo-piano.
- 💾 **Persistenza** — posizione, dimensione e impostazioni vengono ricordate tra un avvio
  e l'altro. Anche il login a Prydwen rimane salvato.

## ⌨️ Scorciatoie

| Azione | Scorciatoia |
|--------|-------------|
| Mostra / Nascondi overlay | `Ctrl` + `Shift` + `P` |
| Attiva/disattiva click-through | `Ctrl` + `Shift` + `O` |

> Le scorciatoie sono **globali**: funzionano anche mentre sei dentro al gioco.
> Puoi cambiarle in `config.json` (vedi *Configurazione*).

## 🎮 Giochi supportati

| Gioco | Sezione Prydwen |
|-------|-----------------|
| Honkai: Star Rail | `/star-rail` |
| Zenless Zone Zero | `/zenless` |
| Wuthering Waves | `/wuthering-waves` |
| Goddess of Victory: NIKKE | `/nikke` |
| Reverse: 1999 | `/re1999` |
| AFK Journey | `/afk-journey` |
| Solo Leveling: Arise | `/solo-leveling` |
| Counter Side | `/counter-side` |
| Girls' Frontline 2: Exilium | `/gfl-exilium` |
| Limbus Company | `/limbus-company` |
| Arknights: Endfield | `/endfield` |
| Ash Echoes | `/ash-echoes` |
| Neverness to Everness | `/nte` |

> Vuoi aggiungere un gioco o correggere uno slug/nome processo? È tutto in
> `games.json` — vedi sotto.

## 📦 Installazione

### Per giocatori (consigliato)

Scarica l'installer dall'ultima release e avvialo:

➡️ **[Download — ultima versione](https://github.com/OrsooTR/prydwen-overlay/releases/latest)**

(`Prydwen Overlay Setup x.y.z.exe`). L'app crea i collegamenti su Desktop e nel menu
Start. Da quel momento si **aggiorna da sola** (vedi sotto), senza reinstallare nulla.

### Da sorgente (sviluppo)

Requisiti: **Node.js 18+** e Windows 10/11.

```bash
git clone https://github.com/OrsooTR/prydwen-overlay.git
cd prydwen-overlay
npm install
npm start
```

In alternativa, doppio click su **`Avvia Prydwen Overlay.bat`** per avviarlo senza terminale.

## 🔄 Aggiornamenti automatici

L'app installata controlla periodicamente le release su GitHub (all'avvio e ogni 30
minuti). Quando esce una nuova versione:

1. la **scarica in background** e mostra una piccola notifica con la percentuale;
2. a download completato compare **«Riavvia & installa»**;
3. al click l'app si riavvia già aggiornata — **nessuna reinstallazione manuale**.

Puoi forzare un controllo dal menu della tray → *Controlla aggiornamenti*.

> Funziona solo sulla versione **installata** (non con `npm start`). Le release sono
> pubblicate automaticamente da una GitHub Action a ogni tag di versione.

## 🕹️ Utilizzo

1. Avvia l'overlay: appare in alto a destra dello schermo.
2. Apri un gioco supportato → l'overlay carica automaticamente la sua pagina Prydwen.
   - In emulatore? Usa il **menu a tendina** nella barra per scegliere il gioco a mano.
3. Usa i pulsanti della barra: indietro/avanti, ricarica, home, auto-detect (`A`),
   pin (📌), click-through (👻), opacità, nascondi (`—`), esci (`✕`).
4. Trascina la barra per spostarlo; trascina la maniglia in basso a destra per ridimensionarlo.

L'app vive nella **system tray**: chiudere la finestra la nasconde soltanto. Per uscire
davvero usa `✕` o il menu del tray → *Esci*.

## ⚙️ Configurazione

Al primo avvio vengono creati in `%APPDATA%\prydwen-overlay\`:

- **`config.json`** — posizione/dimensione finestra, opacità, scorciatoie, stato dei toggle.
- **`games.json`** — elenco giochi. Ogni voce ha:

```jsonc
{
  "id": "star-rail",
  "name": "Honkai: Star Rail",
  "slug": "star-rail",          // percorso su prydwen.gg → /star-rail/
  "color": "#7b6cff",           // colore dell'indicatore
  "process": ["starrail"]        // sottostringhe cercate nei processi Windows
}
```

> Menu della tray → **Modifica configurazione giochi…** apre direttamente il file.
> Modifica `slug` se una pagina non è quella giusta, o `process` per migliorare il rilevamento.

## 🏗️ Build & rilascio

Build locale dell'installer (in `dist/`):

```bash
npm run gen-icon   # genera build/icon.png
npm run build      # installer NSIS in dist/
```

**Pubblicare una nuova versione** (con aggiornamento automatico per tutti):

```bash
npm version patch                 # 1.0.0 -> 1.0.1 (commit + tag)
git push --follow-tags            # pusha commit e tag
```

Il push del tag `v*` attiva la GitHub Action [`release.yml`](.github/workflows/release.yml)
che costruisce l'installer e lo pubblica nella release insieme a `latest.yml`. Le app
installate rilevano la nuova versione e si aggiornano da sole.

## 📁 Struttura del progetto

```
prydwen overlay/
├─ src/
│  ├─ main.js              # processo principale: finestra, tray, scorciatoie, IPC
│  ├─ preload.js           # bridge sicuro renderer ↔ main
│  ├─ detector.js          # rilevamento gioco via `tasklist`
│  ├─ games.js             # mappa giochi → sezione Prydwen (default)
│  ├─ icon.js              # icona PNG generata a runtime
│  └─ renderer/
│     ├─ index.html        # UI dell'overlay
│     ├─ style.css         # stile (barra, webview, controlli)
│     └─ renderer.js       # logica UI, navigazione, resize
├─ Avvia Prydwen Overlay.bat
├─ package.json
└─ README.md
```

## 🔍 Come funziona

- Costruito con **Electron**. La `<webview>` carica il sito reale come navigazione
  *top-level*, quindi non incappa nel blocco `X-Frame-Options` (come farebbe un `<iframe>`)
  e il login a Prydwen persiste in una partizione dedicata.
- Il **rilevamento** gira nel processo principale: ogni 4 secondi legge la lista processi
  con `tasklist` (incluso in Windows) e fa match per sottostringa sui nomi configurati.
- Quando il gioco cambia, il main process invia l'evento al renderer che naviga la webview
  alla sezione corretta.

## 🩹 Risoluzione problemi

- **L'overlay non rileva il gioco** → probabilmente gira in emulatore (BlueStacks, MuMu,
  LDPlayer…): usa il selettore manuale. Oppure aggiorna `process` in `games.json`.
- **Una pagina è sbagliata/404** → correggi lo `slug` in `games.json`.
- **`npm install` lascia vuota `node_modules/electron/dist`** → il download del binario di
  Electron non è stato estratto: cancella `node_modules/electron` e riprova `npm install`,
  oppure estrai manualmente lo zip da `%LOCALAPPDATA%\electron\Cache` in `dist`.

## 📜 Licenza

MIT. Prydwen.gg è un sito di terze parti: tutti i contenuti, tier list e marchi
appartengono ai rispettivi proprietari. Questo progetto è un client overlay non ufficiale.
