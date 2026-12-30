import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChefHat,
  ChevronDown,
  Clock3,
  Flame,
  Heart,
  Leaf,
  LoaderCircle,
  Plus,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react'

type IngredientGroup = { title: string; emoji: string; items: string[] }
type Step = { instruction: string; timerMinutes?: number }
type Recipe = {
  id: string
  name: string
  description: string
  minutes: number
  difficulty: 'Easy' | 'Medium'
  extras: { name: string; cost: number }[]
  ingredients: string[]
  steps: Step[]
  emoji: string
  color: string
}
type SavedRecipe = Recipe & { note: string }
type GeneratedRecipe = Omit<Recipe, 'id' | 'emoji' | 'color'>

const ingredientGroups: IngredientGroup[] = [
  {
    title: 'Bases & grains',
    emoji: '🌾',
    items: ['Unga ya ugali', 'Unga ya ngano', 'Rice', 'Viazi', 'Chapati / mandazi leftovers', 'Pasta'],
  },
  {
    title: 'Proteins & legumes',
    emoji: '🥚',
    items: ['Ndengu', 'Kamande', 'Njugu', 'Beans (maharagwe)', 'Eggs', 'Omena', 'Beef / minced meat', 'Mayai'],
  },
  {
    title: 'Veggies & aromatics',
    emoji: '🥬',
    items: ['Sukuma wiki', 'Cabbage', 'Tomatoes', 'Onions', 'Danja / dhania', 'Garlic', 'Ginger', 'Carrots', 'Pilipili', 'Bell pepper (hoho)'],
  },
  {
    title: 'Pantry basics',
    emoji: '🧂',
    items: ['Cooking oil', 'Salt', 'Royco / spice cube', 'Curry powder', 'Black pepper'],
  },
]

const timeOptions = ['15 min', '30 min', '1 hr']
const fuelOptions = ['Gas burner', 'Electric coil', 'Induction cooker', 'Charcoal (Jiko)']
const vibeOptions = ['Savory & heavy', 'Quick snack', 'Warm porridge / soup', 'Spicy stir-fry']
const initialPantry = ['Rice', 'Eggs', 'Tomatoes', 'Onions', 'Cooking oil', 'Salt', 'Dhania']

