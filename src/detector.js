// Rilevamento del gioco in esecuzione tramite la lista dei processi di Windows.
// Usa `tasklist` (incluso in Windows) e fa match per sottostringa sui nomi processo.

const { spawn } = require('child_process');
const { EventEmitter } = require('events');

class GameDetector extends EventEmitter {
  constructor(games, intervalMs = 4000) {
    super();
    this.games = games;
    this.intervalMs = intervalMs;
    this.timer = null;
    this.currentId = null;
    this.enabled = true;
  }

  setGames(games) {
    this.games = games;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  start() {
    if (this.timer) return;
    this.tick();
    this.timer = setInterval(() => this.tick(), this.intervalMs);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  // Ritorna i nomi processo (minuscoli) in esecuzione.
  listProcesses() {
    return new Promise((resolve) => {
      // /fo csv /nh -> output CSV senza header; il primo campo e' l'image name.
      const proc = spawn('tasklist', ['/fo', 'csv', '/nh'], { windowsHide: true });
      let out = '';
      proc.stdout.on('data', (d) => (out += d.toString()));
      proc.on('error', () => resolve([]));
      proc.on('close', () => {
        const names = out
          .split(/\r?\n/)
          .map((line) => {
            const m = line.match(/^"([^"]+)"/);
            return m ? m[1].toLowerCase() : null;
          })
          .filter(Boolean);
        resolve(names);
      });
    });
  }

  async tick() {
    if (!this.enabled) return;
    const procs = await this.listProcesses();
    if (!procs.length) return;

    let matched = null;
    for (const game of this.games) {
      const matchers = game.process || [];
      const hit = matchers.some((needle) =>
        procs.some((p) => p.includes(needle))
      );
      if (hit) {
        matched = game;
        break; // priorita' = ordine nella lista
      }
    }

    const matchedId = matched ? matched.id : null;
    if (matchedId !== this.currentId) {
      this.currentId = matchedId;
      this.emit('change', matched); // matched puo' essere null (nessun gioco noto)
    }
  }
}

module.exports = { GameDetector };
