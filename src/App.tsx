import { useMemo, useState } from 'react'
import './App.css'

type Suit = '\u2660' | '\u2665' | '\u2666' | '\u2663'
type GameId = 'durak' | 'poker' | 'blackjack' | 'preference' | 'uno'
type Card = {
  suit: Suit
  label: string
  value: number
}

type Lesson = {
  title: string
  intro: string
  points: string[]
}

type GameMode = {
  id: GameId
  name: string
  short: string
  rule: string
  action: string
}

const suits: Suit[] = ['\u2660', '\u2665', '\u2666', '\u2663']
const ranks = [
  { label: '6', name: 'Olti', value: 6 },
  { label: '7', name: 'Yetti', value: 7 },
  { label: '8', name: 'Sakkiz', value: 8 },
  { label: '9', name: 'Toqqiz', value: 9 },
  { label: '10', name: 'On', value: 10 },
  { label: 'J', name: 'Valet', value: 11 },
  { label: 'Q', name: 'Dama', value: 12 },
  { label: 'K', name: 'Korol', value: 13 },
  { label: 'A', name: 'Tuz', value: 14 },
]

const suitGuide = [
  { symbol: '\u2660', name: "Qarg'a", color: 'Qora rang', note: 'Inglizcha nomi spades.' },
  { symbol: '\u2665', name: 'Chirva', color: 'Qizil rang', note: 'Inglizcha nomi hearts.' },
  { symbol: '\u2666', name: 'Gisht', color: 'Qizil rang', note: 'Inglizcha nomi diamonds.' },
  { symbol: '\u2663', name: 'Olma', color: 'Qora rang', note: 'Inglizcha nomi clubs.' },
]

