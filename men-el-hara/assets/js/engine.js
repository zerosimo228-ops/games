/* المحرك: الحالة، الحفظ، المواسم، الانتقالات، النهاية */
window.HARA = window.HARA || {};
(function(){
  var KEY = 'hara_career_v2';

  function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
  function rnd(a,b){ return a + Math.random()*(b-a); }
  function rint(a,b){ return Math.floor(rnd(a,b+1)); }
  function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  var E = {};
  HARA.engine = E;
  E.clamp = clamp; E.rnd = rnd; E.pick = pick;

  E.stageFor = function(age){
    if(age<=15) return 'hara';
    if(age<=17) return 'acad';
    if(age<=21) return 'pro';
    if(age<=27) return 'star';
    return 'vet';
  };

  E.stageName = {
    hara:'الحارة', acad:'الأكاديمية', pro:'الاحتراف الأول', star:'النجومية', vet:'الخبرة', any:'الحياة'
  };

  E.traits = {
    street: {n:'ابن الحارة', d:'لعبت على الأسفلت طول عمرك', fx:{tal:6,hea:4,mind:-3}},
    school: {n:'ولد المدرسة', d:'بتذاكر وبتحب الكورة', fx:{mind:8,tal:2,soc:-2}},
    family: {n:'ابن الورشة', d:'اشتغلت مع أبوك وعرفت يعني إيه تعب', fx:{mind:5,soc:4,hea:2}}
  };

  E.newCareer = function(name, pos, trait){
    var t = E.traits[trait] || E.traits.street;
    var st = {
      v:2,
      name: name || 'إسلام',
      pos: pos || 'ST',
      trait: trait || 'street',
      age: 14,
      year: 2026,
      season: 1,
      g: {tal:52, hea:60, mind:50, soc:50, fam:8},
      money: 0,
      club: 'acad',
      wage: 0,
      contractYears: 0,
      used: [],
      decisions: [],
      pending: [],
      due: [],
      flags: {},
      log: [],
      trophies: [],
      awards: [],
      nt: {caps:0, goals:0, titles:[]},
      stats: {apps:0, goals:0, assists:0, ratingSum:0, seasons:0, motm:0, cleansheets:0},
      seasonState: null,
      retired: false,
      ending: null
    };
    st.g.tal += (t.fx.tal||0); st.g.hea += (t.fx.hea||0);
    st.g.mind += (t.fx.mind||0); st.g.soc += (t.fx.soc||0);
    Object.keys(st.g).forEach(function(k){ st.g[k] = clamp(st.g[k],1,100); });
    return st;
  };

  /* ---------- الحفظ ---------- */
  E.save = function(st){
    try{ localStorage.setItem(KEY, JSON.stringify(st)); return true; }catch(e){ return false; }
  };
  E.load = function(){
    try{
      var raw = localStorage.getItem(KEY);
      if(!raw) return null;
      var st = JSON.parse(raw);
      if(!st || st.v!==2) return null;
      return st;
    }catch(e){ return null; }
  };
  E.clear = function(){ try{ localStorage.removeItem(KEY); }catch(e){} };

  /* ---------- المؤشرات ---------- */
  E.quality = function(st){
    var g = st.g;
    return g.tal*0.50 + g.mind*0.20 + g.hea*0.18 + g.soc*0.12;
  };
  E.diffOf = function(clubId){
    var c = HARA.clubs[clubId];
    return clamp((c.p - 50)/60, 0.05, 0.95);
  };
  E.wageOf = function(clubId, rating){
    var c = HARA.clubs[clubId];
    var base = {0:0.5e6, 1:1.2e6, 2:6e6, 3:30e6, 4:120e6, 5:350e6}[c.t] || 1e6;
    if(c.gulf) base = 90e6;
    var perf = clamp(0.75 + (rating-6.5)*0.35, 0.7, 1.6);
    return Math.round(base * (c.w/2.5) * perf / 1e5) * 1e5;
  };

  /* ---------- اختيار الكروت ---------- */
  E.canUse = function(c, st){
    if(st.used.indexOf(c.id) >= 0) return false;
    var stage = E.stageFor(st.age);
    if(c.st !== 'any' && c.st !== stage) return false;
    if(c.req){
      var r = c.req;
      if(r.flag && !st.flags[r.flag]) return false;
      if(r.noflag && st.flags[r.noflag]) return false;
      if(r.fame && st.g.fam < r.fame) return false;
      if(r.abroad && HARA.clubs[st.club].t < 3) return false;
      if(r.minAge && st.age < r.minAge) return false;
      if(r.maxAge && st.age > r.maxAge) return false;
    }
    return true;
  };

  E.drawCard = function(st){
    var pool = HARA.cards.filter(function(c){ return E.canUse(c, st); });
    if(!pool.length){
      pool = HARA.cards.filter(function(c){ return st.used.indexOf(c.id)<0; });
    }
    if(!pool.length) return null;
    var weights = pool.map(function(c){ var w = c.r===1?3:(c.r===2?2.4:1.8); return c.st==='any'? w*0.45 : w*1.5; });
    var total = weights.reduce(function(a,b){return a+b;},0);
    var x = Math.random()*total, i=0;
    for(i=0;i<pool.length;i++){ x -= weights[i]; if(x<=0) return pool[i]; }
    return pool[pool.length-1];
  };

  E.cardsPerSeason = function(st){ return st.age>=30 ? 2 : 3; };

  /* ---------- تطبيق الخيار ---------- */
  E.applyGauges = function(st, fx){
    if(!fx) return [];
    var map = {tal:'talent', hea:'health', mind:'mind', soc:'social', fam:'fame',
               talent:'talent', health:'health', social:'social', fame:'fame'};
    var out = [];
    Object.keys(fx).forEach(function(k){
      var key = map[k] || k;
      if(!st.g.hasOwnProperty(key)) return;
      var d = fx[k];
      st.g[key] = clamp(st.g[key] + d, 1, 100);
      out.push({k:key, d:d});
    });
    return out;
  };

  E.chooseOption = function(st, card, idx){
    var opt = card.a[idx];
    var other = card.a.map(function(o,i){ return i===idx?null:o; }).filter(Boolean);
    var fxApplied = E.applyGauges(st, opt.fx);
    var cash = (opt.m||opt.money||0);
    st.money += cash;
    if(opt.flag) st.flags[opt.flag] = true;

    st.used.push(card.id);
    st.decisions.push({
      id: card.id, t: card.t, r: card.r, who: card.who,
      picked: opt.l, out: opt.out, season: st.season, age: st.age,
      alt: other.map(function(o){ return {l:o.l, out:o.out, fx:o.fx, m:(o.m||o.money||0)}; })
    });

    if(opt.later){
      st.pending.push({
        dueSeason: st.season + (opt.later.in||2),
        fromSeason: st.season,
        title: opt.later.t,
        text: opt.later.tx,
        fx: opt.later.fx || {},
        from: card.t
      });
    }
    if(card.st==='any') st.flags.anyPlayed = (st.flags.anyPlayed||0)+1;
    return {opt:opt, other:other, fx:fxApplied, cash:cash};
  };

  /* ---------- بداية الموسم ---------- */
  E.beginSeason = function(st){
    // الأحداث المؤجلة المستحقة
    var due = [];
    st.pending = st.pending.filter(function(p){
      if(p.dueSeason <= st.season && due.length < 2){ due.push(p); return false; }
      if(p.dueSeason <= st.season){ p.dueSeason = st.season + 1; }
      return true;
    });
    st.due = due;
    st.seasonState = {cardCount:0, goals:0, assists:0, ratings:[], matchPlayed:false, notes:[]};
    return due;
  };

  E.applyDue = function(st, item){
    E.applyGauges(st, item.fx);
    st.log.push({kind:'due', season: st.season, age: st.age, text: item.text, title: item.title});
  };

  /* ---------- نهاية الموسم ---------- */
  E.endSeason = function(st){
    var g = st.g;
    var club = HARA.clubs[st.club];
    var lg = HARA.leagues[club.lg];
    var pos = HARA.positions[st.pos];
    var diff = E.diffOf(st.club);
    var q = E.quality(st);

    var avail = clamp(0.32 + (q-50)/95 + (g.hea-55)/220 + (g.mind-55)/300 - diff*0.22, 0.12, 1);
    var apps = Math.round(38 * avail * rnd(0.82,1.0));
    apps = clamp(apps, 3, 38);

    var rating = 5.35 + q*0.030 - diff*0.62 + rnd(-0.18,0.18);
    // الماتش المباشر بيأثر
    var ss = st.seasonState;
    if(ss && ss.ratings.length){
      var avgM = ss.ratings.reduce(function(a,b){return a+b;},0)/ss.ratings.length;
      rating = rating*0.72 + avgM*0.28;
    }
    rating = clamp(rating, 5.0, 9.4);

    var gpg = pos.goal * Math.max(0.05,(rating-6.0)*0.42) * (1-diff*0.25);
    var goals = Math.round(apps * gpg * rnd(0.75,1.25));
    var apg = pos.assist * Math.max(0.03,(rating-6.0)*0.26) * (1-diff*0.2);
    var assists = Math.round(apps * apg * rnd(0.7,1.3));
    if(st.pos==='GK' || st.pos==='CB'){
      goals = Math.max(0, Math.round(goals*0.12));
      assists = Math.max(0, Math.round(assists*0.4));
    }
    goals += (ss?ss.goals:0);
    assists += (ss?ss.assists:0);
    var cs = (st.pos==='GK'||st.pos==='CB') ? Math.round(apps*clamp(0.18+(rating-6.4)*0.28,0.05,0.55)) : 0;

    // نتيجة الفريق
    var contrib = (rating-6.6)*8;
    var S = club.p + contrib + rnd(-5,5);
    var rivals = HARA.rivals[club.lg] || [70];
    var bar = Math.max.apply(null, rivals) + 1.5;
    var champion = S >= bar;
    var place = champion ? 1 : clamp(Math.round(2 + (bar-S)*0.6 + rnd(0,2)), 2, 18);

    var seasonTrophies = [];
    if(champion){
      seasonTrophies.push({name: lg.name, kind: club.lg==='ACAD'?'youth':'league'});
    }
    var cupP = clamp(0.06 + (rating-6.6)*0.13 + (club.p-70)*0.004, 0.03, 0.5);
    if(Math.random() < cupP) seasonTrophies.push({name: lg.cup, kind:'cup'});
    var contWon = false;
    if(lg.cont){
      var cp = clamp((rating-7.05)*0.11 + (club.p-80)*0.022, 0.01, 0.42);
      if(Math.random() < cp){ contWon = true; seasonTrophies.push({name: lg.cont, kind:'cont'}); }
    }

    // الجوايز
    var seasonAwards = [];
    if(goals >= 18 && (st.pos==='ST'||st.pos==='W'||st.pos==='AM')) seasonAwards.push('هداف '+lg.name);
    if(rating >= 7.7 && champion) seasonAwards.push('أفضل لاعب في '+lg.name);
    var youngWins = st.awards.filter(function(a){ return a.name==='أفضل لاعب شاب'; }).length;
    if(st.age <= 21 && rating >= 7.15 && youngWins < 2) seasonAwards.push('أفضل لاعب شاب');
    if(rating >= 7.85 && g.fam >= 65 && (contWon || champion)) seasonAwards.push('أفضل لاعب أفريقي');
    if(contWon && lg.euro && rating >= 8.0 && g.fam >= 80) seasonAwards.push('الكرة الذهبية');
    if(lg.euro && goals >= 26) seasonAwards.push('الحذاء الذهبي الأوروبي');

    // المنتخب
    var ntCall = (g.fam >= 35 || rating >= 7.2) && st.age >= 18;
    var ntCaps=0, ntGoals=0;
    if(ntCall){
      ntCaps = rint(3,9);
      ntGoals = Math.round(ntCaps * (pos.goal*0.55 + pos.assist*0.2) * clamp((rating-6.4)*0.6,0.05,1));
    }

    // الفلوس
    var wage = E.wageOf(st.club, rating);
    st.wage = wage;
    st.money += wage;

    // النمو
    var growth = 0;
    if(st.age <= 23) growth = clamp(Math.round((q-52)/9 + rnd(-1,2)), -1, 5);
    else if(st.age <= 27) growth = clamp(Math.round((q-58)/14 + rnd(-1,1)), -1, 3);
    else if(st.age <= 30) growth = rint(-2,1);
    else growth = rint(-4,-1);
    if(st.age <= 24 && apps > 24) growth += 1;
    if(g.hea < 40) growth -= 2;
    if(st.age>=30) growth -= (st.age-30)*0.4;
    growth = Math.round(growth);
    st.g.tal = clamp(st.g.tal + growth, 5, 100);

    // الصحة والعقل مع الوقت
    st.g.hea = clamp(st.g.hea + (st.age>=28 ? -rint(1,4) : (apps>30 ? -1 : 1)), 1, 100);
    if(st.age>=32) st.g.hea = clamp(st.g.hea - rint(1,3),1,100);
    if(st.money < 0) st.g.mind = clamp(st.g.mind-2,1,100);

    // الإحصائيات
    st.stats.apps += apps; st.stats.goals += goals; st.stats.assists += assists;
    st.stats.ratingSum += rating*apps; st.stats.seasons += 1;
    st.stats.cleansheets += cs;
    st.nt.caps += ntCaps; st.nt.goals += ntGoals;

    seasonTrophies.forEach(function(t){ st.trophies.push({name:t.name, season:st.season, year:st.year, club:club.n, kind:t.kind}); });
    seasonAwards.forEach(function(a){ st.awards.push({name:a, season:st.season, year:st.year, club:club.n}); });

    var row = {
      season: st.season, year: st.year, age: st.age,
      club: club.n, clubId: st.club, lg: lg.name,
      apps: apps, goals: goals, assists: assists, rating: Math.round(rating*100)/100,
      place: place, champion: champion, cs: cs,
      trophies: seasonTrophies.map(function(t){return t.name;}),
      awards: seasonAwards,
      ntCaps: ntCaps, ntGoals: ntGoals,
      wage: wage
    };
    st.log.push({kind:'season', row: row});
    st.lastSeason = row;

    // عقد
    if(st.contractYears>0) st.contractYears--;
    return row;
  };

  /* ---------- العروض ---------- */
  E.offers = function(st, row){
    var cur = HARA.clubs[st.club];
    var out = [];
    if(!row) return out;
    if(cur.t > 0 && (st.contractYears||0) > 0) return out;
    var rating = row.rating, fam = st.g.fam;
    var strength = (rating-6.4)*10 + fam*0.22 + (st.g.tal-50)*0.25;

    var pool = Object.keys(HARA.clubs).filter(function(id){
      var c = HARA.clubs[id];
      if(id===st.club) return false;
      if(c.t===0) return false;
      if(c.t > cur.t+1) return false;
      if(c.t < cur.t-1) return false;
      if(c.t===3 && cur.t<=2) return fam>=25 || rating>=7.0;
      if(c.t>=4 && cur.t<=2) return rating>=7.3 && fam>=45;
      if(c.t>=4 && cur.t===3) return rating>=7.2 && fam>=40;
      if(c.t===5) return rating>=7.5 && fam>=60;
      return true;
    });

    var want = clamp(Math.round(strength/16), 0, 3);
    // اختيار عشوائي موزون
    var scored = pool.map(function(id){
      var c = HARA.clubs[id];
      return {id:id, s: Math.random() + (c.t===cur.t?0.15:0) - Math.abs(c.t-cur.t)*0.2};
    }).sort(function(a,b){ return b.s-a.s; });

    var reasons = [
      'بيدوروا على لعيب في مركزك',
      'الكشاف بتاعهم شاف آخر ماتشين ليك',
      'المدرب طلب اسمك من الإدارة',
      'عايزين يبقى عندهم لاعب عربي',
      'شايفين إنك مناسب لطريقة لعبهم',
      'الجمهور بتاعهم بيطلب اسمك في السوشيال'
    ];

    var minOffers = cur.t===0 ? 2 : (st.age>=18?1:0);
    scored.slice(0, Math.max(want, minOffers)).forEach(function(o){
      var c = HARA.clubs[o.id];
      out.push({
        club: o.id,
        wage: Math.round(E.wageOf(o.id, row.rating) * rnd(0.9,1.25) / 1e5)*1e5,
        years: rint(2,4),
        why: pick(reasons),
        better: c.t > cur.t ? 1 : (c.t < cur.t ? -1 : 0)
      });
    });
    return out;
  };

  /* ---------- الاعتزال ---------- */
  E.retirementReady = function(st){
    if(st.age>=35) return true;
    if(st.age>=33 && st.g.hea<35) return true;
    if(st.age>=32 && st.g.hea<25) return true;
    return false;
  };
  E.forcedRetirement = function(st){ return st.g.hea<15 || st.age>=38; };

  E.verdict = function(st){
    var s = st.stats;
    var avg = s.apps ? s.ratingSum/s.apps : 0;
    var score = s.goals*0.30 + s.assists*0.20 + st.trophies.length*8 + st.awards.length*9 +
                Math.max(0,(avg-6.5))*90 + st.g.fam*0.25 + st.nt.goals*0.4 + st.nt.caps*0.08;
    var t;
    if(score >= 380) t = 'أسطورة الكورة المصرية';
    else if(score >= 300) t = 'نجم عالمي بجد';
    else if(score >= 220) t = 'لاعب كبير وعمل مسيرة تحترم';
    else if(score >= 150) t = 'لاعب محترم عاش من الكورة';
    else if(score >= 90) t = 'مسيرة عادية بس حقيقية';
    else t = 'حلم اتقفل بدري';
    return {title:t, score:Math.round(score), avg:Math.round(avg*100)/100};
  };

  E.moneyText = function(v, clubId){
    if(v < 0) return 'عليك ' + E.moneyText(-v, clubId);
    var abroad = clubId && HARA.clubs[clubId] && HARA.clubs[clubId].t>=3 && !HARA.clubs[clubId].gulf;
    if(abroad){
      var eur = v/50;
      if(Math.abs(eur) >= 1e6) return (eur/1e6).toFixed(eur>=1e7?0:1)+' مليون يورو';
      if(Math.abs(eur) >= 1e3) return Math.round(eur/1e3)+' ألف يورو';
      return Math.round(eur)+' يورو';
    }
    if(Math.abs(v) >= 1e6) return (v/1e6).toFixed(v>=1e7?0:1)+' مليون جنيه';
    if(Math.abs(v) >= 1e3) return Math.round(v/1e3)+' ألف جنيه';
    return Math.round(v)+' جنيه';
  };

  E.num = function(n){ return String(Math.round(n)); };
})();
