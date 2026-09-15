import { chromium } from 'playwright';

const SHOT = process.env.SHOT_DIR || '.';
const errs = [];

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()); });

await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
await page.waitForSelector('.home');
console.log('home title:', await page.textContent('.home__head h1'));
console.log('pool text:', await page.textContent('.home .muted'));
await page.screenshot({ path: `${SHOT}/01-home.png`, fullPage: true });

// --- Chế độ nhìn hình (lớp 3) ---
await page.click('text=Bé lớp 3');
await page.click('button.btn--xl');
await page.waitForSelector('.letter-boxes');

// Đọc từ đích từ số ô + đáp án hiển thị sau khi sai cố ý.
const boxes = await page.locator('.letter-box').count();
const gaps = await page.locator('.letter-gap').count();
console.log('picture mode -> letter boxes:', boxes, 'gaps:', gaps);
await page.screenshot({ path: `${SHOT}/02-picture.png`, fullPage: true });

// Gõ sai hoàn toàn để kiểm tra luồng chấm sai.
for (let i = 0; i < boxes; i++) await page.keyboard.press('q');
await page.click('text=Kiểm tra');
await page.waitForSelector('.feedback');
const fb = await page.textContent('.feedback__word');
console.log('after wrong answer ->', fb.trim());
console.log('wrong boxes marked:', await page.locator('.letter-box.is-wrong').count());
await page.screenshot({ path: `${SHOT}/03-wrong.png`, fullPage: true });

// Lấy đáp án đúng rồi thử lại cho đúng.
const answer = fb.replace('Đáp án:', '').trim();
await page.click('text=Thử lại');
await page.waitForSelector('.letter-box.is-active');
for (const ch of answer) if (/[a-zA-Z]/.test(ch)) await page.keyboard.press(ch.toLowerCase());
await page.click('text=Kiểm tra');
await page.waitForSelector('.feedback--ok');
console.log('after correct answer ->', (await page.textContent('.feedback__word')).trim());
console.log('correct boxes:', await page.locator('.letter-box.is-correct').count());
await page.screenshot({ path: `${SHOT}/04-correct.png`, fullPage: true });

// Chạy hết buổi: gõ bừa, rồi dùng đáp án hiện ra để sửa.
async function settle() {
  await page.waitForFunction(
    () => document.querySelector('.feedback') || document.querySelector('.result'),
    null,
    { timeout: 5000 }
  );
}
for (let guard = 0; guard < 120; guard++) {
  if (await page.locator('.result').count()) break;
  if (await page.locator('.feedback--ok').count()) {
    await page.click('text=Từ tiếp theo');
    await page.waitForFunction(() => !document.querySelector('.feedback') || document.querySelector('.result'));
    continue;
  }
  if (await page.locator('.feedback--no').count()) {
    if (await page.locator('text=Thử lại').count()) {
      const ans = (await page.textContent('.feedback__word')).replace('Đáp án:', '').trim();
      await page.click('text=Thử lại');
      await page.waitForSelector('.letter-box.is-active');
      for (const ch of ans) if (/[a-zA-Z]/.test(ch)) await page.keyboard.press(ch.toLowerCase());
      await page.click('text=Kiểm tra');
      await settle();
    } else {
      await page.click('text=Từ tiếp theo');
      await page.waitForFunction(() => !document.querySelector('.feedback') || document.querySelector('.result'));
    }
    continue;
  }
  const n = await page.locator('.letter-box').count();
  if (n === 0) { await page.waitForTimeout(150); continue; } // giữa 2 lần render
  for (let i = 0; i < n; i++) await page.keyboard.press('z');
  await page.click('text=Kiểm tra');
  await settle();
}
await page.waitForSelector('.result', { timeout: 5000 });
console.log('RESULT score:', (await page.textContent('.result__score')).trim());
await page.screenshot({ path: `${SHOT}/05-result.png`, fullPage: true });

// --- Chế độ nghe (lớp 1): hình phải bị giấu ---
await page.click('text=Về trang chủ');
await page.click('text=Bé lớp 1');
await page.click('button.btn--xl');
await page.waitForSelector('.letter-boxes');
console.log('listen mode -> image hidden:', (await page.locator('.word-image').count()) === 0);
console.log('listen mode -> speaker shown:', (await page.locator('.speaker').count()) === 1);
console.log('listen mode -> keyboard keys:', await page.locator('.key').count());
await page.screenshot({ path: `${SHOT}/06-listen.png`, fullPage: true });

// --- Quản lý bộ từ ---
await page.click('text=Thoát');
await page.click('text=Sửa bộ từ');
await page.waitForSelector('.manage__list');
console.log('manage rows:', await page.locator('.manage__row').count());
await page.fill('.manage__filters input', 'boa');
await page.waitForTimeout(200);
console.log('search "boa" ->', await page.textContent('.manage__row .manage__info strong'));
await page.screenshot({ path: `${SHOT}/07-manage.png`, fullPage: true });

// --- Cài đặt ---
await page.click('text=← Về');
await page.click('text=Cài đặt giọng đọc');
await page.waitForSelector('.settings');
await page.screenshot({ path: `${SHOT}/08-settings.png`, fullPage: true });

console.log('\nERRORS:', errs.length ? JSON.stringify(errs, null, 1) : 'none');
await browser.close();
