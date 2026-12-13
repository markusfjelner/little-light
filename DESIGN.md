# Hearth Tree — design bible

A mobile, top-down defence game. You are the light of the Hearth Tree: a glowing circle you
drag with your finger. It burns every enemy inside it, warms the animals that defend the tree,
and digs up secrets in the ground. Enemies come from the edges of the map to fell the tree.

This file is the "trilogy plan": chapter 1 is built, chapters 2–5 are designed far enough that
everything built now points somewhere.

## Story

The valley is kept alive by the **Hearth Tree**, an ancient tree with an ember at its heart.
The **Winter King** wants the valley frozen, and the Hearth's warmth is the only thing in his way.

Each chapter the Hearth gives you a **Hearth Seed**. You carry it further north and plant it
where winter is strongest, so the animals, the village and everything you have learned come
with you. The tree you defend grows a ring per chapter (visual: bigger crown, colder palette
around it, more plots for buildings).

| # | Chapter | Season / look | Enemies (new) | Boss and its trick | New currency | New ally / building | New map rule |
|---|---|---|---|---|---|---|---|
| 1 | **The Ember Grove** | Late autumn: amber, rust, moss, warm light | Woodcutters, hounds, armoured foremen | **The Iron Jarl** — dodges the light, braces while chopping, summons hounds | Amber (glimmering foes), Iron (Jarl) | Hedgehog, Badger, Owl; Burrow, Bakery, Sett, Ember Shrine, Owl Nest | none: learn the basics |
| 2 | **The Frostmarsh** | First snow: teal, reeds, fog, black ice | Frost wisps (spirit), bog trolls (regenerate unless burning), ice skaters (fast along frozen channels) | **The Rime Hag** — splits into crows when the light touches her; only the real one casts a shadow | Frost shards | Fox (chases glimmering foes); Smithy (needs Iron) | Fog hides the edges; enemies follow frozen channels |
| 3 | **Trollheim Pass** | Deep winter: granite, blue shadow, blizzards | Stone trolls (armoured, huge), boulder throwers (ranged), avalanche waves | **The Mountain King** — his stomp freezes the light in ice; tap it to break free | Troll gold | Elk (charges in lines); Hot Spring (heals units) | Narrow pass: fewer directions, denser waves |
| 4 | **The Glacier Halls** | Polar night: aurora greens/violets, mirror ice | Ice spirits (only warmth hurts them), mirror sentries (reflect the light) | **The Aurora Serpent** — moves in fast ribbons; you have to predict, not chase | Aurora glass | Snow owl matriarch; Lantern towers | Darkness: only lit areas show enemies |
| 5 | **Heart of Winter** | The Winter King's court: white, gold, black | Every earlier type, mixed | **The Winter King** — 3 phases that reuse each earlier boss trick | none (all converge) | — | All rules at once. Ending: spring returns to the valley |

## Pillars

1. **The light is the game.** Every system touches the circle: units are stronger inside it,
   digging needs it, bosses fight it.
2. **Losing is progress.** You are meant to lose 8–16 times per chapter. Every round pays XP,
   most rounds unlock something, and quests give a next goal.
3. **Grow visibly.** The village gets buildings, the tree grows, new animals join.
4. **Beautiful and readable.** Procedural shapes with lots of light. The tree's health *is*
   its warmth: as it takes damage, frost creeps in from the edges.

## Core rules

- **Round**: about 3 minutes of waves, then the chapter boss. Ends when the tree falls
  (loss) or the boss and every enemy are gone (win).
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
| **XP** | Every kill, round progress, quests | Skill tree (permanent) | Yes, can be saved |
| **Bread** | Kills, Bakery | Shop before the *next* round only | No: unspent bread spoils |
| **Amber** (discovered) | Glimmering enemies (rare, golden) | Amber branch | Yes |
| **Iron** (discovered) | First defeat of the Iron Jarl | Smithy (chapter 2) | Yes |
| Frost shards, troll gold, aurora glass | Chapters 2–4 | Their chapter's branch | Yes |

New currencies are never shown before they are found. The first time one drops, the game
announces it and a new skill branch appears.

## Discovery and quests

- **Dig spots** appear during rounds. Hold the light on one for a few seconds to dig.
  Chapter 1 discoveries, in order: *Owl Feather* (unlocks the Owl Nest), *Warm Stone*
  (unlocks the Ember Shrine), *Woodcutter's Map* (reveals the road to the Frostmarsh).
  After that they give XP and amber.
- **Quests** are unlocked by skills and discoveries. They reward XP or free upgrades, and teach
  the synergies ("Burn 60 enemies" unlocks Wildfire).

## Code structure (for agents)

- `src/data/` — all content as data: chapters, enemies, units, buildings, skills, quests, shop.
  A new chapter is mostly a new entry here plus a palette in `src/render/textures.ts`.
- `src/sim/` — the battle simulation in plain TypeScript. No Phaser imports. Deterministic
  with a seed, so `tools/bot.ts` can play hundreds of rounds headless for balance.
- `src/meta/` — save file and how round results change it.
- `src/render/` — the Phaser 4 scene that draws the simulation (it never changes game state).
- `src/ui/` — the DOM screens between rounds and the battle HUD.

## Ideas parked for later

- Enemies that target buildings instead of the tree.
- A harder replay of each chapter after its boss ("Ember Grove — Deep Autumn").
- Haptics on boss hits, music layers that grow with the village.
