import { useState, useRef, useCallback } from 'react';

const TEAM_COLORS = ['#7c6ef7', '#f7a66e', '#6ef7c4', '#f76e6e', '#f7e66e'];
const TEAM_NAMES_DEFAULT = [
  'Смажені Бобри',
  'Дикі Огірки',
  'Мʼяті Єноти',
  'Сонні Кактуси',
  'Шалені Тапіри',
];
const AVATARS = ['🦁', '🐯', '🐺', '🦊', '🐸', '🐼', '🦄', '🐉', '🦋', '🐬', '🦅', '🐙', '🐨', '🐻', '🦩', '🦜'];
const ROUND_NAMES = ['Історія', 'Предмет', 'Сценка'];
const ROUND_ICONS = ['📖', '🛒', '🎭'];

const WORDS = {
  0: [
    'яблуко', 'груша', 'банан', 'апельсин', 'лимон', 'слива', 'вишня', 'персик', 'кавун', 'диня', 'морква', 'буряк', 'капуста', 'огірок', 'помідор', 'перець', 'картопля', 'цибуля', 'часник', 'гарбуз',
    'портфель', 'рюкзак', 'зошит', 'ручка', 'олівець', 'парта', 'дошка', 'щоденник', 'крейда', 'гумка', 'лінійка', 'циркуль', 'глобус', 'карта', 'клас', 'урок', 'перерва', 'дзвінок', 'школа', 'вчитель',
    'стілець', 'стіл', 'шафа', 'ліжко', 'подушка', 'ковдра', 'лампа', 'двері', 'вікно', 'килим', 'дзеркало', 'полиця', 'книжка', 'казка', 'малюнок', 'фарба', 'пензлик', 'папір', 'ножиці',
    'кіт', 'собака', 'хомяк', 'папуга', 'рибка', 'кінь', 'корова', 'свиня', 'вівця', 'коза', 'лев', 'тигр', 'вовк', 'лисиця', 'ведмідь', 'зебра', 'жираф', 'мавпа', 'слон', 'кенгуру',
    'машина', 'автобус', 'поїзд', 'метро', 'трамвай', 'літак', 'корабель', 'човен', 'велосипед', 'самокат', 'трактор', 'ракета', 'вертоліт', 'дорога', 'міст', 'тунель', 'світлофор', 'знак', 'колесо', 'мотор',
    'море', 'річка', 'озеро', 'гора', 'ліс', 'поле', 'хмара', 'дощ', 'сніг', 'вітер', 'сонце', 'місяць', 'зірка', 'небо', 'грім', 'веселка', 'буря', 'туман', 'лід', 'вулкан',
    'торт', 'цукерка', 'печиво', 'морозиво', 'сік', 'чай', 'какао', 'молоко', 'сир', 'масло', 'йогурт', 'піца', 'суп', 'борщ', 'макарони', 'рис', 'гречка', 'котлета', 'сосиска', 'бутерброд'
  ],
  1: [
    'балкон', 'гараж', 'підвал', 'дах', 'паркан', 'ворота', 'домофон', 'підїзд', 'ліфт', 'сходи', 'ремонт', 'шпалери', 'ламінат', 'цемент', 'цегла', 'дриль', 'молоток', 'цвях', 'гайка', 'болт',
    'чайник', 'каструля', 'сковорідка', 'тарілка', 'ложка', 'виделка', 'ніж', 'кухня', 'плита', 'духовка', 'холодильник', 'морозилка', 'мийка', 'губка', 'серветка', 'рушник', 'скатертина', 'глечик', 'чашка', 'келих',
    'диван', 'крісло', 'комод', 'тумба', 'телевізор', 'пульт', 'розетка', 'кабель', 'зарядка', 'лампочка', 'пральня', 'порошок', 'відро', 'швабра', 'віник', 'пилосос', 'ганчірка', 'сміття', 'кошик', 'пакет',
    'магазин', 'ринок', 'знижка', 'каса', 'чек', 'гаманець', 'монета', 'купюра', 'банк', 'кредит', 'зарплата', 'податок', 'бонус', 'акція', 'доставка', 'курєр', 'посилка', 'коробка', 'конверт', 'лист',
    'офіс', 'директор', 'секретар', 'звіт', 'документ', 'печатка', 'контракт', 'підпис', 'ноутбук', 'принтер', 'сканер', 'степлер', 'маркер', 'блокнот', 'дзвінок', 'зустріч', 'проєкт', 'дедлайн', 'кава', 'перерва',
    'сусід', 'квартира', 'оренда', 'комуналка', 'рахунок', 'квитанція', 'жек', 'майстер', 'сантехнік', 'електрик', 'таксі', 'маршрутка', 'бензин', 'заправка', 'парковка', 'штраф', 'поліція', 'паспорт', 'довідка', 'черга',
    'дача', 'город', 'лопата', 'грядка', 'насіння', 'квітка', 'троянда', 'ромашка', 'тюльпан', 'дерево', 'яблуня', 'вишня', 'слива', 'газон', 'кущ', 'мангал', 'шампур', 'вугілля', 'дрова', 'альтанка'
  ],
  2: [
    'квант', 'нейрон', 'протон', 'нейтрон', 'електрон', 'фотон', 'атом', 'молекула', 'ізотоп', 'плазма', 'геном', 'хромосома', 'клітина', 'вірус', 'бактерія', 'мембрана', 'реакція', 'каталіз', 'фермент', 'мутація',
    'галактика', 'туманність', 'квазар', 'пульсар', 'магнетар', 'сингулярність', 'орбіта', 'комета', 'астероїд', 'метеорит', 'супутник', 'ракета', 'марсохід', 'дрон', 'андроїд', 'кіборг', 'робот', 'сервер', 'алгоритм', 'матриця',
    'фрактал', 'інтеграл', 'вектор', 'матриця', 'логарифм', 'теорема', 'аксіома', 'формула', 'радіус', 'діаметр', 'парадокс', 'теорія', 'гіпотеза', 'аналіз', 'модель', 'система', 'структура', 'процес', 'імпульс', 'резонанс',
    'вакуум', 'гравітація', 'магнетизм', 'енергія', 'ентропія', 'резонатор', 'детектор', 'сенсор', 'радар', 'лазер', 'сканер', 'модем', 'антена', 'процесор', 'піксель', 'дисплей', 'інтерфейс', 'протокол', 'шифр', 'код',
    'біосфера', 'атмосфера', 'іоносфера', 'стратосфера', 'термосфера', 'екзопланета', 'космос', 'всесвіт', 'темрява', 'матерія', 'антиматерія', 'реактор', 'термоядро', 'субстанція', 'портал', 'телепорт', 'симуляція', 'цифровізація', 'нанобот', 'нанотрубка',
    'голограма', 'клон', 'біоніка', 'криптоніт', 'хроносфера', 'метавсесвіт', 'транслятор', 'спектр', 'кристал', 'сфера', 'куб', 'конус', 'циліндр', 'парабола', 'сегмент', 'траєкторія', 'амплітуда', 'частота', 'хвиля', 'детонація'
  ]
};

