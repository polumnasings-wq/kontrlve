import { useState, useRef, useCallback, useEffect } from 'react';

const TEAM_COLORS = ['#7c6ef7', '#f7a66e', '#6ef7c4', '#f76e6e', '#f7e66e'];
const TEAM_NAMES_DEFAULT = ['Смажені Бобри', 'Дикі Огірки', 'Мʼяті Єноти', 'Сонні Кактуси', 'Шалені Тапіри'];
const AVATARS = ['🦁', '🐯', '🐺', '🦊', '🐸', '🐼', '🦄', '🐉', '🦋', '🐬', '🦅', '🐙', '🐨', '🐻', '🦩', '🦜'];
const ROUND_NAMES = ['Монолог', 'Телемагазин', 'Мініатюра'];
const ROUND_ICONS = ['🎤', '📺', '🎭'];

// ─── СЛОВА ────────────────────────────────────────────────────────────────────

const W_SIMPLE = [
  'яблуко','груша','банан','апельсин','кавун','морква','помідор','капуста','огірок','картопля',
  'портфель','зошит','ручка','олівець','парта','дзвінок','перерва','крейда','гумка','лінійка',
  'подушка','ліжко','лампа','двері','килим','дзеркало','книжка','фарба','ножиці','стілець',
  'кіт','собака','хомяк','папуга','кінь','корова','лев','тигр','вовк','ведмідь',
  'машина','автобус','поїзд','літак','корабель','велосипед','трактор','ракета','колесо','міст',
  'море','річка','гора','ліс','хмара','дощ','сніг','сонце','місяць','зірка',
  'торт','цукерка','морозиво','сік','чай','молоко','піца','суп','борщ','бутерброд',
  'мʼяч','лялька','пазл','самокат','скакалка','кульки','пісочниця','гойдалка','горка','кубик',
];

const W_MEDIUM = [
  'балкон','гараж','підвал','домофон','ліфт','шпалери','молоток','цвях','цемент','дриль',
  'каструля','сковорідка','виделка','духовка','пральня','порошок','відро','швабра','пилосос','холодильник',
  'знижка','каса','гаманець','купюра','доставка','посилка','акція','рахунок','кредит','чек',
  'директор','документ','контракт','ноутбук','принтер','маркер','блокнот','проєкт','дедлайн','звіт',
  'маршрутка','бензин','парковка','штраф','паспорт','черга','поліція','таксі','заправка','тротуар',
  'лопата','грядка','насіння','троянда','газон','мангал','вугілля','дрова','альтанка','паркан',
  'аптека','таблетка','бинт','градусник','укол','рецепт','маска','шприц','черговий','лікар',
  'намет','ліхтарик','термос','спальник','вудка','компас','рюкзак','вогнище','байдарка','палатка',
  'фанера','пасатижі','рубанок','шуруп','кувалда','зубило','стамеска','лещата','бурав','ступа',
];

// Важкі — рідковживані але зрозумілі, + 5% смішних
const W_HARD = [
  // архітектура/дизайн
  'карниз','еркер','мансарда','портик','фронтон','флюгер','люкарна','підсвічник','канделябр','пілястра',
  // географія — зрозумілі
  'яр','балка','урвище','кряж','лиман','гирло','перешийок','узбіччя','роздоріжжя','провалля',
  // старовина — з фільмів/книг
  'шабля','намисто','кресало','коромисло','скриня','жупан','люлька','постіл','сагайдак','кунтуш',
  // незвична кулінарія
  'мусака','рататуй','консоме','профітролі','меренга','суфле','паштет','соте','тартар','бісквіт',
  // бізнес/фінанси — чули але рідко вживають
  'офшор','дивіденд','ліквідність','франшиза','маржа','тендер','лізинг','факторинг','аудит','бренд',
  // побутові рідкісні
  'післясмак','рефлекс','бриджі','помпон','шнурівка','ремінець','застібка','оббивка','мережево','накидка',
  // ремесло/інструменти
  'ковадло','міх','горн','тиски','штангенциркуль','нівелір','відвіс','шпатель','лопатка','кельма',
  // СМІШНІ (~5%)
  'телепень','філіжанка','базікало','бубонець','муркотіло','галасій','пухкало','дзиґа','торохтій','нявкало',
];

const WORDS_ALL = { simple: W_SIMPLE, medium: W_MEDIUM, hard: W_HARD };

function pickWordsForLevel(level, usedWords) {
  const configs = [
    { s: 0.70, m: 0.30, h: 0.00 },
    { s: 0.45, m: 0.40, h: 0.15 },
    { s: 0.20, m: 0.40, h: 0.40 },
  ];
  const cfg = configs[level];
  const counts = distribute3(cfg.s, cfg.m, cfg.h);

  const pick = (pool, n) => {
    if (n === 0) return [];
    const avail = pool.filter(w => !usedWords.includes(w));
    const src = avail.length >= n ? avail : pool;
    return [...src].sort(() => Math.random() - 0.5).slice(0, n);
  };

  return [
    ...pick(W_SIMPLE, counts[0]),
    ...pick(W_MEDIUM, counts[1]),
    ...pick(W_HARD,   counts[2]),
  ].sort(() => Math.random() - 0.5);
}

