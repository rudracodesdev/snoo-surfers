const LOCAL_STORAGE_KEY = 'snoo_surfers_top50_v1';

export class Top50Leaderboard {
  constructor(onUpdateCallback) {
    this.onUpdate = onUpdateCallback;
    this.entries = [];
    this.isLiveFirebase = false;
  }

  async init() {
    this._loadLocal();
  }

  _loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      parsed.sort((a, b) => (b.bestScore - a.bestScore) || (b.bestUpvotes - a.bestUpvotes));
      this.entries = parsed.slice(0, 50);
    } catch {
      this.entries = [];
    }
    this.onUpdate(this.entries, false);
  }

  normalizeUsername(rawName) {
    const clean = (rawName || 'snoo_surfer')
      .trim()
      .replace(/^u\//i, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 20);
    return clean || 'snoo_surfer';
  }

  async submitRun({ username, costumeName, score, upvotes }) {
    const displayUser = this.normalizeUsername(username);
    const canonicalId = displayUser.toLowerCase();
    const cleanScore = Math.max(0, Math.floor(score));
    const cleanUpvotes = Math.max(0, Math.floor(upvotes));

    const map = new Map(this.entries.map((e) => [e.canonicalId, e]));
    const existing = map.get(canonicalId);
    if (!existing) {
      map.set(canonicalId, {
        canonicalId,
        username: displayUser,
        costume: costumeName || 'Base / Custom',
        bestScore: cleanScore,
        bestUpvotes: cleanUpvotes,
        gamesPlayed: 1
      });
    } else {
      const isNewHigh = cleanScore > existing.bestScore;
      map.set(canonicalId, {
        ...existing,
        username: displayUser,
        costume: isNewHigh ? (costumeName || existing.costume) : existing.costume,
        bestScore: Math.max(existing.bestScore, cleanScore),
        bestUpvotes: Math.max(existing.bestUpvotes, cleanUpvotes),
        gamesPlayed: (existing.gamesPlayed || 1) + 1
      });
    }

    const sorted = Array.from(map.values())
      .sort((a, b) => (b.bestScore - a.bestScore) || (b.bestUpvotes - a.bestUpvotes))
      .slice(0, 50);

    this.entries = sorted;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sorted));
    this.onUpdate(this.entries, false);
  }
}
