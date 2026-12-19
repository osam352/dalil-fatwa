/* المفتي — محرك البحث في النصوص (يعمل في المتصفح وفي Node) */
(function (global) {
  'use strict';

  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DD\u06DE\u06E9]/g;

  function normalize(str) {
    if (!str) return '';
    var t = String(str).replace(DIACRITICS, '');
    t = t.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627');
    t = t.replace(/[\u0649\u0626]/g, '\u064A');
    t = t.replace(/\u0624/g, '\u0648');
    t = t.replace(/\u0629/g, '\u0647');
    t = t.replace(/[^\u0621-\u064A0-9A-Za-z]+/g, ' ');
    return t.replace(/\s+/g, ' ').trim();
  }

  var STOP = new Set(normalize([
    'ما ماذا هل كيف لماذا ليش ايه ايش يعني يعنى هو هي هم انا انت انتم احنا نحن ده دي دا دول ذلك هذه هذا التي الذي الذين لو اذا ان انه انها كان كانت يكون عند عندي عنده من في علي عن الي و او ثم لا لم لن ولا يا ايها فضيله شيخ افيدوني افيدونا جزاكم الله خير اريد عايز عاوز ممكن ينفع يجوز حكم حكمه حكمها بخصوص سوال استفسار بارك فيكم السلام عليكم ورحمه وبركاته مش بس كده كل بعض غير حتي قد لقد مع بين قبل بعد وقت شويه جدا اكتر اكثر محتاج دلوقتي الان بقي تاني كمان وانا وانتي وانتم عشان علشان فيها فيه منه منها ليه ازاي ازاى امتي كام بالنسبه بشان شو بتاع بتاعت حاجه حاجه حاجا ينفعني صلي وسلم قال قالت رسول النبي نبي صلي الله عليه وسلم رضي عنه عنها تعالي عز وجل حدثنا اخبرنا حدثني اخبرني انه انهم فيه منها منه ذلك كما وقد اما اما اذا اذ'
  ]).split(' '));

  /* مجموعات مترادفات: كل مجموعة تُوسَّع معًا. المفاتيح والقيم بصيغة مطبَّعة. */
  var GROUPS = [
    ['صلاه', 'يصلي', 'صلوا', 'الصلوات', 'مصلي', 'يصلون', 'قاعد', 'قعود', 'قائما', 'قيام', 'استطاع', 'عجز'],
    ['وضوء', 'يتوضا', 'توضا', 'الوضوء', 'مضمضه', 'استنشاق'],
    ['غسل', 'يغتسل', 'اغتسل', 'الغسل', 'جنابه', 'الجنب', 'جنب'],
    ['تيمم', 'يتيمم', 'التيمم', 'صعيد'],
    ['زكاه', 'الزكاه', 'يزكي', 'زكوا', 'الصدقه', 'يتصدق', 'التبرع', 'صدقه'],
    ['صوم', 'صيام', 'يصوم', 'الصيام', 'صام', 'افطار', 'يفطر', 'الفطر', 'سحور'],
    ['حج', 'الحج', 'يحج', 'حاج', 'حجاج', 'عمره', 'العمره', 'معتمر', 'طواف', 'الكعبه'],
    ['ربا', 'الربا', 'ربوي', 'الفوائد', 'فائده', 'قرض', 'القرض', 'يقترض', 'دين', 'المداينه'],
    ['بيع', 'البيع', 'يبيع', 'الشراء', 'يشتري', 'التجاره', 'تاجر', 'سلعه', 'غرر'],
    ['غيبه', 'الغيبه', 'يغتاب', 'اغتاب', 'نميمه', 'النميمه', 'ينم', 'سب', 'يسب', 'الشتم', 'لعن', 'يلعن'],
    ['كذب', 'الكذب', 'يكذب', 'كاذب', 'الصدق', 'يصدق', 'صادق', 'الامانه', 'خيانه', 'يخون', 'الغش', 'يغش'],
    ['والدين', 'الوالدين', 'الاب', 'الام', 'بر', 'عقوق', 'يعق', 'الوالده', 'الوالد', 'رحم', 'الارحام', 'صله'],
    ['جار', 'الجار', 'الجيران', 'ضيف', 'الضيف', 'الضيافه'],
    ['زوج', 'الزوج', 'الزوجه', 'النكاح', 'تزوج', 'الزواج', 'الزوجين', 'عقد', 'العقد', 'خطبه', 'يخطب'],
    ['طلاق', 'الطلاق', 'يطلق', 'مطلقه', 'الخلع', 'عده', 'العده', 'الطلاقه'],
    ['ميراث', 'الميراث', 'الارث', 'يرث', 'وارث', 'الوصيه', 'يوصي', 'الترکه', 'ترکه'],
    ['عقيقه', 'العقيقه', 'اضحيه', 'الاضحيه', 'ذبح', 'يذبح', 'الذبح', 'نحر', 'ينحر'],
    ['خمر', 'الخمر', 'السكر', 'يسكر', 'المسكر', 'سكران', 'مخدرات', 'المخدرات', 'تدخين', 'الدخان', 'سجائر', 'السجائر'],
    ['غناء', 'الغناء', 'الغنا', 'المعازف', 'الموسيقي', 'موسيقي', 'الطرب'],
    ['تصوير', 'التصوير', 'الصوره', 'الصور', 'صوره', 'رسم', 'الرسم', 'تمثال'],
    ['حجاب', 'الحجاب', 'النقاب', 'عوره', 'العوره', 'يستر', 'الستر', 'لباس', 'اللباس', 'ثوب', 'ملابس'],
    ['لحيه', 'اللحيه', 'يحلق', 'الحلق', 'الشعر', 'شارب', 'الشارب'],
    ['سواك', 'السواك', 'المسواك', 'يسوك', 'اسنان', 'الاسنان'],
    ['مسجد', 'المسجد', 'المساجد', 'مساجد', 'الجماعه', 'جماعه', 'الجمعه', 'الخطبه', 'منبر'],
    ['سفر', 'السفر', 'مسافر', 'يسافر', 'القصر', 'يقصر', 'جمع', 'الجمع', 'رحله'],
    ['مريض', 'المريض', 'المرض', 'مرض', 'شفاء', 'الدواء', 'يتداوي', 'التداوي', 'الطب'],
    ['نوم', 'النوم', 'ينام', 'النائم', 'نعاس'],
    ['اكل', 'الاكل', 'الطعام', 'ياكل', 'طعام', 'شرب', 'يشرب', 'الشراب', 'ذبائح', 'لحم'],
    ['سلام', 'السلام', 'يسلم', 'مصافحه', 'يصافح', 'تحيه', 'التحيه'],
    ['عيد', 'العيد', 'العيدين', 'رمضان', 'القدر', 'ليله', 'اعتكاف', 'يعتكف', 'وتر', 'الوتر', 'يوتر'],
    ['دعاء', 'الدعاء', 'يدعو', 'دعا', 'ذكر', 'الذكر', 'يذكر', 'تسبيح', 'يسبح', 'استغفار', 'يستغفر', 'توبه', 'يتوب'],
    ['خلق', 'الخلق', 'الاخلاق', 'حسن', 'الرفق', 'رفق', 'الحياء', 'حياء', 'الكرم', 'سخاء'],
    ['ظلم', 'الظلم', 'يظلم', 'العدل', 'يعتدي', 'الاعتداء', 'حق', 'الحقوق'],
    ['يمين', 'اليمين', 'الحلف', 'يحلف', 'القسم', 'نذر', 'النذر', 'ينذر', 'كفاره', 'الكفاره'],
    ['اجاره', 'الاجاره', 'الاجير', 'يستاجر', 'عمل', 'العمل', 'الاجره', 'راتب', 'الراتب', 'وظيفه'],
    ['هبه', 'الهبه', 'يهب', 'الهديه', 'الهدايا', 'يهدي', 'وقف', 'الوقف', 'لقطه', 'اللقطه'],
    ['زنا', 'الزنا', 'الزاني', 'الفاحشه', 'فاحشه', 'عاهر', 'زنى'],
    ['ختان', 'الختان', 'الطهاره', 'يحتن'],
    ['نسب', 'النسب', 'التبني', 'ينسب', 'رضاع', 'الرضاع', 'الرضاعه', 'يرضع', 'ابو', 'ابن'],
    ['حيض', 'الحيض', 'الحائض', 'النفاس', 'الاستحاضه', 'دم', 'الدم'],
    ['سحر', 'السحر', 'الكهانه', 'العراف', 'التنجيم', 'حسد', 'الحسد', 'العين', 'رقيه', 'الرقيه', 'يرقي'],
    ['جنازه', 'الجنازه', 'الميته', 'الدفن', 'القبر', 'تعزيه', 'التعزيه', 'ميت', 'الموت'],
    ['سرقه', 'السرقه', 'يسرق', 'السارق', 'الحد', 'حدود', 'قصاص', 'قتل', 'يقتل', 'القاتل'],
    ['صيد', 'الصيد', 'يصطاد', 'حيوان', 'الحيوان', 'كلب', 'الكلب', 'قط', 'هره'],
    ['صفحه', 'الصلح', 'يصلح', 'الخصومه', 'خصومه', 'قضاء', 'يقضي', 'دعوي', 'محكمه'],
    ['نظافه', 'النظافه', 'طهاره', 'نجاسه', 'النجاسه', 'بول', 'غائط'],
    ['ماء', 'الماء', 'بحر', 'البحر', 'مطر', 'المطر'],
    ['ساعه', 'الصناعه', 'الوقت', 'موعد', 'تاخير', 'يتاخر'],
    ['تامين', 'التامين', 'بنك', 'البنك', 'الاسهم', 'بورصه'],
    ['موسيقي', 'الاغاني', 'اغنيه', 'فيديو', 'يوتيوب', 'تلفاز', 'التلفاز'],
    ['مسح', 'المسح', 'هاتف', 'الهاتف', 'انترنت', 'الانترنت'],
    ['ملحد', 'الكفر', 'كافر', 'رده', 'الرده', 'مرتد', 'تكفير'],
    ['بدعه', 'البدعه', 'محدثات', 'سنه', 'السنه', 'السنن', 'نافله', 'تطوع'],
    ['دوله', 'الوطن', 'هجره', 'الهجره', 'مواطنه', 'جهاد', 'الجهاد', 'يجاهد', 'قتال'],
    ['شهاده', 'الشهاده', 'يشهد', 'الشهيد', 'شهيد'],
    ['عقيده', 'التوحيد', 'الايمان', 'الاسلام', 'الايمان', 'اركان'],
    ['تفسير', 'التفسير', 'ايه', 'الايه', 'سوره', 'قران', 'القران', 'تلاوه', 'يقرا', 'قراءه'],
    ['علم', 'العلم', 'طلب', 'يتعلم', 'معلم', 'تعليم', 'طالب', 'دراسه', 'يقرا'],
    ['جار', 'الجار', 'يتيم', 'اليتيم', 'مسكين', 'المسكين', 'فقير', 'الفقراء', 'صدقه']
  ];

  var MEMBER = new Map();  // member -> group index
  for (var gi = 0; gi < GROUPS.length; gi++) {
    for (var gj = 0; gj < GROUPS[gi].length; gj++) {
      var m = normalize(GROUPS[gi][gj]);
      if (m && !MEMBER.has(m)) MEMBER.set(m, gi);
    }
  }

  function groupOf(tok) {
    if (MEMBER.has(tok)) return GROUPS[MEMBER.get(tok)];
    if (tok.length > 4 && tok.slice(0, 2) === 'ال') {
      var bare = tok.slice(2);
      if (MEMBER.has(bare)) return GROUPS[MEMBER.get(bare)];
    }
    // prefix / containment matching for longer forms
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i];
      for (var j = 0; j < g.length; j++) {
        var mem = normalize(g[j]);
        if (mem.length >= 4 && tok.length >= 4 && (tok.indexOf(mem) === 0 || mem.indexOf(tok) === 0)) return g;
      }
    }
    return null;
  }

  var MATN_MARKERS = ['رسول الله صلي الله عليه وسلم', 'عن النبي صلي الله عليه وسلم', 'النبي صلي الله عليه وسلم', 'قال النبي', 'قال رسول الله'];

  function matnPos(nm) {
    if (!nm) return 0;
    var best = -1, bestLen = 0;
    for (var i = 0; i < MATN_MARKERS.length; i++) {
      var k = nm.lastIndexOf(MATN_MARKERS[i]);
      if (k > best) { best = k; bestLen = MATN_MARKERS[i].length; }
    }
    if (best < 0) return 0;
    return best + bestLen;
  }

  function tokenize(q) {
    var n = normalize(q);
    if (!n) return { norm: '', tokens: [], all: [] };
    var raw = n.split(' ');
    var all = raw.filter(function (t) { return t.length > 1; });
    var tokens = all.filter(function (t) { return t.length > 2 && !STOP.has(t); });
    if (!tokens.length) tokens = all.filter(function (t) { return t.length > 1 && !STOP.has(t); });
    if (!tokens.length) tokens = all;
    return { norm: n, tokens: tokens, all: all };
  }

  function buildTerms(query, extraTerms) {
    var tk = tokenize(query);
    var terms = [];
    var seen = new Set();
    function add(t, w) {
      t = normalize(t);
      if (!t || t.length < 3 || STOP.has(t) || seen.has(t)) return;
      seen.add(t); terms.push({ t: t, w: w });
    }
    tk.tokens.forEach(function (t) { add(t, 1); });
    tk.tokens.forEach(function (t) {
      if (t.length > 4 && t.slice(0, 2) === 'ال') add(t.slice(2), 0.95);
      else if (t.length > 2) add('ال' + t, 0.8);
    });
    if (extraTerms && extraTerms.length) {
      extraTerms.forEach(function (t) {
        String(t).split(/\s+/).forEach(function (piece) { if (piece.length > 2) add(piece, 0.55); });
        add(t, 0.7);
      });
    }
    tk.tokens.forEach(function (t) {
      var g = groupOf(t);
      if (g) g.forEach(function (s) { add(s, 0.6); });
    });
    if (terms.length > 18) terms = terms.slice(0, 18);
    return { terms: terms, tokens: tk.tokens, norm: tk.norm, all: tk.all };
  }

  function countOcc(hay, needle) {
    var c = 0, i = 0;
    while (c < 4) {
      i = hay.indexOf(needle, i);
      if (i === -1) break;
      c++; i += needle.length;
    }
    return c;
  }

  /* docs: [{k,id,t,nm,...}] */
  function search(docs, query, opts) {
    opts = opts || {};
    var built = buildTerms(query, opts.extraTerms);
    var terms = built.terms;
    if (!terms.length || !docs.length) return { hits: [], terms: [], norm: built.norm };

    var pats = terms.map(function (x) { return x.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    var re = new RegExp(pats.join('|'));
    var cands = [];
    for (var i = 0; i < docs.length; i++) {
      if (re.test(docs[i].nm)) cands.push(i);
    }
    if (!cands.length) return { hits: [], terms: terms, norm: built.norm };

    var df = new Array(terms.length).fill(0);
    var tf = cands.map(function () { return new Int16Array(terms.length); });
    for (var c = 0; c < cands.length; c++) {
      var nm = docs[cands[c]].nm;
      var mp = docs[cands[c]].mp || 0;
      var tail = mp > 0 ? nm.slice(mp) : '';
      for (var t = 0; t < terms.length; t++) {
        var n = countOcc(nm, terms[t].t);
        if (n) {
          df[t]++;
          var eff = n;
          if (tail) { var nt = countOcc(tail, terms[t].t); if (nt) eff += nt; }
          tf[c][t] = Math.min(eff, 8);
        }
      }
    }
    var N = docs.length;
    var idf = df.map(function (d) { return Math.log(1 + N / (1 + d)); });

    var hits = [];
    for (var c2 = 0; c2 < cands.length; c2++) {
      var doc = docs[cands[c2]];
      var score = 0, matchedOrig = 0, matched = 0;
      for (var t2 = 0; t2 < terms.length; t2++) {
        var f = tf[c2][t2];
        if (!f) continue;
        score += terms[t2].w * idf[t2] * (1 + Math.log(f));
        matched++;
        if (terms[t2].w === 1) matchedOrig++;
      }
      if (!matched) continue;
      if (doc.nt) {
        for (var t3 = 0; t3 < terms.length; t3++) {
          if (doc.nt.indexOf(terms[t3].t) !== -1) score += terms[t3].w * idf[t3] * 0.9;
        }
      }
      if (matchedOrig >= 2) score *= 1.35;
      if (matchedOrig >= 3) score *= 1.2;
      // phrase bonuses
      var two = built.tokens.join(' ');
      if (built.tokens.length > 1 && doc.nm.indexOf(two) !== -1) score *= 2.2;
      else if (built.tokens.length > 2 && doc.nm.indexOf(built.tokens.slice(0, 2).join(' ')) !== -1) score *= 1.25;
      // length damping (long isnads)
      score = score / (1 + 0.28 * Math.log(1 + doc.nm.length / 320));
      if (doc.k === 'q') score *= 1.06;
      hits.push({ doc: doc, score: score, matched: matched });
    }
    hits.sort(function (a, b) { return b.score - a.score; });

    // near-duplicate collapse (same opening words across Bukhari/Muslim)
    var out = [], seenKey = new Map();
    for (var h = 0; h < hits.length; h++) {
      var key = hits[h].doc.nm.slice(0, 110);
      if (seenKey.has(key)) {
        var first = seenKey.get(key);
        if (first.doc.k !== hits[h].doc.k && first.also.length < 3) first.also.push(hits[h].doc);
        continue;
      }
      var item = { doc: hits[h].doc, score: hits[h].score, also: [] };
      seenKey.set(key, item);
      out.push(item);
      if (out.length >= (opts.limit || 40)) break;
    }
    return { hits: out, terms: terms, norm: built.norm, candidates: cands.length };
  }

  var API = { normalize: normalize, tokenize: tokenize, matnPos: matnPos, buildTerms: buildTerms, search: search, STOP: STOP, GROUPS: GROUPS };
  global.MuftiSearch = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
