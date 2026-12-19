/* دليل الفتوى — النواة: حالة، تخزين، بحث، مساعد */
(function (global) {
  'use strict';
  var S = global.MuftiSearch;

  var App = {
    docs: [], byId: new Map(), texts: [], surahs: {}, ready: false,
    favs: new Set(), reads: {}, searches: {},
    KEY: 'df.key', SMART: 'df.smart', MODEL: 'df.model', FAV: 'df.favs', READS: 'df.reads', SEARCHES: 'df.searches',
    DB: 'df-db', STORE: 'cache', VER: 'docs-v2'
  };

  App.GROUPS = [
    { name: 'العقيدة', icon: '☪', cats: ['السمعيات', 'النبوات', 'الفرق', 'شبهات', 'فتاوي تفسيرية', 'فتاوى حديثية'] },
    { name: 'الطهارة', icon: '💧', cats: ['الطهارة'] },
    { name: 'الصلاة', icon: '🕌', cats: ['الصلاة'] },
    { name: 'الصيام', icon: '🌙', cats: ['الصوم'] },
    { name: 'الزكاة', icon: '💰', cats: ['الزكاة'] },
    { name: 'الحج والعمرة والأضحية', icon: '🕋', cats: ['الحج والعمرة', 'الذبائح'] },
    { name: 'المعاملات المالية', icon: '📈', cats: ['البيع', 'المعاملات الحديثة', 'الإجارة', 'الديون', 'القرض', 'الهبة', 'الوقف', 'التأمين', 'الاستثمار', 'البورصة', 'الربا', 'الرهن', 'المضاربة', 'الحجر', 'الوكالة', 'الكسب', 'التعويضات'] },
    { name: 'الأسرة والزواج', icon: '👪', cats: ['النكاح', 'الرضاع', 'النسب', 'الحضانة', 'النفقات', 'مجتمع وأسرة', 'فقه المرأة', 'بر الوالدين', 'الميراث'] },
    { name: 'الطلاق والعدة', icon: '📄', cats: ['الطلاق', 'العدة'] },
    { name: 'الأخلاق والآداب', icon: '🌿', cats: ['آداب وأخلاق', 'الذكر', 'الاحتفالات', 'اللباس والزينة', 'أطعمة وأشربة', 'الاختلاط', 'المجتمع', 'رياضة وترفيه', 'العلوم والفنون', 'الطب والتداوي', 'الجنائز'] }
  ];

  App.groupOf = function (cat) {
    for (var i = 0; i < App.GROUPS.length; i++) {
      if (App.GROUPS[i].cats.indexOf(cat) !== -1) return App.GROUPS[i].name;
    }
    return 'مواضيع أخرى';
  };

  /* ---------- تخزين محلي ---------- */
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  App.loadLocal = function () {
    App.favs = new Set(lsGet(App.FAV, []));
    App.reads = lsGet(App.READS, {});
    App.searches = lsGet(App.SEARCHES, {});
  };
  App.saveFavs = function () { lsSet(App.FAV, Array.from(App.favs)); };
  App.toggleFav = function (num) {
    if (App.favs.has(num)) App.favs.delete(num); else App.favs.add(num);
    App.saveFavs(); return App.favs.has(num);
  };
  App.noteRead = function (num) {
    App.reads[num] = (App.reads[num] || 0) + 1; lsSet(App.READS, App.reads);
  };
  App.noteSearch = function (q) {
    q = (q || '').trim(); if (q.length < 2) return;
    App.searches[q] = (App.searches[q] || 0) + 1;
    var keys = Object.keys(App.searches);
    if (keys.length > 300) { keys.sort(function (a, b) { return App.searches[a] - App.searches[b]; }); delete App.searches[keys[0]]; }
    lsSet(App.SEARCHES, App.searches);
  };

  /* ---------- إعدادات ---------- */
  App.key = function () { try { return (localStorage.getItem(App.KEY) || '').trim(); } catch (e) { return ''; } };
  App.setKey = function (v) { try { localStorage.setItem(App.KEY, v); } catch (e) {} };
  App.smart = function () { try { return localStorage.getItem(App.SMART) !== '0'; } catch (e) { return true; } };
  App.setSmart = function (v) { try { localStorage.setItem(App.SMART, v ? '1' : '0'); } catch (e) {} };
  App.models = function () {
    var m = ''; try { m = (localStorage.getItem(App.MODEL) || '').trim(); } catch (e) {}
    var base = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-flash-latest'];
    return m ? [m].concat(base) : base;
  };

  /* ---------- IndexedDB ---------- */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(App.DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(App.STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  App.idbGet = function (k) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(App.STORE, 'readonly').objectStore(App.STORE).get(k);
        t.onsuccess = function () { res(t.result); }; t.onerror = function () { rej(t.error); };
      });
    }).catch(function () { return null; });
  };
  App.idbSet = function (k, v) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(App.STORE, 'readwrite').objectStore(App.STORE).put(v, k);
        t.onsuccess = function () { res(true); }; t.onerror = function () { rej(t.error); };
      });
    }).catch(function () { return false; });
  };

  /* ---------- تحميل البيانات ---------- */
  async function fetchGz(url) {
    var res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) throw new Error('تعذّر تحميل البيانات (' + res.status + ')');
    if (typeof DecompressionStream === 'undefined') throw new Error('المتصفح مش بيدعم فك الضغط');
    var txt = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).text();
    return JSON.parse(txt);
  }

  function buildDocs(pack) {
    return pack.fatwas.map(function (f) {
      return {
        k: 'f', id: 'f:' + f.id, num: f.num, title: f.title, date: f.date, cat: f.cat,
        group: App.groupOf(f.cat), mufti: f.mufti, url: f.url, q: f.q, a: f.a, d: f.d,
        sum: f.sum || '', v: f.v || [], books: f.books || [],
        nm: S.normalize([f.title, f.q, f.a, f.d, f.cat].join(' ')),
        nt: S.normalize([f.title, f.q, f.cat].join(' '))
      };
    });
  }
  function buildTexts(q, b, m) {
    var out = [];
    q.verses.forEach(function (v) {
      out.push({ k: 'q', id: 'q:' + v[0] + ':' + v[1], s: v[0], a: v[1], t: v[2], x: v[3], nm: S.normalize(v[2]), nt: S.normalize(v[2]), mp: 0 });
    });
    [['b', b], ['m', m]].forEach(function (pair) {
      pair[1].hadiths.forEach(function (h) {
        var nm = S.normalize(h[2]);
        out.push({ k: pair[0], id: pair[0] + ':' + h[0], n: h[0], book: h[1], t: h[2], nm: nm, nt: nm, mp: S.matnPos(nm) });
      });
    });
    return out;
  }

  App.load = async function (progress) {
    var cached = await App.idbGet(App.VER);
    if (cached && cached.fatwas && cached.fatwas.length) {
      App.docs = cached.fatwas; App.texts = cached.texts || []; App.surahs = cached.surahs || {};
    } else {
      progress && progress(0.1, 'بننزّل الفتاوى…');
      var pack = await fetchGz('data/fatwas.json.gz');
      App.docs = buildDocs(pack);
      App.surahs = {};
      (pack.surahs || []).forEach(function (s2) { App.surahs[s2.n] = s2.name; });
    }
    App.byId = new Map(App.docs.map(function (d) { return [d.num, d]; }));
    App.ready = true;
    App.loadTexts();
  };

  App.textsLoading = null;
  App.loadTexts = function () {
    if (App.texts.length || App.textsLoading) return App.textsLoading || Promise.resolve();
    App.textsLoading = (async function () {
      try {
        var cached = await App.idbGet(App.VER);
        if (cached && cached.texts && cached.texts.length) { App.texts = cached.texts; return; }
        var qz = await fetchGz('data/quran.json.gz');
        var bk = await fetchGz('data/bukhari.json.gz');
        var ms = await fetchGz('data/muslim.json.gz');
        App.texts = buildTexts(qz, bk, ms);
        App.idbSet(App.VER, { fatwas: App.docs, texts: App.texts, surahs: App.surahs });
      } catch (e) { App.texts = []; }
    })();
    return App.textsLoading;
  };

  /* ---------- بحث ---------- */
  App.search = function (q, limit) {
    var res = S.search(App.docs, q, { limit: 60 });
    if (!res.hits.length) {
      // تسامح مع الأخطاء الإملائية: جرّب جذوع الكلمات
      var toks = (S.tokenize(q).tokens || []).map(function (t) { return t.length > 4 ? t.slice(0, t.length - 1) : t; });
      if (toks.length) res = S.search(App.docs, q, { limit: 60, extraTerms: toks });
    }
    var toks = (S.tokenize(q).tokens || []);
    function cov(doc) {
      if (!toks.length) return 1;
      var c = 0;
      toks.forEach(function (t) {
        if (!doc.nt) return;
        var re = new RegExp('(^|\\s)(ال)?' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|\\s)');
        if (re.test(doc.nt)) c++;
      });
      return c / toks.length;
    }
    function wordIn(text, t) {
      if (!text) return false;
      var re = new RegExp('(^|\\s)(ال)?' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|\\s)');
      return re.test(text);
    }
    res.hits.forEach(function (h) {
      var nt = h.doc.nt || '', ti = S.normalize(h.doc.title || '');
      var c = 0, ct = 0;
      toks.forEach(function (t) { if (wordIn(nt, t)) c++; if (wordIn(ti, t)) ct++; });
      h.cov = toks.length ? c / toks.length : 1;
      h.tcov = toks.length ? ct / toks.length : 1;
    });
    res.weak = !res.hits.length || !res.hits.slice(0, 3).some(function (h) { return h.tcov > 0 || h.cov >= 0.7; });
    return res;
  };
  App.searchTexts = function (q, limit) { return S.search(App.texts, q, { limit: limit || 40 }); };

  App.ATIYA = null;
  App.loadAtiya = async function () {
    if (App.ATIYA) return App.ATIYA;
    App.ATIYA = await fetchGz('data/atiya.json.gz');
    return App.ATIYA;
  };

  App.season = function () {
    var m = 0;
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric' });
      m = parseInt(f.format(new Date()).replace(/[^0-9]/g, ''), 10) || 0;
    } catch (e) { m = 0; }
    if (m === 9) return { key: 'ramadan', name: 'رمضان', desc: 'أحكام الصيام والاعتكاف وليلة القدر', kw: ['رمضان', 'الصيام', 'الاعتكاف', 'القدر', 'التراويح', 'السحور', 'الإفطار'] };
    if (m === 10) return { key: 'eid', name: 'العيد وزكاة الفطر', desc: 'زكاة الفطر وصلاة العيد وأحكامه', kw: ['زكاة الفطر', 'العيد', 'التكبير', 'الفطر'] };
    if (m === 12) return { key: 'hajj', name: 'الحج والأضحية', desc: 'أحكام الحج والعمرة والأضحية والذبائح', kw: ['الحج', 'العمرة', 'عرفة', 'الأضحية', 'الذبائح', 'التكبير'] };
    return { key: 'daily', name: 'المعاملات اليومية', desc: 'البيع والربا والأسرة والأخلاق', kw: ['البيع', 'الربا', 'المعاملات', 'الأسرة', 'النكاح', 'الأخلاق', 'الآداب'] };
  };
  App.seasonFatwas = function (n) {
    var s2 = App.season(), out = [];
    App.docs.forEach(function (d) {
      var t = (d.title || '') + ' ' + (d.cat || '');
      for (var i = 0; i < s2.kw.length; i++) { if (t.indexOf(s2.kw[i]) !== -1) { out.push(d); return; } }
    });
    return out.slice(0, n || 6);
  };

  App.related = function (doc, n) {
    return App.docs.filter(function (d) { return d.cat === doc.cat && d.num !== doc.num; }).slice(0, n || 4);
  };
  App.latest = function (n) {
    return App.docs.slice().sort(function (a, b) { return b.num - a.num; }).slice(0, n || 6);
  };
  App.mostRead = function (n) {
    var keys = Object.keys(App.reads).sort(function (a, b) { return App.reads[b] - App.reads[a]; });
    return keys.map(function (k) { return App.byId.get(k); }).filter(Boolean).slice(0, n || 6);
  };
  App.byGroup = function (name) {
    return App.docs.filter(function (d) { return d.group === name; });
  };
  App.counts = function () {
    var m = {};
    App.GROUPS.forEach(function (g) { m[g.name] = 0; });
    m['مواضيع أخرى'] = 0;
    App.docs.forEach(function (d) { m[d.group] = (m[d.group] || 0) + 1; });
    return m;
  };

  /* ---------- المساعد ---------- */
  async function gemini(prompt, key, model) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
    var r = await fetch(url, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0 } })
    });
    var j = await r.json();
    if (j.error) { var e = new Error(j.error.message || 'خطأ'); e.code = j.error.code || r.status; throw e; }
    var parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    var txt = parts.map(function (p) { return p.text || ''; }).join('');
    if (!txt.trim()) throw new Error('رد فاضي');
    return JSON.parse(txt);
  }
  App.geminiTry = async function (prompt, key) {
    var models = App.models(), last = null;
    for (var i = 0; i < models.length; i++) {
      try { return await gemini(prompt, key, models[i]); }
      catch (err) { last = err; if (err.code === 400 || err.code === 401 || err.code === 403) break; }
    }
    throw last || new Error('فشل');
  };

  App.assistantPrompt = function (q, cands) {
    var lines = cands.map(function (d) {
      return JSON.stringify({ num: d.num, title: d.title, text: String(d.a || '').slice(0, 900) });
    }).join('\n');
    return 'أنت مساعد بحث في فتاوى دار الإفتاء المصرية. عندك سؤال المستخدم وقائمة فتاوى منشورة.\n' +
      'قواعد إلزامية:\n' +
      '1) استخدم فقط النصوص المعروضة. ممنوع أي حكم أو معلومة من خارجها.\n' +
      '2) ممنوع نسبة قول لعالم أو جهة غير مذكورة في النصوص.\n' +
      '3) لو مفيش فتوى تجيب عن السؤال، أعد {"answer":null,"ids":[]}.\n' +
      '4) لو فيه، اكتب ملخصًا أمينًا من كلام الفتاوى نفسها (٢-٤ جمل)، واذكر أرقام الفتاوى اللي استخدمتها في ids.\n' +
      '5) لو الفتاوى فيها اختلاف، اذكر الاختلاف كما هو مذكور فيها من غير ترجيح.\n' +
      '6) المسائل الشخصية المعقدة (طلاق، مواريث، نزاعات) → انصح بالرجوع لعالم/دار الإفتاء.\n' +
      'أعد JSON فقط بالشكل {"answer":"...","ids":["..."]}\n' +
      'السؤال: """' + q + '"""\nالفتاوى:\n' + lines;
  };

  global.DF = App;
})(window);
