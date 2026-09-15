import React from 'react';
import WordImage from './WordImage';
import { AudioService } from '../services/AudioService';

export default function ResultScreen({ results, settings, onRetryWrong, onHome }) {
  const wrong = results.filter((r) => !r.correct);
  const correct = results.length - wrong.length;
  const pct = results.length ? Math.round((correct / results.length) * 100) : 0;

  return (
    <div className="screen result">
      <h1 className="result__score">
        {correct}/{results.length}
      </h1>
      <p className="result__pct">Đúng {pct}%</p>
      <div className="result__medal">{pct >= 90 ? '🏆' : pct >= 70 ? '🥈' : '💪'}</div>

      {wrong.length > 0 ? (
        <section className="result__section">
          <h2>Cần luyện thêm ({wrong.length} từ)</h2>
          <ul className="wrong-list">
            {wrong.map((r) => (
              <li key={r.word.id} className="wrong-item">
                <WordImage word={r.word} size="small" />
                <div className="wrong-item__text">
                  <strong>{r.word.text}</strong>
                  <span>{r.word.vi}</span>
                </div>
                <button
                  className="btn btn--tonal"
                  onClick={() => AudioService.speakLetters(r.word.text, settings)}
                >
                  🔤
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="result__perfect">Tuyệt vời, đúng hết! 🎉</p>
      )}

      <div className="result__actions">
        {wrong.length > 0 && (
          <button className="btn btn--primary" onClick={() => onRetryWrong(wrong.map((r) => r.word))}>
            Luyện lại {wrong.length} từ sai
          </button>
        )}
        <button className="btn btn--ghost" onClick={onHome}>
          Về trang chủ
        </button>
      </div>
    </div>
  );
}
