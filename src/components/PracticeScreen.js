import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import WordImage from './WordImage';
import LetterInput, { blankAnswer } from './LetterInput';
import { AudioService } from '../services/AudioService';
import { SUBJECTS } from '../data/wordbank';

const normalize = (s) => s.replace(/\s+/g, ' ').trim().toUpperCase();

/**
 * Màn hình luyện. Hai chế độ khác nhau ở gợi ý ban đầu:
 *   picture - hiện hình trước, trẻ nhớ ra từ rồi đánh vần   (giống thi lớp lớn)
 *   listen  - chỉ nghe thầy cô đọc, hình chỉ hiện sau khi trả lời (giống thi lớp nhỏ)
 */
export default function PracticeScreen({ words, mode, settings, onFinish, onExit }) {
  const [queue, setQueue] = useState(() => words.map((w) => ({ word: w, attempt: 0 })));
  const [answer, setAnswer] = useState(() => (words[0] ? blankAnswer(words[0].text) : []));
  const [phase, setPhase] = useState('typing'); // typing | wrong | correct
  const [results, setResults] = useState([]); // { word, correct, attempts, hinted }
  const [hinted, setHinted] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const current = queue[0];
  const doneCount = results.length;
  const total = words.length;
  const spokenFor = useRef(null);

  const say = useCallback(
    async (kind = 'word') => {
      if (!current) return;
      setSpeaking(true);
      try {
        if (kind === 'letters') {
          await AudioService.speakLetters(current.word.text, settings);
        } else if (kind === 'slow') {
          await AudioService.speak(current.word.text, { ...settings, rate: 0.55 });
        } else {
          await AudioService.speakWord(current.word.text, settings);
        }
      } finally {
        setSpeaking(false);
      }
    },
    [current, settings]
  );

  // Tự phát âm một lần cho mỗi từ mới. Ở chế độ nghe thì luôn phát, kể cả khi
  // cài đặt là "im lặng" — không có tiếng thì không còn gợi ý nào cả.
  useEffect(() => {
    if (!current) return;
    const key = `${current.word.id}:${current.attempt}`;
    if (spokenFor.current === key) return;
    spokenFor.current = key;
    if (mode === 'listen' && settings.speech === 'off') {
      AudioService.speak(current.word.text, settings);
    } else {
      AudioService.speakWord(current.word.text, settings);
    }
  }, [current, mode, settings]);

  const submit = useCallback(() => {
    if (!current || phase !== 'typing') return;
    const typed = normalize(answer.join(''));
    const expected = normalize(current.word.text);
    if (typed.length < expected.replace(/\s/g, '').length) {
      // chưa điền đủ — không chấm, tránh báo sai oan
      return;
    }
    if (typed === expected) {
      AudioService.success();
      setPhase('correct');
      setResults((r) => [
        ...r,
        { word: current.word, correct: true, attempts: current.attempt + 1, hinted },
      ]);
    } else if (current.attempt + 1 < settings.maxAttempts) {
      AudioService.failure();
      setPhase('wrong');
    } else {
      AudioService.failure();
      setPhase('wrong');
      setResults((r) => [
        ...r,
        { word: current.word, correct: false, attempts: current.attempt + 1, hinted },
      ]);
    }
  }, [answer, current, hinted, phase, settings.maxAttempts]);

  const advance = useCallback(() => {
    if (!current) return;
    const lastAttempt = current.attempt + 1 >= settings.maxAttempts;
    const wasCorrect = phase === 'correct';

    setQueue((q) => {
      const [head, ...rest] = q;
      if (wasCorrect) return rest;
      if (lastAttempt) return rest;
      // Sai nhưng còn lượt: đẩy về cuối hàng đợi để gặp lại trong cùng buổi.
      return [...rest, { ...head, attempt: head.attempt + 1 }];
    });
    setPhase('typing');
    setHinted(false);
  }, [current, phase, settings.maxAttempts]);

  const retry = useCallback(() => {
    if (!current) return;
    setAnswer(blankAnswer(current.word.text));
    setQueue((q) => [{ ...q[0], attempt: q[0].attempt + 1 }, ...q.slice(1)]);
    setPhase('typing');
  }, [current]);

  // Đồng bộ ô nhập khi đổi từ.
  useEffect(() => {
    if (current) setAnswer(blankAnswer(current.word.text));
  }, [current?.word.id, current?.attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!current && results.length) {
      onFinish(results);
    }
  }, [current, onFinish, results]);

  const hint = useCallback(() => {
    if (!current || phase !== 'typing') return;
    const text = current.word.text;
    setHinted(true);
    setAnswer((prev) => {
      const next = [...prev];
      // Mở chữ cái đầu tiên chưa đúng.
      for (let i = 0; i < text.length; i++) {
        if (!/[A-Za-z]/.test(text[i])) continue;
        if (next[i]?.toUpperCase() !== text[i].toUpperCase()) {
          next[i] = text[i].toUpperCase();
          break;
        }
      }
      return next;
    });
  }, [current, phase]);

  const subject = current ? SUBJECTS[current.word.subject] : null;
  const revealed = phase !== 'typing';
  const showPicture = mode === 'picture' || revealed;

  const progressPct = useMemo(() => (total ? (doneCount / total) * 100 : 0), [doneCount, total]);

  if (!current) return null;

  return (
    <div className="screen practice">
      <header className="practice__bar">
        <button className="btn btn--ghost" onClick={onExit}>
          ← Thoát
        </button>
        <div className="progress">
          <div className="progress__fill" style={{ width: `${progressPct}%` }} />
        </div>
        <span className="practice__count">
          {doneCount}/{total}
        </span>
      </header>

      <div className="practice__body">
        {subject && (
          <span className="chip" style={{ background: subject.color }}>
            {subject.icon} {subject.label}
          </span>
        )}

        {showPicture ? (
          <WordImage word={current.word} />
        ) : (
          <div className="listen-card">
            <button
              className={`speaker ${speaking ? 'is-speaking' : ''}`}
              onClick={() => say('word')}
              aria-label="Nghe lại từ"
            >
              🔊
            </button>
            <p className="listen-card__hint">Bấm loa để nghe lại</p>
          </div>
        )}

        <div className="practice__audio">
          <button className="btn btn--tonal" onClick={() => say('word')} disabled={speaking}>
            🔊 Nghe lại
          </button>
          <button className="btn btn--tonal" onClick={() => say('slow')} disabled={speaking}>
            🐢 Đọc chậm
          </button>
          {!revealed && (
            <button className="btn btn--tonal" onClick={() => say('letters')} disabled={speaking}>
              🔤 Đánh vần giúp
            </button>
          )}
        </div>

        <LetterInput
          target={current.word.text}
          value={answer}
          onChange={setAnswer}
          onSubmit={submit}
          disabled={revealed}
          revealed={revealed}
          showKeyboard={settings.onScreenKeyboard}
        />

        {phase === 'typing' && (
          <div className="practice__actions">
            <button className="btn btn--ghost" onClick={hint}>
              💡 Gợi ý
            </button>
            <button className="btn btn--primary" onClick={submit}>
              Kiểm tra
            </button>
          </div>
        )}

        {phase === 'correct' && (
          <div className="feedback feedback--ok">
            <p className="feedback__word">🎉 {current.word.text}</p>
            <p className="feedback__vi">{current.word.vi}</p>
            <button className="btn btn--primary" onClick={advance} autoFocus>
              Từ tiếp theo →
            </button>
          </div>
        )}

        {phase === 'wrong' && (
          <div className="feedback feedback--no">
            <p className="feedback__word">Đáp án: {current.word.text}</p>
            <p className="feedback__vi">{current.word.vi}</p>
            <div className="practice__actions">
              <button className="btn btn--tonal" onClick={() => say('letters')}>
                🔤 Nghe đánh vần
              </button>
              {current.attempt + 1 < settings.maxAttempts ? (
                <button className="btn btn--primary" onClick={retry}>
                  Thử lại
                </button>
              ) : (
                <button className="btn btn--primary" onClick={advance}>
                  Từ tiếp theo →
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
