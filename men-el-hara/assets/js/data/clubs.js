/* من الحارة للملاعب - بيانات الأندية والبطولات */
window.HARA = window.HARA || {};

HARA.leagues = {
  ACAD:  {name:'دوري الناشئين', country:'مصر', cup:'كأس الناشئين', cont:null, bar:0, euro:false},
  EG:    {name:'الدوري المصري',   country:'مصر', cup:'كأس مصر', cont:'دوري أبطال أفريقيا', bar:87, euro:false, contBar:88},
  BE:    {name:'الدوري البلجيكي', country:'بلجيكا', cup:'كأس بلجيكا', cont:'الدوري الأوروبي', bar:80, euro:true, contBar:96},
  NL:    {name:'الدوري الهولندي', country:'هولندا', cup:'كأس هولندا', cont:'دوري أبطال أوروبا', bar:82, euro:true, contBar:93},
  PT:    {name:'الدوري البرتغالي',country:'البرتغال', cup:'كأس البرتغال', cont:'دوري أبطال أوروبا', bar:85, euro:true, contBar:94},
  TR:    {name:'الدوري التركي',   country:'تركيا', cup:'كأس تركيا', cont:'الدوري الأوروبي', bar:84, euro:true, contBar:95},
  GR:    {name:'الدوري اليوناني', country:'اليونان', cup:'كأس اليونان', cont:'الدوري الأوروبي', bar:80, euro:true, contBar:96},
  AT:    {name:'الدوري النمساوي', country:'النمسا', cup:'كأس النمسا', cont:'الدوري الأوروبي', bar:80, euro:true, contBar:96},
  FR:    {name:'الدوري الفرنسي',  country:'فرنسا', cup:'كأس فرنسا', cont:'دوري أبطال أوروبا', bar:88, euro:true, contBar:92},
  DE:    {name:'الدوري الألماني', country:'ألمانيا', cup:'كأس ألمانيا', cont:'دوري أبطال أوروبا', bar:89, euro:true, contBar:91},
  ES:    {name:'الدوري الإسباني', country:'إسبانيا', cup:'كأس الملك', cont:'دوري أبطال أوروبا', bar:90, euro:true, contBar:91},
  IT:    {name:'الدوري الإيطالي', country:'إيطاليا', cup:'كأس إيطاليا', cont:'دوري أبطال أوروبا', bar:89, euro:true, contBar:91},
  EN:    {name:'الدوري الإنجليزي',country:'إنجلترا', cup:'كأس الاتحاد', cont:'دوري أبطال أوروبا', bar:91, euro:true, contBar:90},
  SA:    {name:'الدوري السعودي',  country:'السعودية', cup:'كأس الملك', cont:'دوري أبطال آسيا', bar:86, euro:false, contBar:90}
};

