/**
 * Lưu trữ cục bộ:
 *   - IndexedDB: ảnh tự tải lên (blob) — localStorage chỉ ~5MB nên không đủ cho ảnh.
 *   - localStorage: cài đặt, chỉnh sửa bộ từ, lịch sử làm bài (dữ liệu nhỏ).
 */

import { WORDBANK } from '../data/wordbank';

const DB_NAME = 'spellingbe';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

const LS_OVERRIDES = 'sb.wordOverrides.v1';
const LS_SETTINGS = 'sb.settings.v1';
const LS_HISTORY = 'sb.history.v1';

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(IMAGE_STORE, mode);
        const store = t.objectStore(IMAGE_STORE);
        const req = fn(store);
        t.oncomplete = () => resolve(req ? req.result : undefined);
        t.onerror = () => reject(t.error);
      })
  );
}

/* ---------- ảnh tự tải lên ---------- */

export const ImageStore = {
  async put(wordId, blob) {
    await tx('readwrite', (s) => s.put(blob, wordId));
  },
  async get(wordId) {
    try {
      return await tx('readonly', (s) => s.get(wordId));
    } catch {
      return undefined;
    }
  },
  async remove(wordId) {
    await tx('readwrite', (s) => s.delete(wordId));
  },
  async keys() {
    try {
      return (await tx('readonly', (s) => s.getAllKeys())) || [];
    } catch {
      return [];
    }
  },
};

/* ---------- đọc/ghi localStorage an toàn ---------- */

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* chế độ riêng tư / hết dung lượng: bỏ qua, app vẫn chạy */
  }
}

/* ---------- chỉnh sửa bộ từ ---------- */
// overrides[id] = { text?, vi?, emoji?, deleted?: true }
// Ngoài ra `custom` là các từ do người dùng thêm mới.

export const WordRepo = {
  loadOverrides() {
    return readJson(LS_OVERRIDES, { overrides: {}, custom: [] });
  },

  saveOverrides(data) {
    writeJson(LS_OVERRIDES, data);
  },

  /** Bộ từ cuối cùng = wordbank gốc + sửa đổi + từ thêm mới. */
  all() {
    const { overrides, custom } = this.loadOverrides();
    const base = WORDBANK.filter((w) => !overrides[w.id]?.deleted).map((w) => {
      const o = overrides[w.id];
      return o ? { ...w, ...o } : w;
    });
    return [...base, ...custom];
  },

  update(id, patch) {
    const data = this.loadOverrides();
    const isCustom = data.custom.some((c) => c.id === id);
    if (isCustom) {
      data.custom = data.custom.map((c) => (c.id === id ? { ...c, ...patch } : c));
    } else {
      data.overrides[id] = { ...(data.overrides[id] || {}), ...patch };
    }
    this.saveOverrides(data);
  },

  remove(id) {
    const data = this.loadOverrides();
    if (data.custom.some((c) => c.id === id)) {
      data.custom = data.custom.filter((c) => c.id !== id);
    } else {
      data.overrides[id] = { ...(data.overrides[id] || {}), deleted: true };
    }
    this.saveOverrides(data);
  },

  add({ text, vi, emoji, subject }) {
    const data = this.loadOverrides();
    const id = `custom:${text.toLowerCase().replace(/\s+/g, '_')}:${Date.now()}`;
    const letters = text.replace(/[^A-Za-z]/g, '').length;
    data.custom.push({
      id,
      text,
      vi: vi || '',
      emoji: emoji || null,
      art: null,
      subject: subject || 'en',
      length: letters,
      group: letters <= 4 ? 4 : letters >= 10 ? 10 : letters,
    });
    this.saveOverrides(data);
    return id;
  },

  reset() {
    writeJson(LS_OVERRIDES, { overrides: {}, custom: [] });
  },
};

/* ---------- cài đặt ---------- */

export const DEFAULT_SETTINGS = {
  speech: 'word', // 'word' | 'wordAndLetters' | 'off'
  rate: 0.85,
  voiceURI: null,
  onScreenKeyboard: true,
  sessionSize: 10,
  maxAttempts: 2,
};

export const Settings = {
  load() {
    return { ...DEFAULT_SETTINGS, ...readJson(LS_SETTINGS, {}) };
  },
  save(patch) {
    const next = { ...this.load(), ...patch };
    writeJson(LS_SETTINGS, next);
    return next;
  },
};

/* ---------- lịch sử ---------- */

export const History = {
  load() {
    return readJson(LS_HISTORY, []);
  },
  add(entry) {
    const list = this.load();
    list.unshift({ ...entry, at: Date.now() });
    writeJson(LS_HISTORY, list.slice(0, 50));
  },
  clear() {
    writeJson(LS_HISTORY, []);
  },
};
