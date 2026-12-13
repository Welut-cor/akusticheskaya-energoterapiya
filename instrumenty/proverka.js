// Проверка страницы снимками: node instrumenty/proverka.js [папка для снимков] [ширины через запятую]
// Перед запуском - локальный сервер в корне сайта: python -m http.server 8766 --bind 127.0.0.1
const { chromium } = require('C:/Users/emill/Desktop/Clode projects/.claude/mcp/playwright/node_modules/playwright-core');
const fs = require('fs');
const OUT = process.argv[2] || __dirname + '/../_Архив/snimki';
const SHIR = (process.argv[3] || '390,768,1440').split(',').map(Number);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ channel: 'msedge', headless: true });
  for (const w of SHIR) {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 } });
    const page = await ctx.newPage();
    const osh = [];
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') osh.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', e => osh.push('pageerror: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) osh.push(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:8766/index.html', { waitUntil: 'networkidle' });
    await page.screenshot({ path: `${OUT}/ekran_${w}.png` });          // первый экран как его видит посетитель
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 300) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(1000);
    await page.evaluate(() => scrollTo(0, 0));
    const d = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth, sw = document.documentElement.scrollWidth;
      const nevidny = [...document.querySelectorAll('[data-poyav]')].filter(e => !e.classList.contains('vidno')).length;
      return { vw, sw, nevidny, shrift: document.fonts.check('18px Noah'), vys: document.documentElement.scrollHeight };
    });
    await page.screenshot({ path: `${OUT}/stranica_${w}.png`, fullPage: true });
    // окно записи
    await page.click('.geroj__knopka');
    await page.waitForTimeout(500);
    const okno = await page.evaluate(() => document.getElementById('zapis').open);
    await page.screenshot({ path: `${OUT}/okno_${w}.png` });
    await page.keyboard.press('Escape');
    // видео: нажать «пуск» и проверить, что пошло
    await page.evaluate(() => document.querySelector('.video').scrollIntoView({ block: 'center' }));
    await page.click('.video__pusk');
    await page.waitForTimeout(1500);
    const video = await page.evaluate(() => { const v = document.querySelector('.video video'); return { t: +v.currentTime.toFixed(2), paused: v.paused, w: v.videoWidth, h: v.videoHeight }; });
    const ploho = d.sw > d.vw || osh.length || !d.shrift || d.nevidny || !okno || !(video.t > 0);
    console.log(`${ploho ? '!!' : 'ok'} ${w}: высота ${d.vys}, ширина ${d.sw}/${d.vw}, шрифт ${d.shrift}, скрытых блоков ${d.nevidny}, окно ${okno}, видео ${JSON.stringify(video)}` +
      (osh.length ? '\n   ошибки: ' + osh.join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
})();