const fallbackRecipes: Recipe[] = [
  {
    id: 'ndengu-stew',
    name: 'Coconut-ish tomato ndengu',
    description: 'A cozy, saucy bowl with a little kick.',
    minutes: 30,
    difficulty: 'Easy',
    extras: [{ name: 'Coconut milk', cost: 80 }],
    ingredients: ['Ndengu', 'Tomatoes', 'Onions', 'Cooking oil', 'Salt', 'Royco / spice cube'],
    steps: [
      { instruction: 'Soften the onion in a splash of oil until golden.', timerMinutes: 3 },
      { instruction: 'Add chopped tomato and Royco. Cook until thick and jammy.', timerMinutes: 6 },
      { instruction: 'Stir in cooked ndengu and a splash of water. Cover and simmer.', timerMinutes: 10 },
      { instruction: 'Finish with dhania. Serve with rice or ugali.' },
    ],
    emoji: '🍲',
    color: 'sage',
  },
  {
    id: 'viazi-fritters',
    name: 'Crispy viazi bhajia bites',
    description: 'Golden, crunchy edges. Gone in five minutes.',
    minutes: 25,
    difficulty: 'Easy',
    extras: [{ name: 'Lemon', cost: 20 }],
    ingredients: ['Viazi', 'Unga ya ngano', 'Onions', 'Pilipili', 'Salt', 'Cooking oil'],
    steps: [
      { instruction: 'Slice the potatoes thinly and toss with salt and pepper.' },
      { instruction: 'Mix flour with a little water, sliced onion, and chili to make a light batter.' },
      { instruction: 'Coat the potato slices and fry in hot oil until crisp and golden.', timerMinutes: 4 },
      { instruction: 'Drain, squeeze over lemon, and eat while hot.' },
    ],
    emoji: '🥔',
    color: 'peach',
  },
  {
    id: 'spiced-egg-rice',
    name: 'One-pan tomato egg rice',
    description: 'Comfort food, one sufuria, no fuss.',
    minutes: 20,
    difficulty: 'Easy',
    extras: [],
    ingredients: ['Rice', 'Eggs', 'Tomatoes', 'Onions', 'Cooking oil', 'Salt'],
    steps: [
      { instruction: 'Rinse rice. Soften onion in a little oil, then add chopped tomato.', timerMinutes: 4 },
      { instruction: 'Stir in rice, salt, and water. Cover and cook until the rice is tender.', timerMinutes: 12 },
      { instruction: 'Make two little wells, crack in the eggs, cover until just set.', timerMinutes: 3 },
      { instruction: 'Scatter dhania over the top and serve straight from the pan.' },
    ],
    emoji: '🍳',
    color: 'yellow',
  },
  {
    id: 'toasted-uji',
    name: 'Toasty wheat flour uji',
    description: 'A warm, savory sip for slow mornings.',
    minutes: 15,
    difficulty: 'Easy',
    extras: [{ name: 'Milk', cost: 60 }],
    ingredients: ['Unga ya ngano', 'Salt', 'Ginger'],
    steps: [
      { instruction: 'Dry-toast the flour in a warm sufuria, stirring until it smells nutty.', timerMinutes: 3 },
      { instruction: 'Whisk a little cold water into the flour until smooth.' },
      { instruction: 'Slowly pour in hot water, whisking as it thickens. Add salt and ginger.', timerMinutes: 7 },
      { instruction: 'Simmer until silky. Add milk if you have it.' },
    ],
    emoji: '🥣',
    color: 'cream',
  },
  {
    id: 'sukuma-eggs',
    name: 'Sukuma & soft-scramble',
    description: 'A speedy, peppery skillet for any time.',
    minutes: 15,
    difficulty: 'Easy',
    extras: [],
    ingredients: ['Eggs', 'Sukuma wiki', 'Tomatoes', 'Onions', 'Cooking oil', 'Salt'],
    steps: [
      { instruction: 'Soften onion in oil, add tomato and a pinch of salt.', timerMinutes: 4 },
      { instruction: 'Add sliced sukuma and cook until bright green and tender.', timerMinutes: 3 },
      { instruction: 'Pour in beaten eggs. Fold gently until just set.', timerMinutes: 2 },
      { instruction: 'Serve with leftover chapati or a slice of toast.' },
    ],
    emoji: '🥬',
    color: 'sage',
  },
  {
    id: 'chapati-egg-roll',
    name: 'Crispy chapati egg roll',
    description: 'Yesterday’s chapati, today’s very good snack.',
    minutes: 10,
    difficulty: 'Easy',
    extras: [],
    ingredients: ['Chapati / mandazi leftovers', 'Eggs', 'Onions', 'Tomatoes', 'Cooking oil', 'Salt'],
    steps: [
      { instruction: 'Warm a chapati in a lightly oiled pan until the edges start to crisp.', timerMinutes: 2 },
      { instruction: 'Scramble an egg with chopped onion and tomato in the same pan.', timerMinutes: 3 },
      { instruction: 'Spoon the egg onto the chapati, fold it up, and toast seam-side down.', timerMinutes: 2 },
      { instruction: 'Slice in half and eat while the outside is still crisp.' },
    ],
    emoji: '🌯',
    color: 'peach',
  },
]