function distribute3(ps, pm, ph) {
  let s = Math.round(ps * 3);
  let m = Math.round(pm * 3);
  let h = Math.round(ph * 3);
  let diff = 3 - (s + m + h);
  if (diff > 0) m += diff;
  if (diff < 0) { if (m + diff >= 0) m += diff; else if (s + diff >= 0) s += diff; else h += diff; }
  s = Math.max(0, s); m = Math.max(0, m); h = Math.max(0, h);
  while (s + m + h < 3) m++;
  while (s + m + h > 3) { if (m > 0) m--; else if (s > 0) s--; else h--; }
  return [s, m, h];
}

// ─── ЗАВДАННЯ ─────────────────────────────────────────────────────────────────
const TASKS_STORY = {
  0: [
    'Розкажи історію про дитину яка загубилась у великому магазині.',
    'Розкажи історію про тварину що вирвалась із зоопарку.',
    'Розкажи історію про день коли все пішло не так у школі.',
    'Розкажи історію про маленького чарівника що вчиться чаклувати.',
    'Розкажи історію про дитину що знайшла скриню зі скарбом.',
    'Розкажи історію про пригоду на дитячому майданчику.',
    'Розкажи історію про робота який навчився готувати.',
    'Розкажи історію про пірата що шукає морозиво.',
  ],
  1: [
    'Розкажи історію про сусіда який робить ремонт серед ночі.',
    'Розкажи історію про день коли на роботі все пішло не за планом.',
    'Розкажи історію про похід до магазину що перетворився на пригоду.',
    'Розкажи історію про таксиста що возить дивних пасажирів.',
    'Розкажи історію про сімейне свято де зламалась піч.',
    'Розкажи історію про людину що намагається здати паспорт у жеку.',
    'Розкажи історію про дачника що воює з сусідом через паркан.',
    'Розкажи історію про офіціанта у ресторані з найстраннішим клієнтом.',
  ],
  2: [
    'Розкажи історію про мандрівника що потрапив не в той аеропорт.',
    'Розкажи історію про детектива що розслідує крадіжку на карнавалі.',
    'Розкажи історію про капітана корабля що заблукав у тумані.',
    'Розкажи історію про аукціон де продавали дуже дивні речі.',
    'Розкажи історію про фокусника чиї фокуси почали збуватись насправді.',
    'Розкажи історію про мандрівника що застряг на митниці з дивним багажем.',
    'Розкажи історію про шефа ресторану в день коли все пішло шкереберть.',
    'Розкажи історію про людину що випадково потрапила на середньовічний ринок.',
  ],
};

const TASKS_SHOP = {
  0: [
    'Продай предмет який придумають інші гравці (або: стару шкарпетку)',
    'Продай предмет який придумають інші гравці (або: зламану парасольку)',
    'Продай предмет який придумають інші гравці (або: порожню банку)',
    'Продай предмет який придумають інші гравці (або: мʼяту підошву від кросівка)',
    'Продай предмет який придумають інші гравці (або: щітку без щетини)',
    'Продай предмет який придумають інші гравці (або: половину олівця)',
    'Продай предмет який придумають інші гравці (або: ключ без замка)',
    'Продай предмет який придумають інші гравці (або: заіржавілий цвях)',
  ],
  1: [
    'Продай предмет який придумають інші гравці (або: старий матрац)',
    'Продай предмет який придумають інші гравці (або: зламаний холодильник)',
    'Продай предмет який придумають інші гравці (або: спущене колесо)',
    'Продай предмет який придумають інші гравці (або: горщик без дна)',
    'Продай предмет який придумають інші гравці (або: зламану швабру)',
    'Продай предмет який придумають інші гравці (або: драний рюкзак)',
    'Продай предмет який придумають інші гравці (або: стару мишоловку)',
    'Продай предмет який придумають інші гравці (або: биту без ручки)',
  ],
  2: [
    'Продай предмет який придумають інші гравці (або: дірявий люк)',
    'Продай предмет який придумають інші гравці (або: однорогий канделябр)',
    'Продай предмет який придумають інші гравці (або: компас без стрілки)',
    'Продай предмет який придумають інші гравці (або: монокль з тріщиною)',
    'Продай предмет який придумають інші гравці (або: стару клепсидру)',
    'Продай предмет який придумають інші гравці (або: флюгер без флюгера)',
    'Продай предмет який придумають інші гравці (або: заіржавіле ковадло)',
    'Продай предмет який придумають інші гравці (або: дзбан без ручки)',
  ],
};