const TASKS = {
  0: Array.from({ length: 50 }, (_, i) => ([
    'Розкажи про дивний день у школі', 'Опиши хаос на контрольній', 'Розкажи смішну історію на перерві', 'Опиши урок який пішов не так', 'Розкажи про шкільний конкурс',
    'Опиши кумедний день у таборі', 'Розкажи про зламаний дзвінок', 'Опиши екскурсію класу', 'Розкажи про спортивні змагання', 'Опиши шкільний ярмарок'
  ][i % 10] + ' #' + (i + 1))),
  1: Array.from({ length: 50 }, (_, i) => ([
    'Розкажи про хаос вдома', 'Опиши сімейне свято', 'Розкажи про ремонт квартири', 'Опиши сварку сусідів', 'Розкажи про дивний похід в магазин',
    'Опиши приїзд гостей', 'Розкажи про побутову катастрофу', 'Опиши дачну пригоду', 'Розкажи про кумедний день на роботі', 'Опиши поїздку маршруткою'
  ][i % 10] + ' #' + (i + 1))),
  2: Array.from({ length: 50 }, (_, i) => ([
    'Розкажи про космічну катастрофу', 'Опиши науковий прорив', 'Розкажи про політ на Марс', 'Опиши аварію в лабораторії', 'Розкажи про збій штучного інтелекту',
    'Опиши вторгнення роботів', 'Розкажи про запуск ракети', 'Опиши відкриття нової планети', 'Розкажи про секретний експеримент', 'Опиши міжгалактичну війну'
  ][i % 10] + ' #' + (i + 1)))
};

