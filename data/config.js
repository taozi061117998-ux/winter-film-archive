/**
 * =========================================================================
 * 1. 集中式高清占位图配置 (IMAGE_CONFIG)
 * 风格统一的清冷冬日 / 雪景 / 银蓝光影 / 35mm 胶片氛围图
 * =========================================================================
 */
const DEFAULT_IMAGE_CONFIG = {
  hero: {
    main: "./image/remote/hero-main.jpg",
    sub1: "./image/remote/hero-sub1.jpg",
    sub2: "./image/remote/hero-sub2.jpg"
  },
  eras: {
    savage: "./image/remote/era-savage.jpg",
    spicy: "./image/remote/era-spicy.jpg",
    drama: "./image/remote/era-drama.jpg",
    supernova: "./image/remote/era-supernova.jpg",
    whiplash: "./image/remote/era-whiplash.jpg"
  },
  gallery: [
    "./image/remote/gallery-01.jpg",
    "./image/remote/gallery-02.jpg",
    "./image/remote/gallery-03.jpg",
    "./image/remote/gallery-04.jpg",
    "./image/remote/gallery-05.jpg",
    "./image/remote/gallery-06.jpg",
    "./image/remote/gallery-07.jpg",
    "./image/remote/gallery-08.jpg",
    "./image/665526B477C2C678458BC877456B9A02.png",
    "./image/6DCCF1A6592B5601B93CADE34025BD07.png",
    "./image/98BDF09567E6CF4558C352A276C201A9.png",
    "./image/9EBBDD6108E8664BAFFF417079B520B3.png",
    "./image/A0A04F1A9BBDF11B7C034A05F725B095.png",
    "./image/A337502F06D3C2D3508B35E1C83A9C29.png",
    "./image/A33B231133918CE0D285E0D12E250EA7.png",
    "./image/A3436BB97160F8DB2462469201D9D320.png",
    "./image/A757A7D9B7F64DD994C190EB55AC2128.png",
    "./image/C6F59666012BC520F2DCE383B69C4DCC.png",
    "./image/DEDFA4DAFCED9CACAE19A18630908B71.png",
    "./image/FF7E97945736DB3FD983CF96592B4C11.png"
  ],
  photocards: [
    "./image/remote/card-01.jpg",
    "./image/remote/card-02.jpg",
    "./image/remote/card-03.jpg",
    "./image/remote/card-04.jpg",
    "./image/remote/card-05.jpg",
    "./image/remote/card-06.jpg",
    "./image/665526B477C2C678458BC877456B9A02.png",
    "./image/6DCCF1A6592B5601B93CADE34025BD07.png",
    "./image/98BDF09567E6CF4558C352A276C201A9.png",
    "./image/9EBBDD6108E8664BAFFF417079B520B3.png",
    "./image/A0A04F1A9BBDF11B7C034A05F725B095.png",
    "./image/A337502F06D3C2D3508B35E1C83A9C29.png",
    "./image/A33B231133918CE0D285E0D12E250EA7.png",
    "./image/A3436BB97160F8DB2462469201D9D320.png",
    "./image/A757A7D9B7F64DD994C190EB55AC2128.png",
    "./image/C6F59666012BC520F2DCE383B69C4DCC.png",
    "./image/DEDFA4DAFCED9CACAE19A18630908B71.png",
    "./image/FF7E97945736DB3FD983CF96592B4C11.png"
  ]
};