const TASKS_SCENE = {
  0: [
    'Один — лікар, інший — пацієнт з дивною хворобою.',
    'Один — продавець морозива, інший — дитина без грошей.',
    'Один — вчитель, інший — учень який не зробив домашнє.',
    'Один — тренер, інший — спортсмен який не хоче тренуватись.',
    'Один — мама, інший — дитина яка не хоче лягати спати.',
    'Один — касир у магазині, інший — покупець з тисячею питань.',
    'Один — перукар, інший — клієнт що боїться стригтись.',
    'Один — водій автобуса, інший — пасажир що загубив квиток.',
  ],
  1: [
    'Один — начальник, інший — працівник який запізнився на годину.',
    'Один — сусід зверху, інший — сусід знизу через гучну музику.',
    'Один — майстер з ремонту, інший — господар квартири.',
    'Один — офіціант, інший — примхливий клієнт.',
    'Один — таксист, інший — пасажир що постійно змінює адресу.',
    'Один — поліцейський, інший — водій якого зупинили.',
    'Один — продавець у магазині, інший — покупець що повертає товар.',
    'Один — клієнт банку, інший — менеджер з незрозумілими правилами.',
  ],
  2: [
    'Один — митник на кордоні, інший — мандрівник з дивним багажем.',
    'Один — директор музею, інший — відвідувач що все хоче потрогати.',
    'Один — капітан корабля, інший — пасажир що злякався шторму.',
    'Один — аукціоніст, інший — покупець що торгується за безглузду річ.',
    'Один — детектив, інший — підозрюваний у крадіжці сиру.',
    'Один — провідник потяга, інший — пасажир що сів не у свій вагон.',
    'Один — екскурсовод, інший — турист що все критикує.',
    'Один — шеф-кухар, інший — помічник що все переплутав.',
  ],
};

const LOSER_MESSAGES = [
  'Бажаємо пройти курси маскування слів 🎭',
  'Схоже, вам треба менше палитись 😅',
  'Наступного разу говоріть менш підозріло 🤨',
  'Ваші пояснення були дуже дивними 😂',
  'Головне не перемога, а хаос 💥',
];

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { background: #0f0e17; color: #fffffe; font-family: 'Nunito', sans-serif; min-height: 100vh; }
  input { font-family: 'Nunito', sans-serif; }
  @keyframes pop { 0%{transform:scale(0.5);opacity:0} 80%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
  @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:1} }
  @keyframes confetti-fall {
    0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
  }
  @keyframes trophy-bounce {
    0%,100% { transform: scale(1) translateY(0); }
    30%     { transform: scale(1.25) translateY(-14px); }
    60%     { transform: scale(0.95) translateY(4px); }
  }
  @keyframes winner-glow {
    0%,100% { opacity: 1; }
    50%     { opacity: 0.75; }
  }
  @keyframes fade-in-up {
    from { opacity:0; transform: translateY(20px); }
    to   { opacity:1; transform: translateY(0); }
  }
`;

// ─── ЗВУК ─────────────────────────────────────────────────────────────────────
function useAudio() {
  const ctxRef = useRef(null);
  const ensure = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  }, []);
  const unlock = useCallback(() => ensure(), [ensure]);
  const beep = useCallback((freq, dur, type = 'sine') => {
    try {
      const ctx = ensure();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.3, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch(e) {}
  }, [ensure]);
  const beepLong = useCallback(() => {
    try {
      const ctx = ensure();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = 'sine'; o.frequency.value = 440;
      g.gain.setValueAtTime(0.4, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      o.start(); o.stop(ctx.currentTime + 1.2);
    } catch(e) {}
  }, [ensure]);
  const fanfare = useCallback(() => {
    try {
      const ctx = ensure();
      [523, 659, 784, 1047].forEach((freq, i) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = 'triangle'; o.frequency.value = freq;
        const t = ctx.currentTime + i * 0.18;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.35, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.start(t); o.stop(t + 0.35);
      });
    } catch(e) {}
  }, [ensure]);
  return { unlock, beep, beepLong, fanfare };
}

// ─── КОНФЕТТІ ─────────────────────────────────────────────────────────────────
function Confetti() {
  const colors = ['#7c6ef7','#f7a66e','#6ef7c4','#f76e6e','#f7e66e','#fff','#ff85c2'];
  const pieces = useRef(
    Array.from({ length: 90 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 2.5 + Math.random() * 2.5,
      color: colors[i % colors.length],
      size: 6 + Math.random() * 9,
      shape: Math.random() > 0.5 ? '50%' : '2px',
    }))
  ).current;
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'hidden', zIndex: 10 }}>
      {pieces.map(p => (
        <div key={p.id} style={{
          position: 'absolute', top: -20, left: p.left + '%',
          width: p.size, height: p.size, borderRadius: p.shape,
          background: p.color,
          animation: `confetti-fall ${p.duration}s ${p.delay}s ease-in forwards`,
        }} />
      ))}
    </div>
  );
}

// ─── СТИЛІ ────────────────────────────────────────────────────────────────────
const S = {
  screen: { minHeight: '100vh', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  h1: { fontFamily: "'Unbounded',sans-serif", fontSize: 36, fontWeight: 900, letterSpacing: -1, background: 'linear-gradient(135deg,#7c6ef7,#f7a66e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: 6, textAlign: 'center', width: '100%' },
  tagline: { color: '#a89ec9', fontSize: 14, marginBottom: 32, textAlign: 'center', width: '100%' },
  card: { background: '#1a1829', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: 20, width: '100%', maxWidth: 480, marginBottom: 16 },
  btn: (variant = 'primary') => ({
    display: 'block', width: '100%', maxWidth: 480, padding: 16,
    border: 'none', borderRadius: 16, fontFamily: "'Nunito',sans-serif",
    fontSize: 16, fontWeight: 700, cursor: 'pointer',
    background: variant === 'primary' ? '#7c6ef7' : variant === 'success' ? '#6ef7c4' : variant === 'danger' ? '#f76e6e' : '#1a1829',
    color: variant === 'success' ? '#0f1a13' : '#fff',
    marginBottom: 8, textAlign: 'center',
  }),
  sectionTitle: { fontFamily: "'Unbounded',sans-serif", fontSize: 13, fontWeight: 700, color: '#a89ec9', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, width: '100%', maxWidth: 480, textAlign: 'center' },
};

function Scoreboard({ teams, scores }) {
  const sorted = teams
    .map((t, i) => ({ ...t, score: scores[i] ?? t.score ?? 0, idx: i }))
    .sort((a, b) => b.score - a.score);
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div style={{ width: '100%', maxWidth: 480, marginBottom: 24 }}>
      {sorted.map((t, pos) => (
        <div key={t.idx ?? pos} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: pos === 0 ? 'rgba(247,166,110,0.1)' : '#1a1829', borderRadius: 14, marginBottom: 6, border: `0.5px solid ${pos === 0 ? 'rgba(247,166,110,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
          <div style={{ fontSize: 18, width: 28, textAlign: 'center', flexShrink: 0 }}>{medals[pos] || pos + 1}</div>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, flexShrink: 0 }} />
          <div style={{ flex: 1, fontWeight: 700, fontSize: 15, textAlign: 'left' }}>{t.name}</div>
          <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 18, fontWeight: 900, color: t.color, flexShrink: 0 }}>{t.score}</div>
        </div>
      ))}
    </div>
  );
}

