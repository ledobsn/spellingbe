/**
 * Phát âm bằng Web Speech API (speechSynthesis).
 * Miễn phí, có sẵn trong trình duyệt, chạy được offline với giọng cài trong máy.
 */

const PREFERRED_LANGS = ['en-GB', 'en-US', 'en-AU', 'en'];

export class AudioService {
  static voices = [];
  static ready = false;

  static supported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  static async initialize() {
    if (!this.supported()) return false;
    await this.loadVoices();
    this.ready = true;
    return true;
  }

  /** Chrome nạp giọng bất đồng bộ; đợi sự kiện voiceschanged, tối đa 2 giây. */
  static loadVoices() {
    return new Promise((resolve) => {
      const read = () => window.speechSynthesis.getVoices() || [];
      const initial = read();
      if (initial.length) {
        this.voices = initial;
        resolve(this.voices);
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        this.voices = read();
        resolve(this.voices);
      };
      window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
      setTimeout(finish, 2000);
    });
  }

  /** Chỉ các giọng tiếng Anh — giọng tiếng Việt đọc sai hoàn toàn từ tiếng Anh. */
  static englishVoices() {
    return this.voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  }

  static pickVoice(voiceURI) {
    const en = this.englishVoices();
    if (voiceURI) {
      const exact = en.find((v) => v.voiceURI === voiceURI);
      if (exact) return exact;
    }
    for (const lang of PREFERRED_LANGS) {
      const hit = en.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
      if (hit) return hit;
    }
    return en[0] || null;
  }

  static cancel() {
    if (this.supported()) window.speechSynthesis.cancel();
  }

  static speak(text, { rate = 0.85, voiceURI = null, pitch = 1 } = {}) {
    if (!this.supported()) return Promise.resolve(false);
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voice = this.pickVoice(voiceURI);
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = 'en-US';
      }
      u.rate = rate;
      u.pitch = pitch;
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };
      u.onend = () => done(true);
      u.onerror = () => done(false);
      // Một số máy không bắn onend; tự giải phóng sau khi ước lượng đủ thời gian đọc.
      setTimeout(() => done(true), 1200 + text.length * 140);
      window.speechSynthesis.speak(u);
    });
  }

  /**
   * Đọc đánh vần từng chữ cái. Dùng dấu chấm để ép bộ đọc ngắt giữa các chữ,
   * nếu không "C A T" sẽ bị đọc dính thành một từ.
   */
  static async speakLetters(text, opts = {}) {
    const chars = text.toUpperCase().split('');
    const spoken = chars
      .map((c) => {
        if (c === ' ') return 'space.';
        if (c === '-') return 'hyphen.';
        return `${c}.`;
      })
      .join(' ');
    return this.speak(spoken, { ...opts, rate: Math.min(opts.rate ?? 0.85, 0.75) });
  }

  /** Phát âm theo cài đặt: đọc cả từ / đọc cả từ rồi đánh vần / im lặng. */
  static async speakWord(text, settings) {
    const { speech = 'word', rate = 0.85, voiceURI = null } = settings || {};
    if (speech === 'off') return false;
    await this.speak(text, { rate, voiceURI });
    if (speech === 'wordAndLetters') {
      await this.speakLetters(text, { rate, voiceURI });
    }
    return true;
  }

  /* --- âm báo đúng/sai bằng WebAudio, không cần file mp3 --- */

  static ctx = null;

  static tone(freqs, duration = 0.12) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = this.ctx || new Ctx();
      const ctx = this.ctx;
      if (ctx.state === 'suspended') ctx.resume();
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        const start = ctx.currentTime + i * duration;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      });
    } catch {
      /* không có WebAudio thì bỏ qua tiếng, phần còn lại vẫn chạy */
    }
  }

  static success() {
    this.tone([523.25, 659.25, 783.99], 0.13);
  }

  static failure() {
    this.tone([311.13, 233.08], 0.18);
  }
}