const lessons: Lesson[] = [
  {
    title: '1-dars: Karta dastasi nima?',
    intro:
      "Karta dastasi - o'yinda ishlatiladigan barcha kartalar to'plami. Eng ko'p uchraydigan dasta 52 ta kartadan iborat bo'ladi, lekin ayrim o'yinlarda 36 ta karta ishlatiladi.",
    points: [
      '52 talik dastada 2 dan 10 gacha raqamli kartalar, J, Q, K va A kartalari bo\'ladi.',
      '36 talik dastada odatda 6, 7, 8, 9, 10, J, Q, K va A kartalari ishlatiladi.',
      "Har bir karta ikkita narsadan tuziladi: belgisi va qiymati. Masalan, A qarg'a - belgisi qarg'a, qiymati esa tuz.",
      "O'yin boshlanishidan oldin kartalar aralashtiriladi va o'yinchilarga qoidaga qarab tarqatiladi.",
    ],
  },
  {
    title: '2-dars: Kartalar qanday nomlanadi?',
    intro:
      "Karta nomi uning ustidagi raqam yoki harfga qarab aytiladi. Boshlovchi uchun eng muhim narsa - harflar nimani anglatishini bilib olish.",
    points: [
      'J - Valet. Ba\'zi joylarda "jack" yoki "jigit" deb ham ataladi.',
      'Q - Dama. Inglizcha queen, ya\'ni qirolicha.',
      'K - Korol. Inglizcha king, ya\'ni qirol.',
      "A - Tuz. Ko'p o'yinlarda eng kuchli karta, lekin ayrim o'yinlarda 1 sifatida ham yurishi mumkin.",
      "Raqamli kartalar o'z raqami bilan ataladi: olti, yetti, sakkiz, toqqiz, on.",
    ],
  },
  {
    title: '3-dars: Karta belgilarini tanish',
    intro:
      "Har bir karta to'rtta belgidan biriga tegishli bo'ladi. Belgilar o'yinda rang, navbat yoki kozr aniqlashda muhim rol o'ynaydi.",
    points: [
      "Qarg'a va olma qora rangli belgilar hisoblanadi.",
      'Chirva va gisht qizil rangli belgilar hisoblanadi.',
      "Agar o'yinda bir xil belgi tashlash qoidasi bo'lsa, masalan chirva tashlangan bo'lsa, siz ham chirva tashlashingiz kerak bo'lishi mumkin.",
      "Kozrli o'yinlarda bitta belgi boshqa belgilar ustidan kuchli bo'ladi. Masalan, kozr gisht bo'lsa, kichik gisht ham boshqa belgining katta kartasini yutishi mumkin.",
    ],
  },
  {
    title: '4-dars: Karta kuchi qanday solishtiriladi?',
    intro:
      "Ko'p oddiy o'yinlarda katta qiymatli karta kichik qiymatli kartani yutadi. Lekin har bir o'yinda tartib biroz farq qilishi mumkin.",
    points: [
      'Oddiy tartib: 6 < 7 < 8 < 9 < 10 < J < Q < K < A.',
      'Agar 52 talik dasta ishlatilsa, tartib odatda 2 dan boshlanadi: 2 < 3 < 4 ... < K < A.',
      "Durak kabi o'yinlarda kozr belgisi bo'lsa, kozr bo'lmagan katta karta kozrni yuta olmaydi.",
      "Pokerda faqat karta kattaligi emas, kombinatsiya ham muhim: juftlik, set, strit, flush va boshqa qo'llar bor.",
    ],
  },
  {
    title: '5-dars: Yurish, olish va tashlash nima?',
    intro:
      "Karta o'yinlarida yurish - o'z navbatingizda stolga karta qo'yish degani. Boshqa o'yinchi unga javob beradi yoki kartani oladi.",
    points: [
      'Yurish: navbat sizga kelganda bitta yoki bir nechta karta tashlaysiz.',
      'Javob berish: raqib tashlagan kartani qoidaga mos karta bilan yopasiz yoki undan kuchliroq karta tashlaysiz.',
      "Olish: agar javob bera olmasangiz, stol ustidagi kartalarni qo'lingizga olasiz.",
      "Tashlangan karta: raund tugagach o'yindan chiqib ketadigan karta. U odatda qayta ishlatilmaydi.",
    ],
  },
  {
    title: '6-dars: Boshlovchi uchun o\'yin odobi',
    intro:
      "Karta o'yini faqat qoida emas, tartib va navbatni ham talab qiladi. Shu odatlarni bilsangiz, boshqa odamlar bilan o'ynash osonlashadi.",
    points: [
      "Kartangizni boshqalarga ko'rsatib qo'ymang.",
      'Navbat sizniki bo\'lmaguncha karta tashlamang.',
      "Qoidani o'yin boshlanishidan oldin kelishib oling, chunki bir o'yinning mahalliy talqinlari ko'p bo'lishi mumkin.",
      'Hisobni aniq yuriting va bahsli holatda oxirgi tashlangan kartalarni tekshiring.',
    ],
  },
]

const gameTypes: GameMode[] = [
  {
    id: 'durak',
    name: 'Durak',
    short: "Kozrli himoya o'yini. Maqsad - qo'ldagi kartalardan birinchi bo'lib qutulish.",
    rule: 'Siz hujum kartasini tashlaysiz, bot uni bir xil belgidagi kattaroq karta yoki kozr bilan yopishga harakat qiladi.',
    action: 'Durak raundini o‘ynash',
  },
  {
    id: 'poker',
    name: 'Poker',
    short: "Kombinatsiya va tikish o'yini. Juftlik, set, strit, flush kabi qo'llar solishtiriladi.",
    rule: "Siz va bot 5 tadan karta olasiz. Kombinatsiya kuchi solishtiriladi: juftlik, set, flush va yuqori karta.",
    action: "Poker qo'lini ochish",
  },
  {
    id: 'blackjack',
    name: 'Blackjack',
    short: "Maqsad - kartalar yig'indisini 21 ga iloji boricha yaqinlashtirish.",
    rule: "Siz va bot 3 tadan karta olasiz. 21 dan oshmagan holda 21 ga yaqinroq bo'lgan tomon yutadi.",
    action: 'Blackjack tarqatish',
  },
  {
    id: 'preference',
    name: 'Preference',
    short: "Buyurtma, kozr va olishlar soniga asoslangan strategik o'yin.",
    rule: "Uchta kichik olish o'ynaladi. Kozr kartasi oddiy kartadan kuchli, bir xil belgida esa kattaroq karta oladi.",
    action: "Preference olishlarini o'ynash",
  },
  {
    id: 'uno',
    name: "Uno uslubidagi o'yinlar",
    short: "Rang yoki belgi mos kelishiga asoslangan o'yinlar.",
    rule: 'Stolda ochiq karta turadi. Siz va bot tashlagan karta belgi yoki qiymat bo‘yicha mos kelsa, yurish to‘g‘ri hisoblanadi.',
    action: "Uno yurishini o'ynash",
  },
]