function buildTurnOrder(teams) {
  const maxMembers = Math.max(...teams.map(t => t.members.length));
  const order = [];
  for (let m = 0; m < maxMembers; m++)
    for (let t = 0; t < teams.length; t++)
      if (m < teams[t].members.length) order.push({ teamIdx: t, memberIdx: m });
  return order;
}

function pickUniqueTask(taskBank, usedTasks) {
  const pool = taskBank.filter(t => !usedTasks.includes(t));
  const source = pool.length > 0 ? pool : taskBank;
  return source[Math.floor(Math.random() * source.length)];
}

// ─── ГОЛОВНИЙ КОМПОНЕНТ ───────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [difficulty, setDifficulty] = useState(-1);
  const [teamCount, setTeamCount] = useState(2);
  const [teamDraft, setTeamDraft] = useState(
    Array.from({ length: 5 }, (_, i) => ({ name: TEAM_NAMES_DEFAULT[i], members: [''] }))
  );
  const [teams, setTeams] = useState([]);
  const [scores, setScores] = useState([]);
  const [turnOrder, setTurnOrder] = useState([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [currentTurnIdx, setCurrentTurnIdx] = useState(0);
  const [currentWords, setCurrentWords] = useState([]);
  const [currentTask, setCurrentTask] = useState('');
  const [usedWords, setUsedWords] = useState([]);
  const [usedTasks, setUsedTasks] = useState([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [scoringWords, setScoringWords] = useState([false, false, false]);
  const [scoringTeam, setScoringTeam] = useState(-1);
  const timerRef = useRef(null);
  const { unlock, beep, beepLong, fanfare } = useAudio();

  const TOTAL = 60;
  const CIRCUMFERENCE = 427;
  const arcOffset = CIRCUMFERENCE * (1 - timeLeft / TOTAL);
  const arcColor = timeLeft <= 10 ? '#f76e6e' : timeLeft <= 15 ? '#f7a66e' : '#7c6ef7';
  const currentTurn = turnOrder[currentTurnIdx % Math.max(turnOrder.length, 1)];

  function getTaskBank(round, diff) {
    if (round === 0) return TASKS_STORY[diff];
    if (round === 1) return TASKS_SHOP[diff];
    return TASKS_SCENE[diff];
  }

  function goToTeamSetup() {
    if (difficulty < 0) { alert('Оберіть рівень складності'); return; }
    setScreen('teams');
  }

  function startGame() {
    const built = [];
    for (let i = 0; i < teamCount; i++) {
      const draft = teamDraft[i];
      const members = draft.members.map(n => n.trim()).filter(Boolean)
        .map(name => ({ name, avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)] }));
      if (members.length === 0) members.push({ name: 'Гравець 1', avatar: AVATARS[0] });
      built.push({ name: draft.name || TEAM_NAMES_DEFAULT[i], color: TEAM_COLORS[i], members });
    }
    setTeams(built);
    setScores(Array(teamCount).fill(0));
    setTurnOrder(buildTurnOrder(built));
    setCurrentRound(0); setCurrentTurnIdx(0);
    setUsedWords([]); setUsedTasks([]);
    setScreen('announce');
  }

  function showPlay() {
    const words = pickWordsForLevel(difficulty, usedWords);
    const task = pickUniqueTask(getTaskBank(currentRound, difficulty), usedTasks);
    setUsedWords(prev => [...prev, ...words]);
    setUsedTasks(prev => [...prev, task]);
    setCurrentWords(words); setCurrentTask(task);
    setTimeLeft(60); setTimerRunning(false);
    clearInterval(timerRef.current);
    setScreen('play');
  }

  function startTimer() {
    if (timerRunning) return;
    setTimerRunning(true);
    let t = timeLeft;
    timerRef.current = setInterval(() => {
      t--;
      setTimeLeft(t);
      if (t === 15) beep(440, 0.4, 'sine');
      if (t === 3 || t === 2 || t === 1) beep(880, 0.25, 'square');
      if (t <= 0) {
        clearInterval(timerRef.current);
        beepLong();
        setTimeout(() => showScoring(), 600);
      }
    }, 1000);
  }

  function showScoring() {
    setScoringWords([false, false, false]); setScoringTeam(-1); setScreen('score');
  }

  function confirmScore() {
    const count = scoringWords.filter(Boolean).length;
    const newScores = [...scores];
    if (count > 0) {
      const otherTeams = teams.filter((_, i) => i !== currentTurn.teamIdx);
      if (otherTeams.length > 1 && scoringTeam < 0) { alert('Оберіть яка команда вгадала'); return; }
      const targetTeam = otherTeams.length === 1 ? teams.indexOf(otherTeams[0]) : scoringTeam;
      newScores[targetTeam] += count;
      setScores(newScores);
    }
    const nextIdx = currentTurnIdx + 1;
    setCurrentTurnIdx(nextIdx);
    setScreen(nextIdx >= turnOrder.length ? 'round-end' : 'between-turns');
  }

  function getSortedTeams() {
    return teams.map((t, i) => ({ ...t, score: scores[i], idx: i })).sort((a, b) => b.score - a.score);
  }

  function resetGame() {
    clearInterval(timerRef.current);
    setScreen('welcome'); setDifficulty(-1); setTeamCount(2);
    setTeams([]); setScores([]); setTurnOrder([]);
    setCurrentRound(0); setCurrentTurnIdx(0);
    setTimerRunning(false); setTimeLeft(60);
    setUsedWords([]); setUsedTasks([]); setCurrentTask('');
  }

  return (
    <>
      <style>{css}</style>
      {screen === 'welcome'       && <WelcomeScreen difficulty={difficulty} setDifficulty={setDifficulty} teamCount={teamCount} setTeamCount={setTeamCount} onNext={goToTeamSetup} />}
      {screen === 'teams'         && <TeamsScreen teamDraft={teamDraft} setTeamDraft={setTeamDraft} teamCount={teamCount} onStart={startGame} />}
      {screen === 'announce'      && currentTurn && <AnnounceScreen teams={teams} currentTurn={currentTurn} currentRound={currentRound} onTap={() => { unlock(); showPlay(); }} />}
      {screen === 'play'          && currentTurn && <PlayScreen words={currentWords} task={currentTask} roundName={ROUND_NAMES[currentRound]} roundIcon={ROUND_ICONS[currentRound]} timeLeft={timeLeft} timerRunning={timerRunning} arcOffset={arcOffset} arcColor={arcColor} CIRCUMFERENCE={CIRCUMFERENCE} onStart={startTimer} progress={currentTurnIdx / Math.max(turnOrder.length * 3, 1) * 100} />}
      {screen === 'score'         && currentTurn && <ScoreScreen playerName={teams[currentTurn.teamIdx]?.members[currentTurn.memberIdx]?.name} words={currentWords} teams={teams} currentTeamIdx={currentTurn.teamIdx} scoringWords={scoringWords} setScoringWords={setScoringWords} scoringTeam={scoringTeam} setScoringTeam={setScoringTeam} onConfirm={confirmScore} />}
      {screen === 'between-turns' && <BetweenTurnsScreen teams={teams} scores={scores} onNext={() => setScreen('announce')} />}
      {screen === 'round-end'     && <RoundEndScreen round={currentRound} sortedTeams={getSortedTeams()} onNext={() => { if (currentRound < 2) { setCurrentRound(r => r + 1); setCurrentTurnIdx(0); setScreen('announce'); } else setScreen('final'); }} isLast={currentRound === 2} />}
      {screen === 'final'         && <FinalScreen sortedTeams={getSortedTeams()} onReset={resetGame} fanfare={fanfare} />}
    </>
  );
}

// ─── ЕКРАНИ ───────────────────────────────────────────────────────────────────

function WelcomeScreen({ difficulty, setDifficulty, teamCount, setTeamCount, onNext }) {
  const diffs = [['🎒', 'Школярі'], ['🏠', 'Родичі'], ['🚀', 'Космонавти']];
  return (
    <div style={S.screen}>
      <h1 style={S.h1}>Контрлве</h1>
      <p style={S.tagline}>Гра зі словами для компанії</p>
      <p style={S.sectionTitle}>Рівень складності</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 480, marginBottom: 24 }}>
        {diffs.map(([icon, label], i) => (
          <button key={i} onClick={() => setDifficulty(i)} style={{
            padding: '16px 20px', borderRadius: 16,
            border: `1.5px solid ${difficulty === i ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`,
            background: difficulty === i ? 'rgba(124,110,247,0.15)' : '#1a1829',
            color: difficulty === i ? '#fffffe' : '#a89ec9',
            fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            textAlign: 'center', width: '100%',
          }}>
            <span style={{ fontSize: 24 }}>{icon}</span>{label}
          </button>
        ))}
      </div>
      <p style={S.sectionTitle}>Кількість команд</p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
        {[2, 3, 4, 5].map(n => (
          <button key={n} onClick={() => setTeamCount(n)} style={{ width: 52, height: 52, borderRadius: 14, border: `1.5px solid ${teamCount === n ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`, background: teamCount === n ? 'rgba(124,110,247,0.15)' : '#1a1829', color: teamCount === n ? '#fffffe' : '#a89ec9', fontFamily: "'Unbounded',sans-serif", fontSize: 18, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</button>
        ))}
      </div>
      <button style={S.btn('primary')} onClick={onNext}>Далі →</button>
    </div>
  );
}

function TeamsScreen({ teamDraft, setTeamDraft, teamCount, onStart }) {
  function setTeamName(i, val) { setTeamDraft(prev => { const d = [...prev]; d[i] = { ...d[i], name: val }; return d; }); }
  function setMember(ti, mi, val) { setTeamDraft(prev => { const d = [...prev]; const m = [...d[ti].members]; m[mi] = val; d[ti] = { ...d[ti], members: m }; return d; }); }
  function addMember(ti) { setTeamDraft(prev => { const d = [...prev]; d[ti] = { ...d[ti], members: [...d[ti].members, ''] }; return d; }); }
  function removeMember(ti, mi) { setTeamDraft(prev => { const d = [...prev]; const m = d[ti].members.filter((_, i) => i !== mi); d[ti] = { ...d[ti], members: m.length ? m : [''] }; return d; }); }
  return (
    <div style={S.screen}>
      <h1 style={S.h1}>Контрлве</h1>
      <p style={S.tagline}>Додайте учасників</p>
      {Array.from({ length: teamCount }, (_, i) => (
        <div key={i} style={{ ...S.card }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: TEAM_COLORS[i], flexShrink: 0 }} />
            <span style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 13, fontWeight: 700, flex: 1 }}>Команда {i + 1}</span>
            <input value={teamDraft[i].name} onChange={e => setTeamName(i, e.target.value)} style={{ background: '#231f35', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#fffffe', fontSize: 13, padding: '7px 10px', outline: 'none', width: 150 }} placeholder={TEAM_NAMES_DEFAULT[i]} />
          </div>
          {teamDraft[i].members.map((m, mi) => (
            <div key={mi} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
              <input value={m} onChange={e => setMember(i, mi, e.target.value)} placeholder="Імʼя учасника" style={{ flex: 1, background: '#231f35', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 10, color: '#fffffe', fontSize: 14, padding: '8px 10px', outline: 'none' }} />
              <button onClick={() => removeMember(i, mi)} style={{ width: 30, height: 30, borderRadius: 8, background: 'transparent', border: '0.5px solid rgba(255,255,255,0.08)', color: '#a89ec9', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>
          ))}
          <button onClick={() => addMember(i)} style={{ marginTop: 8, background: '#231f35', border: '0.5px dashed rgba(255,255,255,0.08)', borderRadius: 10, color: '#a89ec9', fontFamily: "'Nunito',sans-serif", fontSize: 13, padding: 8, cursor: 'pointer', width: '100%', textAlign: 'center' }}>+ Додати учасника</button>
        </div>
      ))}
      <div style={{ height: 16 }} />
      <button style={S.btn('primary')} onClick={onStart}>Почати гру</button>
    </div>
  );
}

function AnnounceScreen({ teams, currentTurn, currentRound, onTap }) {
  const team = teams[currentTurn.teamIdx];
  const member = team.members[currentTurn.memberIdx];
  return (
    <div onClick={onTap} style={{ ...S.screen, justifyContent: 'center', cursor: 'pointer', userSelect: 'none', background: '#0f0e17' }}>
      <div style={{ textAlign: 'center', pointerEvents: 'none', width: '100%' }}>
        <div style={{ fontSize: 80, marginBottom: 16, animation: 'pop .4s ease' }}>{member.avatar}</div>
        <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 28, fontWeight: 900, marginBottom: 8 }}>{member.name}</div>
        <div style={{ fontSize: 14, color: '#a89ec9', marginBottom: 12 }}>{team.name}</div>
        <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700, background: 'rgba(124,110,247,0.15)', color: '#7c6ef7', marginBottom: 32 }}>
          {ROUND_ICONS[currentRound]} Раунд {currentRound + 1} — {ROUND_NAMES[currentRound]}
        </div>
        <div style={{ color: '#a89ec9', fontSize: 15, animation: 'pulse 1.5s ease-in-out infinite', marginTop: 8 }}>
          Торкніться будь-де, щоб побачити слова
        </div>
      </div>
    </div>
  );
}

