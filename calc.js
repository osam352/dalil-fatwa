/* دليل الفتوى — الحاسبات الشرعية (حساب فقط، بدون فتوى) */
(function (global) {
  'use strict';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function F(n, d) {
    if (d === 0) throw new Error('قسمة على صفر');
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { return F(a.n * b.d, a.d * b.n); }
  function cmp(a, b) { var l = a.n * b.d, r = b.n * a.d; return l > r ? 1 : l < r ? -1 : 0; }
  function num(f) { return f.n / f.d; }

  var C = {};
  C.ZAKAT_RATE = 0.025;
  C.NISAB_GOLD_G = 85;
  C.NISAB_SILVER_G = 595;
  C.CROPS_NISAB_KG = 653;

  C.zakatMoney = function (o) {
    var cash = +o.cash || 0, goldG = +o.goldG || 0, silverG = +o.silverG || 0, goods = +o.goods || 0;
    var goldPrice = +o.goldPrice || 0, silverPrice = +o.silverPrice || 0;
    var goldValue = goldG * goldPrice;
    var silverValue = silverG * silverPrice;
    var total = cash + goldValue + silverValue + goods;
    var nisabGold = C.NISAB_GOLD_G * goldPrice;
    var nisabSilver = C.NISAB_SILVER_G * silverPrice;
    var res = { total: total, goldValue: goldValue, silverValue: silverValue, nisabGold: nisabGold, nisabSilver: nisabSilver, due: 0, reaches: false, basis: '', nisab: 0 };
    if (!goldPrice) return res;
    var nisab = nisabSilver > 0 ? Math.min(nisabGold, nisabSilver) : nisabGold;
    res.nisab = nisab;
    res.reaches = total >= nisab;
    if (res.reaches) { res.due = total * C.ZAKAT_RATE; res.basis = (nisabSilver > 0 && nisabSilver < nisabGold) ? 'الفضة' : 'الذهب'; }
    return res;
  };

  C.zakatCrops = function (o) {
    var kg = +o.kg || 0, cost = +o.cost || 0;
    var rate = cost > 0 ? 0.05 : 0.10;
    var reaches = kg >= C.CROPS_NISAB_KG;
    return { kg: kg, rate: rate, reaches: reaches, due: reaches ? kg * rate : 0 };
  };

  C.fidyah = function (o) {
    var days = +o.days || 0, meal = +o.meal || 0;
    return { days: days, meal: meal, due: days * meal };
  };
  C.kaffarah = function (o) {
    var meal = +o.meal || 0;
    return { meals: 60, due: 60 * meal };
  };

  C.inheritance = function (o) {
    var sons = +o.sons || 0, daughters = +o.daughters || 0;
    var father = !!o.father, mother = !!o.mother;
    var husband = !!o.husband, wives = +o.wives || 0;
    var brothers = +o.brothers || 0, sisters = +o.sisters || 0;
    var hasKids = sons + daughters > 0;
    var hasSibs = brothers + sisters > 0;

    if (husband && wives) return { ok: false, reason: 'مينفعش زوج وزوجة مع بعض في نفس الحالة.' };
    if (hasKids && hasSibs) return { ok: false, reason: 'الحالة فيها إخوة مع أولاد — فيها حجب، ومحتاجة مختص.' };
    if (hasSibs && father) return { ok: false, reason: 'الإخوة مع الأب فيها حجب، ومحتاجة مختص.' };
    if (!husband && !wives && !father && !mother && !hasKids && !hasSibs) return { ok: false, reason: 'مفيش ورثة مختارين.' };

    var shares = [];
    var total = F(0, 1);
    function give(label, f) { shares.push({ label: label, frac: f }); total = add(total, f); }

    if (husband) give('الزوج', hasKids ? F(1, 4) : F(1, 2));
    if (wives) give(wives > 1 ? 'الزوجات' : 'الزوجة', hasKids ? F(1, 8) : F(1, 4));
    if (mother) give('الأم', (hasKids || hasSibs) ? F(1, 6) : F(1, 3));

    var remainder = F(0, 1);
    var asaba = null;

    if (hasKids) {
      if (sons > 0) {
        if (father) give('الأب', F(1, 6));
        remainder = sub(F(1, 1), total);
        asaba = { sons: sons, daughters: daughters };
      } else {
        var df = daughters === 1 ? F(1, 2) : F(2, 3);
        give(daughters === 1 ? 'البنت' : 'البنات', df);
        if (father) {
          give('الأب', F(1, 6));
          remainder = sub(F(1, 1), total);
          if (cmp(remainder, F(0, 1)) > 0) { shares.push({ label: 'الباقي للأب (تعصيبًا)', frac: remainder }); total = add(total, remainder); }
          remainder = F(0, 1);
        } else {
          remainder = sub(F(1, 1), total);
        }
      }
    } else {
      if (father) {
        remainder = sub(F(1, 1), total);
        if (cmp(remainder, F(0, 1)) > 0) { shares.push({ label: 'الباقي للأب (تعصيبًا)', frac: remainder }); total = add(total, remainder); }
        remainder = F(0, 1);
      } else if (hasSibs) {
        remainder = sub(F(1, 1), total);
        if (brothers > 0) {
          asaba = { sons: brothers, daughters: sisters, sib: true };
        } else {
          var sf = sisters === 1 ? F(1, 2) : F(2, 3);
          give(sisters === 1 ? 'الأخت' : 'الأخوات', sf);
          remainder = sub(F(1, 1), total);
        }
      } else {
        remainder = sub(F(1, 1), total);
      }
    }

    if (asaba) {
      var parts = asaba.sons * 2 + asaba.daughters;
      if (parts > 0 && cmp(remainder, F(0, 1)) > 0) {
        var unit = div(remainder, F(parts, 1));
        if (asaba.sons > 0) shares.push({ label: asaba.sib ? 'الإخوة الأشقاء' : 'الأبناء', count: asaba.sons, frac: mul(unit, F(2 * asaba.sons, 1)) });
        if (asaba.daughters > 0) shares.push({ label: asaba.sib ? 'الأخوات الشقيقات' : 'البنات', count: asaba.daughters, frac: mul(unit, F(asaba.daughters, 1)) });
        total = add(total, remainder);
        remainder = F(0, 1);
      }
    }

    var sum = num(total);
    if (sum > 1.0001) return { ok: false, reason: 'الحالة فيها عول (الأنصبة أكتر من التركة) — محتاجة مختص.' };
    if (cmp(remainder, F(0, 1)) > 0) return { ok: false, reason: 'فضل من التركة مالوش وارث في الحالة دي (رد أو جهة أخرى) — محتاجة مختص.' };
    return { ok: true, shares: shares, total: total };
  };

  C.num = num;
  C.F = F;
  global.DFCalc = C;
  if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