// 兜底优雅降级 SVG（防止离线或链接失效时裂图）
const FALLBACK_SVG = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#CFE8FA"/></linearGradient></defs><rect width="800" height="1000" fill="url(#g)"/><text x="400" y="500" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="42" fill="#0F172A">Winter Archive</text></svg>`
)}`;

let IMAGE_CONFIG = loadImageConfig();

function loadImageConfig() {
  try {
    const saved = localStorage.getItem('winter_35mm_images_v8');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_IMAGE_CONFIG));
}

/**
 * =========================================================================
 * 2. 内容档案数据（黑胶曲目、时代编年史、暗房画廊、镭射小卡池）
 * =========================================================================
 */
const VINYL_TRACKS = [
  { title: 'Spark (Winter Solo)', mood: '2024 · 清澈星河抒情氛围', liner: '“ 在漫天星火里，听见冬日最清澈的心跳 ”', duration: '03:21', aura: 'rgba(125, 211, 252, 0.58)', src: './audio/aespa - Spark (WINTER Solo).mp3' },
  { title: 'Supernova', mood: '2024 · 末世星尘与灵动咬字', liner: '“ 如超新星骤然点亮整片银白宇宙 ”', duration: '02:58', aura: 'rgba(56, 189, 248, 0.54)', src: './audio/aespa - Supernova.mp3' },
  { title: 'Drama', mood: '2023 · 炽烈红发与戏剧张力', liner: '“ 一记凌厉回眸，掀起银幕级戏剧风暴 ”', duration: '03:34', aura: 'rgba(244, 63, 94, 0.36)', src: './audio/aespa - Drama.mp3' },
  { title: 'Whiplash', mood: '2024 · 极简先锋冷冽节拍', liner: '“ 在极简冷银节拍里定格绝对舞台锋芒 ”', duration: '03:03', aura: 'rgba(148, 163, 184, 0.50)', src: './audio/aespa - Whiplash.mp3' },
  { title: 'Spicy', mood: '2023 · 初夏栗棕甜辣节拍', liner: '“ 栗棕短发与初夏阳光撞出的明媚甜辣 ”', duration: '03:17', aura: 'rgba(251, 146, 60, 0.36)', src: './audio/aespa - Spicy.mp3' }
];

const ERA_DATA = [
  {
    id: 'savage',
    filterKey: 'Savage (2021)',
    frame: 'FRAME 01',
    year: '2021.10',
    title: 'Savage',
    subtitle: '赛博利刃与清冷短发',
    tone: 'CYBER ICE',
    tracks: 'Savage · aenergy · Lucid Dream',
    summary: '标志性一刀切黑短发造型惊艳出圈，副歌与桥梁段极具穿透力的金属质感高音，定义四代清冷美学的起点。',
    highlight: 'Bridge 段落层层递进的清亮高音与极具力道的精准卡点，展现令人过目难忘的冷冽气场；收录曲《Lucid Dream》则以细腻松弛的 R&B 气声呈现温柔另一面。',
    tags: ['一刀切黑短发', '金属感高音', '旷野赛博']
  },
  {
    id: 'spicy',
    filterKey: 'Spicy (2023)',
    frame: 'FRAME 02',
    year: '2023.05',
    title: 'Spicy',
    subtitle: '栗棕短发与初夏甜辣',
    tone: 'WARM CHESTNUT',
    tracks: 'Spicy · Thirsty · Welcome To MY World',
    summary: '暂别旷野的冷冽赛博，以干净轻盈的栗棕短发踏入现实世界，在美式校园的明媚节拍里释放直率又灵动的甜辣魅力。',
    highlight: '副歌清亮干脆的声线穿透力与游刃有余的俏皮表情管理，成为初夏舞台最难忘的耀眼定格；收录曲《Thirsty》里轻盈流转的尾音更展现出极富呼吸感的音色层次。',
    tags: ['栗棕短发', '甜辣校园风', '清爽声线']
  },
  {
    id: 'drama',
    filterKey: 'Drama (2023)',
    frame: 'FRAME 03',
    year: '2023.11',
    title: 'Drama',
    subtitle: '红发张力与戏剧美学',
    tone: 'CRIMSON NOIR',
    tracks: 'Drama · Trick or Trick · Don\'t Blink',
    summary: '极具视觉冲击力的红发造型与电影感眼神掌控，在强节奏力量感编舞中保持令人惊叹的声乐稳定度。',
    highlight: '年末舞台独舞 Intro 与高难度转音处理，将戏剧张力与舞台统治力推向新高度，每一记定格眼神都宛如大银幕电影特写。',
    tags: ['炽烈红发', '电影感眼神', '力量感舞台']
  },
  {
    id: 'supernova',
    filterKey: 'Supernova / Armageddon (2024)',
    frame: 'FRAME 04',
    year: '2024.05',
    title: 'Supernova & Armageddon',
    subtitle: '末世星尘与精灵金发',
    tone: 'STARLIGHT',
    tracks: 'Supernova · Armageddon · Live My Life',
    summary: '超现实星际概念与精灵感金发完美契合，在俏皮灵动与厚重末世感之间自由切换的巅峰美学时期。',
    highlight: '《Supernova》清脆独特的咬字节奏与《Armageddon》极具史诗感的副歌和声，搭配摇滚乐队感十足的《Live My Life》，横扫年度各大音乐舞台。',
    tags: ['精灵金发', '星际美学', '年度大赏']
  },
  {
    id: 'whiplash',
    filterKey: 'Whiplash (2024-2025)',
    frame: 'FRAME 05',
    year: '2024.10',
    title: 'Whiplash & Spark',
    subtitle: '极简先锋与星河独白',
    tone: 'METALLIC SILVER',
    tracks: 'Whiplash · Spark (Winter Solo) · Flights, Not Feelings',
    summary: '冷冽银灰与极简剪裁的先锋时尚，搭配个人 Solo 曲《Spark》细腻温柔的星河氛围，刚柔并济。',
    highlight: '极简 Techno 节拍上的克制定格与个人舞台《Spark》如雪夜星辰般澄澈的嗓音，温柔而坚定地照亮整座场馆。',
    tags: ['极简先锋', 'Solo Spark', '冷冽银灰']
  }
];

const GALLERY_META = [
  { cat: 'stage', cn: '初雪静谧', en: 'Snowfall Silence', title: 'Snowfall Silence // 初雪静谧', spec: '35MM · f/1.4 · 1/250s', meta: 'FRAME 01 · 35MM · f/1.4 · 1/250s', desc: '深邃舞台暗光下，冷白聚光灯勾勒出清冽轮廓，仿佛初雪落进午夜场馆。' },
  { cat: 'stage', cn: '冰雾晨光', en: 'Frost Light', title: 'Frost Light // 冰雾晨光', spec: 'ISO 400 · f/2.0 · 1/500s', meta: 'FRAME 02 · ISO 400 · f/2.0 · 1/500s', desc: '回眸瞬间微微扬起的眼尾与银色耳饰折射出冰雾般的清澈光芒。' },
  { cat: 'stage', cn: '冬夜星芒', en: 'Midnight Starlight', title: 'Midnight Starlight // 冬夜星芒', spec: '50MM · f/1.2 · 1/125s', meta: 'FRAME 03 · 50MM · f/1.2 · 1/125s', desc: '握紧红色手麦唱响安可段落，松弛而真诚的微笑点亮整片灯海。' },
  { cat: 'stage', cn: '澄澈回响', en: 'Crystal Resonance', title: 'Crystal Resonance // 澄澈回响', spec: 'ISO 200 · f/1.8 · 1/320s', meta: 'FRAME 04 · ISO 200 · f/1.8 · 1/320s', desc: '灵动双马尾与冷银配饰相映，俏皮手势中透着清澈干净的少年感。' },
  { cat: 'stage', cn: '银色地平线', en: 'Silver Horizon', title: 'Silver Horizon // 银色地平线', spec: '35MM · f/2.8 · 1/400s', meta: 'FRAME 05 · 35MM · f/2.8 · 1/400s', desc: '复古贝雷帽与舞台侧逆光交织，极具电影质感的暗房特写一帧。' },
  { cat: 'stage', cn: '冬日终章', en: 'Winter Epilogue', title: 'Winter Epilogue // 冬日终章', spec: 'ISO 800 · f/1.4 · 1/160s', meta: 'FRAME 06 · ISO 800 · f/1.4 · 1/160s', desc: '利落交叉手势定格节拍终点，在深蓝冷光里展现从容的舞台掌控力。' },
  { cat: 'stage', cn: '冰川安可', en: 'Glacier Encore', title: 'Glacier Encore // 冰川安可', spec: '35MM · f/1.8 · 1/320s', meta: 'FRAME 07 · 35MM · f/1.8 · 1/320s', desc: '光束穿透烟雾落于肩头，记录巡演夜晚最具呼吸感的胶片现场。' },
  { cat: 'stage', cn: '星河定格', en: 'Starlight Reel', title: 'Starlight Reel // 星河定格', spec: 'ISO 400 · f/1.4 · 1/250s', meta: 'FRAME 08 · ISO 400 · f/1.4 · 1/250s', desc: '暗黑皮革与紫色射灯碰撞，凌厉节奏里藏着毫不动摇的眼神焦点。' },
  { cat: 'editorial', cn: '雾蓝侧影', en: 'Mist Silhouette', title: 'Mist Silhouette // 雾蓝侧影', spec: 'PORTRA 400 · f/1.8', meta: 'FRAME 09 · PORTRA 400 · f/1.8 · EDITORIAL', desc: '柔和光线漫过发梢与肩线，安静的一瞬自带冬日画报的呼吸留白。' },
  { cat: 'editorial', cn: '雪夜胶片', en: 'Snowy Negative', title: 'Snowy Negative // 雪夜胶片', spec: 'LEICA M6 · 35MM', meta: 'FRAME 10 · LEICA M6 · 35MM · EDITORIAL', desc: '宽幅显影留住空气里的微光与静谧，宛如一帧未剪辑的午夜电影。' },
  { cat: 'archive', cn: '清冽凝视', en: 'Crystal Gaze', title: 'Crystal Gaze // 清冽凝视', spec: '50MM · f/1.4 · RAW', meta: 'FRAME 11 · 50MM · f/1.4 · ARCHIVE', desc: '直视镜头的清澈双眸仿佛落满星屑，冷感与温柔在此刻达成微妙平衡。' },
  { cat: 'archive', cn: '月色长帧', en: 'Moonlit Portrait', title: 'Moonlit Portrait // 月色长帧', spec: 'CINESTILL 800T', meta: 'FRAME 12 · CINESTILL 800T · ARCHIVE', pos: '50% 76%', desc: '绯红舞台光影里黑发与眼神交映，定格如电影海报般惊艳的绝美特写。' },
  { cat: 'editorial', cn: '微风显影', en: 'Breeze Exposure', title: 'Breeze Exposure // 微风显影', spec: 'ISO 400 · f/2.0', meta: 'FRAME 13 · ISO 400 · f/2.0 · EDITORIAL', desc: '定格发丝轻扬的半秒快门，胶片色温把冬日的微凉晕染得格外柔和。' },
  { cat: 'archive', cn: '星尘序曲', en: 'Stardust Prelude', title: 'Stardust Prelude // 星尘序曲', spec: '35MM · f/1.6 · 1/320s', meta: 'FRAME 14 · 35MM · f/1.6 · ARCHIVE', desc: '镜头里每一道高光都恰到好处，记录属于金冬天的清透少女感。' },
  { cat: 'editorial', cn: '银白信笺', en: 'Silver Letter', title: 'Silver Letter // 银白信笺', spec: 'FUJI PRO 400H', meta: 'FRAME 15 · FUJI PRO 400H · EDITORIAL', desc: '像一封夹在旧画册里的冬日手写信，越看越能品出细腻光影层次。' },
  { cat: 'archive', cn: '霜花余韵', en: 'Frost Echo', title: 'Frost Echo // 霜花余韵', spec: '50MM · f/1.8 · 1/200s', meta: 'FRAME 16 · 50MM · f/1.8 · ARCHIVE', desc: '清冷色调衬出灵动神情，于无声处流露出极富辨识度的画面张力。' },
  { cat: 'archive', cn: '极光切片', en: 'Aurora Frame', title: 'Aurora Frame // 极光切片', spec: 'ISO 800 · f/1.4', meta: 'FRAME 17 · ISO 800 · f/1.4 · ARCHIVE', pos: '50% 42%', desc: '纵向延展的胶片构图把光影情绪拉长，每一寸细节都清澈动人。' },
  { cat: 'editorial', cn: '零度温柔', en: 'Zero Degree Grace', title: 'Zero Degree Grace // 零度温柔', spec: '35MM · f/2.0 · 1/250s', meta: 'FRAME 18 · 35MM · f/2.0 · EDITORIAL', desc: '看似克制的冷调画面里，眉眼间却带着足以融化寒冬的柔和暖意。' },
  { cat: 'archive', cn: '冬日藏帧', en: 'Winter Keepsake', title: 'Winter Keepsake // 冬日藏帧', spec: 'PORTRA 800 · f/1.4', meta: 'FRAME 19 · PORTRA 800 · f/1.4 · ARCHIVE', desc: '值得放进私人相册反复翻看的一格底片，记录最真实的灵气瞬间。' },
  { cat: 'editorial', cn: '新岁初光', en: 'First Dawn 01.01', title: 'First Dawn 01.01 // 新岁初光', spec: '35MM · f/1.4 · FINALE', meta: 'FRAME 20 · 35MM · f/1.4 · FINALE', desc: '二十帧胶卷的尾声显影，把新年第一日的清澈与祝愿永远定格于此。' }
];

const PHOTOCARD_POOL = [
  {
    serial: 'NO. 0101-S01',
    rarity: 'SSR · 01/18',
    eraTag: 'SNOWFALL ED.',
    quote: '“ 在下雪的日子里，愿你也被温柔的星光照亮。”',
    bg: 'linear-gradient(145deg, #E0F2FE 0%, #F8FAFC 50%, #CFE8FA 100%)'
  },
  {
    serial: 'NO. 0101-S02',
    rarity: 'SSR · 02/18',
    eraTag: 'SPARK SOLO',
    quote: '“ 即使在最安静的冬夜，小小的火花也能点亮整片宇宙。”',
    bg: 'linear-gradient(145deg, #DBEAFE 0%, #F0F9FF 50%, #BAE6FD 100%)'
  },
  {
    serial: 'NO. 0101-S03',
    rarity: 'SP · 03/18',
    eraTag: 'SUPERNOVA',
    quote: '“ 我们相遇的每一秒，都是不可复制的奇迹瞬间。”',
    bg: 'linear-gradient(145deg, #E2E8F0 0%, #F8FAFC 50%, #CBD5E1 100%)'
  },
  {
    serial: 'NO. 0101-S04',
    rarity: 'SSR · 04/18',
    eraTag: 'DRAMA NOIR',
    quote: '“ 不必害怕寒冷，因为冬天总是伴随着最清澈的星空。”',
    bg: 'linear-gradient(145deg, #FCE7F3 0%, #F8FAFC 50%, #E0F2FE 100%)'
  },
  {
    serial: 'NO. 0101-S05',
    rarity: 'UR · 05/18',
    eraTag: 'WHIPLASH',
    quote: '“ 保持属于自己的节奏，在舞台中央闪闪发光吧。”',
    bg: 'linear-gradient(145deg, #F1F5F9 0%, #E0F2FE 50%, #94A3B8 100%)'
  },
  {
    serial: 'NO. 0101-S06',
    rarity: 'UR · 06/18',
    eraTag: '01.01 BIRTHDAY',
    quote: '“ 新年的第一天，把所有的温柔与好运都送给你。”',
    bg: 'linear-gradient(145deg, #CFFAFE 0%, #F8FAFC 50%, #BAE6FD 100%)'
  },
  {
    serial: 'NO. 0101-S07',
    rarity: 'SSR · 07/18',
    eraTag: 'WINTER ARCHIVE',
    quote: '“ 只要听见你们的欢呼声，舞台上的每一束光都会变得更暖。”',
    bg: 'linear-gradient(145deg, #E0F2FE 0%, #FFFFFF 50%, #DBEAFE 100%)'
  },
  {
    serial: 'NO. 0101-S08',
    rarity: 'UR · 08/18',
    eraTag: '35MM NEGATIVE',
    quote: '“ 把此刻的心动装进胶片，以后每个冬天都拿出来重温。”',
    bg: 'linear-gradient(145deg, #E2E8F0 0%, #F0F9FF 50%, #BAE6FD 100%)'
  },
  {
    serial: 'NO. 0101-S09',
    rarity: 'SSR · 09/18',
    eraTag: 'CRYSTAL GAZE',
    quote: '“ 像初雪一样干净，像清风一样自由地奔向下一个春天。”',
    bg: 'linear-gradient(145deg, #EFF6FF 0%, #F8FAFC 50%, #C7D2FE 100%)'
  },
  {
    serial: 'NO. 0101-S10',
    rarity: 'SP · 10/18',
    eraTag: 'MOONLIT REEL',
    pos: '50% 76%',
    quote: '“ 抬头看看今晚的月亮，我们正共享同一片清澈夜色。”',
    bg: 'linear-gradient(145deg, #DBEAFE 0%, #F8FAFC 50%, #A5F3FC 100%)'
  },
  {
    serial: 'NO. 0101-S11',
    rarity: 'SSR · 11/18',
    eraTag: 'BREEZE FILM',
    quote: '“ 不论走过多少季节，谢谢你始终在台下对我微笑。”',
    bg: 'linear-gradient(145deg, #F0F9FF 0%, #FFFFFF 50%, #E0E7FF 100%)'
  },
  {
    serial: 'NO. 0101-S12',
    rarity: 'UR · 12/18',
    eraTag: 'STARDUST ED.',
    quote: '“ 歌声穿过灯海的那一瞬间，就是我最喜欢的奇迹。”',
    bg: 'linear-gradient(145deg, #E0F2FE 0%, #FDF2F8 50%, #DBEAFE 100%)'
  },
  {
    serial: 'NO. 0101-S13',
    rarity: 'SP · 13/18',
    eraTag: 'SILVER LETTER',
    quote: '“ 希望你今天也过得开心，像吃到最爱的甜点一样。”',
    bg: 'linear-gradient(145deg, #F1F5F9 0%, #FFFFFF 50%, #CFE8FA 100%)'
  },
  {
    serial: 'NO. 0101-S14',
    rarity: 'SSR · 14/18',
    eraTag: 'FROST ECHO',
    quote: '“ 即使相隔千里，耳机里的旋律也会替我向你问好。”',
    bg: 'linear-gradient(145deg, #CFFAFE 0%, #F0F9FF 50%, #DDD6FE 100%)'
  },
  {
    serial: 'NO. 0101-S15',
    rarity: 'UR · 15/18',
    eraTag: 'AURORA FRAME',
    pos: '50% 42%',
    quote: '“ 闪耀不是一瞬间的事，而是和你并肩走过的每一天。”',
    bg: 'linear-gradient(145deg, #DBEAFE 0%, #F8FAFC 50%, #93C5FD 100%)'
  },
  {
    serial: 'NO. 0101-S16',
    rarity: 'SSR · 16/18',
    eraTag: 'ZERO DEGREE',
    quote: '“ 愿你被世界温柔相待，也永远保留心里那份清澈。”',
    bg: 'linear-gradient(145deg, #E0F2FE 0%, #F8FAFC 50%, #CBD5E1 100%)'
  },
  {
    serial: 'NO. 0101-S17',
    rarity: 'SP · 17/18',
    eraTag: 'KEEPSAKE 35MM',
    quote: '“ 下一场演出见吧，我准备了更亮眼的舞台等你。”',
    bg: 'linear-gradient(145deg, #FCE7F3 0%, #F0F9FF 50%, #BAE6FD 100%)'
  },
  {
    serial: 'NO. 0101-S18',
    rarity: 'UR · 18/18',
    eraTag: 'FIRST DAWN',
    quote: '“ 从元旦的第一场雪开始，愿今年的每个季节都有你。”',
    bg: 'linear-gradient(145deg, #E0F2FE 0%, #FFFFFF 50%, #A5F3FC 100%)'
  }
];