function PlayScreen({ words, task, roundName, roundIcon, timeLeft, timerRunning, arcOffset, arcColor, CIRCUMFERENCE, onStart, progress }) {
  const timerText = Math.floor(timeLeft / 60) + ':' + (timeLeft % 60 < 10 ? '0' : '') + (timeLeft % 60);
  return (
    <div style={S.screen}>
      <div style={{ width: '100%', maxWidth: 480, height: 4, background: '#231f35', borderRadius: 2, marginBottom: 20 }}>
        <div style={{ height: '100%', borderRadius: 2, background: '#7c6ef7', width: Math.min(progress, 100) + '%', transition: 'width .3s' }} />
      </div>
      <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 24px' }}>
        <svg width="160" height="160" viewBox="0 0 160 160" style={{ transform: 'rotate(-90deg)' }}>
          <circle fill="none" stroke="#231f35" strokeWidth="8" cx="80" cy="80" r="68" />
          <circle fill="none" stroke={arcColor} strokeWidth="8" strokeLinecap="round" cx="80" cy="80" r="68" strokeDasharray={CIRCUMFERENCE} strokeDashoffset={arcOffset} style={{ transition: 'stroke-dashoffset .9s linear,stroke .3s' }} />
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', fontFamily: "'Unbounded',sans-serif", fontSize: 36, fontWeight: 900, color: '#fffffe' }}>{timerText}</div>
      </div>
      <div style={{ ...S.card, textAlign: 'center' }}>
        <div style={{ fontSize: 11, color: '#a89ec9', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 }}>{roundIcon} {roundName}</div>
        <div style={{ fontSize: 15, lineHeight: 1.6 }}>{task}</div>
      </div>
      <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
        {words.map((w, i) => (
          <div key={i} style={{ background: '#1a1829', border: '0.5px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#231f35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Unbounded',sans-serif", fontSize: 13, fontWeight: 900, color: '#a89ec9', flexShrink: 0 }}>{i + 1}</div>
            <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 22, fontWeight: 700, letterSpacing: 1, flex: 1, textAlign: 'center' }}>{w.toUpperCase()}</div>
          </div>
        ))}
      </div>
      <button style={{ ...S.btn('primary'), maxWidth: 480 }} onClick={onStart} disabled={timerRunning}>
        {timerRunning ? 'Таймер іде...' : '▶ Запустити таймер'}
      </button>
      <p style={{ fontSize: 11, color: '#a89ec9', textAlign: 'center', marginTop: 8 }}>Звук: попередження за 15 сек, сигнал в кінці</p>
    </div>
  );
}

