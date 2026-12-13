/* التطبيق: الشاشات والمسار */
window.HARA = window.HARA || {};
(function(){
  var E = HARA.engine, U = HARA.ui;
  var stage = document.getElementById('stage');
  var railEl = document.getElementById('rail');

  var A = {
    st:null, screen:'cover', card:null, last:null,
    dueQueue:[], dueIdx:0, row:null, offers:[], before:null, matchResult:null,
    created:{name:'إسلام', pos:'ST', trait:'street'}, askedRetire:false
  };
  HARA.app = A;

  function snap(){ return {tal:A.st.g.tal, hea:A.st.g.hea, mind:A.st.g.mind, soc:A.st.g.soc, fam:A.st.g.fam}; }
  function persist(){ if(A.st) E.save(A.st); }
  function money(v){ return E.moneyText(v, A.st? A.st.club : 'acad'); }

  /* ---------- الشاشات ---------- */
  function scrCover(){
    var save = E.load();
    var resume = '';
    if(save){
      if(save.retired){
        resume = '<button class="btn ghost" data-act="resume">شوف نهاية مسيرتك — '+U.esc(save.name)+'</button>';
      } else {
        var c = HARA.clubs[save.club];
        resume = '<button class="btn ghost" data-act="resume">كمل مسيرتك — '+U.esc(save.name)+' · '+save.age+' سنة · '+c.n+'</button>';
      }
    }
    return '<div class="cover">'+
      '<div class="kicker">محاكي مسيرة كورة</div>'+
      '<h1>من الحارة<br><span>للملاعب</span></h1>'+
      '<div class="tag">عندك ١٤ سنة. كورة على الأسفلت، وحلم واحد.<br>كل قرار هتاخده النهارده هيرجع لك بعد سنتين.</div>'+
      '<div class="pitch-art">'+
        '<svg class="lines" viewBox="0 0 340 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+
          '<rect x="7" y="7" width="326" height="186" rx="12" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.42)" stroke-width="2"/>'+
          '<line x1="170" y1="7" x2="170" y2="193" stroke="rgba(255,255,255,.34)" stroke-width="2"/>'+
          '<circle cx="170" cy="100" r="34" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="2"/>'+
          '<circle cx="170" cy="100" r="3.5" fill="rgba(255,255,255,.55)"/>'+
          '<rect x="7" y="58" width="38" height="84" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="2"/>'+
          '<rect x="295" y="58" width="38" height="84" fill="none" stroke="rgba(255,255,255,.34)" stroke-width="2"/>'+
          '<rect x="7" y="82" width="16" height="36" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2"/>'+
          '<rect x="317" y="82" width="16" height="36" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2"/>'+
        '</svg>'+
        '<div class="ball"></div>'+
      '</div>'+
      '<div class="facts">'+
        '<span class="chip gold">بدون نت</span>'+
        '<span class="chip">بدون إعلانات</span>'+
        '<span class="chip">مسيرة كاملة</span>'+
        '<span class="chip">بيتحفظ تلقائي</span>'+
      '</div>'+
      '<div style="margin-top:18px;display:flex;flex-direction:column;gap:10px">'+
        '<button class="btn" data-act="new">ابدأ مسيرة جديدة</button>'+
        resume+
      '</div>'+
      '<div class="footnote">اللعبة بتشتغل من غير إنترنت، وكل حاجة بتتحفظ على جهازك</div>'+
    '</div>';
  }

  function scrCreate(){
    var pos = ['ST','W','AM','CM','CB','GK'].map(function(k){
      return '<button class="choice" data-act="pos" data-v="'+k+'" aria-pressed="'+(A.created.pos===k)+'">'+
        '<b>'+HARA.positions[k].name+'</b><small>'+HARA.positions[k].short+'</small></button>';
    }).join('');
    var tr = Object.keys(E.traits).map(function(k){
      return '<button class="choice" data-act="trait" data-v="'+k+'" aria-pressed="'+(A.created.trait===k)+'">'+
        '<b>'+E.traits[k].n+'</b><small>'+E.traits[k].d+'</small></button>';
    }).join('');
    return '<div class="panel">'+
        '<div class="field"><label for="nm">اسمك على القميص</label>'+
          '<input class="input" id="nm" maxlength="18" value="'+U.esc(A.created.name)+'" autocomplete="off"></div>'+
        '<div class="field"><label>بتلعب فين؟</label><div class="choices">'+pos+'</div></div>'+
        '<div class="field" style="margin-bottom:4px"><label>انت مين؟</label><div class="choices" style="grid-template-columns:1fr">'+tr+'</div></div>'+
      '</div>'+
      '<button class="btn" data-act="start">ابدأ من الحارة</button>'+
      '<div class="footnote">اختيارك في البداية بيغيّر الأرقام اللي هتبدأ بيها، مش المصير</div>';
  }

  function scrHub(){
    var st = A.st, c = HARA.clubs[st.club], lg = HARA.leagues[c.lg];
    var ss = st.seasonState || {cardCount:0};
    var per = E.cardsPerSeason(st);
    var left = Math.max(0, per - ss.cardCount);
    var dots = '';
    for(var i=0;i<per;i++) dots += '<i class="'+(i<ss.cardCount?'done':'')+'"></i>';
    var nextText = left>0
      ? 'فاضل '+left+' قرار في الموسم ده، وبعدها ماتش كبير هتلعبه بنفسك.'
      : 'الماتش الكبير مستنيك.';
    var seasonLabel = st.age<=15 ? 'سنة في الحارة' : (st.age<=17 ? 'سنة في الأكاديمية' : 'موسم');
    return U.topbar(st)+
      '<div class="hub-hero">'+
        '<div class="yr">'+st.year+' · '+seasonLabel+'</div>'+
        '<h2>'+c.n+'</h2>'+
        '<div class="meta">'+HARA.positions[st.pos].name+' · '+st.age+' سنة'+(lg.name!==c.n?(' · '+lg.name):'')+'</div>'+
        '<div class="season-dots">'+dots+'</div>'+
      '</div>'+
      '<div class="quick">'+
        '<div class="stat-box"><div class="k">فلوسك</div><div class="v" style="font-size:15px">'+(st.money>0?money(st.money):'لسه مفيش')+'</div></div>'+
        '<div class="stat-box"><div class="k">بطولات</div><div class="v">'+st.trophies.length+'</div></div>'+
      '</div>'+
      '<div class="panel">'+
        '<div class="h-sec">الخطوة الجاية</div>'+
        '<p style="margin:0;font-size:14.5px;color:#cfe0d4;line-height:1.7">'+nextText+'</p>'+
      '</div>'+
      '<button class="btn" data-act="go">'+(left>0?'يلا نشوف القرار':'ادخل الماتش')+'</button>'+
      '<div class="footnote">'+(st.pending.length? 'في قرارات قديمة لسه هترجع لك في المواسم الجاية' : 'كل قرار بيتحفظ')+'</div>';
  }

  function scrCard(){
    var card = A.card, st = A.st;
    var opts = card.a.map(function(o,i){
      return '<button class="opt" data-act="pick" data-i="'+i+'">'+
        '<span class="arrow">'+(i===0?'→':'←')+'</span>'+
        '<span class="txt">'+U.esc(o.l)+'</span></button>';
    }).join('');
    var ss = st.seasonState || {cardCount:0};
    var per = E.cardsPerSeason(st);
    return U.topbar(st)+
      '<div class="card-progress"><span>'+st.year+' · '+HARA.clubs[st.club].n+'</span><span>قرار '+(ss.cardCount+1)+' من '+per+'</span></div>'+
      '<div class="card-wrap">'+
        '<div class="card" id="thecard">'+
          '<div class="card-top">'+
            '<span class="rar '+U.rarClass[card.r]+'">'+U.rarName[card.r]+'</span>'+
            '<span class="who-tag">'+U.esc(card.who)+'</span>'+
          '</div>'+
          '<div class="card-body"><h3>'+U.esc(card.t)+'</h3><p>'+U.esc(card.tx)+'</p></div>'+
          '<div class="card-opts">'+opts+'</div>'+
          '<div class="stamp yes" id="stampY">اختار ده</div>'+
          '<div class="stamp no" id="stampN">اختار ده</div>'+
        '</div>'+
      '</div>'+
      '<div class="drag-hint">اسحب الكارت يمين أو شمال · أو اضغط على الاختيار</div>';
  }

  function scrOutcome(){
    var l = A.last;
    var altHTML = l.other.map(function(o){
      return '<div class="alt">'+
        '<div class="lbl">لو كنت اخترت: '+U.esc(o.l)+'</div>'+
        '<p>'+U.esc(o.out)+'</p>'+
        U.fxChips(o.fx, (o.m||o.money||0), A.st.club)+
      '</div>';
    }).join('');
    return U.topbar(A.st)+
      '<div class="out-card">'+
        '<div class="lbl">اللي حصل</div>'+
        '<p>'+U.esc(l.opt.out)+'</p>'+
        U.fxChips(l.opt.fx, l.cash, A.st.club)+
      '</div>'+
      altHTML+
      '<button class="btn" data-act="after-card">كمّل</button>'+
      (l.opt.later? '<div class="footnote">القرار ده هيرجع لك تاني بعد '+l.opt.later.in+' مواسم</div>' : '');
  }

  function scrDue(){
    var d = A.dueQueue[A.dueIdx];
    return U.topbar(A.st)+
      '<div class="out-card" style="border-color:rgba(240,194,77,.4);background:rgba(240,194,77,.07)">'+
        '<div class="lbl">قرار من موسم '+(d.fromSeason||'')+' رجع لك دلوقتي</div>'+
        '<h3 style="font-family:Lalezar;font-size:23px;margin:2px 0 8px;color:#fff">'+U.esc(d.title)+'</h3>'+
        '<p>'+U.esc(d.text)+'</p>'+
        U.fxChips(d.fx)+
        '<div class="footnote" style="text-align:right;padding-top:10px">ده أثر قرار: «'+U.esc(d.from)+'»</div>'+
      '</div>'+
      '<button class="btn" data-act="after-due">'+(A.dueIdx+1 < A.dueQueue.length ? 'كمّل' : 'تمام')+'</button>';
  }

  function scrMatch(){
    var st = A.st, c = HARA.clubs[st.club];
    return U.topbar(st)+
      '<div id="match-root"></div>';
  }

  function scrSeason(){
    var st = A.st, row = A.row;
    var growth = ['tal','hea','mind','soc','fam'].filter(function(k){
      return Math.round(st.g[k]) !== Math.round(A.before[k]);
    }).map(function(k){
      var d = Math.round(st.g[k]) - Math.round(A.before[k]);
      return '<span class="fx '+(d>0?'up':'down')+'">'+(d>0?'+':'')+d+' '+U.gaugeLabel[k]+'</span>';
    }).join('');
    var tr = row.trophies.map(function(t){ return '<div class="trophy"><span class="ic">🏆</span><div><b>'+U.esc(t)+'</b><small>'+HARA.clubs[st.club].n+' · '+row.year+'</small></div></div>'; }).join('');
    var aw = row.awards.map(function(a){ return '<div class="trophy"><span class="ic">⭐</span><div><b>'+U.esc(a)+'</b><small>جايزة فردية · '+row.year+'</small></div></div>'; }).join('');
    return U.topbar(st)+
      '<div class="sum-head"><div class="yr">نهاية موسم '+row.year+'</div><h2>'+U.esc(row.club)+'</h2>'+
        '<div style="color:#b7cfc0;font-size:13px">'+U.esc(row.lg)+' · المركز '+(row.champion?'الأول':'ال'+row.place)+'</div></div>'+
      '<div class="panel">'+
        '<table class="table">'+
          '<tr><td>الماتشات</td><td>'+row.apps+'</td></tr>'+
          '<tr><td>الأهداف</td><td>'+row.goals+'</td></tr>'+
          '<tr><td>صناعة الأهداف</td><td>'+row.assists+'</td></tr>'+
          (row.cs? '<tr><td>شباك نظيفة</td><td>'+row.cs+'</td></tr>':'')+
          '<tr><td>متوسط التقييم</td><td>'+row.rating.toFixed(2)+'</td></tr>'+
          '<tr><td>راتب الموسم</td><td>'+E.moneyText(row.wage, st.club)+'</td></tr>'+
          (row.ntCaps? '<tr><td>مع المنتخب</td><td>'+row.ntCaps+' ماتش · '+row.ntGoals+' هدف</td></tr>':'')+
        '</table>'+
        (growth? '<div class="fx-row" style="margin-top:12px">'+growth+'</div>' : '')+
      '</div>'+
      (tr? '<div>'+tr+aw+'</div>' : (aw? '<div>'+aw+'</div>' : ''))+
      '<button class="btn" data-act="after-season">'+(E.retirementReady(st)?'فكر في اللي جاي':'كمّل للموسم الجديد')+'</button>';
  }

  function scrTransfer(){
    var st = A.st;
    var list = A.offers.map(function(o){
      var c = HARA.clubs[o.club];
      var lg = HARA.leagues[c.lg];
      var tier = c.t>=5?'نخبة':(c.t>=4?'كبير':(c.t>=3?'أوروبا':'محلي'));
      var tcls = c.t>=5?'t-elite':(c.t>=4?'t-mid':'t-low');
      return '<button class="offer" data-act="offer" data-id="'+o.club+'">'+
        '<div class="row1"><div class="badge">'+c.s+'</div>'+
          '<div style="flex:1;min-width:0"><div class="cn">'+c.n+'</div><div class="cl">'+lg.name+'</div></div>'+
          '<span class="tierpill '+tcls+'">'+tier+'</span></div>'+
        '<div class="row2"><span>'+E.moneyText(o.wage, o.club)+' / سنة</span><span>'+o.years+' سنين</span>'+
          '<span>'+(o.better>0?'خطوة لفوق':(o.better<0?'خطوة لتحت':'نفس المستوى'))+'</span></div>'+
        '<div class="why">'+U.esc(o.why)+'</div>'+
      '</button>';
    }).join('');
    var c = HARA.clubs[st.club];
    return U.topbar(st)+
      '<div class="sum-head"><div class="yr">سوق الانتقالات</div><h2>العروض</h2>'+
        '<div style="color:#b7cfc0;font-size:13px">'+(A.offers.length? A.offers.length+' عرض على الطاولة' : 'مفيش عروض جدية الموسم ده')+'</div></div>'+
      (list || '<div class="panel"><p style="margin:0;color:#cfe0d4;font-size:14.5px">محدش جالك بعرض يستاهل. أحسن حاجة إنك تكمل في مكانك وتشتغل على نفسك.</p></div>')+
      '<button class="btn ghost" data-act="offer" data-id="stay">أقعد في '+c.n+'</button>';
  }

  function scrRetire(){
    var st = A.st;
    var forced = st.g.hea < 15 || st.age>=38;
    return U.topbar(st)+
      '<div class="end-hero">'+
        '<div class="k">قرار كبير</div>'+
        '<h1 style="font-size:30px">تعتزل؟</h1>'+
        '<div class="verdict">عندك '+st.age+' سنة · '+st.stats.apps+' ماتش · '+st.stats.goals+' هدف</div>'+
        '<div class="nm2">جسمك بيقول حاجة، وقلبك بيقول حاجة تانية.</div>'+
      '</div>'+
      '<div class="panel"><p style="margin:0;font-size:15px;line-height:1.8;color:#dbe8e0">'+
        (forced? 'الدكتور قالك إن الاستمرار بقى خطر على صحتك. القرار مش في إيدك المرة دي.'
               : 'تقدر تعتزل دلوقتي وتقفل المسيرة بكرامة، أو تكمل موسم كمان وتحاول تاخد حاجة تفضل في الذاكرة.')+
      '</p></div>'+
      '<button class="btn" data-act="retire">'+(forced?'اعتزل':'اعتزل وأقفل المسيرة')+'</button>'+
      (forced?'':'<button class="btn ghost" data-act="keep">موسم كمان</button>');
  }

  function storyOf(st){
    var v = E.verdict(st);
    var spells = [];
    st.log.forEach(function(l){
      if(l.kind==='season'){
        var last = spells[spells.length-1];
        if(!last || last.club!==l.row.club) spells.push({club:l.row.club, from:l.row.year, to:l.row.year, n:1});
        else { last.to = l.row.year; last.n++; }
      }
    });
    var p = [];
    p.push('بدأت من حارة عادية، والكورة كانت الحاجة الوحيدة اللي بتفرّحك. لعبت '+HARA.positions[st.pos].name+
      '، ووصلت بعد '+st.stats.seasons+' موسم لـ'+st.stats.apps+' ماتش رسمي.');
    if(spells.length){
      var top = spells.slice().sort(function(a,b){ return b.n-a.n; }).slice(0,5)
        .map(function(c){ return c.club+(c.from!==c.to?(' ('+c.from+'–'+c.to+')'):(' ('+c.from+')')); });
      var extra = spells.length > 5 ? '، وغيرهم '+ (spells.length-5) +' نادي' : '';
      p.push('لبست قميص '+top.join('، ')+extra+'.');
    }
    var lgT = st.trophies.filter(function(t){return t.kind==='league';}).length;
    var cupT = st.trophies.filter(function(t){return t.kind==='cup';}).length;
    var contT = st.trophies.filter(function(t){return t.kind==='cont';}).length;
    var tro = [];
    if(lgT) tro.push(lgT+' لقب دوري');
    if(cupT) tro.push(cupT+' كأس');
    if(contT) tro.push(contT+' بطولة قارية');
    var awardNames = [];
    st.awards.forEach(function(a){ if(awardNames.indexOf(a.name)<0) awardNames.push(a.name); });
    p.push('سجلت '+st.stats.goals+' هدف وصنعت '+st.stats.assists+'. '+
      (tro.length? 'وعلى الرف '+tro.join(' و')+'. ' : 'ومعندكش بطولات جماعية. ')+
      (awardNames.length? 'وخدت '+st.awards.length+' جايزة فردية، منهم '+awardNames.slice(0,3).join(' و')+'.' : ''));
    if(st.nt.caps) p.push('لعبت '+st.nt.caps+' ماتش مع منتخب مصر وسجلت '+st.nt.goals+' هدف.');

    var f = st.flags;
    var bits = [];
    if(f.academy) bits.push('فتحت أكاديمية في الحارة، ومنها طلع لعيبة محترفين');
    if(f.charity) bits.push('جدّدت ملعب المدرسة اللي اتعلمت فيها');
    if(f.coach) bits.push('دخلت التدريب بعد الاعتزال');
    if(f.media) bits.push('بقيت محلل في التلفزيون');
    if(f.married) bits.push('اتجوزت واستقريت');
    if(f.gambling) bits.push('واتورطت في قضية مراهنات لسه الناس بتتكلم عنها');
    if(f.scandal) bits.push('وفضلت صورة غلط ملازماك سنين');
    if(f.school) bits.push('وعمرك ما سبت المدرسة غير لما خلصتها');
    if(f.homecoming) bits.push('ورجعت تقفل مسيرتك في مصر');
    if(bits.length) p.push(bits.join('، ')+'.');

    if(v.score>=175) p.push('الناس بتحكي عنك في الحارة لحد اليوم، وكل ولد بيلعب على الأسفلت بيعرف اسمك.');
    else if(v.score>=110) p.push('مش أسطورة، بس مسيرة تتحكى. الناس في الحارة بتفتخر بيك، وده مش حاجة صغيرة.');
    else p.push('الحلم ما كملش لحد الآخر، بس انت جربت أكتر من كل اللي قعدوا على القهوة يحلموا.');

    return {verdict:v, paragraphs:p, spells:spells};
  }

  function scrEnd(){
    var st = A.st;
    if(!st.ending) st.ending = storyOf(st);
    var s = st.ending, v = s.verdict;
    var avg = st.stats.apps ? (st.stats.ratingSum/st.stats.apps).toFixed(2) : '—';
    var tro = st.trophies.map(function(t){
      return '<div class="tl-item"><div class="y">'+t.year+'</div><div class="d">'+U.esc(t.name)+'<small>'+U.esc(t.club)+'</small></div></div>';
    }).join('');
    var aw = st.awards.map(function(a){
      return '<div class="tl-item"><div class="y">'+a.year+'</div><div class="d">'+U.esc(a.name)+'<small>'+U.esc(a.club)+'</small></div></div>';
    }).join('');
    var seasons = st.log.filter(function(l){return l.kind==='season';}).map(function(l){
      var r = l.row;
      return '<tr><td>'+r.year+'</td><td style="text-align:right">'+U.esc(r.club)+'</td><td style="text-align:left">'+r.apps+'م · '+r.goals+'هـ · '+r.rating.toFixed(1)+'</td></tr>';
    }).join('');
    return '<div class="end-hero">'+
        '<div class="k">نهاية المسيرة</div>'+
        '<h1>'+U.esc(st.name)+'</h1>'+
        '<div class="verdict">'+U.esc(v.title)+'</div>'+
        '<div class="nm2">اعتزل عند '+st.age+' سنة · '+st.stats.seasons+' موسم</div>'+
        '<div class="bignums">'+
          '<div><b>'+st.stats.apps+'</b><small>ماتش</small></div>'+
          '<div><b>'+st.stats.goals+'</b><small>هدف</small></div>'+
          '<div><b>'+st.stats.assists+'</b><small>صناعة</small></div>'+
          '<div><b>'+st.trophies.length+'</b><small>بطولة</small></div>'+
          '<div><b>'+st.awards.length+'</b><small>جايزة</small></div>'+
          '<div><b>'+avg+'</b><small>تقييم</small></div>'+
        '</div>'+
      '</div>'+
      '<div class="panel story">'+s.paragraphs.map(function(x){ return '<p>'+U.esc(x)+'</p>'; }).join('')+'</div>'+
      (tro? '<div class="panel"><div class="h-sec">البطولات</div><div class="timeline-list">'+tro+'</div></div>' : '')+
      (aw? '<div class="panel"><div class="h-sec">الجوايز الفردية</div><div class="timeline-list">'+aw+'</div></div>' : '')+
      '<div class="panel"><div class="h-sec">كل المواسم</div><table class="table">'+seasons+'</table></div>'+
      '<button class="btn" data-act="archive">افتح دفتر المسيرة ('+st.decisions.length+' قرار)</button>'+
      '<button class="btn ghost" data-act="new">ابدأ مسيرة جديدة</button>';
  }

  function scrArchive(){
    var st = A.st;
    var bySeason = {};
    st.decisions.forEach(function(d){ (bySeason[d.season] = bySeason[d.season]||[]).push(d); });
    var html = Object.keys(bySeason).sort(function(a,b){return a-b;}).map(function(sn){
      return '<div class="panel"><div class="h-sec">موسم '+sn+'</div>'+
        bySeason[sn].map(function(d){
          return '<div class="deck-item">'+
            '<div class="t"><span class="rar '+U.rarClass[d.r]+'" style="margin-inline-end:6px">'+U.rarName[d.r]+'</span>'+U.esc(d.t)+'</div>'+
            '<div class="picked">اخترت: '+U.esc(d.picked)+'</div>'+
            '<div class="c">'+U.esc(d.alt && d.alt[0] ? 'الاختيار التاني كان: '+d.alt[0].out : '')+'</div>'+
          '</div>';
        }).join('')+
      '</div>';
    }).join('');
    return U.topbar(st)+
      '<div class="sum-head"><h2>دفتر المسيرة</h2><div style="color:#b7cfc0;font-size:13px">كل قرار اتاخد، وكل حاجة كنت ممكن تعملها</div></div>'+
      (html || '<div class="panel">لسه مفيش قرارات.</div>')+
      '<button class="btn ghost" data-act="back">رجوع</button>';
  }

  /* ---------- الرسم ---------- */
  var backTo = 'hub';
  function render(){
    var html = '';
    switch(A.screen){
      case 'cover': html = scrCover(); break;
      case 'create': html = scrCreate(); break;
      case 'hub': html = scrHub(); break;
      case 'card': html = scrCard(); break;
      case 'outcome': html = scrOutcome(); break;
      case 'due': html = scrDue(); break;
      case 'match': html = scrMatch(); break;
      case 'season': html = scrSeason(); break;
      case 'transfer': html = scrTransfer(); break;
      case 'retire': html = scrRetire(); break;
      case 'end': html = scrEnd(); break;
      case 'archive': html = scrArchive(); break;
    }
    stage.className = 'stage screen-' + A.screen;
    stage.innerHTML = html;
    if(['outcome','due','transfer','retire','season','end','archive'].indexOf(A.screen) >= 0){
      var tb = stage.querySelector('.topbar');
      var body = document.createElement('div');
      body.className = 'screen-body';
      Array.prototype.slice.call(stage.children).forEach(function(k){ if(k!==tb) body.appendChild(k); });
      stage.appendChild(body);
    }
    var hasRail = !!(A.st && A.screen!=='cover' && A.screen!=='create');
    railEl.innerHTML = hasRail ? U.rail(A.st) : '';
    railEl.setAttribute('aria-hidden', hasRail?'false':'true');
    document.getElementById('app').classList.toggle('no-rail', !hasRail);
    window.scrollTo(0,0);
    if(A.screen==='card') bindSwipe();
    if(A.screen==='match') mountMatch();
    if(A.screen==='create') bindName();
  }

  function bindName(){
    var inp = document.getElementById('nm');
    if(!inp) return;
    inp.addEventListener('input', function(){ A.created.name = inp.value; });
  }

  /* ---------- المسار ---------- */
  function go(screen){ A.screen = screen; render(); }

  function startCareer(){
    var nm = (A.created.name||'').trim() || 'إسلام';
    A.st = E.newCareer(nm, A.created.pos, A.created.trait);
    A.before = snap();
    E.beginSeason(A.st);
    persist();
    A.dueQueue = []; A.dueIdx = 0;
    go('hub');
  }

  function drawNext(){
    var c = E.drawCard(A.st);
    if(!c){ // خلصت الكروت، ندخل الماتش
      go('match'); return;
    }
    A.card = c;
    go('card');
  }

  function choose(i){
    var card = A.card;
    var opt = card.a[i];
    A.last = E.chooseOption(A.st, card, i);
    if(opt.flag) A.st.flags[opt.flag] = true;
    persist();
    go('outcome');
  }

  function afterCard(){
    A.st.seasonState.cardCount++;
    persist();
    if(A.st.seasonState.cardCount >= E.cardsPerSeason(A.st)) go('match');
    else drawNext();
  }

  function mountMatch(){
    var root = document.getElementById('match-root');
    if(!root) return;
    HARA.match.play(root, A.st, {
      onEnd: function(res){
        A.matchResult = res;
        A.st.seasonState.goals += res.goals;
        A.st.seasonState.assists += res.assists;
        A.st.seasonState.ratings.push(res.rating);
        A.st.seasonState.matchPlayed = true;
        if(res.win) A.st.g.soc = Math.min(100, A.st.g.soc + 2);
        if(res.goals>=2) A.st.g.fam = Math.min(100, A.st.g.fam + 2);
        persist();
        endSeasonNow();
      }
    });
  }

  function endSeasonNow(){
    A.row = E.endSeason(A.st);
    A.st.seasonState = null;
    persist();
    go('season');
  }

  function afterSeason(){
    if(E.forcedRetirement(A.st)){ finishCareer(); return; }
    if(E.retirementReady(A.st)){
      A.askedRetire = true;
      go('retire');
      return;
    }
    openTransfer();
  }

  function openTransfer(){
    A.offers = E.offers(A.st, A.row);
    go('transfer');
  }

  function nextSeason(){
    var st = A.st;
    st.season++; st.year++; st.age++;
    A.before = snap();
    var due = E.beginSeason(st);
    A.dueQueue = due || []; A.dueIdx = 0;
    A.row = null; A.offers = [];
    persist();
    if(A.dueQueue.length) go('due');
    else go('hub');
  }

  function chooseOffer(id){
    var st = A.st;
    if(id !== 'stay'){
      var c = HARA.clubs[id];
      var bonus = Math.round(E.wageOf(id, A.row? A.row.rating : 7) * 0.35 / 1e5)*1e5;
      var up = HARA.clubs[id].t > HARA.clubs[st.club].t;
      st.club = id;
      st.money += bonus;
      st.contractYears = 2 + Math.floor(Math.random()*2);
      st.g.soc = Math.max(1, st.g.soc - (up ? 3 : 6));
      if(c.t>=3) st.flags.abroad = true;
      st.log.push({kind:'move', season:st.season, age:st.age, text:'انتقل إلى '+c.n, club:c.n});
    } else {
      st.contractYears = 2 + Math.floor(Math.random()*2);
    }
    persist();
    nextSeason();
  }

  function finishCareer(){
    var st = A.st;
    st.retired = true;
    st.ending = storyOf(st);
    persist();
    go('end');
  }

  /* ---------- الأحداث ---------- */
  stage.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]');
    if(!b) return;
    var act = b.getAttribute('data-act');
    if(act==='new'){ E.clear(); A.st=null; A.created={name:'إسلام',pos:'ST',trait:'street'}; go('create'); }
    else if(act==='resume'){
      var s = E.load();
      if(s){
        A.st = s;
        if(s.retired){ go('end'); }
        else { A.before = snap(); go('hub'); }
      }
    }
    else if(act==='pos'){ A.created.pos = b.getAttribute('data-v'); render(); }
    else if(act==='trait'){ A.created.trait = b.getAttribute('data-v'); render(); }
    else if(act==='start'){ startCareer(); }
    else if(act==='go'){
      var st = A.st;
      if(st.seasonState && st.seasonState.cardCount >= E.cardsPerSeason(st)) go('match');
      else drawNext();
    }
    else if(act==='pick'){ choose(parseInt(b.getAttribute('data-i'),10)); }
    else if(act==='after-card'){ afterCard(); }
    else if(act==='after-due'){
      E.applyDue(A.st, A.dueQueue[A.dueIdx]);
      A.dueIdx++;
      persist();
      if(A.dueIdx < A.dueQueue.length) go('due'); else go('hub');
    }
    else if(act==='after-season'){ afterSeason(); }
    else if(act==='offer'){ chooseOffer(b.getAttribute('data-id')); }
    else if(act==='retire'){ finishCareer(); }
    else if(act==='keep'){ openTransfer(); }
    else if(act==='archive'){ backTo = A.screen; go('archive'); }
    else if(act==='back'){ go(backTo); }
  });

  railEl.addEventListener('click', function(e){
    var b = e.target.closest('[data-act]');
    if(!b) return;
    if(b.getAttribute('data-act')==='archive'){ backTo = A.screen; go('archive'); }
  });

  document.addEventListener('keydown', function(e){
    if(A.screen!=='card') return;
    if(e.key==='ArrowRight'){ choose(0); }
    if(e.key==='ArrowLeft'){ choose(1); }
  });

  /* ---------- السحب ---------- */
  function bindSwipe(){
    var card = document.getElementById('thecard');
    if(!card) return;
    var sx=0, sy=0, dx=0, dy=0, dragging=false, decided=false;
    var stampY = document.getElementById('stampY');
    var stampN = document.getElementById('stampN');

    card.addEventListener('pointerdown', function(e){
      if(e.target.closest('button')) return;
      dragging = true; decided=false; sx = e.clientX; sy = e.clientY; dx=0; dy=0;
      card.style.transition = 'none';
      card.setPointerCapture && card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', function(e){
      if(!dragging) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      if(Math.abs(dy) > Math.abs(dx)*1.4) return;
      var rot = dx/22;
      card.style.transform = 'translateX('+dx+'px) rotate('+rot+'deg)';
      var p = Math.min(1, Math.abs(dx)/110);
      if(stampY) stampY.style.opacity = dx>0? p:0;
      if(stampN) stampN.style.opacity = dx<0? p:0;
    });
    function up(){
      if(!dragging) return;
      dragging = false;
      card.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
      if(Math.abs(dx) > 92 && !decided){
        decided = true;
        var dir = dx>0 ? 0 : 1;
        card.style.transform = 'translateX('+(dx>0?520:-520)+'px) rotate('+(dx>0?18:-18)+'deg)';
        setTimeout(function(){ choose(dir); }, 160);
        return;
      }
      card.style.transform = 'translateX(0) rotate(0)';
      if(stampY) stampY.style.opacity = 0;
      if(stampN) stampN.style.opacity = 0;
    }
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
    card.addEventListener('pointerleave', function(){ if(dragging) up(); });
  }

  /* ---------- البداية ---------- */
  var existing = E.load();
  if(existing && !existing.retired){
    A.st = existing;
    A.before = snap();
    go('hub');
  } else {
    go('cover');
  }
})();
