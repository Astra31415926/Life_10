const SUPA_URL = 'https://iieahzklwngqugkovhrs.supabase.co';
const SUPA_KEY = 'sb_publishable_FHtRNaLBvDgDTSLa_8eQnQ_oPMWCIxF';
const SITE = 'https://www.ornamentcode.com';

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '').replace(/[^0-9a-zA-Z_-]/g,'');
  const secret = req.query && req.query.s === '1';
  let rec = null;
  if(id){
    try{
      const r = await fetch(SUPA_URL+'/rest/v1/bytecodes?id=eq.'+id+'&select=word,title,image_url,mode,layers,lang&limit=1',
        {headers:{apikey:SUPA_KEY, Authorization:'Bearer '+SUPA_KEY}});
      const arr = await r.json();
      rec = Array.isArray(arr) ? arr[0] : null;
    }catch(e){}
  }
  /* сусіди: по 6 орнаментів до і після — щоб Google ходив від картки до картки */
  let near = [];
  if(rec && /^\d+$/.test(id)){
    const q = (f,o) => fetch(SUPA_URL+'/rest/v1/bytecodes?id='+f+'.'+id+'&select=id,word,title&order=id.'+o+'&limit=6',
      {headers:{apikey:SUPA_KEY, Authorization:'Bearer '+SUPA_KEY}}).then(r=>r.json()).catch(()=>[]);
    try{ const [a,b] = await Promise.all([q('lt','desc'),q('gt','asc')]);
      near = [].concat(Array.isArray(b)?b.reverse():[], Array.isArray(a)?a:[]); }catch(e){}
  }
  const short = s => { s = String(s||'').trim(); return [...s].length>42 ? [...s].slice(0,40).join('')+'…' : s; };
  const nearHtml = near.length ? '<h2>Інші орнаменти</h2><nav class="near">'+
    near.map(n => '<a href="/item/'+encodeURIComponent(n.id)+'">'+esc(short(n.title||n.word||('№'+n.id)))+'</a>').join('')+'</nav>' : '';
  const word = rec && (rec.title || rec.word) ? (rec.title || rec.word) : 'Орнамент';
  const showWord = secret ? 'Таємний орнамент' : word;
  /* Тексти для пошуку: заголовок вкладки, опис, підпис картинки */
  const pageTitle = secret ? 'Таємний орнамент — Ornament Code' : 'Орнамент зі словом «'+word+'» — Ornament Code';
  const imgAlt = secret ? 'Таємний орнамент' : 'Орнамент зі словом '+word;
  const desc = secret
    ? 'Усередині цього візерунка сховане послання. Відкрий сканер на ornamentcode.com — і прочитаєш.'
    : 'Орнамент зі словом «'+word+'» — орнаментальний код. Слово записане у візерунку, сканер на сайті ornamentcode.com прочитає його назад. Зроби такий самий зі своїм ім\'ям.';
  const img = rec && rec.image_url ? rec.image_url : SITE+'/og-image.png';
  const url = SITE+'/item/'+encodeURIComponent(id);
  const gallery = SITE+'/gallery.html?id='+encodeURIComponent(id);
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','public, max-age=300');
  res.status(rec?200:404).send(
'<!DOCTYPE html><html lang="uk"><head>'+
'<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
'<title>'+esc(pageTitle)+'</title>'+
'<meta name="description" content="'+esc(desc)+'">'+
'<link rel="canonical" href="'+esc(url)+'">'+
'<meta property="og:type" content="website">'+
'<meta property="og:title" content="'+esc(showWord)+'">'+
'<meta property="og:description" content="'+esc(desc)+'">'+
'<meta property="og:image" content="'+esc(img)+'">'+
'<meta property="og:url" content="'+esc(url)+'">'+
'<meta name="twitter:card" content="summary_large_image">'+
'<meta name="twitter:image" content="'+esc(img)+'">'+
'<style>body{margin:0;background:#0d0a08;color:#ede3d0;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:24px;text-align:center}img{width:min(80vw,420px);aspect-ratio:1;image-rendering:pixelated;border-radius:14px;background:#8a8580}h1{font-family:monospace;font-size:26px;margin:18px 0 6px}p{color:#94836a;margin:0 0 20px;max-width:520px}a{display:inline-block;margin:6px;padding:12px 18px;border-radius:12px;text-decoration:none;font-weight:700;border:1px solid rgba(201,168,118,.5);color:#e8c890}a.solid{background:#c9a876;color:#15100b;border-color:#c9a876}p a.inl{display:inline;margin:0;padding:0;border:0;border-radius:0;font-weight:600;text-decoration:underline}</style>'+
'<style>h2{font-size:17px;margin:34px 0 10px;color:#ede3d0}.near{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;max-width:620px}.near a{margin:0;padding:8px 12px;font-weight:500;font-size:14px}.links{margin-top:22px}.links a{margin:0;padding:0;border:0}</style>'+
'</head><body>'+
(img?'<img src="'+esc(img)+'" alt="'+esc(imgAlt)+'">':'')+
'<h1>'+esc(showWord)+'</h1>'+
'<p>'+esc(desc)+'</p>'+
'<p>Кожна клітинка орнаменту — один біт тексту, тому візерунок можна прочитати сканером на сайті Ornament Code. Ви можете <a class="inl" href="'+SITE+'/index.html">створити свій орнамент</a> з будь-яким словом.</p>'+
'<a class="solid" href="'+esc(gallery)+'">Відкрити в галереї</a>'+
'<a href="'+esc(secret?SITE+'/index.html':SITE+'/?w='+encodeURIComponent(word))+'">Створити свій</a>'+
nearHtml+
'<p class="links"><a class="inl" href="/imia-v-ornamenti.html">Твоє ім\'я в орнаменті</a> · <a class="inl" href="/ornaments">Усі орнаменти</a> · <a class="inl" href="/gallery.html">Галерея</a></p>'+
'</body></html>');
};
