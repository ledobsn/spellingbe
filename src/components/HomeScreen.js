import React, { useMemo, useState } from 'react';
import { SUBJECTS, LENGTH_GROUPS } from '../data/wordbank';

const PRESETS = {
  g1: { label: 'Bé lớp 1', icon: '🧒', mode: 'listen', groups: [4, 5, 6], size: 10 },
  g3: { label: 'Bé lớp 3', icon: '🧑', mode: 'picture', groups: [6, 7, 8, 9, 10], size: 15 },
};

export default function HomeScreen({ words, onStart, onManage, onSettings, history }) {
  const [subjects, setSubjects] = useState(['en', 'sc', 'ma']);
  const [groups, setGroups] = useState(PRESETS.g3.groups);
  const [mode, setMode] = useState('picture');
  const [size, setSize] = useState(15);

  const pool = useMemo(
    () => words.filter((w) => subjects.includes(w.subject) && groups.includes(w.group)),
    [words, subjects, groups]
  );

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);

  const applyPreset = (key) => {
    const p = PRESETS[key];
    setMode(p.mode);
    setGroups(p.groups);
    setSize(p.size);
  };

  return (
    <div className="screen home">
      <header className="home__head">
        <h1>🐝 Spelling Bee 2026</h1>
        <p>Luyện đánh vần theo wordbank của trường</p>
      </header>

      <section className="card">
        <h2>1. Chọn bé</h2>
        <div className="row">
          {Object.entries(PRESETS).map(([key, p]) => (
            <button key={key} className="pick pick--big" onClick={() => applyPreset(key)}>
              <span className="pick__icon">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>2. Cách luyện</h2>
        <div className="row">
          <button
            className={`pick ${mode === 'picture' ? 'is-on' : ''}`}
            onClick={() => setMode('picture')}
          >
            🖼️ Nhìn hình → đánh vần
            <small>Giống phần thi của lớp lớn</small>
          </button>
          <button
            className={`pick ${mode === 'listen' ? 'is-on' : ''}`}
            onClick={() => setMode('listen')}
          >
            🔊 Nghe từ → đánh vần
            <small>Giống phần thi của lớp nhỏ</small>
          </button>
        </div>
      </section>

      <section className="card">
        <h2>3. Môn</h2>
        <div className="row">
          {Object.values(SUBJECTS).map((s) => (
            <button
              key={s.id}
              className={`pick ${subjects.includes(s.id) ? 'is-on' : ''}`}
              onClick={() => toggle(subjects, setSubjects, s.id)}
            >
              {s.icon} {s.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>4. Độ dài từ</h2>
        <div className="row row--wrap">
          {LENGTH_GROUPS.map((g) => (
            <button
              key={g.value}
              className={`pick pick--sm ${groups.includes(g.value) ? 'is-on' : ''}`}
              onClick={() => toggle(groups, setGroups, g.value)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>5. Số từ mỗi lượt</h2>
        <div className="row row--wrap">
          {[5, 10, 15, 20, 30].map((n) => (
            <button
              key={n}
              className={`pick pick--sm ${size === n ? 'is-on' : ''}`}
              onClick={() => setSize(n)}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="muted">Có {pool.length} từ phù hợp lựa chọn trên.</p>
      </section>

      <button
        className="btn btn--primary btn--xl"
        disabled={pool.length === 0}
        onClick={() => onStart({ pool, size, mode })}
      >
        Bắt đầu luyện →
      </button>

      {history.length > 0 && (
        <section className="card">
          <h2>Lịch sử gần đây</h2>
          <ul className="history">
            {history.slice(0, 5).map((h, i) => (
              <li key={i}>
                <span>{new Date(h.at).toLocaleString('vi-VN')}</span>
                <strong>
                  {h.correct}/{h.total}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="home__foot">
        <button className="btn btn--ghost" onClick={onManage}>
          📝 Sửa bộ từ &amp; ảnh
        </button>
        <button className="btn btn--ghost" onClick={onSettings}>
          ⚙️ Cài đặt giọng đọc
        </button>
      </footer>
    </div>
  );
}