const LOSER_MESSAGES = [
  'Бажаємо вам пройти курси маскування слів 🎭',
  'Схоже, вам треба менше палитись 😅',
  'Наступного разу говоріть менш підозріло 🤨',
  'Ваші пояснення були дуже дивними 😂',
  'Головне не перемога, а хаос 💥'
];

function generateHint(word) {
  return `${word} можна вставити у побутове речення. Наприклад: "Сьогодні ми говорили про ${word} і математику"`;
}

function pickUniqueWords(difficulty, usedWords) {
  const pool = WORDS[difficulty].filter(word => !usedWords.includes(word));
  if (pool.length === 0) return WORDS[difficulty].slice(0, 3);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

function pickUniqueTask(difficulty, usedTasks) {
  const pool = TASKS[difficulty].filter(task => !usedTasks.includes(task));
  if (pool.length === 0) return TASKS[difficulty][0];
  return pool[Math.floor(Math.random() * pool.length)];
}

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { background: #0f0e17; color: #fffffe; font-family: 'Nunito', sans-serif; min-height: 100vh; }
  input { font-family: 'Nunito', sans-serif; }
`;

function useAudio() {
  const ctxRef = useRef(null);
  const getCtx = () => {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    return ctxRef.current;
  };
  const beep = useCallback((freq, dur, type = 'sine') => {
    try {
      const ctx = getCtx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.3, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) {}
  }, []);
  const beepLong = useCallback(() => {
    try {
      const ctx = getCtx();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = 'sine'; o.frequency.value = 440;
      g.gain.setValueAtTime(0.4, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      o.start(); o.stop(ctx.currentTime + 1.2);
    } catch (e) {}
  }, []);
  return { beep, beepLong };
}

const S = {
  screen: { minHeight: '100vh', padding: '24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  h1: { fontFamily: "'Unbounded',sans-serif", fontSize: 36, fontWeight: 900, letterSpacing: -1, background: 'linear-gradient(135deg,#7c6ef7,#f7a66e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: 6, textAlign: 'center' },
  tagline: { color: '#a89ec9', fontSize: 14, marginBottom: 32, textAlign: 'center' },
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
  const sorted = teams.map((t, i) => ({ ...t, score: scores[i] ?? t.score ?? 0, idx: i })).sort((a, b) => b.score - a.score);
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div style={{ width: '100%', maxWidth: 480, marginBottom: 24 }}>
      {sorted.map((t, pos) => (
        <div key={t.idx ?? pos} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: pos === 0 ? 'rgba(247,166,110,0.1)' : '#1a1829', borderRadius: 14, marginBottom: 6, border: `0.5px solid ${pos === 0 ? 'rgba(247,166,110,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
          <div style={{ fontSize: 18, width: 28, textAlign: 'center' }}>{medals[pos] || pos + 1}</div>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: t.color, flexShrink: 0 }} />
          <div style={{ flex: 1, fontWeight: 700, fontSize: 15 }}>{t.name}</div>
          <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 18, fontWeight: 900, color: t.color }}>{t.score}</div>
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
  const { beep, beepLong } = useAudio();

  const TOTAL = 60;
  const CIRCUMFERENCE = 427;
  const arcOffset = CIRCUMFERENCE * (1 - timeLeft / TOTAL);
  const arcColor = timeLeft <= 10 ? '#f76e6e' : timeLeft <= 15 ? '#f7a66e' : '#7c6ef7';
  const currentTurn = turnOrder[currentTurnIdx % Math.max(turnOrder.length, 1)];

  function goToTeamSetup() {
    if (difficulty < 0) { alert('Оберіть рівень складності'); return; }
    setScreen('teams');
  }

  function startGame() {
    const built = [];
    for (let i = 0; i < teamCount; i++) {
      const draft = teamDraft[i];
      const members = draft.members
        .map(n => n.trim()).filter(Boolean)
        .map(name => ({ name, avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)] }));
      if (members.length === 0) members.push({ name: 'Гравець 1', avatar: AVATARS[0] });
      built.push({ name: draft.name || TEAM_NAMES_DEFAULT[i], color: TEAM_COLORS[i], members });
    }
    setTeams(built);
    setScores(Array(teamCount).fill(0));
    setTurnOrder(buildTurnOrder(built));
    setCurrentRound(0);
    setCurrentTurnIdx(0);
    setScreen('announce');
  }

  function showPlay() {
    const words = pickUniqueWords(difficulty, usedWords);
    const task = pickUniqueTask(difficulty, usedTasks);
    setUsedWords(prev => [...prev, ...words]);
    setUsedTasks(prev => [...prev, task]);
    setCurrentWords(words);
    setCurrentTask(task);
    setTimeLeft(60);
    setTimerRunning(false);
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
      if (t === 15) beep(440, 0.3, 'sine');
      if (t === 3 || t === 2 || t === 1) beep(660, 0.2, 'square');
      if (t <= 0) {
        clearInterval(timerRef.current);
        beepLong();
        setTimeout(() => showScoring(), 600);
      }
    }, 1000);
  }

  function showScoring() {
    setScoringWords([false, false, false]);
    setScoringTeam(-1);
    setScreen('score');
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
    if (nextIdx >= turnOrder.length) {
      setScreen('round-end');
    } else {
      setScreen('between-turns');
    }
  }

  function getSortedTeams() {
    return teams.map((t, i) => ({ ...t, score: scores[i], idx: i })).sort((a, b) => b.score - a.score);
  }

  function resetGame() {
    clearInterval(timerRef.current);
    setScreen('welcome');
    setDifficulty(-1);
    setTeamCount(2);
    setTeams([]);
    setScores([]);
    setTurnOrder([]);
    setCurrentRound(0);
    setCurrentTurnIdx(0);
    setTimerRunning(false);
    setTimeLeft(60);
    setUsedWords([]);
    setUsedTasks([]);
    setCurrentTask('');
  }

  return (
    <>
      <style>{css}</style>
      {screen === 'welcome' && <WelcomeScreen difficulty={difficulty} setDifficulty={setDifficulty} teamCount={teamCount} setTeamCount={setTeamCount} onNext={goToTeamSetup} />}
      {screen === 'teams' && <TeamsScreen teamDraft={teamDraft} setTeamDraft={setTeamDraft} teamCount={teamCount} onStart={startGame} />}
      {screen === 'announce' && currentTurn && <AnnounceScreen teams={teams} currentTurn={currentTurn} currentRound={currentRound} onTap={showPlay} />}
      {screen === 'play' && currentTurn && (
        <PlayScreen
          words={currentWords}
          task={currentTask}
          roundName={ROUND_NAMES[currentRound]}
          roundIcon={ROUND_ICONS[currentRound]}
          timeLeft={timeLeft}
          timerRunning={timerRunning}
          arcOffset={arcOffset}
          arcColor={arcColor}
          CIRCUMFERENCE={CIRCUMFERENCE}
          onStart={startTimer}
          progress={currentTurnIdx / Math.max(turnOrder.length * 3, 1) * 100}
          difficulty={difficulty}
        />
      )}
      {screen === 'score' && currentTurn && (
        <ScoreScreen
          playerName={teams[currentTurn.teamIdx]?.members[currentTurn.memberIdx]?.name}
          words={currentWords}
          teams={teams}
          currentTeamIdx={currentTurn.teamIdx}
          scoringWords={scoringWords}
          setScoringWords={setScoringWords}
          scoringTeam={scoringTeam}
          setScoringTeam={setScoringTeam}
          onConfirm={confirmScore}
        />
      )}
      {screen === 'between-turns' && (
        <BetweenTurnsScreen teams={teams} scores={scores} onNext={() => setScreen('announce')} />
      )}
      {screen === 'round-end' && (
        <RoundEndScreen round={currentRound} sortedTeams={getSortedTeams()} onNext={() => {
          if (currentRound < 2) { setCurrentRound(r => r + 1); setCurrentTurnIdx(0); setScreen('announce'); }
          else setScreen('final');
        }} isLast={currentRound === 2} />
      )}
      {screen === 'final' && <FinalScreen sortedTeams={getSortedTeams()} onReset={resetGame} />}
    </>
  );
}