function ScoreScreen({ playerName, words, teams, currentTeamIdx, scoringWords, setScoringWords, scoringTeam, setScoringTeam, onConfirm }) {
  const otherTeams = teams.filter((_, i) => i !== currentTeamIdx);
  function toggleWord(i) { setScoringWords(prev => { const s = [...prev]; s[i] = !s[i]; return s; }); }
  function toggleTeam(i) { setScoringTeam(prev => prev === i ? -1 : i); }
  return (
    <div style={S.screen}>
      <div style={{ textAlign: 'center', marginBottom: 24, width: '100%', maxWidth: 480 }}>
        <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 20, fontWeight: 900, marginBottom: 4 }}>{playerName}</div>
        <div style={{ fontSize: 13, color: '#a89ec9' }}>Відмітьте вгадані слова</div>
      </div>
      <div style={{ width: '100%', maxWidth: 480, marginBottom: 20 }}>
        {words.map((w, i) => (
          <div key={i} onClick={() => toggleWord(i)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: scoringWords[i] ? 'rgba(110,247,196,0.1)' : '#1a1829', border: `0.5px solid ${scoringWords[i] ? '#6ef7c4' : 'rgba(255,255,255,0.08)'}`, borderRadius: 14, marginBottom: 10, cursor: 'pointer', transition: 'all .2s' }}>
            <div style={{ flex: 1, fontFamily: "'Unbounded',sans-serif", fontSize: 16, fontWeight: 700, letterSpacing: .5, textAlign: 'center' }}>{w.toUpperCase()}</div>
            <div style={{ width: 28, height: 28, borderRadius: '50%', border: `1.5px solid ${scoringWords[i] ? '#6ef7c4' : 'rgba(255,255,255,0.08)'}`, background: scoringWords[i] ? '#6ef7c4' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: scoringWords[i] ? '#0f1a13' : 'transparent', transition: 'all .2s', flexShrink: 0 }}>✓</div>
          </div>
        ))}
      </div>
      {otherTeams.length > 1 && (
        <div style={{ width: '100%', maxWidth: 480, marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: '#a89ec9', marginBottom: 10, textAlign: 'center' }}>Яка команда вгадала?</div>
          {teams.map((t, i) => {
            if (i === currentTeamIdx) return null;
            return (
              <div key={i} onClick={() => toggleTeam(i)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: scoringTeam === i ? 'rgba(124,110,247,0.15)' : '#1a1829', border: `0.5px solid ${scoringTeam === i ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`, borderRadius: 12, marginBottom: 8, cursor: 'pointer', transition: 'all .2s' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>{t.name}</div>
                <div style={{ width: 24, height: 24, borderRadius: '50%', border: `1.5px solid ${scoringTeam === i ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`, background: scoringTeam === i ? '#7c6ef7' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: scoringTeam === i ? '#fff' : 'transparent' }}>✓</div>
              </div>
            );
          })}
        </div>
      )}
      <button style={S.btn('success')} onClick={onConfirm}>Підтвердити →</button>
    </div>
  );
}

