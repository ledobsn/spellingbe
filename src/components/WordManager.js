import React, { useEffect, useMemo, useRef, useState } from 'react';
import WordImage from './WordImage';
import { SUBJECTS } from '../data/wordbank';
import { ImageStore, WordRepo } from '../services/WordStore';

/**
 * Rà soát bộ từ: sửa chính tả, sửa nghĩa, thay ảnh, thêm/xoá từ.
 * Bản chép từ ảnh chụp đề thi có thể sai, nên màn hình này là bắt buộc phải có.
 */
export default function WordManager({ words, onChanged, onBack }) {
  const [filter, setFilter] = useState('');
  const [subject, setSubject] = useState('all');
  const [editing, setEditing] = useState(null);
  const [imageVersion, setImageVersion] = useState(0);
  const [customKeys, setCustomKeys] = useState([]);
  const fileRef = useRef(null);
  const pendingId = useRef(null);

  useEffect(() => {
    ImageStore.keys().then(setCustomKeys);
  }, [imageVersion]);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return words.filter(
      (w) =>
        (subject === 'all' || w.subject === subject) &&
        (!q || w.text.toLowerCase().includes(q) || (w.vi || '').toLowerCase().includes(q))
    );
  }, [words, filter, subject]);

  const pickImage = (id) => {
    pendingId.current = id;
    fileRef.current?.click();
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    const id = pendingId.current;
    e.target.value = '';
    if (!file || !id) return;
    await ImageStore.put(id, file);
    setImageVersion((v) => v + 1);
  };

  const dropImage = async (id) => {
    await ImageStore.remove(id);
    setImageVersion((v) => v + 1);
  };

  const save = (patch) => {
    WordRepo.update(editing.id, patch);
    setEditing(null);
    onChanged();
  };

  return (
    <div className="screen manage">
      <header className="manage__head">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Về
        </button>
        <h1>Bộ từ ({words.length})</h1>
      </header>

      <p className="warn">
        ⚠️ Bộ từ này được chép lại từ ảnh chụp đề. Hãy đối chiếu với tờ giấy của trường và sửa
        những từ sai trước khi cho bé luyện.
      </p>

      <div className="manage__filters">
        <input
          className="input"
          placeholder="Tìm từ…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="all">Tất cả môn</option>
          {Object.values(SUBJECTS).map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={onFile}
      />

      <ul className="manage__list">
        {shown.map((w) => (
          <li key={w.id} className="manage__row">
            <WordImage key={`${w.id}:${imageVersion}`} word={w} size="small" />
            <div className="manage__info">
              <strong>{w.text}</strong>
              <span>{w.vi}</span>
              <small>
                {SUBJECTS[w.subject]?.label} · {w.length} chữ cái
                {customKeys.includes(w.id) ? ' · ảnh riêng' : ''}
              </small>
            </div>
            <div className="manage__ops">
              <button className="btn btn--tonal" onClick={() => pickImage(w.id)}>
                🖼️
              </button>
              {customKeys.includes(w.id) && (
                <button className="btn btn--tonal" onClick={() => dropImage(w.id)}>
                  ↺
                </button>
              )}
              <button className="btn btn--tonal" onClick={() => setEditing(w)}>
                ✏️
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <EditDialog word={editing} onCancel={() => setEditing(null)} onSave={save} onDelete={() => {
          WordRepo.remove(editing.id);
          setEditing(null);
          onChanged();
        }} />
      )}

      <button
        className="btn btn--ghost"
        onClick={() => {
          if (window.confirm('Khôi phục bộ từ gốc? Mọi chỉnh sửa sẽ mất.')) {
            WordRepo.reset();
            onChanged();
          }
        }}
      >
        Khôi phục bộ từ gốc
      </button>
    </div>
  );
}

function EditDialog({ word, onCancel, onSave, onDelete }) {
  const [text, setText] = useState(word.text);
  const [vi, setVi] = useState(word.vi || '');
  const [emoji, setEmoji] = useState(word.emoji || '');

  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Sửa từ</h2>
        <label>
          Từ tiếng Anh
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label>
          Nghĩa tiếng Việt
          <input className="input" value={vi} onChange={(e) => setVi(e.target.value)} />
        </label>
        <label>
          Emoji minh hoạ
          <input className="input" value={emoji} onChange={(e) => setEmoji(e.target.value)} />
        </label>
        <div className="dialog__ops">
          <button className="btn btn--ghost" onClick={onDelete}>
            Xoá từ
          </button>
          <button className="btn btn--ghost" onClick={onCancel}>
            Huỷ
          </button>
          <button
            className="btn btn--primary"
            onClick={() => {
              const letters = text.replace(/[^A-Za-z]/g, '').length;
              onSave({
                text: text.trim(),
                vi: vi.trim(),
                emoji: emoji.trim() || null,
                length: letters,
                group: letters <= 4 ? 4 : letters >= 10 ? 10 : letters,
              });
            }}
          >
            Lưu
          </button>
        </div>
      </div>
    </div>
  );
}
