/* УСІ ОРНАМЕНТИ СПИСКОМ — /ornaments (правило у vercel.json).
   Звичайна сторінка з посиланнями на кожен опублікований орнамент /item/<номер>.
   Потрібна пошуковикам: так Google бачить шлях до кожної картки,
   а не лише рядок у карті сайту. Будується на сервері, без JavaScript. */
const SUPA_URL = 'https://iieahzklwngqugkovhrs.supabase.co';
const SUPA_KEY = 'sb_publishable_FHtRNaLBvDgDTSLa_8eQnQ_oPMWCIxF';
const SITE = 'https://www.ornamentcode.com';

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
const short = s => { s = String(s||'').replace(/\s+/g,' ').trim(); return [...s].length>60 ? [...s].slice(0,58).join('')+'…' : s; };

module.exports = async (req, res) => {
  const rows = [];
  for (let from = 0; from < 20000; from += 1000) {
    let part = [];
    try {
      const r = await fetch(SUPA_URL + '/rest/v1/bytecodes?select=id,word,title&order=id.desc',
        { headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, Range: from + '-' + (from + 999) } });
      part = await r.json();
    } catch (e) { part = []; }
    if (!Array.isArray(part) || !part.length) break;
    rows.push(...part);
    if (part.length < 1000) break;
  }
  const items = rows.map(r =>
    '<li><a href="/item/' + encodeURIComponent(r.id) + '">' + esc(short(r.title || r.word || ('№' + r.id))) + '</a></li>').join('');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.status(200).send(
'<!DOCTYPE html><html lang="uk"><head><meta charset="UTF-8">' +
'<meta name="viewport" content="width=device-width, initial-scale=1">' +
'<title>Усі орнаменти зі словами та іменами · Ornament Code</title>' +
'<meta name="description" content="Список усіх опублікованих орнаментальних кодів: імена, слова й послання, записані симетричним орнаментом. Кожен можна прочитати сканером на ornamentcode.com.">' +
'<link rel="canonical" href="' + SITE + '/ornaments">' +
'<link rel="icon" href="/favicon.ico" sizes="any">' +
'<style>body{margin:0;background:#f3eee4;color:#1c1712;font-family:system-ui,-apple-system,sans-serif;line-height:1.5}' +
'main{max-width:900px;margin:0 auto;padding:28px 18px 60px}h1{font-size:clamp(26px,6vw,40px);margin:6px 0 10px}' +
'p{color:#4a3f33;max-width:640px}.top a,.cta a{color:#7a4a12;font-weight:600}' +
'ul{list-style:none;padding:0;margin:24px 0;display:flex;flex-wrap:wrap;gap:8px}' +
'li a{display:block;padding:9px 13px;border:1px solid #cdbfa8;border-radius:10px;background:#fffdf8;color:#1c1712;text-decoration:none;font-size:15px}' +
'li a:hover{border-color:#7a4a12}.cta{margin-top:10px}</style>' +
'</head><body><main>' +
'<p class="top"><a href="/">Ornament Code</a> · <a href="/gallery.html">Галерея</a> · <a href="/imia-v-ornamenti.html">Ім\'я в орнаменті</a></p>' +
'<h1>Усі орнаменти</h1>' +
'<p>Тут ' + rows.length + ' орнаментальних кодів, які люди опублікували в галереї. У кожному візерунку записане слово, ім\'я чи послання — сканер на сайті прочитає його назад.</p>' +
'<p class="cta"><a href="/?utm_source=ornaments_list">Створити свій орнамент →</a></p>' +
'<ul>' + items + '</ul>' +
'</main></body></html>');
};