function BetweenTurnsScreen({ teams, scores, onNext }) {
  return (
    <div style={{ ...S.screen, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: 24, width: '100%' }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>📊</div>
        <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 20, fontWeight: 900, marginBottom: 4 }}>Рахунок</div>
        <div style={{ fontSize: 13, color: '#a89ec9' }}>після цього ходу</div>
      </div>
      <Scoreboard teams={teams} scores={scores} />
      <button style={{ ...S.btn('primary'), marginTop: 8 }} onClick={onNext}>Наступний хід →</button>
    </div>
  );
}

function RoundEndScreen({ round, sortedTeams, onNext, isLast }) {
  return (
    <div style={{ ...S.screen, justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 24, fontWeight: 900, marginBottom: 8 }}>Кінець раунду {round + 1}</div>
      <div style={{ color: '#a89ec9', marginBottom: 32, fontSize: 14 }}>{ROUND_ICONS[round]} {ROUND_NAMES[round]} завершено</div>
      <Scoreboard teams={sortedTeams} scores={sortedTeams.map(t => t.score)} />
      <button style={S.btn(isLast ? 'success' : 'primary')} onClick={onNext}>
        {isLast ? 'Побачити переможця 🏆' : 'Наступний раунд →'}
      </button>
    </div>
  );
}

