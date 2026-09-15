import React, { useEffect, useState } from 'react';
import { renderIllustration } from '../data/illustrations';
import { ImageStore } from '../services/WordStore';

/**
 * Hình của một từ, theo thứ tự ưu tiên:
 *   1. ảnh người dùng tự tải lên (IndexedDB)
 *   2. hình SVG tự vẽ (cho khái niệm Toán / Khoa học)
 *   3. emoji cỡ lớn
 *   4. thẻ nghĩa tiếng Việt (cho từ trừu tượng không vẽ được)
 */
export default function WordImage({ word, size = 'large' }) {
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    let revoked = false;
    let url = null;
    ImageStore.get(word.id).then((blob) => {
      if (revoked || !blob) return;
      url = URL.createObjectURL(blob);
      setBlobUrl(url);
    });
    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
      setBlobUrl(null);
    };
  }, [word.id]);

  const cls = `word-image word-image--${size}`;

  if (blobUrl) {
    return (
      <div className={cls}>
        <img src={blobUrl} alt="" />
      </div>
    );
  }

  const art = word.art ? renderIllustration(word.art) : null;
  if (art) {
    return <div className={cls} dangerouslySetInnerHTML={{ __html: art }} />;
  }

  if (word.emoji) {
    return (
      <div className={cls}>
        <span className="word-image__emoji" role="img" aria-hidden="true">
          {word.emoji}
        </span>
      </div>
    );
  }

  return (
    <div className={`${cls} word-image--meaning`}>
      <span className="word-image__meaning">{word.vi || '???'}</span>
    </div>
  );
}
