# The Guardian Tree — design bible

A mobile defence game in a storybook 3/4 view. You are the light of a guardian tree: sunlight
caught in its leaves, which you drag with your finger. Woodcutters come from every side to fell
the tree. Chapter 1 is built; chapters 2–5 are planned so that what is built now points somewhere.

## Story

Above a small village stands a **guardian tree** (a *vårdträd*: people once planted one by every
farm and believed it protected them). **Uggla**, an old owl who lives in it, tells the story: she
wakes you, comments after every round and hands out one task at a time.

The **Iron Jarl** wants the tree's wood for the **Winter King's** ships. His woodcutters are hired
men, not villains: when your light reaches them they drop their tools and run.

**Why you lose, again and again:** a guardian tree does not die. When it is felled the roots
survive and it grows back with a new **growth ring**. Rings are the only currency, so every lost
round is the tree growing stronger.

**Sun-amber:** for a thousand summers the tree has dropped sap that hardened in the sun into amber,
and the moss hid it. Amber is stored sunlight. Dug up, it can be released once, as a spell.

When the Jarl is beaten he drops a map pointing north, into the Frostmarsh, where the Winter
King's frost begins. The tree gives you a seed of itself; each chapter you plant it further north.

| # | Chapter | Look | Enemies | Boss | New |
|---|---|---|---|---|---|
| 1 | **The Guardian Grove** | Late summer meadow | Woodcutters, hounds, armoured foremen | **The Iron Jarl** | Hedgehogs, bees, sun-amber |
| 2 | **The Frostmarsh** | First snow, reeds, fog | Axe-throwers, helmeted men (cannot be lit from above), frost wisps | **The Rime Hag**: splits into crows when the light touches her | Fox, frost shards |
| 3 | **Trollheim Pass** | Deep winter, granite | Stone trolls, boulder throwers | **The Mountain King**: his stomp freezes the light | Elk |
| 4 | **The Glacier Halls** | Polar night, aurora | Ice spirits, mirror sentries | **The Aurora Serpent**: fast ribbons | Snow owls |
| 5 | **Heart of Winter** | The Winter King's court | All earlier types | **The Winter King**: three phases | Ending: spring |

Each chapter: three enemy types plus a boss. More would be noise.

## Teaching by unlocking