// ====================== ЕКРАНИ ======================

function WelcomeScreen({ difficulty, setDifficulty, teamCount, setTeamCount, onNext }) {
  const diffs = [['🎒', 'Школярі'], ['🏠', 'Родичі'], ['🚀', 'Космонавти']];
  return (
    <div style={S.screen}>
      <h1 style={S.h1}>Контрлве</h1>
      <p style={S.tagline}>Гра зі словами для компанії</p>

      <p style={S.sectionTitle}>Рівень складності</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 480, marginBottom: 24 }}>
        {diffs.map(([icon, label], i) => (
          <button key={i} onClick={() => setDifficulty(i)} style={{ padding: '16px 20px', borderRadius: 16, border: `1.5px solid ${difficulty === i ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`, background: difficulty === i ? 'rgba(124,110,247,0.15)' : '#1a1829', color: difficulty === i ? '#fffffe' : '#a89ec9', fontFamily: "'Nunito',sans-serif", fontSize: 15, fontWeight: 700, cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 24 }}>{icon}</span>{label}
          </button>
        ))}
      </div>

      <p style={S.sectionTitle}>Кількість команд</p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
        {[2, 3, 4, 5].map(n => (
          <button key={n} onClick={() => setTeamCount(n)} style={{ width: 52, height: 52, borderRadius: 14, border: `1.5px solid ${teamCount === n ? '#7c6ef7' : 'rgba(255,255,255,0.08)'}`, background: teamCount === n ? 'rgba(124,110,247,0.15)' : '#1a1829', color: teamCount === n ? '#fffffe' : '#a89ec9', fontFamily: "'Unbounded',sans-serif", fontSize: 18, fontWeight: 700, cursor: 'pointer' }}>
            {n}
          </button>
        ))}
      </div>
      <button style={S.btn('primary')} onClick={onNext}>Далі →</button>
    </div>
  );
}