const tips = [
  'Tanlangan o‘yin qoidasini o‘qing, keyin bitta raund o‘ynab natijani kuzating.',
  'Kozrli o‘yinlarda belgi karta qiymatidan ham muhimroq bo‘lishi mumkin.',
  'Poker va Blackjackda faqat bitta karta emas, butun qo‘l natijasi hisoblanadi.',
]

function createDeck() {
  return suits.flatMap((suit) => ranks.map((rank) => ({ label: rank.label, value: rank.value, suit })))
}

function shuffleDeck(deck: Card[]) {
  return [...deck].sort(() => Math.random() - 0.5)
}

function drawCards(deck: Card[], count: number) {
  return shuffleDeck(deck).slice(0, count)
}

function beatsWithTrump(attack: Card, defense: Card, trump: Suit) {
  if (defense.suit === attack.suit && defense.value > attack.value) {
    return true
  }

  return defense.suit === trump && attack.suit !== trump
}

function blackjackTotal(cards: Card[]) {
  let total = cards.reduce((sum, card) => {
    if (card.label === 'A') return sum + 11
    if (['K', 'Q', 'J'].includes(card.label)) return sum + 10
    return sum + card.value
  }, 0)

  const aces = cards.filter((card) => card.label === 'A').length
  for (let index = 0; index < aces && total > 21; index += 1) {
    total -= 10
  }

  return total
}

function pokerScore(cards: Card[]) {
  const counts = cards.reduce<Record<string, number>>((acc, card) => {
    acc[card.label] = (acc[card.label] ?? 0) + 1
    return acc
  }, {})
  const groups = Object.values(counts).sort((a, b) => b - a)
  const isFlush = cards.every((card) => card.suit === cards[0].suit)
  const values = cards.map((card) => card.value).sort((a, b) => a - b)
  const isStraight = values.every((value, index) => index === 0 || value === values[index - 1] + 1)
  const high = Math.max(...values)

  if (isFlush && isStraight) return { score: 800 + high, name: 'Straight flush' }
  if (groups[0] === 4) return { score: 700 + high, name: "To'rttalik" }
  if (groups[0] === 3 && groups[1] === 2) return { score: 600 + high, name: 'Full house' }
  if (isFlush) return { score: 500 + high, name: 'Flush' }
  if (isStraight) return { score: 400 + high, name: 'Strit' }
  if (groups[0] === 3) return { score: 300 + high, name: 'Set' }
  if (groups[0] === 2 && groups[1] === 2) return { score: 200 + high, name: 'Ikki juftlik' }
  if (groups[0] === 2) return { score: 100 + high, name: 'Juftlik' }
  return { score: high, name: 'Yuqori karta' }
}

function PlayingCard({
  card,
  owner,
  hidden = false,
}: {
  card?: Card
  owner: string
  hidden?: boolean
}) {
  const isRed = card?.suit === '\u2665' || card?.suit === '\u2666'

  return (
    <div className={`playing-card ${hidden ? 'is-hidden' : ''} ${isRed ? 'is-red' : ''}`}>
      {card && !hidden ? (
        <>
          <span className="card-corner">{card.label}</span>
          <span className="card-suit">{card.suit}</span>
          <span className="card-owner">{owner}</span>
        </>
      ) : (
        <>
          <span className="card-back-mark">K</span>
          <span className="card-owner">{owner}</span>
        </>
      )}
    </div>
  )
}

