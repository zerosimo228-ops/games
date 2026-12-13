/* الماتش المباشر: ساعة بتجري، ونتيجة بتتحرك، ولحظات بتوقف الماتش */
window.HARA = window.HARA || {};
(function(){
  var M = {};
  HARA.match = M;
  function pickOne(a){ return a[Math.floor(Math.random()*a.length)]; }

  var OPPS = {
    EG: ['الزمالك','بيراميدز','المصري','الإسماعيلي','إنبي','سموحة','طلائع الجيش','البنك الأهلي','الجونة','حرس الحدود','المقاولون','سيراميكا'],
    EN: ['تشيلسي','توتنهام','نيوكاسل','أستون فيلا','وست هام','برايتون','إيفرتون','كريستال بالاس','فولهام','برينتفورد'],
    ES: ['أتلتيكو مدريد','إشبيلية','فياريال','ريال سوسيداد','بيتيس','فالنسيا','أتلتيك بلباو','خيتافي'],
    IT: ['يوفنتوس','ميلان','إنتر','نابولي','روما','لاتسيو','أتالانتا','فيورنتينا','بولونيا'],
    DE: ['دورتموند','ليفركوزن','لايبزيج','شتوتجارت','فرانكفورت','فولفسبورج','فرايبورج','هوفنهايم'],
    FR: ['ليل','موناكو','مارسيليا','ليون','ريمس','نيس','رين','لانس'],
    PT: ['بنفيكا','بورتو','سبورتينج','براجا','فيتوريا','بوافيستا'],
    NL: ['أياكس','فينورد','إيندهوفن','أز ألكمار','أوتريخت','تفينتي'],
    BE: ['أندرلخت','كلوب بروج','جينك','ستاندارد لييج','جنت'],
    TR: ['غلطة سراي','بشكتاش','فنربخشة','طرابزون سبور','باشاك شهير'],
    GR: ['أولمبياكوس','باناثينايكوس','أيك أثينا','باوك','أريس'],
    AT: ['سالزبورج','شتورم جراتس','رابيد فيينا','لاسك','فولفسبورج النمساوي'],
    SA: ['الهلال','النصر','الاتحاد','الأهلي','الشباب','الاتفاق','الفتح','ضمك'],
    ACAD: ['فريق المدينة','ناشئين النادي','أكاديمية الأمل','فريق المدرسة']
  };

  var POSMOMENT = {ST:['ST','W','AM','any'], W:['W','ST','AM','any'], AM:['AM','W','CM','any'],
                   CM:['CM','AM','any'], CB:['CB','CM','any'], GK:['GK','any']};

  function momentPool(pos){
    var tags = POSMOMENT[pos] || ['any'];
    var list = HARA.moments.filter(function(m){
      if(m.pos.indexOf('GK')>=0 && pos!=='GK') return false;
      if(m.pos.indexOf('CB')>=0 && pos!=='CB') return false;
      for(var i=0;i<tags.length;i++){
        if(m.pos.indexOf(tags[i])>=0) return true;
      }
      return false;
    });
    return list.length?list:HARA.moments.slice();
  }

  M.play = function(root, st, opts){
    opts = opts || {};
    var club = HARA.clubs[st.club];
    var lg = HARA.leagues[club.lg];
    var opps = (OPPS[club.lg]||OPPS.EG).filter(function(n){ return n!==club.n; });
    var opp = opps[Math.floor(Math.random()*opps.length)];
    var isDerby = (club.lg==='EG' && ((club.n==='الأهلي'&&opp==='الزمالك')||(club.n==='الزمالك'&&opp==='الأهلي')));
    var title = isDerby ? 'ديربي القاهرة' : (club.lg==='ACAD' ? 'ماتش الناشئين' : 'قمة الجولة');

    var state = {
      minute: 0, us: 0, them: 0, running: true, speed: 2,
      goals: 0, assists: 0, saves: 0, fails: 0, rating: 6.4,
      usedMoments: [], pendingMoment: null, finished: false
    };

    var minutes = [12, 29, 47, 66, 84];
    var pool = momentPool(st.pos);
    var chosen = [];
    pool = pool.slice();
    for(var i=0;i<minutes.length && pool.length;i++){
      var idx = Math.floor(Math.random()*pool.length);
      chosen.push({min:minutes[i], m:pool.splice(idx,1)[0]});
    }
    var queue = chosen;

    root.innerHTML =
      '<div class="match">'+
        '<div class="sb">'+
          '<div class="team you"><span class="you-pill">فريقك</span>'+club.n+'<small>أنت هنا</small></div>'+
          '<div class="score" data-el="score"><b class="us">0</b><span>-</span><b class="them">0</b></div>'+
          '<div class="team them">'+opp+'<small>'+title+'</small></div>'+
          '<div class="clock" data-el="clock"><span class="live-dot"></span>الدقيقة 0</div>'+
        '</div>'+
        '<div class="timeline"><i data-el="tl"></i></div>'+
        '<div class="commentary" data-el="cm"></div>'+
        '<div data-el="moment"></div>'+
        '<div class="speed" data-el="speed">'+
          '<button data-sp="1">1x</button><button data-sp="2" class="on">2x</button><button data-sp="4">4x</button>'+
        '</div>'+
      '</div>';

    var el = {
      score: root.querySelector('[data-el=score]'),
      clock: root.querySelector('[data-el=clock]'),
      tl: root.querySelector('[data-el=tl]'),
      cm: root.querySelector('[data-el=cm]'),
      moment: root.querySelector('[data-el=moment]'),
      speed: root.querySelector('[data-el=speed]')
    };

    function comment(text, cls){
      var d = document.createElement('div');
      d.className = 'cm ' + (cls||'');
      d.innerHTML = text;
      el.cm.insertBefore(d, el.cm.firstChild);
      while(el.cm.children.length > 9) el.cm.removeChild(el.cm.lastChild);
    }

    function paint(){
      el.score.innerHTML = '<b class="us">'+state.us+'</b><span>-</span><b class="them">'+state.them+'</b>';
      el.clock.innerHTML = '<span class="live-dot"></span>الدقيقة ' + Math.min(90, Math.floor(state.minute)) + (state.finished?' · نهاية':'');
      el.tl.style.width = Math.min(100, (state.minute/90)*100) + '%';
    }

    el.speed.addEventListener('click', function(e){
      var b = e.target.closest('button[data-sp]');
      if(!b) return;
      state.speed = parseInt(b.getAttribute('data-sp'),10);
      Array.prototype.forEach.call(el.speed.children, function(c){ c.classList.remove('on'); });
      b.classList.add('on');
    });

    function resolveOption(opt){
      var ch = opt.ch || {base:.5};
      var p = (ch.base||0.5);
      p += ((st.g.tal-50)/100) * (ch.talent||0);
      p += ((st.g.mind-50)/100) * (ch.mind||0);
      p += ((st.g.hea-50)/100) * (ch.health||0);
      p += ((st.g.soc-50)/100) * (ch.social||0);
      if(ch.fame) p += ((st.g.fam-50)/100) * ch.fame;
      p = Math.max(0.08, Math.min(0.9, p));
      var success = Math.random() < p;
      var branch = success ? opt.good : opt.bad;
      return {success:success, branch:branch, p:p};
    }

    function applyBranch(branch){
      var cls = '';
      if(branch.goal){ state.us++; state.goals++; state.rating += 0.55; cls='goal'; }
      else if(branch.teamgoal){ state.us++; state.rating += 0.25; cls='goal'; }
      else if(branch.assist){ state.assists++; state.rating += 0.35; cls='goal'; }
      else if(branch.save){ state.saves++; state.rating += 0.3; cls='goal'; }
      else if(branch.card){ state.rating -= 0.1; cls='bad'; }
      else if(branch.note){ state.rating += 0.12; cls='hot'; }
      else { state.fails++; state.rating -= 0.12; cls='bad'; }
      if(branch.concede) state.them++;
      if(branch.fame) st.g.fam = Math.min(100, st.g.fam + branch.fame);
      if(branch.social) st.g.soc = Math.min(100, st.g.soc + branch.social);
      if(branch.goal || branch.teamgoal || branch.assist) paint();
      comment(branch.tx, cls);
    }

    function showMoment(item){
      state.pendingMoment = item;
      var m = item.m;
      var html = '<div class="moment">'+
        '<div class="mmin">الدقيقة '+item.min+' · لحظة حاسمة</div>'+
        '<h3>'+m.t+'</h3><p>'+m.tx+'</p>'+
        '<div class="card-opts" style="padding:0;gap:8px">';
      m.a.forEach(function(o,i){
        html += '<button class="opt" data-act="mopt" data-i="'+i+'"><span class="arrow">'+(i+1)+'</span><span class="txt">'+o.l+'</span></button>';
      });
      html += '</div></div>';
      el.moment.innerHTML = html;
      comment('<b>الحكم بيوقف اللعب!</b> لحظة مهمة في الدقيقة '+item.min+'.', 'hot');
      Array.prototype.forEach.call(el.moment.querySelectorAll('[data-act=mopt]'), function(b){
        b.addEventListener('click', function(){
          var i = parseInt(b.getAttribute('data-i'),10);
          var r = resolveOption(m.a[i]);
          el.moment.innerHTML = '';
          applyBranch(r.branch);
          state.pendingMoment = null;
          paint();
        });
      });
    }

    var timer = null;
    function tick(){
      if(!state.running) return;
      if(state.pendingMoment) return;
      state.minute += 0.9;
      // أحداث تلقائية
      if(Math.random() < 0.045){
        var roll = Math.random();
        if(roll < 0.34){
          state.them++; paint();
          comment('فريق '+opp+' سجل! هجمة من الناحية التانية والكورة في الشبكة.', 'bad');
        } else if(roll < 0.52 && st.pos!=='GK'){
          state.us++; paint();
          comment('هدف لفريقنا! كورة من نص الملعب والرأس جابها.', 'goal');
        } else if(roll < 0.62){
          comment('تسديدة قوية من '+opp+'، حارسنا بيشيلها بصعوبة.', '');
        } else {
          comment(pickOne(HARA.commentary), '');
        }
      } else if(Math.random() < 0.10){
        comment(pickOne(HARA.commentary), '');
      }

      if(state.minute >= 45 && !state.half){
        state.half = true;
        comment(HARA.matchEvents.half, 'hot');
      }
      if(state.minute >= 90){
        finish();
        return;
      }
      var next = queue[0];
      if(next && state.minute >= next.min){
        queue.shift();
        paint();
        showMoment(next);
      }
      paint();
    }

    function finish(){
      state.running = false; state.finished = true;
      clearInterval(timer);
      paint();
      var win = state.us > state.them, draw = state.us === state.them;
      state.rating += win ? 0.35 : (draw ? 0.05 : -0.2);
      state.rating = Math.max(4.5, Math.min(10, state.rating));
      comment(HARA.matchEvents.full + ' النتيجة <b>'+state.us+' - '+state.them+'</b>.', win?'goal':(draw?'':'bad'));
      if(state.goals) comment('انت سجلت '+state.goals+' هدف في الماتش ده.', 'goal');
      var box = document.createElement('div');
      box.className = 'panel tight';
      box.style.marginTop = '8px';
      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;font-size:13px;color:#cfe0d4">'+
          '<span>تقييمك: <b style="color:#f0c24d">'+state.rating.toFixed(1)+'</b></span>'+
          '<span>أهداف: <b>'+state.goals+'</b> · صناعة: <b>'+state.assists+'</b></span>'+
        '</div>'+
        '<button class="btn" style="margin-top:12px" data-act="match-done">كمّل الموسم</button>';
      el.moment.innerHTML = '';
      el.moment.appendChild(box);
      box.querySelector('[data-act=match-done]').addEventListener('click', function(){
        if(opts.onEnd) opts.onEnd({
          us: state.us, them: state.them, goals: state.goals, assists: state.assists,
          rating: state.rating, opp: opp, title: title, win: win, draw: draw
        });
      });
    }

    comment(HARA.matchEvents.kickoff, 'hot');
    paint();
    timer = setInterval(function(){
      var n = state.speed;
      for(var i=0;i<n;i++){
        if(!state.running || state.pendingMoment || state.finished) break;
        tick();
      }
    }, 520);

    return state;
  };
})();