function TeamsScreen({ teamDraft, setTeamDraft, teamCount, onStart }) {
  function setTeamName(i, val) {
    setTeamDraft(prev => { const d = [...prev]; d[i] = { ...d[i], name: val }; return d; });
  }
  function setMember(ti, mi, val) {
    setTeamDraft(prev => { const d = [...prev]; const m = [...d[ti].members]; m[mi] = val; d[ti] = { ...d[ti], members: m }; return d; });
  }
  function addMember(ti) {
    setTeamDraft(prev => { const d = [...prev]; d[ti] = { ...d[ti], members: [...d[ti].members, ''] }; return d; });
  }
  function removeMember(ti, mi) {
    setTeamDraft(prev => { const d = [...prev]; const m = d[ti].members.filter((_, i) => i !== mi); d[ti] = { ...d[ti], members: m.length ? m : [''] }; return d; });
  }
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
      <div style={{ textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontSize: 80, marginBottom: 16, animation: 'pop .4s ease' }}>{member.avatar}</div>
        <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 28, fontWeight: 900, marginBottom: 8 }}>{member.name}</div>
        <div style={{ fontSize: 14, color: '#a89ec9', marginBottom: 12 }}>{team.name}</div>
        <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700, background: 'rgba(124,110,247,0.15)', color: '#7c6ef7', marginBottom: 32 }}>
          {ROUND_ICONS[currentRound]} Раунд {currentRound + 1} — {ROUND_NAMES[currentRound]}
        </div>
        <br />
        <div style={{ color: '#a89ec9', fontSize: 15, animation: 'pulse 1.5s ease-in-out infinite', marginTop: 8 }}>Торкніться будь-де, щоб побачити слова</div>
      </div>
      <style>{`
        @keyframes pop { 0%{transform:scale(0.5);opacity:0} 80%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
        @keyframes pulse { 0%,100%{opacity:.4} 50%{opacity:1} }
      `}</style>
    </div>
  );
}