const recipeSchema = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      name: { type: 'STRING' },
      description: { type: 'STRING' },
      minutes: { type: 'INTEGER' },
      difficulty: { type: 'STRING', enum: ['Easy', 'Medium'] },
      ingredients: { type: 'ARRAY', items: { type: 'STRING' } },
      extras: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: { name: { type: 'STRING' }, cost: { type: 'INTEGER' } },
          required: ['name', 'cost'],
        },
      },
      steps: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: { instruction: { type: 'STRING' }, timerMinutes: { type: 'INTEGER' } },
          required: ['instruction'],
        },
      },
    },
    required: ['name', 'description', 'minutes', 'difficulty', 'ingredients', 'extras', 'steps'],
  },
}

function ingredientMatches(first: string, second: string) {
  const normalize = (value: string) => {
    const item = value.toLowerCase()
    if (/\b(eggs?|mayai)\b/.test(item)) return 'eggs'
    if (item.includes('dhania') || item.includes('danja')) return 'dhania'
    if (item.includes('hoho') || item.includes('bell pepper')) return 'bell pepper'
    if (item.includes('viazi') || item.includes('potato')) return 'potatoes'
    if (item.includes('chapati') || item.includes('mandazi')) return 'chapati'
    if (item.includes('maharagwe') || item.includes('beans')) return 'beans'
    return item
  }
  const left = normalize(first)
  const right = normalize(second)
  return left === right || left.includes(right) || right.includes(left)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isGeneratedRecipe(value: unknown, timeLimit: number, maxSpend: number): value is GeneratedRecipe {
  if (!isRecord(value)) return false
  const { name, description, minutes, difficulty, ingredients, extras, steps } = value
  if (
    typeof name !== 'string' ||
    typeof description !== 'string' ||
    typeof minutes !== 'number' ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > timeLimit ||
    (difficulty !== 'Easy' && difficulty !== 'Medium') ||
    !Array.isArray(ingredients) ||
    !ingredients.every((ingredient) => typeof ingredient === 'string') ||
    !Array.isArray(extras) ||
    !Array.isArray(steps)
  ) return false

  const validExtras = extras.every((extra) =>
    isRecord(extra) &&
    typeof extra.name === 'string' &&
    typeof extra.cost === 'number' &&
    Number.isInteger(extra.cost) &&
    extra.cost >= 0,
  )
  const validSteps = steps.every((step) =>
    isRecord(step) &&
    typeof step.instruction === 'string' &&
    (step.timerMinutes === undefined || (typeof step.timerMinutes === 'number' && Number.isInteger(step.timerMinutes) && step.timerMinutes > 0)),
  )
  const totalExtras = extras.reduce(
    (total, extra) => total + (isRecord(extra) && typeof extra.cost === 'number' ? extra.cost : 0),
    0,
  )
  return validExtras && validSteps && totalExtras <= maxSpend && steps.length >= 2 && ingredients.length >= 1 && name.length > 0
}

function getSavedRecipes(): SavedRecipe[] {
  try {
    const saved = localStorage.getItem('jikopick-saved-recipes')
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? (parsed as SavedRecipe[]) : []
  } catch {
    return []
  }
}

function chooseFallbacks(ingredients: string[], maxSpend: number, time: string, vibe: string): Recipe[] {
  const pantry = ingredients.map((item) => item.toLowerCase())
  const timeLimit = time === '15 min' ? 15 : time === '30 min' ? 30 : 60
  const matches = fallbackRecipes.filter((recipe) =>
    recipe.minutes <= timeLimit && recipe.extras.reduce((sum, extra) => sum + extra.cost, 0) <= maxSpend,
  ).map((recipe) => {
    const score = recipe.ingredients.filter((ingredient) =>
      pantry.some((item) => ingredientMatches(item, ingredient)),
    ).length
    const vibeBonus =
      (vibe === 'Quick snack' && recipe.id.includes('fritters')) ||
      (vibe === 'Warm porridge / soup' && recipe.id.includes('uji')) ||
      (vibe === 'Spicy stir-fry' && recipe.id.includes('stew'))
        ? 2
        : 0
    return { recipe, score: score + vibeBonus }
  })
  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ recipe }) => recipe)
}