/* t = tier: 0 ناشئين، 1 محلي صغير، 2 محلي كبير، 3 أوروبا متوسطة، 4 أوروبا كبيرة، 5 نخبة */
HARA.clubs = {
  acad:    {n:'أكاديمية النجوم', s:'نج', lg:'ACAD', p:50, t:0, w:0.02, note:'فريق الناشئين في الحارة'},
  enppi:   {n:'إنبي', s:'إن', lg:'EG', p:64, t:1, w:0.9},
  cera:    {n:'سيراميكا', s:'سر', lg:'EG', p:63, t:1, w:0.9},
  maq:     {n:'المقاولون', s:'مق', lg:'EG', p:61, t:1, w:0.8},
  ismaily: {n:'الإسماعيلي', s:'إس', lg:'EG', p:70, t:2, w:1.6},
  masry:   {n:'المصري', s:'مص', lg:'EG', p:71, t:2, w:1.7},
  ittihad: {n:'الاتحاد السكندري', s:'ات', lg:'EG', p:68, t:2, w:1.5},
  pyra:    {n:'بيراميدز', s:'بي', lg:'EG', p:78, t:2, w:2.6},
  zamalek: {n:'الزمالك', s:'زم', lg:'EG', p:84, t:2, w:4.0},
  ahly:    {n:'الأهلي', s:'أه', lg:'EG', p:86, t:2, w:4.6},

  anderlecht:{n:'أندرلخت', s:'أن', lg:'BE', p:76, t:3, w:1.4},
  ajax:    {n:'أياكس', s:'أج', lg:'NL', p:80, t:3, w:1.8},
  feyenoord:{n:'فينورد', s:'في', lg:'NL', p:80, t:3, w:1.8},
  benfica: {n:'بنفيكا', s:'بن', lg:'PT', p:84, t:3, w:2.2},
  porto:   {n:'بورتو', s:'بو', lg:'PT', p:84, t:3, w:2.2},
  besiktas:{n:'بشكتاش', s:'بش', lg:'TR', p:81, t:3, w:1.9},
  galatasaray:{n:'غلطة سراي', s:'غل', lg:'TR', p:83, t:3, w:2.4},
  olympiakos:{n:'أولمبياكوس', s:'أو', lg:'GR', p:80, t:3, w:1.8},
  salzburg:{n:'سالزبورج', s:'سا', lg:'AT', p:80, t:3, w:1.7},
  lille:   {n:'ليل', s:'لل', lg:'FR', p:82, t:3, w:2.2},
  monaco:  {n:'موناكو', s:'من', lg:'FR', p:84, t:3, w:2.8},

  dortmund:{n:'دورتموند', s:'دو', lg:'DE', p:87, t:4, w:4.4},
  leverkusen:{n:'ليفركوزن', s:'لف', lg:'DE', p:86, t:4, w:4.0},
  leipzig: {n:'لايبزيج', s:'لب', lg:'DE', p:85, t:4, w:3.8},
  atletico:{n:'أتلتيكو مدريد', s:'أت', lg:'ES', p:88, t:4, w:4.8},
  sevilla: {n:'إشبيلية', s:'إش', lg:'ES', p:83, t:4, w:3.4},
  villarreal:{n:'فياريال', s:'ري', lg:'ES', p:83, t:4, w:3.2},
  juventus:{n:'يوفنتوس', s:'يو', lg:'IT', p:87, t:4, w:4.6},
  milan:   {n:'ميلان', s:'مي', lg:'IT', p:87, t:4, w:4.6},
  inter:   {n:'إنتر', s:'إن', lg:'IT', p:89, t:4, w:4.8},
  napoli:  {n:'نابولي', s:'نا', lg:'IT', p:87, t:4, w:4.4},
  roma:    {n:'روما', s:'رو', lg:'IT', p:85, t:4, w:4.0},
  arsenal: {n:'أرسنال', s:'أر', lg:'EN', p:89, t:4, w:5.2},
  chelsea: {n:'تشيلسي', s:'تش', lg:'EN', p:88, t:4, w:5.4},
  liverpool:{n:'ليفربول', s:'لي', lg:'EN', p:91, t:4, w:5.6},
  manutd:  {n:'مان يونايتد', s:'مU', lg:'EN', p:86, t:4, w:5.6},
  newcastle:{n:'نيوكاسل', s:'ني', lg:'EN', p:86, t:4, w:5.0},
  spurs:   {n:'توتنهام', s:'تو', lg:'EN', p:85, t:4, w:4.8},

  realmadrid:{n:'ريال مدريد', s:'ري', lg:'ES', p:93, t:5, w:7.5},
  barcelona:{n:'برشلونة', s:'بر', lg:'ES', p:91, t:5, w:7.0},
  mancity: {n:'مان سيتي', s:'مس', lg:'EN', p:93, t:5, w:7.8},
  bayern:  {n:'بايرن ميونخ', s:'با', lg:'DE', p:92, t:5, w:7.2},
  psg:     {n:'باريس سان جيرمان', s:'بس', lg:'FR', p:91, t:5, w:7.4},

  hilal:   {n:'الهلال', s:'هل', lg:'SA', p:86, t:3, w:6.0, gulf:true},
  nassr:   {n:'النصر', s:'نص', lg:'SA', p:85, t:3, w:6.2, gulf:true},
  ittihad_sa:{n:'الاتحاد', s:'ات', lg:'SA', p:84, t:3, w:5.8, gulf:true},
  ahli_sa: {n:'الأهلي السعودي', s:'أه', lg:'SA', p:83, t:3, w:5.4, gulf:true}
};

HARA.clubById = function(id){ return HARA.clubs[id]; };
HARA.leagueOf = function(id){ return HARA.leagues[HARA.clubs[id].lg]; };

/* المنافسون في كل دوري - لتحديد البطل */
HARA.rivals = {};
Object.keys(HARA.clubs).forEach(function(id){
  var c = HARA.clubs[id];
  if(!HARA.rivals[c.lg]) HARA.rivals[c.lg] = [];
  HARA.rivals[c.lg].push(c.p);
});
Object.keys(HARA.rivals).forEach(function(k){ HARA.rivals[k].sort(function(a,b){return b-a;}); });

HARA.positions = {
  ST:  {name:'مهاجم',   short:'رأس حربة', goal:1.00, assist:0.55, defend:0.15},
  W:   {name:'جناح',    short:'جناح',     goal:0.62, assist:0.95, defend:0.25},
  AM:  {name:'صانع ألعاب', short:'رقم 10', goal:0.45, assist:1.15, defend:0.30},
  CM:  {name:'وسط ملعب', short:'وسط',     goal:0.28, assist:0.60, defend:0.60},
  CB:  {name:'مدافع',   short:'قلب دفاع', goal:0.10, assist:0.12, defend:1.00},
  GK:  {name:'حارس مرمى', short:'حارس',   goal:0.00, assist:0.03, defend:1.20}
};