function PlayScreen({ words, task, roundName, roundIcon, timeLeft, timerRunning, arcOffset, arcColor, CIRCUMFERENCE, onStart, progress, difficulty }) {
  const timerText = Math.floor(timeLeft / 60) + ':' + (timeLeft % 60 < 10 ? '0' : '') + (timeLeft % 60);

  return (
    <div style={S.screen}>
      <div style={{ width: '100%', maxWidth: 480, height: 4, background: '#231f35', borderRadius: 2, marginBottom: 20 }}>
        <div style={{ height: '100%', borderRadius: 2, background: '#7c6ef7', width: Math.min(progress, 100) + '%', transition: 'width .3s' }} />
      </div>

      <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 24px' }}>
        <svg width="160" height="160" viewBox="0 0 160 160" style={{ transform: 'rotate(-90deg)' }}>
          <circle fill="none" stroke="#231f35" strokeWidth="8" cx="80" cy="80" r="68" />
          <circle fill="none" stroke={arcColor} strokeWidth="8" strokeLinecap="round" cx="80" cy="80" r="68"
            strokeDasharray={CIRCUMFERENCE} strokeDashoffset={arcOffset} style={{ transition: 'stroke-dashoffset .9s linear,stroke .3s' }} />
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

            {difficulty === 0 && (
              <button
                onClick={() => alert(generateHint(w))}
                style={{ padding: '8px 12px', background: '#231f35', border: '0.5px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#a89ec9', fontSize: 13, cursor: 'pointer', flexShrink: 0 }}
              >
                💡 Підказка
              </button>
            )}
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
    <div style={{ ...S.screen, justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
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
    <div style={{ ...S.screen, justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 24, fontWeight: 900, marginBottom: 8 }}>Кінець раунду {round + 1}</div>
      <div style={{ color: '#a89ec9', marginBottom: 32, fontSize: 14 }}>{ROUND_ICONS[round]} {ROUND_NAMES[round]} завершено</div>
      <Scoreboard teams={sortedTeams} scores={sortedTeams.map(t => t.score)} />
      <button style={S.btn(isLast ? 'success' : 'primary')} onClick={onNext}>
        {isLast ? 'Побачити переможця 🏆' : 'Наступний раунд →'}
      </button>
    </div>
  );
}

function FinalScreen({ sortedTeams, onReset }) {
  const winner = sortedTeams[0];
  const losers = sortedTeams.slice(1);

  return (
    <div style={{ ...S.screen, justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ fontSize: 80, marginBottom: 12 }}>🏆</div>
      <div style={{ fontFamily: "'Unbounded',sans-serif", fontSize: 26, fontWeight: 900, marginBottom: 6, color: winner?.color }}>{winner?.name}</div>
      <div style={{ color: '#a89ec9', marginBottom: 32, fontSize: 14 }}>Переможці гри!</div>

      <Scoreboard teams={sortedTeams} scores={sortedTeams.map(t => t.score)} />

      {losers.length > 0 && (
        <div style={{ marginTop: 32, width: '100%', maxWidth: 480 }}>
          <p style={{ color: '#f76e6e', marginBottom: 16, fontWeight: 700 }}>А програли...</p>
          {losers.map((team, i) => (
            <div key={i} style={{ padding: '12px 16px', background: '#1a1829', borderRadius: 14, marginBottom: 8, textAlign: 'left' }}>
              <strong>{team.name}</strong> — {LOSER_MESSAGES[Math.floor(Math.random() * LOSER_MESSAGES.length)]}
            </div>
          ))}
        </div>
      )}

      <button style={S.btn('primary')} onClick={onReset}>Зіграти ще раз</button>
    </div>
  );
}