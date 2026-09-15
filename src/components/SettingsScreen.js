import React, { useEffect, useState } from 'react';
import { AudioService } from '../services/AudioService';

const SPEECH_MODES = [
  { value: 'word', label: 'Đọc cả từ', hint: '"elephant"' },
  { value: 'wordAndLetters', label: 'Đọc cả từ + đánh vần', hint: '"elephant… E–L–E…"' },
  { value: 'off', label: 'Không phát âm', hint: 'chỉ nhìn hình — chế độ thi thật' },
];

export default function SettingsScreen({ settings, onChange, onBack }) {
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    AudioService.initialize().then(() => setVoices(AudioService.englishVoices()));
  }, []);

  const set = (patch) => onChange(patch);

  return (
    <div className="screen settings">
      <header className="manage__head">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Về
        </button>
        <h1>Cài đặt</h1>
      </header>

      <section className="card">
        <h2>Phát âm khi hiện từ</h2>
        {SPEECH_MODES.map((m) => (
          <button
            key={m.value}
            className={`pick pick--row ${settings.speech === m.value ? 'is-on' : ''}`}
            onClick={() => set({ speech: m.value })}
          >
            {m.label}
            <small>{m.hint}</small>
          </button>
        ))}
      </section>

      <section className="card">
        <h2>Giọng đọc</h2>
        {voices.length === 0 ? (
          <p className="warn">
            Máy chưa có giọng tiếng Anh. Trên Windows vào Settings → Time &amp; Language → Speech để
            cài thêm; trên iPad/iPhone vào Cài đặt → Trợ năng → Nội dung nói.
          </p>
        ) : (
          <select
            className="input"
            value={settings.voiceURI || ''}
            onChange={(e) => set({ voiceURI: e.target.value || null })}
          >
            <option value="">Tự chọn (ưu tiên giọng Anh–Anh)</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
        )}

        <label className="slider">
          Tốc độ đọc: {settings.rate.toFixed(2)}×
          <input
            type="range"
            min="0.5"
            max="1.2"
            step="0.05"
            value={settings.rate}
            onChange={(e) => set({ rate: Number(e.target.value) })}
          />
        </label>

        <button
          className="btn btn--tonal"
          onClick={() => AudioService.speakWord('boa constrictor', settings)}
        >
          🔊 Thử giọng
        </button>
      </section>

      <section className="card">
        <h2>Khác</h2>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.onScreenKeyboard}
            onChange={(e) => set({ onScreenKeyboard: e.target.checked })}
          />
          Hiện bàn phím A–Z trên màn hình (cần cho máy tính bảng)
        </label>
        <label className="slider">
          Số lần thử mỗi từ: {settings.maxAttempts}
          <input
            type="range"
            min="1"
            max="3"
            step="1"
            value={settings.maxAttempts}
            onChange={(e) => set({ maxAttempts: Number(e.target.value) })}
          />
        </label>
      </section>
    </div>
  );
}
