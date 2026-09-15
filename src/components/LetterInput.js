import React, { useCallback, useEffect, useMemo } from 'react';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Vị trí nào là chữ cái trẻ phải gõ; dấu cách và gạch nối được điền sẵn. */
export function editableSlots(target) {
  return target.split('').map((ch) => /[A-Za-z]/.test(ch));
}

/** Khởi tạo mảng đáp án: ô chữ cái để trống, ô dấu cách/gạch nối điền sẵn. */
export function blankAnswer(target) {
  return target.split('').map((ch) => (/[A-Za-z]/.test(ch) ? '' : ch));
}

/**
 * Dãy ô nhập từng chữ cái.
 *
 * Số ô = đúng độ dài từ, giống lúc thi phải đánh vần đủ chữ. Dấu cách và gạch
 * nối (ví dụ "boa constrictor", "human-made") hiện sẵn để trẻ không phải đoán.
 *
 * Vị trí con trỏ được SUY RA từ nội dung đã gõ chứ không giữ trong ref: khi trẻ
 * bấm "Thử lại" trên cùng một từ, ô nhập được xoá sạch và con trỏ phải tự quay
 * về đầu — giữ trong ref thì nó kẹt ở cuối và bé gõ không vào được.
 */
export default function LetterInput({
  target,
  value,
  onChange,
  onSubmit,
  disabled,
  revealed,
  showKeyboard,
}) {
  const slots = useMemo(() => editableSlots(target), [target]);

  /** Ô trống đầu tiên của một mảng đáp án; slots.length nghĩa là đã điền hết. */
  const cursorOf = useCallback(
    (arr) => {
      for (let i = 0; i < slots.length; i++) if (slots[i] && !arr[i]) return i;
      return slots.length;
    },
    [slots]
  );

  /** Ô đã điền cuối cùng, dùng cho phím xoá. */
  const lastFilledOf = useCallback(
    (arr) => {
      for (let i = slots.length - 1; i >= 0; i--) if (slots[i] && arr[i]) return i;
      return -1;
    },
    [slots]
  );

  const cursor = cursorOf(value);

  // Mọi thao tác dùng cập nhật dạng hàm: gõ nhanh thì nhiều sự kiện phím có thể
  // xảy ra trước khi React re-render, đọc `value` từ closure sẽ khiến chữ sau
  // ghi đè chữ trước và trẻ bị mất chữ.
  const typeLetter = useCallback(
    (letter) => {
      if (disabled) return;
      onChange((prev) => {
        const at = cursorOf(prev);
        if (at >= slots.length) return prev;
        const next = [...prev];
        next[at] = letter.toUpperCase();
        return next;
      });
    },
    [cursorOf, disabled, onChange, slots.length]
  );

  const backspace = useCallback(() => {
    if (disabled) return;
    onChange((prev) => {
      const at = lastFilledOf(prev);
      if (at === -1) return prev;
      const next = [...prev];
      next[at] = '';
      return next;
    });
  }, [disabled, lastFilledOf, onChange]);

  const clear = useCallback(() => {
    if (disabled) return;
    onChange((prev) => prev.map((ch, i) => (slots[i] ? '' : ch)));
  }, [disabled, onChange, slots]);

  useEffect(() => {
    const onKey = (e) => {
      if (disabled) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        onSubmit();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        typeLetter(e.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, disabled, onSubmit, typeLetter]);

  return (
    <div className="letter-input">
      <div className="letter-boxes">
        {target.split('').map((ch, i) => {
          if (!slots[i]) {
            return (
              <span key={i} className="letter-gap" aria-hidden="true">
                {ch === '-' ? '-' : ''}
              </span>
            );
          }
          const typed = value[i] || '';
          let state = '';
          if (revealed) {
            state = typed.toUpperCase() === ch.toUpperCase() ? 'is-correct' : 'is-wrong';
          } else if (!disabled && i === cursor) {
            state = 'is-active';
          }
          return (
            <span key={i} className={`letter-box ${state}`}>
              <span className="letter-box__char">{typed}</span>
              {revealed && typed.toUpperCase() !== ch.toUpperCase() && (
                <span className="letter-box__answer">{ch.toUpperCase()}</span>
              )}
            </span>
          );
        })}
      </div>

      {showKeyboard && !disabled && (
        <div className="keyboard">
          {ALPHABET.map((k) => (
            <button
              key={k}
              type="button"
              className="key"
              onClick={() => typeLetter(k)}
              tabIndex={-1}
            >
              {k}
            </button>
          ))}
          <button type="button" className="key key--wide" onClick={backspace} tabIndex={-1}>
            ⌫ Xoá
          </button>
          <button type="button" className="key key--wide" onClick={clear} tabIndex={-1}>
            Xoá hết
          </button>
        </div>
      )}
    </div>
  );
}
