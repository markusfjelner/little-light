# The Guardian Tree — design bible

A mobile, top-down defence game. You are the light of the Hearth Tree: a glowing circle you
drag with your finger. It burns every enemy inside it, warms the animals that defend the tree,
and digs up secrets in the ground. Enemies come from the edges of the map to fell the tree.

This file is the "trilogy plan": chapter 1 is built, chapters 2–5 are designed far enough that
everything built now points somewhere.

## Story

Above a small village stands a **guardian tree** (a *vårdträd*: people once planted one by every farm,
believed it protected them, and left it offerings of milk and beer). You are the tree's spirit: a
little **light**, a swarm of fireflies you drag with your finger.

**Uggla**, an old owl who lives in the tree, tells the story. She wakes you in the first seconds of the
game, comments after every round and hands out one task at a time.

The **Iron Jarl** wants the tree's wood for the **Winter King's** ships. His woodcutters are not evil,
just hired men: when your light reaches them they drop their tools and run.

**Why you lose, again and again:** a guardian tree does not die. When it is felled, the roots survive
and it grows back with a new **growth ring**. Rings are the permanent currency (XP), so every lost round
is literally the tree growing stronger. When the village sees the tree fight back, they start leaving
**offerings** at the roots, spent before the next round.

When the Jarl is beaten he drops a map pointing north, into the Frostmarsh, where the Winter King's frost
begins. The tree gives you a seed of itself; each chapter you plant it further north, and the light,
the owl and the animals go with you.

| # | Chapter | Season / look | Enemies (new) | Boss and its trick | New currency | New ally | New map rule |
|---|---|---|---|---|---|---|---|
| 1 | **The Guardian Grove** | Late summer meadow | Woodcutters, hounds, armoured foremen | **The Iron Jarl**: dodges the light, cannot dodge while chopping, calls hounds when hurt | Offerings | Hedgehogs | none |
| 2 | **The Frostmarsh** | First snow: teal, reeds, fog, black ice | Frost wisps (spirits), bog trolls (regenerate unless burning), ice skaters | **The Rime Hag**: splits into crows when the light touches her; only the real one casts a shadow | Frost shards | Fox | Fog hides the edges |
| 3 | **Trollheim Pass** | Deep winter: granite, blizzards | Stone trolls, boulder throwers | **The Mountain King**: his stomp freezes the light; tap to break free | Troll gold | Elk | Fewer directions, denser waves |
| 4 | **The Glacier Halls** | Polar night, aurora | Ice spirits, mirror sentries | **The Aurora Serpent**: fast ribbons; predict, do not chase | Aurora glass | Snow owls | Darkness |
| 5 | **Heart of Winter** | The Winter King's court | All earlier types | **The Winter King**: three phases reusing earlier tricks | none | none | All rules. Ending: spring returns |

## Teaching by unlocking

Nothing is shown before it matters:

| When | What appears |
|---|---|
| Start | Uggla's intro, then round 1 straight away: only the light and woodcutters. The tree falls in about 18 seconds. |
| After round 1 | The tree regrows. *Growth* (skills) opens with 3 skills. First task: drive off 12 woodcutters. |
| Task 1 done | Offerings and the *Offerings* tab (one item: a bowl of milk). Village Friendship skill. |
| Task 2 (hold 30 s) | Glowing dig spots appear. |
| Task 3 (dig one up) | The Old Burrow: the Hedgehog Friends skill appears. |
| Later | Hounds (25 s), foremen (50 s), the Jarl (2 min). *Journey* tab from round 5. |

Skills **sprout**: learning one reveals the skills that grow from it. Some skills add items to the
offerings shop (Wider Glow adds lantern oil, Kindling adds pine resin, Hedgehog Friends adds extra hedgehogs).

## Pillars

1. **The light is the game.** Every system touches the circle: units are stronger inside it,
   digging needs it, bosses fight it.
2. **Losing is progress.** You are meant to lose 8–16 times per chapter. Every round pays XP,
   most rounds unlock something, and quests give a next goal.
3. **Grow visibly.** The village gets buildings, the tree grows, new animals join.
4. **Beautiful and readable.** Procedural shapes with lots of light. The tree's health *is*
   its warmth: as it takes damage, frost creeps in from the edges.

## Core rules

- **Round**: an ambush from the first second (one woodcutter a second, then two at a time,
  growing). How long the tree stands is the measure of progress: 18 s, 40 s, 90 s, then the
  Jarl at 2 minutes. Beating him wins the chapter.
- **View**: storybook 3/4 angle. The simulation runs on a flat ground plane; the renderer squashes
  y by 0.72 and sorts by height on screen. Enemies attack the roots, never under the crown, and
  the crown turns see-through when anything is behind it.
- **Allies** think for themselves, drift a little toward the light, and have clear counters:
  hounds hurt themselves on hedgehog spines, axes hurt hedgehogs badly.
- **Circle**: grab it (touch inside it) and drag. It follows the finger at a capped speed
  and stays where you leave it. It deals warmth damage every tick to all enemies inside.
- **Damage types × enemy classes**:

  |        | common | swarm | armored | spirit |
  |--------|--------|-------|---------|--------|
  | warmth | 1.0    | 1.5   | 0.8     | 2.0    |
  | cut    | 1.2    | 1.0   | 0.5     | 0.25   |
  | crush  | 1.0    | 0.75  | 1.75    | 0.25   |

- **Statuses**: *Burning* (damage over time, can spread with Wildfire), *Marked* (takes more
  damage, from owls), *Warmed* (units in the light hit harder).

## Economy

| Currency | Earned | Spent on | Kept? |
|---|---|---|---|
| **Growth rings** (XP) | Time the tree stood, enemies driven off, tasks | Skills (permanent) | Yes, can be saved |
| **Offerings** | Each round once the village believes: 10 + task bonuses + Village Friendship + time stood | Items for the next round only | No: they spoil |
| Later (designed) | Amber from rare golden enemies, Iron from the Jarl, frost shards, troll gold, aurora glass | Their own skill branches | Yes |

New currencies are never shown before they are found.

## Tasks

Uggla gives one task at a time, in order (`src/data/quests.ts`). Early tasks unlock mechanics
(offerings, digging, hedgehogs), later ones give +offerings every round, a free skill or rings.

## Code structure (for agents)

- `src/data/` — all content as data: chapters, enemies, skills, tasks, shop, the owl's lines (`story.ts`).
  A new chapter is mostly a new entry here plus a palette in `src/render/textures.ts`.
- `src/sim/` — the battle simulation in plain TypeScript. No Phaser imports. Deterministic
  with a seed, so `tools/bot.ts` can play hundreds of rounds headless for balance.
- `src/meta/` — save file and how round results change it.
- `src/render/` — the Phaser 4 scene, and `art.ts`: every character as an SVG drawing.
- `src/ui/` — the DOM screens between rounds and the battle HUD.

## Ideas parked for later

- Enemies that target buildings instead of the tree.
- A harder replay of each chapter after its boss ("Ember Grove — Deep Autumn").
- Haptics on boss hits, music layers that grow with the village.
