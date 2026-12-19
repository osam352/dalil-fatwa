/* دليل الفتوى — الواجهة والمسارات */
(function (global) {
  'use strict';
  var DF = global.DF, S = global.MuftiSearch;
  var view = document.getElementById('view');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(m) {
    var t = document.getElementById('toast');
    t.textContent = m; t.hidden = false;
    clearTimeout(t._t); t._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function go(hash) { location.hash = hash; }
  function qs(name) { return new URLSearchParams((location.hash.split('?')[1] || '')).get(name) || ''; }

  function miniCard(d) {
    return '<a class="mini" href="#/fatwa/' + esc(d.num) + '">' +
      '<div class="mini-top"><span class="ref">فتوى ' + esc(d.num) + '</span><span class="mini-cat">' + esc(d.group) + '</span></div>' +
      '<div class="mini-title">' + esc(d.title) + '</div>' +
      '<div class="mini-sum">' + esc((d.sum || '').slice(0, 130)) + (d.sum && d.sum.length > 130 ? '…' : '') + '</div></a>';
  }
  function verseBlock(d) {
    if (!d.v || !d.v.length) return '';
    return '<div class="ev"><div class="ev-h">أدلة قرآنية ذكرتها الفتوى</div>' + d.v.map(function (v) {
      return '<div class="ev-v"><div class="ev-ref">سورة ' + esc(DF.surahs[v[0]] || v[0]) + ':' + esc(v[1]) +
        ' <a href="https://quran.com/' + v[0] + '/' + v[1] + '" target="_blank" rel="noopener">↗</a></div>' +
        '<div class="verse">' + esc(v[2]) + '</div></div>';
    }).join('') + '</div>';
  }
  function textCard(d) {
    if (d.k === 'q') {
      return '<article class="card"><div class="card-top"><span class="badge q">القرآن الكريم</span>' +
        '<span class="ref">سورة ' + esc(DF.surahs[d.s] || d.s) + ' · آية ' + d.a + '</span></div>' +
        '<p class="verse">' + esc(d.t) + '</p>' +
        (d.x ? '<details class="tafsir"><summary>التفسير الميسر</summary><p>' + esc(d.x) + '</p></details>' : '') +
        '<div class="card-foot"><span>نص الآية كما هو</span><a href="https://quran.com/' + d.s + '/' + d.a + '" target="_blank" rel="noopener">افتح المصدر ↗</a></div></article>';
    }
    var name = d.k === 'b' ? 'صحيح البخاري' : 'صحيح مسلم';
    var site = d.k === 'b' ? 'bukhari' : 'muslim';
    return '<article class="card"><div class="card-top"><span class="badge ' + d.k + '">' + name + '</span>' +
      '<span class="ref">حديث ' + d.n + (d.book ? ' · ' + d.book : '') + '</span></div>' +
      '<p class="hadith clamp" data-hadith>' + esc(d.t) + '</p>' +
      '<button class="more" data-more>اقرأ الحديث كامل</button>' +
      '<div class="card-foot"><span>لفظ الحديث كما هو</span><a href="https://sunnah.com/' + site + ':' + d.n + '" target="_blank" rel="noopener">افتح المصدر ↗</a></div></article>';
  }
  function iftaCard() {
    return '<div class="ifta"><h4>مالقيتش فتوى في دار الإفتاء بالموضوع ده</h4>' +
      '<p class="small">ده مش حكم — معناه إن الموضوع مش موجود في الفتاوى اللي عند التطبيق. اسأل أهل العلم:</p>' +
      '<div class="row"><a href="tel:107">اتصل بـ 107</a>' +
      '<a href="https://www.dar-alifta.org/ar/fatwaresearch/index/%D9%81%D8%AA%D8%A7%D9%88%D9%8A-%D8%A8%D8%AD%D8%AB%D9%8A%D8%A9" target="_blank" rel="noopener">بحث في موقع الدار</a>' +
      '<a href="mailto:ask@dar-alifta.org">ask@dar-alifta.org</a></div></div>';
  }

  function home() {
    var counts = DF.counts();
    var latest = DF.latest(6);
    var most = DF.mostRead(4);
    return '<section class="hero">' +
      '<h1 class="h1">موسوعة الفتاوى الموثّقة</h1>' +
      '<p class="lead">ابحث في ' + DF.docs.length + ' فتوى منشورة على موقع دار الإفتاء المصرية، واقرأ نص الفتوى كما هو مع رقمها وتاريخها ورابطها الرسمي.</p>' +
      '<form class="searchbar" id="homeSearch"><input id="q" type="search" placeholder="اكتب سؤالك… مثال: حكم صلاة الجماعة" autocomplete="off"><button type="submit">بحث</button></form>' +
      '<a class="assist-btn" href="#/assistant">🤖 اسأل المساعد الذكي</a></section>' +
      '<section><div class="sec-h"><span>موسم ' + esc(DF.season().name) + '</span><a href="#/season">الكل</a></div>' +
      '<p class="small" style="margin:-4px 0 8px">' + esc(DF.season().desc) + '</p>' +
      '<div class="grid2">' + DF.seasonFatwas(4).map(miniCard).join('') + '</div></section>' +
      '<section><a class="assist-btn atiya-btn" href="#/atiya">📖 مقتطفات من فتاوى الشيخ عطية صقر</a></section>' +
      '<section><div class="sec-h"><span>أحدث الفتاوى</span><a href="#/cat/الكل">الكل</a></div><div class="grid2">' + latest.map(miniCard).join('') + '</div></section>' +
      (most.length ? '<section><div class="sec-h"><span>أكثر الفتاوى قراءة عندك</span></div><div class="grid2">' + most.map(miniCard).join('') + '</div></section>' : '') +
      '<section><div class="sec-h"><span>التصنيفات</span></div><div class="cats">' +
      DF.GROUPS.map(function (g) {
        return '<a class="cat" href="#/cat/' + encodeURIComponent(g.name) + '"><span class="cat-ic">' + g.icon + '</span><span class="cat-n">' + esc(g.name) + '</span><span class="cat-c">' + (counts[g.name] || 0) + '</span></a>';
      }).join('') +
      '<a class="cat" href="#/cat/' + encodeURIComponent('مواضيع أخرى') + '"><span class="cat-ic">📚</span><span class="cat-n">مواضيع أخرى</span><span class="cat-c">' + (counts['مواضيع أخرى'] || 0) + '</span></a>' +
      '</div></section>' +
      '<section><div class="sec-h"><span>المصادر والجهات العلمية</span></div><div class="card src">' +
      '<div class="src-row"><b>دار الإفتاء المصرية</b><span>الفتاوى المنشورة على الموقع الرسمي</span><a href="https://www.dar-alifta.org/ar" target="_blank" rel="noopener">dar-alifta.org ↗</a></div>' +
      '<div class="src-row"><b>القرآن الكريم</b><span>الرسم العثماني والتفسير الميسر</span><a href="https://quran.com" target="_blank" rel="noopener">quran.com ↗</a></div>' +
      '<div class="src-row"><b>الصحيحان</b><span>صحيح البخاري وصحيح مسلم بترقيم sunnah.com</span><a href="https://sunnah.com" target="_blank" rel="noopener">sunnah.com ↗</a></div>' +
      '</div></section>' +
      '<div class="note"><b>الموقع مش بيفتّي.</b> بيعرض فتاوى منشورة بنصها، والنصوص الشرعية بتظهر كأدلة زي ما الفتوى ذكرتها. الحكم في حالتك بالتحديد محتاج عالم: دار الإفتاء <b>107</b>.</div>';
  }

  function searchPage(q) {
    if (!q) { go('#/'); return ''; }
    DF.noteSearch(q);
    var res = DF.search(q, 60);
    var html = '<a class="back" href="#/">‹ الرئيسية</a>' +
      '<form class="searchbar small" id="homeSearch"><input id="q" type="search" value="' + esc(q) + '" autocomplete="off"><button type="submit">بحث</button></form>';
    if (res.hits.length && !res.weak) {
      html += '<p class="count">' + res.hits.length + ' نتيجة لـ «' + esc(q) + '»</p><div class="grid2">' +
        res.hits.slice(0, 24).map(function (h) { return miniCard(h.doc); }).join('') + '</div>';
    } else {
      var tr = DF.searchTexts(q, 30);
      html += '<div class="empty"><div class="big">🔎</div><h3>مالقيتش فتوى بالموضوع ده</h3><p>جرّب كلمات تانية، أو اسأل المساعد الذكي.</p></div>';
      if (tr.hits.length) {
        html += '<div class="section-title">نصوص ليها صلة بالسؤال</div><div class="note">دي نصوص ليها صلة بالسؤال، والحكم فيها يحتاج فتوى من أهل العلم.</div>' +
          tr.hits.slice(0, 4).map(function (h) { return textCard(h.doc); }).join('');
      }
      html += iftaCard();
      if (res.hits && res.hits.length) {
        html += '<details class="tafsir" style="margin-top:14px"><summary>شوف أقرب فتاوى (' + Math.min(3, res.hits.length) + ')</summary>' +
          res.hits.slice(0, 3).map(function (h) { return miniCard(h.doc); }).join('') + '</details>';
      }
    }
    return html;
  }

  function seasonPage() {
    var s2 = DF.season(), list = DF.seasonFatwas(60);
    return '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">موسم ' + esc(s2.name) + '</h1>' +
      '<p class="count">' + esc(s2.desc) + ' · ' + list.length + ' فتوى</p>' +
      (list.length ? '<div class="grid2">' + list.map(miniCard).join('') + '</div>' : '<div class="empty"><div class="big">📅</div><h3>مفيش فتاوى في الموسم ده لسه</h3></div>');
  }

  function atiyaShell() {
    return '<a class="back" href="#/">‹ الرئيسية</a>' +
      '<h1 class="h2">مقتطفات من فتاوى الشيخ عطية صقر</h1>' +
      '<p class="count">توفي سنة ٢٠٠٦م — وكان رئيسًا للجنة الفتوى بالأزهر</p>' +
      '<p class="small">مقتطف قصير من كلامه، والنص الكامل على المصدر. المقتطفات من أول المجلد الأول (باب الطهارة) المتاح على «جامع الكتب الإسلامية».</p>' +
      '<div id="atiyaList"><div class="empty"><div class="big">⏳</div><h3>بنجهّز المقتطفات…</h3></div></div>';
  }

  async function fillAtiya() {
    var box = document.getElementById('atiyaList');
    if (!box) return;
    try {
      var j = await DF.loadAtiya();
      box.innerHTML = j.items.map(function (x) {
        var ref = '«' + j.book + '»، ج' + (j.vol || 1) + ' ص' + x.p;
        return '<article class="card atiya">' +
          '<h3 class="at-q">' + esc(x.t) + '</h3>' +
          '<p class="at-ex">' + esc(x.ex) + '</p>' +
          '<div class="at-src"><b>' + esc(j.author) + '</b> — ' + esc(ref) +
          '<a href="' + esc(j.base + x.p) + '" target="_blank" rel="noopener">الصفحة على ' + esc(j.src) + ' ↗</a></div>' +
          '</article>';
      }).join('') +
        '<p class="small">دي مقتطفات قصيرة للاستشهاد، مش بديل عن قراءة الفتوى كاملة من المصدر.</p>';
    } catch (e) {
      box.innerHTML = '<div class="empty"><div class="big">⚠️</div><h3>مش قادر أحمّل المقتطفات</h3><p class="small">اتأكد من الاتصال بالإنترنت وجرّب تاني.</p></div>';
    }
  }

  function categoryPage(name) {
    var list = name === 'الكل' ? DF.docs.slice().sort(function (a, b) { return b.num - a.num; }) : DF.byGroup(name);
    var html = '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">' + esc(name) + '</h1><p class="count">' + list.length + ' فتوى</p>';
    if (!list.length) return html + '<div class="empty"><div class="big">📚</div><h3>مفيش فتاوى في التصنيف ده لسه</h3></div>';
    html += '<div class="grid2">' + list.slice(0, 60).map(miniCard).join('') + '</div>';
    if (list.length > 60) html += '<p class="small">بيتم عرض أول ٦٠ فتوى — استخدم البحث لباقي الفتاوى.</p>';
    return html;
  }

  function fatwaPage(num) {
    var d = DF.byId.get(num);
    if (!d) return '<a class="back" href="#/">‹ الرئيسية</a><div class="empty"><div class="big">⚠️</div><h3>الفتوى مش موجودة</h3></div>';
    DF.noteRead(num);
    var fav = DF.favs.has(num);
    var rel = DF.related(d, 4);
    return '<a class="back" href="#/">‹ الرئيسية</a><article class="card">' +
      '<div class="card-top"><span class="badge f">دار الإفتاء المصرية</span><span class="ref">فتوى رقم ' + esc(d.num) + ' · ' + esc(d.date) + '</span></div>' +
      '<h1 class="f-title">' + esc(d.title) + '</h1>' +
      (d.sum ? '<div class="sum"><div class="sum-h">الخلاصة</div><p>' + esc(d.sum) + '</p><div class="sum-note">ملخص من نص الفتوى — راجع النص الكامل</div></div>' : '') +
      (d.q ? '<div class="f-sec"><span class="f-lab">السؤال</span><p class="f-q">' + esc(d.q) + '</p></div>' : '') +
      '<div class="f-sec"><span class="f-lab">الجواب</span><p class="f-a">' + esc(d.a) + '</p></div>' +
      (d.d ? '<details class="tafsir"><summary>التفاصيل الكاملة اللي في الفتوى</summary><p class="f-a">' + esc(d.d) + '</p></details>' : '') +
      verseBlock(d) +
      '<div class="meta">' + (d.mufti ? '<div><span>الجهة/المفتي:</span> ' + esc(d.mufti) + '</div>' : '') +
      '<div><span>التصنيف:</span> ' + esc(d.cat) + '</div>' +
      '<div><span>المصدر:</span> <a href="' + esc(d.url) + '" target="_blank" rel="noopener">صفحة الفتوى على موقع دار الإفتاء ↗</a></div></div>' +
      '<div class="actions"><button class="act" data-fav="' + esc(d.num) + '">' + (fav ? '★ محفوظة' : '☆ حفظ') + '</button>' +
      '<button class="act" data-share="' + esc(d.num) + '">↗ مشاركة</button>' +
      '<button class="act" data-img="' + esc(d.num) + '">🖼 صورة</button>' +
      '<a class="act" href="' + esc(d.url) + '" target="_blank" rel="noopener">المصدر الأصلي</a></div></article>' +
      (rel.length ? '<section><div class="sec-h"><span>فتاوى في نفس الموضوع</span></div><div class="grid2">' + rel.map(miniCard).join('') + '</div></section>' : '');
  }

  function favPage() {
    var list = Array.from(DF.favs).map(function (n) { return DF.byId.get(n); }).filter(Boolean);
    var html = '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">المحفوظات</h1>';
    if (!list.length) return html + '<div class="empty"><div class="big">☆</div><h3>مفيش فتاوى محفوظة</h3><p>اضغط «حفظ» في أي فتوى وهتلاقيها هنا.</p></div>';
    return html + '<div class="grid2">' + list.map(miniCard).join('') + '</div>';
  }

  function msgHtml(m) {
    if (m.role === 'user') return '<div class="msg user">' + esc(m.text) + '</div>';
    return '<div class="msg bot">' + m.html + '</div>';
  }
  function assistantPage() {
    var hist = DF.chat || (DF.chat = []);
    return '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">المساعد الذكي</h1>' +
      '<div class="note">المساعد بيدوّر في نفس الفتاوى الموثقة ويجيب من نصوصها. أي ملخص بيكتبه بيتعلّم عليه «ملخص بالذكاء الاصطناعي» — والفتاوى الأصلية معروضة تحته.</div>' +
      '<div id="chat" class="chat">' + (hist.length ? hist.map(msgHtml).join('') : '<div class="msg bot">اسألني أي سؤال، وأنا هدوّر لك في الفتاوى وأجيب لك النصوص وأرقامها.</div>') + '</div>' +
      '<form id="chatForm" class="chatbar"><input id="chatInput" type="text" placeholder="اكتب سؤالك…" autocomplete="off"><button type="submit">إرسال</button></form>' +
      (DF.key() ? '' : '<p class="small">المساعد شغال بالبحث المباشر. لو ضفت مفتاح Google AI Studio من <a href="#/settings">الإعدادات</a>، هيقدر يلخص لك الفتاوى بكلامه (مع تعليم الملخص).</p>');
  }

  function settingsPage() {
    return '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">الإعدادات</h1>' +
      '<div class="set-h">مفتاح Google AI Studio (اختياري)</div>' +
      '<p class="small">بالمفتاح، المساعد الذكي يقدر يلخص الفتاوى بكلامه (مع تعليم واضح). المفتاح بيتخزن على جهازك انت بس ومش بيتبعت لحد. اعمل مفتاح مجاني من <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>.</p>' +
      '<label class="field"><span>المفتاح</span><input type="password" id="keyInput" placeholder="AIza..." value="' + esc(DF.key()) + '" dir="ltr"></label>' +
      '<div class="row2"><button class="btn" id="saveKey" style="flex:0 0 auto">حفظ</button><button class="btn sec" id="clearKey" style="flex:0 0 auto">مسح</button></div>' +
      '<label class="switch"><input type="checkbox" id="smartToggle"' + (DF.smart() ? ' checked' : '') + '> استخدام المساعد الذكي</label>' +
      '<div class="set-h">البيانات</div><p class="small">' + DF.docs.length + ' فتوى + ' + DF.texts.length + ' نص شرعي محمّلين على جهازك.</p>' +
      '<div class="row2"><button class="btn sec" id="clearCache">إعادة تحميل البيانات</button></div>' +
      '<div class="set-h">عن الموقع</div>' +
      '<p class="small">كل فتوى منقولة بنصها من صفحتها الرسمية على dar-alifta.org، مع رقمها وتاريخها ورابطها. الموقع مجاني بالكامل ومفيهوش إعلانات ولا خدمات مدفوعة، ومش بيفتّي ولا بيألف حكمًا.</p>';
  }

  function adminPage() {
    if (!DF.drafts) DF.drafts = JSON.parse(localStorage.getItem('df.drafts') || '[]');
    var stats = Object.keys(DF.searches).map(function (k) { return { q: k, n: DF.searches[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 10);
    return '<a class="back" href="#/">‹ الرئيسية</a><h1 class="h2">لوحة الإدارة</h1>' +
      '<div class="note"><b>مهم:</b> الموقع مستضاف كصفحات ثابتة (GitHub Pages) ومفيش سيرفر ولا قاعدة بيانات. فالإدارة هنا <b>محلية على جهازك</b>: تضيف مسودات وتصدّرها JSON، والنشر الفعلي محتاج سيرفر أو رفع الملف للريبو.</div>' +
      '<div class="set-h">إحصائيات محلية</div>' +
      '<p class="small">فتاوى: ' + DF.docs.length + ' · نصوص: ' + DF.texts.length + ' · محفوظات: ' + DF.favs.size + ' · عمليات بحث: ' + Object.keys(DF.searches).length + '</p>' +
      (stats.length ? '<div class="card"><div class="set-h" style="margin-top:0">أكثر عمليات البحث</div>' + stats.map(function (s) { return '<div class="stat-row"><span>' + esc(s.q) + '</span><b>' + s.n + '</b></div>'; }).join('') + '</div>' : '') +
      '<div class="set-h">مسودات (محلية)</div>' +
      '<form id="draftForm" class="card">' +
      '<label class="field"><span>العنوان</span><input id="dTitle" type="text"></label>' +
      '<label class="field"><span>السؤال</span><input id="dQ" type="text"></label>' +
      '<label class="field"><span>الجواب</span><textarea id="dA" rows="3" class="ta"></textarea></label>' +
      '<label class="field"><span>رابط المصدر</span><input id="dUrl" type="url" dir="ltr" placeholder="https://"></label>' +
      '<div class="row2"><button class="btn" type="submit" style="flex:0 0 auto">إضافة مسودة</button><button class="btn sec" id="exportDrafts" type="button" style="flex:0 0 auto">تصدير JSON</button></div></form>' +
      (DF.drafts.length ? DF.drafts.map(function (d, i) {
        return '<div class="card draft"><b>' + esc(d.title) + '</b><div class="small">' + esc(d.url) + '</div><button class="more" data-deldraft="' + i + '">حذف</button></div>';
      }).join('') : '<p class="small">مفيش مسودات.</p>');
  }

  /* ---------- مشاركة كصورة ---------- */
  function wrapLines(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard(d) {
    var W = 1080, M = 70, FONT = '"Tajawal", "Noto Naskh Arabic", sans-serif';
    var tmp = document.createElement('canvas').getContext('2d');
    tmp.direction = 'rtl'; tmp.textAlign = 'right';

    tmp.font = '700 46px ' + FONT;
    var titleLines = wrapLines(tmp, d.title, W - 2 * M).slice(0, 3);
    var sumLines = [];
    if (d.sum) { tmp.font = '400 34px ' + FONT; sumLines = wrapLines(tmp, d.sum, W - 2 * M - 60).slice(0, 9); }

    var titleH = titleLines.length * 62;
    var sumH = sumLines.length ? 56 + 46 + sumLines.length * 52 + 30 : 0;
    var contentBottom = 300 + titleH + 50 + sumH + 60;
    var H = Math.max(1080, contentBottom + 250);

    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    ctx.direction = 'rtl'; ctx.textAlign = 'right';

    ctx.fillStyle = '#fbf8f1'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0d4f3c'; ctx.fillRect(0, 0, W, 200);
    ctx.fillStyle = '#b8912f'; ctx.fillRect(0, 200, W, 8);

    ctx.beginPath(); ctx.arc(W - 110, 100, 52, 0, Math.PI * 2); ctx.fillStyle = '#f6e6b8'; ctx.fill();
    ctx.beginPath(); ctx.arc(W - 130, 84, 50, 0, Math.PI * 2); ctx.fillStyle = '#0d4f3c'; ctx.fill();

    ctx.fillStyle = '#ffffff'; ctx.font = '700 50px ' + FONT;
    ctx.fillText('دليل الفتوى', W - 190, 92);
    ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.font = '400 26px ' + FONT;
    ctx.fillText('فتاوى دار الإفتاء المصرية بنصها', W - 190, 140);

    var y = 300;
    ctx.fillStyle = '#0d4f3c'; ctx.font = '700 46px ' + FONT;
    titleLines.forEach(function (l) { ctx.fillText(l, W - M, y); y += 62; });

    y += 4;
    ctx.fillStyle = '#8a6d1f'; ctx.font = '700 26px ' + FONT;
    ctx.fillText('فتوى رقم ' + d.num + ' · ' + (d.date || ''), W - M, y);
    y += 40;

    if (sumLines.length) {
      ctx.fillStyle = '#f3eee0'; roundRect(ctx, M, y, W - 2 * M, sumH, 24); ctx.fill();
      var sy = y + 56;
      ctx.fillStyle = '#b8912f'; ctx.font = '700 24px ' + FONT;
      ctx.fillText('الخلاصة', W - M - 30, sy); sy += 46;
      ctx.fillStyle = '#22302a'; ctx.font = '400 34px ' + FONT;
      sumLines.forEach(function (l) { ctx.fillText(l, W - M - 30, sy); sy += 52; });
      y += sumH + 46;
    }

    ctx.fillStyle = '#5c6a63'; ctx.font = '400 25px ' + FONT;
    wrapLines(ctx, 'ملخص من نص الفتوى — راجع النص الكامل على موقع دار الإفتاء', W - 2 * M)
      .slice(0, 2).forEach(function (l) { ctx.fillText(l, W - M, y); y += 36; });

    ctx.fillStyle = '#e6e0d2'; ctx.fillRect(M, H - 190, W - 2 * M, 2);
    ctx.fillStyle = '#0d4f3c'; ctx.font = '700 30px ' + FONT;
    ctx.fillText('المصدر: دار الإفتاء المصرية', W - M, H - 130);
    ctx.fillStyle = '#5c6a63'; ctx.font = '400 26px ' + FONT;
    ctx.fillText('osam352.github.io/dalil-fatwa', W - M, H - 84);
    ctx.fillStyle = '#b8912f'; ctx.fillRect(0, H - 14, W, 14);
    return cv;
  }

  window.__drawCard = drawCard;

  async function shareImage(num) {
    var d = DF.byId.get(num);
    if (!d) return;
    try { await document.fonts.ready; } catch (e) {}
    var cv = drawCard(d);
    window.__lastShare = cv.toDataURL('image/png');
    var name = 'fatwa-' + num + '.png';
    cv.toBlob(async function (blob) {
      if (!blob) { toast('مش قادر أعمل الصورة'); return; }
      var file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: d.title, text: d.title }); return; } catch (e) {}
      }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
      toast('اتنزلت الصورة — تقدر تشاركها');
    }, 'image/png');
  }

  function route() {
    var h = location.hash || '#/';
    var path = h.split('?')[0].replace(/^#/, '');
    var parts = path.split('/').filter(Boolean);
    window.scrollTo({ top: 0 });
    if (!parts.length) return home();
    switch (parts[0]) {
      case 'search': return searchPage(qs('q') || decodeURIComponent(parts[1] || ''));
      case 'cat': return categoryPage(decodeURIComponent(parts[1] || 'الكل'));
      case 'fatwa': return fatwaPage(parts[1]);
      case 'fav': return favPage();
      case 'assistant': return assistantPage();
      case 'settings': return settingsPage();
      case 'admin': return adminPage();
      case 'season': return seasonPage();
      case 'atiya': return atiyaShell();
      default: return home();
    }
  }

  function render() { view.innerHTML = route(); bind(); if (location.hash.indexOf('#/atiya') === 0) fillAtiya(); }

  function bind() {
    var f = document.getElementById('homeSearch');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('q').value.trim();
      if (v) go('#/search?q=' + encodeURIComponent(v));
    });
    view.querySelectorAll('[data-more]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.previousElementSibling;
        var open = p.classList.toggle('clamp');
        b.textContent = open ? 'اقرأ الحديث كامل' : 'اقفل';
      });
    });
    view.querySelectorAll('[data-fav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var on = DF.toggleFav(b.getAttribute('data-fav'));
        b.textContent = on ? '★ محفوظة' : '☆ حفظ';
        toast(on ? 'اتحفظت في المحفوظات' : 'اتشالت من المحفوظات');
      });
    });
    view.querySelectorAll('[data-share]').forEach(function (b) {
      b.addEventListener('click', function () {
        var num = b.getAttribute('data-share');
        var d = DF.byId.get(num);
        var url = location.origin + location.pathname + '#/fatwa/' + num;
        var text = (d ? d.title : '') + '\n' + url;
        if (navigator.share) navigator.share({ title: d ? d.title : 'دليل الفتوى', text: text, url: url }).catch(function () {});
        else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('اتنسخ اللينك'); }
        else toast(url);
      });
    });
    view.querySelectorAll('[data-img]').forEach(function (b) {
      b.addEventListener('click', function () { shareImage(b.getAttribute('data-img')); });
    });
    var sk = document.getElementById('saveKey');
    if (sk) sk.addEventListener('click', function () { DF.setKey(document.getElementById('keyInput').value.trim()); toast('اتحفظ'); });
    var ck = document.getElementById('clearKey');
    if (ck) ck.addEventListener('click', function () { DF.setKey(''); document.getElementById('keyInput').value = ''; toast('اتمسح'); });
    var st = document.getElementById('smartToggle');
    if (st) st.addEventListener('change', function () { DF.setSmart(st.checked); });
    var cc = document.getElementById('clearCache');
    if (cc) cc.addEventListener('click', function () { indexedDB.deleteDatabase(DF.DB); toast('هيتم إعادة التحميل'); setTimeout(function () { location.reload(); }, 600); });
    var cf = document.getElementById('chatForm');
    if (cf) cf.addEventListener('submit', function (e) { e.preventDefault(); onAsk(); });
    var dfm = document.getElementById('draftForm');
    if (dfm) dfm.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = { title: document.getElementById('dTitle').value.trim(), q: document.getElementById('dQ').value.trim(), a: document.getElementById('dA').value.trim(), url: document.getElementById('dUrl').value.trim(), at: Date.now() };
      if (!d.title || !d.a) { toast('العنوان والجواب مطلوبين'); return; }
      DF.drafts.push(d); localStorage.setItem('df.drafts', JSON.stringify(DF.drafts)); render(); toast('اتضافت مسودة');
    });
    view.querySelectorAll('[data-deldraft]').forEach(function (b) {
      b.addEventListener('click', function () {
        DF.drafts.splice(+b.getAttribute('data-deldraft'), 1);
        localStorage.setItem('df.drafts', JSON.stringify(DF.drafts)); render();
      });
    });
    var ex = document.getElementById('exportDrafts');
    if (ex) ex.addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(DF.drafts, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'drafts.json'; a.click();
    });
  }

  async function onAsk() {
    var input = document.getElementById('chatInput');
    var q = input.value.trim();
    if (!q) return;
    input.value = '';
    var hist = DF.chat || (DF.chat = []);
    hist.push({ role: 'user', text: q });
    var chat = document.getElementById('chat');
    chat.insertAdjacentHTML('beforeend', msgHtml(hist[hist.length - 1]));
    chat.insertAdjacentHTML('beforeend', '<div class="msg bot typing" id="typing">بيدوّر…</div>');
    chat.scrollTop = chat.scrollHeight;

    var res = DF.search(q, 60);
    var top = res.weak ? [] : res.hits.slice(0, 8).map(function (h) { return h.doc; });
    var html = '';
    if (!top.length) {
      var tr = DF.searchTexts(q, 30);
      html = '<p>مالقيتش فتوى في دار الإفتاء بالموضوع ده.</p>';
      if (tr.hits.length) html += '<p class="small">دي نصوص ليها صلة بالسؤال، والحكم فيها يحتاج فتوى من أهل العلم:</p>' + tr.hits.slice(0, 3).map(function (h) { return textCard(h.doc); }).join('');
      html += iftaCard();
      if (res.hits && res.hits.length) html += '<details class="tafsir"><summary>شوف أقرب فتاوى (' + Math.min(3, res.hits.length) + ')</summary>' + res.hits.slice(0, 3).map(function (h) { return miniCard(h.doc); }).join('') + '</details>';
    } else {
      var key = DF.key(), summary = null;
      if (key && DF.smart()) {
        try {
          var out = await DF.geminiTry(DF.assistantPrompt(q, top), key);
          if (out && out.answer && Array.isArray(out.ids)) {
            var picked = out.ids.map(function (n) { return DF.byId.get(String(n)); }).filter(Boolean);
            if (picked.length) summary = { text: String(out.answer), docs: picked };
          }
        } catch (e) {}
      }
      if (summary) {
        html += '<div class="ai-sum"><div class="ai-h">ملخص بالذكاء الاصطناعي من نص الفتاوى — مش نص الفتوى نفسه</div><p>' + esc(summary.text) + '</p></div>' +
          '<p class="small">الفتاوى اللي الملخص اتبنى عليها:</p>' + summary.docs.slice(0, 3).map(miniCard).join('');
      } else {
        html += '<p>أقرب الفتاوى لسؤالك:</p>' + top.slice(0, 4).map(miniCard).join('');
        if (!key) html += '<p class="small">(الملخص الذكي محتاج مفتاح في الإعدادات — دي الفتاوى نفسها.)</p>';
      }
      html += '<p class="small">النصوص الأصلية موجودة في كل فتوى، ودار الإفتاء: 107.</p>';
    }
    var typing = document.getElementById('typing');
    if (typing) typing.remove();
    hist.push({ role: 'bot', html: html });
    chat.insertAdjacentHTML('beforeend', msgHtml(hist[hist.length - 1]));
    chat.scrollTop = chat.scrollHeight;
  }

  async function boot() {
    DF.loadLocal();
    view.innerHTML = '<div class="load"><div class="spin"></div><h3>بنجهّز الفتاوى…</h3><p class="small">أول مرة بس: بينزّل الفتاوى ويحفظها على جهازك.</p></div>';
    try {
      await DF.load(function (p, m) {
        view.innerHTML = '<div class="load"><div class="spin"></div><h3>' + esc(m) + '</h3><div class="bar-wrap"><div class="bar-fill" style="width:' + Math.round(p * 100) + '%"></div></div></div>';
      });
      render();
      window.addEventListener('hashchange', render);
    } catch (e) {
      view.innerHTML = '<div class="empty"><div class="big">⚠️</div><h3>مش قادر أحمّل البيانات</h3><p>' + esc(e.message || '') + '</p></div>';
    }
  }
  boot();
})(window);
