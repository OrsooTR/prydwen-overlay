// Mappa dei giochi supportati da Prydwen.
//
//  id       -> identificatore interno
//  name     -> nome mostrato nell'overlay
//  slug     -> percorso URL su prydwen.gg (es. "star-rail" -> https://www.prydwen.gg/star-rail/)
//  color    -> colore accento usato per l'indicatore del gioco
//  process  -> sottostringhe (minuscole) cercate nei nomi dei processi Windows
//              per il rilevamento automatico. Il match e' "contiene", quindi
//              "starrail" combacia con "StarRail.exe".
//
// NB: i nomi dei processi possono variare tra regioni/launcher e i giochi avviati
//     in emulatori (BlueStacks/LDPlayer) non sono distinguibili dal processo.
//     In quei casi usa il selettore manuale. Questo file e' copiato in
//     %APPDATA%/prydwen-overlay/games.json al primo avvio: modificalo li' per
//     correggere slug o nomi processo senza toccare il codice.

const BASE_URL = 'https://www.prydwen.gg';

const GAMES = [
  {
    id: 'star-rail',
    name: 'Honkai: Star Rail',
    slug: 'star-rail',
    color: '#7b6cff',
    process: ['starrail']
  },
  {
    id: 'zenless',
    name: 'Zenless Zone Zero',
    slug: 'zenless',
    color: '#ff5c3e',
    process: ['zenlesszonezero', 'zenless']
  },
  {
    id: 'wuthering-waves',
    name: 'Wuthering Waves',
    slug: 'wuthering-waves',
    color: '#ffd34d',
    process: ['wuthering']
  },
  {
    id: 'nikke',
    name: 'Goddess of Victory: NIKKE',
    slug: 'nikke',
    color: '#ff7ab8',
    process: ['nikke']
  },
  {
    id: 're1999',
    name: 'Reverse: 1999',
    slug: 're1999',
    color: '#c9a36b',
    process: ['reverse1999', 'reverse 1999', 're1999']
  },
  {
    id: 'afk-journey',
    name: 'AFK Journey',
    slug: 'afk-journey',
    color: '#6fd3ff',
    process: ['afkjourney', 'afk journey', 'afk_journey']
  },
  {
    id: 'solo-leveling',
    name: 'Solo Leveling: Arise',
    slug: 'solo-leveling',
    color: '#3ea0ff',
    process: ['sololeveling', 'solo leveling', 'sl_arise']
  },
  {
    id: 'counter-side',
    name: 'Counter Side',
    slug: 'counter-side',
    color: '#ff8a3d',
    process: ['counterside', 'counter side']
  },
  {
    id: 'gfl-exilium',
    name: "Girls' Frontline 2: Exilium",
    slug: 'gfl-exilium',
    color: '#9be36f',
    process: ['gf2', 'exilium', 'girls frontline']
  },
  {
    id: 'limbus-company',
    name: 'Limbus Company',
    slug: 'limbus-company',
    color: '#e23a3a',
    process: ['limbuscompany', 'limbus company']
  },
  {
    id: 'endfield',
    name: 'Arknights: Endfield',
    slug: 'endfield',
    color: '#5fd6c4',
    process: ['endfield']
  },
  {
    id: 'ash-echoes',
    name: 'Ash Echoes',
    slug: 'ash-echoes',
    color: '#b48cff',
    process: ['ashechoes', 'ash echoes']
  },
  {
    id: 'nte',
    name: 'Neverness to Everness',
    slug: 'nte',
    color: '#4de3c1',
    process: ['neverness', 'nte']
  }
];

module.exports = { BASE_URL, GAMES };