function FinalScreen({ sortedTeams, onReset, fanfare }) {
  const winner = sortedTeams[0];
  const losers = sortedTeams.slice(1);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    fanfare();
    const t1 = setTimeout(() => { fanfare(); setPhase(1); }, 600);
    const t2 = setTimeout(() => { fanfare(); setPhase(2); }, 1400);
    const t3 = setTimeout(() => setPhase(3), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const congrats = ['🎊 Неймовірна гра!', '🔥 Ось це так перемога!', '💥 Легенди серед нас!', '🌟 Слава чемпіонам!'];
  const congratsText = useRef(congrats[Math.floor(Math.random() * congrats.length)]).current;

  return (
    <div style={{ ...S.screen, justifyContent: 'center', alignItems: 'center', textAlign: 'center', position: 'relative' }}>
      <Confetti />

      <div style={{ fontSize: 90, marginBottom: 8, animation: phase >= 1 ? 'trophy-bounce 0.8s ease' : 'none' }}>
        🏆
      </div>

      {phase >= 1 && (
        <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 15, color: '#f7a66e', marginBottom: 8, animation: 'fade-in-up .5s ease' }}>
          {congratsText}
        </div>
      )}

      {phase >= 2 && (
        <>
          <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 28, fontWeight: 900, marginBottom: 4, color: winner?.color, animation: 'fade-in-up .5s ease, winner-glow 2s ease 0.5s infinite' }}>
            {winner?.name}
          </div>
          <div style={{ color: '#a89ec9', marginBottom: 32, fontSize: 14, animation: 'fade-in-up .5s ease' }}>
            переможці гри з {winner?.score} балами!
          </div>
        </>
      )}

      {phase >= 3 && (
        <div style={{ width: '100%', maxWidth: 480, animation: 'fade-in-up .5s ease' }}>
          <Scoreboard teams={sortedTeams} scores={sortedTeams.map(t => t.score)} />
        </div>
      )}

      {phase >= 3 && losers.length > 0 && (
        <div style={{ width: '100%', maxWidth: 480, marginTop: 4, marginBottom: 24, animation: 'fade-in-up .6s ease', textAlign: 'center' }}>
          <p style={{ color: '#f76e6e', marginBottom: 12, fontWeight: 700, fontSize: 13 }}>А програли...</p>
          {losers.map((team, i) => (
            <div key={i} style={{ padding: '11px 14px', background: '#1a1829', borderRadius: 12, marginBottom: 6, textAlign: 'center', fontSize: 13 }}>
              <strong>{team.name}</strong> — {LOSER_MESSAGES[i % LOSER_MESSAGES.length]}
            </div>
          ))}
        </div>
      )}

      {phase >= 3 && (
        <button style={{ ...S.btn('primary'), animation: 'fade-in-up .7s ease' }} onClick={onReset}>
          Зіграти ще раз1
        </button>
      )}
    </div>
  );
}