function CardHand({ cards, owner }: { cards: Card[]; owner: string }) {
  if (cards.length === 0) {
    return <PlayingCard owner={owner} hidden />
  }

  return (
    <div className="card-hand">
      {cards.map((card, index) => (
        <PlayingCard card={card} owner={owner} key={`${owner}-${card.label}-${card.suit}-${index}`} />
      ))}
    </div>
  )
}

function App() {
  const deck = useMemo(createDeck, [])
  const [selectedGame, setSelectedGame] = useState<GameId>('durak')
  const [playerCards, setPlayerCards] = useState<Card[]>([])
  const [botCards, setBotCards] = useState<Card[]>([])
  const [tableCard, setTableCard] = useState<Card | undefined>()
  const [trump, setTrump] = useState<Suit | undefined>()
  const [playerScore, setPlayerScore] = useState(0)
  const [botScore, setBotScore] = useState(0)
  const [round, setRound] = useState(0)
  const [message, setMessage] = useState("O'yin turini tanlang va bot bilan raund boshlang.")

  const currentGame = gameTypes.find((game) => game.id === selectedGame) ?? gameTypes[0]

  function addResult(winner: 'player' | 'bot' | 'draw') {
    setRound((current) => current + 1)

    if (winner === 'player') {
      setPlayerScore((current) => current + 1)
    }

    if (winner === 'bot') {
      setBotScore((current) => current + 1)
    }
  }

  function playRound() {
    if (selectedGame === 'durak') {
      const [attack, defense, trumpCard] = drawCards(deck, 3)
      const nextTrump = trumpCard.suit
      setPlayerCards([attack])
      setBotCards([defense])
      setTableCard(undefined)
      setTrump(nextTrump)

      if (beatsWithTrump(attack, defense, nextTrump)) {
        addResult('bot')
        setMessage(`Kozr ${nextTrump}. Bot ${defense.label}${defense.suit} bilan himoyalandi va hujumni yopdi.`)
      } else {
        addResult('player')
        setMessage(`Kozr ${nextTrump}. Bot ${attack.label}${attack.suit} kartasini yopa olmadi, ochko sizniki.`)
      }
      return
    }

    if (selectedGame === 'poker') {
      const cards = drawCards(deck, 10)
      const nextPlayerCards = cards.slice(0, 5)
      const nextBotCards = cards.slice(5, 10)
      const playerPoker = pokerScore(nextPlayerCards)
      const botPoker = pokerScore(nextBotCards)
      setPlayerCards(nextPlayerCards)
      setBotCards(nextBotCards)
      setTableCard(undefined)
      setTrump(undefined)

      if (playerPoker.score > botPoker.score) {
        addResult('player')
        setMessage(`Sizda ${playerPoker.name}, botda ${botPoker.name}. Poker qo'li sizniki.`)
      } else if (playerPoker.score < botPoker.score) {
        addResult('bot')
        setMessage(`Botda ${botPoker.name}, sizda ${playerPoker.name}. Bu qo'lni bot oldi.`)
      } else {
        addResult('draw')
        setMessage(`Ikkala tomonda ham ${playerPoker.name}. Raund durang.`)
      }
      return
    }

    if (selectedGame === 'blackjack') {
      const cards = drawCards(deck, 6)
      const nextPlayerCards = cards.slice(0, 3)
      const nextBotCards = cards.slice(3, 6)
      const playerTotal = blackjackTotal(nextPlayerCards)
      const botTotal = blackjackTotal(nextBotCards)
      const playerDistance = playerTotal > 21 ? 99 : 21 - playerTotal
      const botDistance = botTotal > 21 ? 99 : 21 - botTotal
      setPlayerCards(nextPlayerCards)
      setBotCards(nextBotCards)
      setTableCard(undefined)
      setTrump(undefined)

      if (playerDistance < botDistance) {
        addResult('player')
        setMessage(`Sizda ${playerTotal}, botda ${botTotal}. 21 ga yaqinroq natija sizda.`)
      } else if (playerDistance > botDistance) {
        addResult('bot')
        setMessage(`Botda ${botTotal}, sizda ${playerTotal}. Bu Blackjack raundini bot oldi.`)
      } else {
        addResult('draw')
        setMessage(`Sizda ham, botda ham 21 ga masofa teng. Raund durang.`)
      }
      return
    }

    if (selectedGame === 'preference') {
      const cards = drawCards(deck, 7)
      const nextPlayerCards = cards.slice(0, 3)
      const nextBotCards = cards.slice(3, 6)
      const nextTrump = cards[6].suit
      const playerTakes = nextPlayerCards.reduce((total, playerCard, index) => {
        const botCard = nextBotCards[index]
        return total + (beatsWithTrump(botCard, playerCard, nextTrump) || playerCard.value > botCard.value ? 1 : 0)
      }, 0)
      const botTakes = 3 - playerTakes
      setPlayerCards(nextPlayerCards)
      setBotCards(nextBotCards)
      setTableCard(undefined)
      setTrump(nextTrump)

      if (playerTakes > botTakes) {
        addResult('player')
        setMessage(`Kozr ${nextTrump}. Siz ${playerTakes} ta olish oldingiz, bot ${botTakes} ta oldi.`)
      } else if (playerTakes < botTakes) {
        addResult('bot')
        setMessage(`Kozr ${nextTrump}. Bot ${botTakes} ta olish bilan ustun keldi.`)
      } else {
        addResult('draw')
        setMessage(`Kozr ${nextTrump}. Olishlar teng bo'ldi.`)
      }
      return
    }

    const cards = drawCards(deck, 3)
    const [openCard, playerMove, botMove] = cards
    const playerValid = playerMove.suit === openCard.suit || playerMove.label === openCard.label
    const botValid = botMove.suit === openCard.suit || botMove.label === openCard.label
    setTableCard(openCard)
    setPlayerCards([playerMove])
    setBotCards([botMove])
    setTrump(undefined)

    if (playerValid && (!botValid || playerMove.value > botMove.value)) {
      addResult('player')
      setMessage(`Ochiq karta ${openCard.label}${openCard.suit}. Siz mos karta tashladingiz va yurishni oldingiz.`)
    } else if (botValid && (!playerValid || botMove.value > playerMove.value)) {
      addResult('bot')
      setMessage(`Ochiq karta ${openCard.label}${openCard.suit}. Bot mosroq karta tashladi.`)
    } else {
      addResult('draw')
      setMessage(`Ochiq karta ${openCard.label}${openCard.suit}. Yurish teng yoki ikkala karta ham mos kelmadi.`)
    }
  }

  function resetGame(nextGame = selectedGame) {
    setSelectedGame(nextGame)
    setPlayerCards([])
    setBotCards([])
    setTableCard(undefined)
    setTrump(undefined)
    setPlayerScore(0)
    setBotScore(0)
    setRound(0)
    setMessage("O'yin tayyor. Qoidani o'qing va birinchi raundni boshlang.")
  }

  return (
    <main className="site-shell">
      <section className="hero-section">
        <div className="hero-content">
          <p className="eyebrow">Karta maktabi va bot o'yini</p>
          <h1>Kartani noldan o'rganing va botga qarshi mashq qiling</h1>
          <p className="hero-copy">
            Bu sayt karta nomlari, belgilar, kuch tartibi, yurish qoidalari va mashhur karta
            o'yinlari turlarini boshlovchilar uchun sodda qilib tushuntiradi.
          </p>
          <div className="hero-actions">
            <a href="#lessons" className="primary-action">
              Darslarni boshlash
            </a>
            <a href="#play" className="secondary-action">
              Bot bilan o'ynash
            </a>
          </div>
        </div>

        <div className="hero-table" aria-label="Karta stoli ko'rinishi">
          <PlayingCard card={{ label: 'A', value: 14, suit: '\u2660' }} owner="Tuz" />
          <PlayingCard card={{ label: 'K', value: 13, suit: '\u2665' }} owner="Korol" />
          <PlayingCard hidden owner="Dasta" />
        </div>
      </section>

      <section id="lessons" className="lesson-section">
        <div className="section-heading">
          <p className="eyebrow">Batafsil darslar</p>
          <h2>Karta bilmaydigan odam uchun boshlang'ich qo'llanma</h2>
          <p>
            Quyidagi darslar kartani birinchi marta ko'rayotgan odam ham tushunadigan tartibda
            yozilgan: avval dasta, keyin nomlar, belgilar, kuch tartibi va o'yin turlari.
          </p>
        </div>

        <div className="reference-grid">
          <article className="reference-panel">
            <h3>Karta belgilarining nomlari</h3>
            <div className="suit-list">
              {suitGuide.map((suit) => (
                <div className="suit-row" key={suit.name}>
                  <span className="suit-symbol">{suit.symbol}</span>
                  <div>
                    <strong>{suit.name}</strong>
                    <p>{suit.color}. {suit.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="reference-panel">
            <h3>Karta qiymatlari</h3>
            <div className="rank-list">
              {ranks.map((rank) => (
                <span key={rank.label}>
                  <b>{rank.label}</b> - {rank.name}
                </span>
              ))}
            </div>
          </article>
        </div>

        <div className="lesson-stack">
          {lessons.map((lesson) => (
            <article className="lesson-card lesson-card-wide" key={lesson.title}>
              <h3>{lesson.title}</h3>
              <p>{lesson.intro}</p>
              <ul>
                {lesson.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="types-section">
        <div className="section-heading">
          <p className="eyebrow">Karta o'yinlari turlari</p>
          <h2>Har bir tur uchun bot-mashq bor</h2>
          <p>
            Pastdagi turlar dars sifatida ham, bot bilan sinab ko'rish uchun ham ishlaydi.
            Har bir rejim asosiy qoidani qisqartirilgan, tushunarli shaklda ko'rsatadi.
          </p>
        </div>
        <div className="type-grid">
          {gameTypes.map((game) => (
            <article className="type-card" key={game.id}>
              <h3>{game.name}</h3>
              <p>{game.short}</p>
              <button type="button" className="mini-button" onClick={() => resetGame(game.id)}>
                Shu turni tanlash
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="play" className="game-section">
        <div className="section-heading">
          <p className="eyebrow">Bot bilan o'yin</p>
          <h2>{currentGame.name} mashq stoli</h2>
          <p>{currentGame.rule}</p>
        </div>

        <div className="mode-tabs" aria-label="O'yin turini tanlash">
          {gameTypes.map((game) => (
            <button
              type="button"
              className={game.id === selectedGame ? 'mode-tab is-active' : 'mode-tab'}
              onClick={() => resetGame(game.id)}
              key={game.id}
            >
              {game.name}
            </button>
          ))}
        </div>

        <div className="game-layout">
          <div className="table-area">
            <div className="scorebar" aria-label="O'yin hisobi">
              <span>Siz: {playerScore}</span>
              <span>Raund: {round}</span>
              <span>Bot: {botScore}</span>
            </div>

            <div className="game-meta">
              <span>Rejim: {currentGame.name}</span>
              <span>Kozr: {trump ?? 'yoq'}</span>
              {tableCard && <span>Ochiq karta: {tableCard.label}{tableCard.suit}</span>}
            </div>

            {tableCard && (
              <div className="table-card-row">
                <PlayingCard card={tableCard} owner="Stol" />
              </div>
            )}

            <div className="duel-area multi-card-duel">
              <CardHand cards={playerCards} owner="Siz" />
              <div className="versus">VS</div>
              <CardHand cards={botCards} owner="Bot" />
            </div>

            <p className="round-message">{message}</p>

            <div className="game-actions">
              <button type="button" onClick={playRound}>
                {currentGame.action}
              </button>
              <button type="button" className="quiet-button" onClick={() => resetGame()}>
                Qayta boshlash
              </button>
            </div>
          </div>

          <aside className="strategy-panel">
            <h3>Strategiya eslatmalari</h3>
            <ul>
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default App