| When | What appears |
|---|---|
| Start | Uggla's intro, then round 1 straight away: only the light and woodcutters. The tree falls in under 20 s. |
| After round 1 | The tree regrows. The skill tree opens with three buds: Brighter Light, Hedgehog Friends, Deep Roots. Task: drive off 12 woodcutters. |
| Task 1 done | Glowing dig spots appear. Task: dig one up. |
| First dig | Golden sun-amber (Sunburst). Green (Root Grip) from the 3rd dig, white (Owl's Screech) from the 6th. |
| Later | Hounds from 25 s, foremen from 50 s, the Jarl at sunset (2 min). Journey tab from round 5. |

## Core rules

- **Round:** an ambush from the first second (one woodcutter a second, then two at a time, growing).
  How long the tree stands is the measure of progress.
- **Little text:** the game explains itself through what it shows (a hand demonstrates dragging, a bouncing arrow means "more").
- **The sky is the clock:** morning, golden afternoon, sunset when the Jarl comes. A small sun moves
  along an arc in the HUD.
- **The light:** small (52), pulses every 0.55 s. Grab it and drag; it stays where you let go.
- **Sunburn** (skill): pulses may sunburn enemies: they turn red, steam, and keep taking damage for
  3 s after leaving the light. Damage over time that fits sunlight, not fire.
- **Enemies:** woodcutters (weak, many), hounds (fast, **skittish**: they jump out of the light after
  a moment, arrive loosely from two directions), foremen (armour: the light does half damage).
- **Friends:** **hedgehogs** guard the tree and bite armour well (crush); axes hurt them badly.
  **Bees** live in a hive in the tree, fly anywhere and chase fast enemies (sting: great vs hounds,
  useless vs armour). Allies think for themselves; some skills make them follow the light.
- **The Iron Jarl — every rule is visible:**
  - When the light touches him he raises his **shield** ("Shield!", takes 20%), then jumps away.
  - At the tree he swings; the axe gets **stuck** in the bark for 2.4 s ("Stuck!", takes double, cannot move).
  - The regular stream stops when he arrives. Every 14 s he blows his **horn** (horn shown for 2 s),
    then a group arrives from one side.
  - Beaten: 150 rings the first time, the chapter is won, his men flee.
- **Sun-amber:** up to 3 pieces, kept between rounds, released with a tap at the light's position.
  - Sunburst (gold): 60 damage and sunburn around the light.
  - Root Grip (green): everything around the light is held for 4 s.
  - Owl's Screech (white): every enemy runs away for 2.5 s.
- **Camping on the tree** is handled by the light being small: it cannot cover the whole root ring.

## Skill tree: the tree itself

Between rounds the camera rests on the guardian tree, and the buds grow on it: **Light** in the left
of the crown, **Friends** in the right, **Roots** in a cross-section of the soil below (drag to scroll
down). Learning a bud opens the buds that grow from it; closed buds show where something will grow.
Tapping a bud opens a card with its numbers as **before → after** (Damage 6 → 7.5, Tree health
80 → 108), computed from the real game config, never as percentages.

## Goals

- **Uggla's tasks:** one at a time, teaching the game (dig, amber, hold longer, meet the Jarl).
- **Hunting logs:** every enemy type counts toward milestones (woodcutters 40/150/400, hounds
  20/80/200, foremen 5/25/60). Milestones give rings, and some open buds: 40 woodcutters open Thorn
  Bark, 20 hounds open the Beehive, 5 foremen open Sharp Quills. Still an experiment: the right
  tasks and rewards will show themselves with play.

## After a round

Results first: time stood, who was driven off, by whom, what hurt the tree most, what was dug up,
rings earned, task progress. **Again** restarts straight away when Uggla has nothing important to
say; otherwise **To the tree** shows her lines, then the tree regrows.

## Code structure (for agents)

- `src/data/` — all content: chapters, enemies, skills (with tree positions), tasks, amber, Uggla's lines.
- `src/sim/` — the battle in plain TypeScript, no Phaser. `tools/bot.ts` plays it headless for balance.
- `src/meta/` — the save file, compiling skills into a round, applying results.
- `src/render/` — the Phaser 4 scene; `art.ts` has every character as an SVG drawing.
- `src/ui/` — DOM screens: owl, HUD, results, the skill tree.

## Parked for later

Shop or second currency (revisit when the core is fun) · music · left-handed mode · warnings at the edges.

## v5 — Chapter II and the long game

- **Lighting:** time of day grades the whole map (cool morning → noon → golden → sunset); every creature casts a shadow that swings with the sun. The sun arc is gone.
- **Sunbeams (gold amber):** six beams land on the six densest groups of enemies and burn there for ~2 s.
- **Results:** two tables — *Your side* (drove off / damage per source) and *The tree* (what hurt it), plus healing.
- **Bosses in three phases:** health in thirds; each third he staggers (no one-shot through a stuck window). Calls come every plan.every s with bigger waves per phase. Jarl dodges at most every 4 s and sweeps hedgehogs away.
- **Skills carry over:** each chapter visited adds +2 max levels to skills marked `grows`, and opens a new branch (Winter for the Frostmarsh: warmth, pierce, lantern, axe guard).
- **Chapter II — the Frostmarsh:** fog (only what's near the tree or the light is visible), frozen channels that speed enemies up, axe-throwers (ranged), helmets (immune to light), frost wisps (only light hurts them; they freeze allies). Fox ally hunts throwers. Blue amber *Frostbite* slows and weakens everything. Boss: the Rime Hag freezes the tree's friends and scatters into crows when lit — only the real one casts a shadow.
- **Bot balance:** grove 13 rounds (median), frostmarsh 10.
