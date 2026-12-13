/* أدوات الواجهة */
window.HARA = window.HARA || {};
(function(){
  var U = {};
  HARA.ui = U;

  U.GL = [
    {k:'tal',  label:'موهبة',  cls:'g-talent'},
    {k:'hea',  label:'صحة',    cls:'g-health'},
    {k:'mind', label:'عقل',    cls:'g-mind'},
    {k:'soc',  label:'اجتماعي',cls:'g-social'},
    {k:'fam',  label:'شهرة',   cls:'g-fame'}
  ];

  U.gaugeLabel = {tal:'موهبة', hea:'صحة', mind:'عقل', soc:'اجتماعي', fam:'شهرة'};

  U.gaugesHTML = function(st){
    return '<div class="gauges">' + U.GL.map(function(g){
      var v = Math.round(st.g[g.k]);
      return '<div class="gauge '+g.cls+'">'+
        '<div class="gl"><span>'+g.label+'</span><b>'+v+'</b></div>'+
        '<div class="bar"><i style="width:'+v+'%"></i></div>'+
      '</div>';
    }).join('') + '</div>';
  };

  U.crestOf = function(clubId){
    var c = HARA.clubs[clubId] || HARA.clubs.acad;
    return '<div class="crest">'+c.s+'</div>';
  };

  U.topbar = function(st){
    var c = HARA.clubs[st.club];
    return '<div class="topbar">'+
      '<div class="topbar-row">'+
        U.crestOf(st.club)+
        '<div class="who"><div class="nm">'+st.name+'</div>'+
        '<div class="sub">'+c.n+' · '+st.age+' سنة · '+HARA.positions[st.pos].name+'</div></div>'+
        '<div class="money">'+HARA.engine.moneyText(st.money, st.club)+'</div>'+
      '</div>'+
      U.gaugesHTML(st)+
    '</div>';
  };

  U.rail = function(st){
    if(!st) return '';
    var c = HARA.clubs[st.club];
    var lg = HARA.leagues[c.lg];
    var avg = st.stats.apps ? (st.stats.ratingSum/st.stats.apps).toFixed(2) : '—';
    return ''+
      '<div class="rail-player">'+U.crestOf(st.club)+
        '<div class="who"><div class="nm">'+st.name+'</div>'+
        '<div class="sub">'+c.n+' · '+lg.name+'</div></div>'+
      '</div>'+
      '<div class="rail-gauges">'+U.GL.map(function(g){
        var v = Math.round(st.g[g.k]);
        return '<div class="gauge '+g.cls+'">'+
          '<div class="gl"><span>'+g.label+'</span><b>'+v+'</b></div>'+
          '<div class="bar"><i style="width:'+v+'%"></i></div></div>';
      }).join('')+'</div>'+
      '<div class="rail-stats">'+
        '<div class="stat-box"><div class="k">العمر</div><div class="v">'+st.age+' <small>سنة</small></div></div>'+
        '<div class="stat-box"><div class="k">الموسم</div><div class="v">'+(st.season)+'</div></div>'+
        '<div class="stat-box"><div class="k">ماتشات</div><div class="v">'+st.stats.apps+'</div></div>'+
        '<div class="stat-box"><div class="k">أهداف</div><div class="v">'+st.stats.goals+'</div></div>'+
        '<div class="stat-box"><div class="k">تقييم</div><div class="v">'+avg+'</div></div>'+
        '<div class="stat-box"><div class="k">بطولات</div><div class="v">'+st.trophies.length+'</div></div>'+
      '</div>'+
      '<div class="rail-sec">الفلوس</div>'+
      '<div class="stat-box"><div class="v">'+HARA.engine.moneyText(st.money, st.club)+'</div>'+
        '<div class="k">راتب الموسم: '+HARA.engine.moneyText(st.wage, st.club)+'</div></div>'+
      '<div class="rail-sec">قرارات اتاخدت</div>'+
      '<div class="stat-box"><div class="v">'+st.decisions.length+' <small>قرار</small></div>'+
        '<div class="k">'+st.trophies.length+' بطولة · '+st.awards.length+' جايزة</div></div>'+
      '<button class="btn ghost small" style="width:100%;margin-top:14px" data-act="archive">دفتر المسيرة</button>';
  };

  var NORM = {tal:'tal',talent:'tal',hea:'hea',health:'hea',mind:'mind',soc:'soc',social:'soc',fam:'fam',fame:'fam'};
  U.fxChips = function(fx, money, clubId){
    var out = [];
    if(fx) Object.keys(fx).forEach(function(k){
      var d = fx[k]; if(!d) return;
      var key = NORM[k] || k;
      if(key==='money' || key==='cash'){
        out.push('<span class="fx cash">'+(d>0?'+':'')+HARA.engine.moneyText(d, clubId||'acad')+'</span>');
        return;
      }
      var lbl = U.gaugeLabel[key] || k;
      out.push('<span class="fx '+(d>0?'up':'down')+'">'+lbl+' '+(d>0?'+':'')+d+'</span>');
    });
    if(money) out.push('<span class="fx cash">'+(money>0?'+':'')+HARA.engine.moneyText(money, clubId||'acad')+'</span>');
    return out.length? '<div class="fx-row">'+out.join('')+'</div>' : '';
  };

  U.toast = function(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(U._tt);
    U._tt = setTimeout(function(){ t.classList.remove('on'); }, 2200);
  };

  U.rarName = {1:'عادي', 2:'نادر', 3:'أسطوري'};
  U.rarClass = {1:'', 2:'r2', 3:'r3'};

  U.esc = function(s){
    return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  };
})();