function CountdownTimer({ minutes }: { minutes: number }) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running || secondsLeft <= 0) return
    const intervalId = window.setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => window.clearInterval(intervalId)
  }, [running, secondsLeft])

  const display = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`
  return (
    <button
      type="button"
      className={`step-timer${running ? ' is-running' : ''}`}
      onClick={() => {
        if (secondsLeft === 0) setSecondsLeft(minutes * 60)
        setRunning((active) => (secondsLeft === 0 ? true : !active))
      }}
      aria-label={running ? `Pause timer, ${display} remaining` : `Start ${minutes} minute timer`}
    >
      {running ? <span className="timer-pulse" /> : <Clock3 size={13} />}
      {running || secondsLeft !== minutes * 60 ? display : `${minutes} min`}
      {running && <span className="timer-pause">pause</span>}
    </button>
  )
}

function App() {
  const [selected, setSelected] = useState<string[]>(initialPantry)
  const [customIngredient, setCustomIngredient] = useState('')
  const [time, setTime] = useState('30 min')
  const [fuel, setFuel] = useState('Gas burner')
  const [vibe, setVibe] = useState('Savory & heavy')
  const [maxSpend, setMaxSpend] = useState(100)
  const [recipes, setRecipes] = useState<Recipe[]>(() => chooseFallbacks(initialPantry, 100, '30 min', 'Savory & heavy'))
  const [saved, setSaved] = useState<SavedRecipe[]>(getSavedRecipes)
  const [savedOpen, setSavedOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const [generated, setGenerated] = useState(false)

  useEffect(() => {
    localStorage.setItem('jikopick-saved-recipes', JSON.stringify(saved))
  }, [saved])

  const selectedCount = selected.length
  const allGroups = useMemo(() => {
    const known = ingredientGroups.flatMap((group) => group.items)
    const extraItems = selected.filter((item) => !known.includes(item))
    return ingredientGroups.map((group) =>
      group.title === 'Pantry basics' && extraItems.length
        ? { ...group, items: [...group.items, ...extraItems] }
        : group,
    )
  }, [selected])

  const toggleIngredient = (ingredient: string) => {
    setSelected((current) =>
      current.includes(ingredient) ? current.filter((item) => item !== ingredient) : [...current, ingredient],
    )
  }

  const addIngredient = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = customIngredient.trim()
    if (!name || selected.some((item) => item.toLowerCase() === name.toLowerCase())) return
    setSelected((current) => [...current, name])
    setCustomIngredient('')
  }

  const cookSomething = async () => {
    setLoading(true)
    setApiMessage('')
    setGenerated(true)
    const fallback = chooseFallbacks(selected, maxSpend, time, vibe)
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined

    if (!apiKey) {
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      setRecipes(fallback)
      setLoading(false)
      return
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `Create 3 practical Kenyan home-cooking recipes using these ingredients: ${selected.join(', ') || 'salt and water'}.
Time available: ${time}. Cooking setup: ${fuel}. Meal vibe: ${vibe}. Optional spend cap: KES ${maxSpend}.
Use realistic quantities and everyday Kenyan ingredients. Keep required ingredients to items already owned; extras must be genuinely optional, have realistic KES costs, and stay within the spend cap in total. Every recipe must fit the time limit. Return 2 or 3 recipes with 3–5 short cooking steps each; include timerMinutes only when useful. Return JSON matching the provided schema.`,
              }],
            }],
            generationConfig: { responseMimeType: 'application/json', responseSchema: recipeSchema, temperature: 0.8 },
          }),
        },
      )
      if (!response.ok) throw new Error(`Gemini returned ${response.status}`)
      const payload = (await response.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      const text = payload.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) throw new Error('Gemini returned an empty recipe response')
      const parsed: unknown = JSON.parse(text)
      const timeLimit = time === '15 min' ? 15 : time === '30 min' ? 30 : 60
      if (!Array.isArray(parsed)) throw new Error('Gemini returned recipes in an unexpected format')
      const validRecipes = parsed.filter((recipe) => isGeneratedRecipe(recipe, timeLimit, maxSpend))
      if (validRecipes.length < 2) throw new Error('Gemini did not return enough recipes within your limits')
      setRecipes(
        validRecipes.slice(0, 3).map((recipe, index) => ({
          ...recipe,
          id: `gemini-${Date.now()}-${index}`,
          emoji: ['🍛', '🍳', '🥣'][index] ?? '🍲',
          color: ['sage', 'peach', 'yellow'][index] ?? 'sage',
        })),
      )
    } catch (error) {
      setRecipes(fallback)
      setApiMessage(
        error instanceof Error ? `Gemini unavailable — showing pantry picks instead (${error.message}).` : 'Gemini unavailable — showing pantry picks instead.',
      )
    } finally {
      setLoading(false)
    }
  }

  const toggleSaved = (recipe: Recipe) => {
    const alreadySaved = saved.some((item) => item.id === recipe.id)
    setSaved((current) =>
      alreadySaved
        ? current.filter((item) => item.id !== recipe.id)
        : [{ ...recipe, note: '' }, ...current],
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="JikoPick home">
          <span className="brand-mark"><CookingPotIcon /></span>
          <span>jiko<span className="brand-pick">pick</span></span>
          <span className="brand-dot">.</span>
        </a>
        <div className="header-right">
          <span className="kenya-tag"><span>🇰🇪</span> MADE FOR YOUR KITCHEN</span>
          <button type="button" className="saved-top-button" onClick={() => setSavedOpen(true)}>
            <Bookmark size={16} />
            <span>My Jiko Book</span>
            <span className="saved-count">{saved.length}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-mark">✳</span> GOOD FOOD, NO EXTRA SHOPPING</div>
            <h1>What’s in your<br /><span>kitchen today?</span></h1>
            <p>Pick what you have. We’ll find something lovely to make.</p>
            <button type="button" className="hero-link" onClick={() => document.getElementById('pantry')?.scrollIntoView({ behavior: 'smooth' })}>
              Let’s check the pantry <ArrowDown size={15} />
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun-shape" />
            <span className="art-sprig sprig-one">✳</span>
            <span className="art-sprig sprig-two">✳</span>
            <div className="art-plate"><span>🍛</span></div>
            <div className="art-leaf leaf-one">⌁</div>
            <div className="art-leaf leaf-two">⌁</div>
            <span className="art-caption">a little taste of home</span>
            <span className="art-doodle">↗</span>
          </div>
          <div className="hero-sticker"><span>✦</span> Everyday ingredients.<br />Really good food.</div>
        </section>

        <div className="main-grid">
          <section className="pantry-card panel" id="pantry">
            <div className="panel-heading pantry-heading">
              <div>
                <span className="section-kicker">STEP 01 <span>·</span> THE GOOD STUFF</span>
                <h2>What do you have?</h2>
                <p className="panel-subtitle">Tap everything you can find in your kitchen.</p>
              </div>
              <div className="basket-count"><span>{String(selectedCount).padStart(2, '0')}</span><small>picked</small></div>
            </div>

            <div className="pantry-groups">
              {allGroups.map((group, index) => (
                <div className="ingredient-group" key={group.title}>
                  <div className="group-label">
                    <span className="group-emoji">{group.emoji}</span>
                    <span>{group.title}</span>
                    <span className="group-number">0{index + 1}</span>
                  </div>
                  <div className="chip-list">
                    {group.items.map((ingredient) => {
                      const active = selected.includes(ingredient)
                      return (
                        <button
                          key={ingredient}
                          type="button"
                          className={`ingredient-chip${active ? ' selected' : ''}`}
                          onClick={() => toggleIngredient(ingredient)}
                          aria-pressed={active}
                        >
                          {active && <Check size={12} strokeWidth={3} />}
                          {ingredient}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <form className="add-ingredient-form" onSubmit={addIngredient}>
              <Plus size={16} />
              <input
                type="text"
                value={customIngredient}
                onChange={(event) => setCustomIngredient(event.target.value)}
                placeholder="Have something else? Add it here"
                aria-label="Add a custom ingredient"
              />
              <button type="submit" disabled={!customIngredient.trim()}>Add</button>
            </form>

            <div className="pantry-footer">
              <span><span className="tiny-spark">✳</span> The more you pick, the better the ideas.</span>
              <button type="button" onClick={() => setSelected([])} disabled={!selectedCount}>Clear all</button>
            </div>
          </section>

          <aside className="right-column">
            <section className="controls-card panel">
              <div className="panel-heading controls-heading">
                <div>
                  <span className="section-kicker">STEP 02 <span>·</span> MAKE IT YOURS</span>
                  <h2>The little details</h2>
                </div>
                <span className="controls-spark">✳</span>
              </div>

              <div className="control-block">
                <div className="control-label"><Clock3 size={15} /><span>How much time?</span></div>
                <div className="segmented-control">
                  {timeOptions.map((option) => (
                    <button type="button" key={option} className={time === option ? 'active' : ''} onClick={() => setTime(option)}>{option}</button>
                  ))}
                </div>
              </div>

              <div className="control-block">
                <div className="control-label"><Flame size={15} /><span>What are you cooking on?</span></div>
                <div className="option-wrap">
                  {fuelOptions.map((option) => (
                    <button type="button" key={option} className={`option-chip${fuel === option ? ' active' : ''}`} onClick={() => setFuel(option)}>
                      {option === 'Charcoal (Jiko)' && <span className="option-emoji">♨</span>}{option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-block">
                <div className="control-label"><Heart size={15} /><span>What are you feeling?</span></div>
                <div className="vibe-wrap">
                  {vibeOptions.map((option, index) => (
                    <button type="button" key={option} className={`vibe-chip${vibe === option ? ' active' : ''}`} onClick={() => setVibe(option)}>
                      <span className="vibe-emoji">{['🍲', '🥟', '🥣', '🌶️'][index]}</span>{option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-block spend-block">
                <div className="spend-heading">
                  <div className="control-label"><span className="kes-icon">KSh</span><span>Extra spend, max</span></div>
                  <span className="spend-value">{maxSpend === 0 ? 'KSh 0' : `KSh ${maxSpend}`}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="300"
                  step="20"
                  value={maxSpend}
                  onChange={(event) => setMaxSpend(Number(event.target.value))}
                  style={{ '--range-progress': `${(maxSpend / 300) * 100}%` } as CSSProperties}
                  aria-label="Maximum extra spend in Kenyan shillings"
                />
                <div className="range-labels"><span>Strictly what I have</span><span>KSh 300</span></div>
              </div>
            </section>

            <div className="cook-cta-wrap">
              <button type="button" className="cook-button" onClick={cookSomething} disabled={loading}>
                {loading ? <LoaderCircle className="spin" size={19} /> : <Sparkles size={18} />}
                <span>{loading ? 'Finding your something…' : 'Cook something'}</span>
                {!loading && <ArrowRight size={17} className="cook-arrow" />}
              </button>
              <p><Zap size={12} /> A few lovely ideas, in just a moment</p>
            </div>
          </aside>
        </div>

        <section className="results-section" id="recipe-results">
          <div className="results-heading">
            <div>
              <span className="section-kicker">STEP 03 <span>·</span> SOMETHING GOOD IS COOKING</span>
              <h2>{generated ? 'Made for what you have.' : 'A little inspiration to start.'}</h2>
              <p>{generated ? 'Real-life recipes, from your kitchen to your table.' : 'Pick your ingredients and we’ll find your next favorite.'}</p>
            </div>
            {recipes.length > 0 && <span className="ideas-count">{recipes.length} ideas <span>✳</span></span>}
          </div>
          {apiMessage && <div className="api-message" role="status">{apiMessage}</div>}
          <div className="recipe-grid">
            {recipes.map((recipe, index) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                index={index}
                isSaved={saved.some((item) => item.id === recipe.id)}
                onSave={() => toggleSaved(recipe)}
                fuel={fuel}
                selected={selected}
              />
            ))}
          </div>
          <div className="results-note"><span>✳</span> Made with everyday ingredients, a little love, and whatever’s in the cupboard.</div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><CookingPotIcon /></span><span>jiko<span className="brand-pick">pick</span></span><span className="brand-dot">.</span></a>
        <span>Good food starts right where you are.</span>
        <span className="footer-kenya">Made with love in Kenya <span>♡</span></span>
      </footer>

      <button type="button" className="mobile-cook-button" onClick={cookSomething} disabled={loading}>
        <Sparkles size={17} /> {loading ? 'Finding ideas…' : 'See my meal ideas'} <ArrowRight size={17} />
      </button>

      {savedOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSavedOpen(false) }}>
          <aside className="saved-drawer" aria-label="My Jiko Book" role="dialog" aria-modal="true">
            <div className="drawer-header">
              <button type="button" className="drawer-back" onClick={() => setSavedOpen(false)}><ArrowLeft size={17} /> Back to kitchen</button>
              <button type="button" className="icon-button" onClick={() => setSavedOpen(false)} aria-label="Close saved recipes"><X size={19} /></button>
            </div>
            <div className="drawer-title">
              <span className="section-kicker">YOUR LITTLE COLLECTION</span>
              <h2>My Jiko Book <span>♡</span></h2>
              <p>Recipes worth making again.</p>
            </div>
            {saved.length === 0 ? (
              <div className="empty-saved">
                <span className="empty-book">📖</span>
                <h3>A good meal starts here.</h3>
                <p>Tap the bookmark on any recipe to keep it close for next time.</p>
                <button type="button" onClick={() => setSavedOpen(false)}>Find a recipe <ArrowRight size={15} /></button>
              </div>
            ) : (
              <div className="saved-list">
                {saved.map((recipe) => (
                  <article className="saved-recipe" key={recipe.id}>
                    <div className={`saved-recipe-emoji ${recipe.color}`}>{recipe.emoji}</div>
                    <div className="saved-recipe-content">
                      <div className="saved-recipe-top"><span>{recipe.minutes} min · {recipe.difficulty}</span><button type="button" className="icon-button delete-button" onClick={() => setSaved((current) => current.filter((item) => item.id !== recipe.id))} aria-label={`Delete ${recipe.name}`}><Trash2 size={15} /></button></div>
                      <h3>{recipe.name}</h3>
                      <textarea
                        rows={2}
                        placeholder="Add a little note for next time…"
                        value={recipe.note}
                        onChange={(event) => setSaved((current) => current.map((item) => item.id === recipe.id ? { ...item, note: event.target.value } : item))}
                        aria-label={`Notes for ${recipe.name}`}
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="drawer-footer"><Leaf size={15} /> A little book of your kitchen favorites.</div>
          </aside>
        </div>
      )}
    </div>
  )
}

function RecipeCard({
  recipe,
  index,
  isSaved,
  onSave,
  fuel,
  selected,
}: {
  recipe: Recipe
  index: number
  isSaved: boolean
  onSave: () => void
  fuel: string
  selected: string[]
}) {
  const [expanded, setExpanded] = useState(index === 0)
  const owned = (ingredient: string) =>
    selected.some((item) => ingredientMatches(item, ingredient))

  return (
    <article className={`recipe-card ${recipe.color}`}>
      <div className="recipe-card-top">
        <div className="recipe-top-meta"><span className="recipe-number">0{index + 1}</span><span className="recipe-category">JIKO PICK <span>✳</span></span></div>
        <button type="button" className={`bookmark-button${isSaved ? ' saved' : ''}`} onClick={onSave} aria-label={isSaved ? 'Remove from My Jiko Book' : 'Save to My Jiko Book'}>
          <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
        <span className="recipe-illustration" aria-hidden="true">{recipe.emoji}</span>
        <span className="recipe-decoration">✳</span>
        <div className="recipe-title-block">
          <h3>{recipe.name}</h3>
          <p>{recipe.description}</p>
        </div>
      </div>
      <div className="recipe-details">
        <div className="recipe-stats">
          <span><Clock3 size={14} /> {recipe.minutes} min</span>
          <span><ChefHat size={14} /> {recipe.difficulty}</span>
          <span className="extra-cost">+ KSh {recipe.extras.reduce((sum, extra) => sum + extra.cost, 0)}</span>
        </div>
        <div className="ingredient-checklist">
          <div className="ingredient-checklist-heading"><span>You have</span><span>Optional extras</span></div>
          <div className="ingredient-mini-list">
            {recipe.ingredients.filter(owned).slice(0, 5).map((ingredient) => (
              <span className={`mini-ingredient${owned(ingredient) ? ' owned' : ''}`} key={ingredient}>
                {owned(ingredient) && <Check size={11} />}{ingredient}
              </span>
            ))}
            {recipe.extras.map((extra) => <span className="mini-ingredient extra" key={extra.name}>+ {extra.name}</span>)}
          </div>
          {recipe.extras.length > 0 && <div className="extras-total">Optional extras, if you fancy <span>KSh {recipe.extras.reduce((sum, extra) => sum + extra.cost, 0)}</span></div>}
          {recipe.ingredients.some((ingredient) => !owned(ingredient)) && (
            <div className="extras-total pantry-gap">Not in your pantry yet <span>{recipe.ingredients.filter((ingredient) => !owned(ingredient)).join(', ')}</span></div>
          )}
        </div>
        <button type="button" className="steps-toggle" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded}>
          <span>{expanded ? 'Hide the recipe' : 'Let’s make it'} <ArrowRight size={15} /></span>
          <ChevronDown size={17} className={expanded ? 'rotated' : ''} />
        </button>
        {expanded && (
          <div className="recipe-instructions">
            <div className="step-list">
              {recipe.steps.map((step, stepIndex) => (
                <div className="recipe-step" key={`${recipe.id}-${stepIndex}`}>
                  <span className="step-number">{String(stepIndex + 1).padStart(2, '0')}</span>
                  <p>{step.instruction}</p>
                  {step.timerMinutes && <CountdownTimer minutes={step.timerMinutes} />}
                </div>
              ))}
            </div>
            <div className="fuel-tip"><span className="tip-icon"><Flame size={14} /></span><div><span className="tip-title">A little {fuel.toLowerCase()} wisdom</span><p>{getFuelTip(fuel)}</p></div></div>
          </div>
        )}
      </div>
    </article>
  )
}

function getFuelTip(fuel: string) {
  switch (fuel) {
    case 'Electric coil':
      return 'Switch the coil off a minute early; the sufuria keeps cooking on its residual heat.'
    case 'Induction cooker':
      return 'Use a tight-fitting lid and lower the power as soon as the pot simmers to save electricity.'
    case 'Charcoal (Jiko)':
      return 'Prep everything before lighting the jiko, then keep the sufuria covered to hold the heat.'
    default:
      return 'Keep the flame low once it simmers and use a lid to cook evenly while saving gas.'
  }
}

function CookingPotIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 10h14l-1.15 9H6.15L5 10Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3 10h18M9 10V7.5a3 3 0 0 1 6 0V10M8 22h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 15h.01M14 15h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export default App
