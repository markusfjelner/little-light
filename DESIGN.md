# The Guardian Tree — design bible

A mobile defence game in a storybook 3/4 view. You are the light of a guardian tree: sunlight
caught in its leaves, which you drag with your finger. Woodcutters come from every side to fell
the tree. Chapter 1 is built; chapters 2–5 are planned so that what is built now points somewhere.

## Story

> **Superseded.** The story now lives in [docs/STORY.md](docs/STORY.md) and [docs/CHARACTERS.md](docs/CHARACTERS.md): one Grove through one Year, Factions instead of a journey north. The text below is the v1–v6 story, kept for history.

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

## v6 — Amber as a currency, digging, skill rework, boss counters

- **Amber store:** amber still in your slots when a fight ends goes into the store (Owl's Screech 2, others 1). Rounds start with empty slots. Amber buys the big skills: Old Burrow 3, Beehive 4, Mirror Light 4/6, Fox Den 4/6. Amber buds have a golden ring and a ◆.
- **Spells:** Sunbeams unchanged. Root Trap (green): roots trap every enemy within 280 of the tree; free enemies stop to chop them loose (roots wither after 12 s). Owl's Screech is rare (dig weight 1 vs 3–4).
- **Digging:** a chance roll every 15 s (first at 6 s, 30% base, Keen Eyes +7% a level), at most 2 open spots, each lasts 25 s.
- **Skills:** Sun Trail (80% of the light's width, 2–4 s; stepping in = 0.6× a light hit incl. sunburn, once per 1.5 s). Sunburn spreads (fire jumps every 0.6 s; hounds always pass it on; heat ignores helmets; bosses burn but don't spread). Thorn Bark 8/16/24 + Iron Thorns (crush). Mirror Light replaces Little Sister. Burrow every 20 s, Busy Burrow 16/12 s. The Queen (after Swarm 3) stings through armour. Follow-the-light toggles removed (refunded 100 rings a level). Growing levels (+2 per chapter) only on Brighter, Quick, Wider, Roots, Family, Quills, Swarm.
- **Bosses:** horn waves bigger, plus one more elite per call (foreman / helmet). Big moves when friends crowd him (cooldown 7 s, never while stuck): Jarl's Whirlwind (3+ bees → thrown aside, stunned 4 s) and Shockwave (4+ hedgehogs/foxes → thrown, stunned 2 s, 15 damage); the Hag's Blizzard (4+ friends → thrown and frozen). Red ring shows the reach during the wind-up.
- **Results:** the card scrolls; Continue stays at the bottom. Amber table (used / caught) and "amber kept".
- **Play log:** one line per round in localStorage (`guardian-tree-playlog`), copied from the pause menu or the map.
- **Bot balance:** grove median 13 rounds, Frostmarsh median 8 (wide spread 4–23; frostmarsh scale 2.1/1.6, Rime Hag 1400 hp).

## v7 — The Ironworks camp, Logs and Carriers, a new name

- **Name:** *The Little Light and the Guardian Tree*; repository `little-light`. Icon (`assets/icon.svg`, PNGs inlined in index.html): the Guardian Tree with the Little Light glowing in its crown.
- **Story:** the journey north and the seed are gone (see docs/STORY.md). Uggla's lines follow the new story. The Frostmarsh stays playable as Chapter II until it is reworked. Hunting log → **Uggla's Book**; the chapter list is "Chapters" (📜), with Begin / Return.
- **Logs and Carriers:** a woodcutter or foreman who has chopped the tree twice cuts out a Log (the tree loses 5 more health) and walks home to the camp at 75% speed, without fighting. Drive him off and he drops the Log; hold the Light over it for 0.5 s to pick it up (it lies for 20 s). Logs are kept (🪵 on the Tree screen) and have no use yet.
- **The Ironworks camp** (`src/data/ironworks.ts`): the Faction's Home at the top-left edge of the Grove; half the woodcutters come out of it. Every Log that gets home counts: 5 → Log yard, 15 → Sawmill, 35 → Works (chimney smoke). Each size gives +15% woodcutters and +10% woodcutter health. ⛺ chip on the Tree screen; Uggla remarks when it grows.
- **Balance:** woodcutter streams up (grove 2.3/s → 3.6, Frostmarsh 2.6 → 4.2) because Carriers do not hit the tree. Bot (always chases Carriers): grove median 12 rounds, Frostmarsh 9. Lazy bot (`LAZY=1`, never chases): grove median 15, spread 11–23. Round 1 still falls at about 18 s.
- **Results and play log:** "logs saved" gain, "carried off to the camp" line; the play log records both.

## v7.1 — Sunbeams and the first hedgehog

- **Sunbeams (gold amber):** one sunbeam a second, six in all, each on the biggest group of enemies at that moment. Each beam lasts 2.5 s: 5 pulses, 0.5 s apart, at 1.2× the light's damage (`SUNBEAMS` in battle.ts).
- **Hedgehog Friends** gives 1 hedgehog, not 2. To keep the grove at about the same length, the Iron Jarl has 2300 health (was 2700). Bot: grove median 13 rounds (11–19), Frostmarsh 13.

## v7.2 — Sunbeams copy the light, save slots, dev menu, updates

- **Sunbeams:** each beam is a copy of the Little Light for 2.5 s: same size, damage, pulse rate and Sunburn chance (`SUNBEAMS`). One a second, six in all, each on the biggest group at that moment.
- **Save slots** (`src/meta/slots.ts`): three on the title screen, plus "Start … over" for the active one. The old single save moves into slot 1. The play log is per slot.
- **Dev menu:** tap the version (pause menu or Chapters) five times. Snapshots after every round (last 40, newest first, marked when from an older version) load into the **test slot**; copy and paste a save; 2× speed; jump to the boss; +500 rings; +5 amber.
- **Updates on the home screen:** the build writes `version.json`; the game checks it at start and when it comes back into view, and offers "A new version is ready: tap to update" (after the round if one is running).

## v7.3 — Playtest fixes and a steeper economy

From a full playtest of Chapter I and part of the Frostmarsh.

- **Uggla:** beating the Iron Jarl the first time you meet him completes every task left in the Chapter, so she no longer asks you to meet him afterwards. Lines during a Round are short and stay up longer (2.6 s plus about 0.3 s a word). What a new kind of Amber does is told after the Round.
- **Best time per Chapter** (`bestTimes`). Old saves keep their best time in the Chapter they are in.
- **Begin Chapter II:** once a Chapter is won, the main button on the Tree screen begins the next one. Replaying stays in Chapters (📜).
- **Burning looks calmer:** a warm flush and a few faint sparks, no red lines above the head. Every Light source can set enemies Burning (the Little Light, Mirror Light, Sun Trail, Sunbeams).
- **Mirror Light** digs and picks up Logs. It stays on a Dig spot or a Log it has started until the Amber is out or the Log is picked up, and leaves a Sun Trail of its own.
- **Dig spots in fog** have a column of light that shows above the fog.
- **Economy:** level prices grow faster (×1.9–2.1 a level, was ×1.6–1.8). Growth Rings for time: 0.6 a second until the Boss comes, then 0.2. Uggla's Book milestones vary (v7.3.1): a few rings first (and the buds they open), then a Book page where Uggla tells something about that enemy, and last, rarely, ◆1 Amber. Amber skills also cost rings (Burrow ◉50, Beehive ◉70, Mirror Light and Fox Den ◉80/160).
- **Camp woodcutters spread out:** they walk to a point along the edge of the Grove (within about 100° of the camp) before turning for the tree, so the Light cannot just sit by the camp.
- **Moth Pull:** needs Wider Glow 3, costs ◉320, and pulls only woodcutters and hounds.
- **Bees rest:** after 6 stings a bee flies home and rests 4 s. The queen never tires.
- **Foxes hit and run:** below 40% health a fox runs to its Den by the tree and heals 12 a second until it is full.
- **The Iron Jarl catches his breath:** while he blows his horn he gets back 3% of his health a second, never past the top of his Phase.
- **Not changed yet:** Iron Thorns. Thorn Bark drives woodcutters off before they cut a Log, so Thorns and Logs work against each other; we decide both together.
- **Bot balance:** grove median 15 Rounds (14–17, was 10–16); Frostmarsh median 9 (7–12, was 2–23). Round 1 still falls at about 20 s. Browser check: `node tools/v73.mjs`.

## v8 — The Forge-master's Deals and the end of Late Summer

The first Faction framework: Standing, Deals on the Tree screen, Marks on the tree, and a Chapter that ends on a choice (see docs/STORY.md).

- **Deals** (`src/data/deals.ts`): offered on the Tree screen (when you come to it, or after Uggla has spoken), only when your Logs can pay. Yes or No; Uggla answers either way. Logs given to the Forge-master count as Logs got home: the camp grows.
  - **Iron Band** (🪵8): once you have met the Iron Jarl. Every blow at the tree does 10% less a level.
  - **The Tap** (🪵12): after a later Round in which you picked up 2+ Logs (or once she has the camp). 3 Logs a Round a level, and 1 for her; each level takes 6% of the tree's health. *(Timing: provisional.)*
- **The Iron branch:** buds beside the trunk, paid with Logs. A Deal gives level 1; more bands (🪵15/25/40), a bigger Tap (🪵20/35), more spikes (🪵20/35). Iron Thorns is gone from Roots (refunded); its job is now Iron Spikes.
- **Marks:** the bands, the Tap and the spikes are drawn on the trunk while the tree stands. Driven out, the camp disappears.
- **The end of Late Summer:** the first time the Iron Jarl is beaten, the Jarl and the Forge-master both speak, and you choose:
  - *Drive them all out:* the camp is gone (no woodcutters from it, no Logs cut, no more Deals); Ironworks Standing: enemy.
  - *Give the camp to the Forge-master:* Iron Spikes (5 crushing damage back per blow, a level); Standing +1.
  - *Spare the Jarl:* the Winter King's gift: blue Amber (Frostbite) can be dug in every Chapter, ◆2; Winter Court Standing +1. Uggla is shaken. No more Deals from her.
- **Standing** is a number per Faction, shown as a word: enemy, neutral, friend, bound. On the camp chip.
- **Balance:** Iron Jarl 2100 health (was 2300). Bot taking every Deal and the Forge-master ending: grove median 16 Rounds (14–17); never dealing: 16. Browser check: `node tools/v8.mjs`.

## v8.1 — Stronger levels, and no missed Deal

- **Each skill level does more** (they already cost more): Brighter +33% a level (was 25), Quick Pulse +20% (15), Wider Glow +13% (10), Swift Light +25% (20), Sharp Quills +40% (30), Bigger Swarm stings +20% (15), Deep Roots +45% (35), Keen Eyes +9% (7). Fewer buds bought per Chapter, so more of the tree is left for later Chapters.
- **No missed Deal:** if you beat the Iron Jarl the first time you meet him and give the camp to the Forge-master, she still comes with the Iron Band (and then the Tap).
- **Bot balance:** grove median 14 Rounds (12–15).

## v9 — Chapter II: Autumn, the Barrows Wake

The Frostmarsh is retired; Chapter II is Autumn at the same Grove (see docs/STORY.md: one template for every Chapter).

- **The Grove in Autumn:** a gold and rust crown, autumn trees and ground, falling leaves, fog at dusk. The barrows (the Barrow Folk's Home) along the bottom edge, drawn above the fog. Chapters III–V in the Chapters list now follow the new story (Early Winter, Midwinter, Spring; not built).
- **Enemies** (`walker`, `barrowLight`, `risen`; `AUTUMN` in battle.ts):
  - *Barrow-walkers* (grave iron: the Light does half): go for the nearest open Dig spot, dig for 3 s, carry the Amber home at 80% speed. Driven off, they drop it; hold the Light (or Mirror Light) over it to put it in a slot (rings if the slots are full). Amber that gets home wakes the barrows: 3 / 8 / 15 pieces → 1 / 3 / all open; each step: +20% Barrow Folk, +10% their health. With no open spot they walk to the tree.
  - *Barrow lights* (only light hurts them): drift to the nearest Friend and lure it away for 2.5 s. Warm Light (now in Autumn) keeps Friends in your light from being lured or lulled.
  - *The Risen*: from the barrows, and woodcutters driven off rise again (30% if the Forge-master has the camp, 15% otherwise, 5% with the Jarl spared). Barrow Folk spread along the edge before turning for the tree, like camp woodcutters.
  - Dig spots turn up more often in Autumn (+15%).
- **The Barrow Queen** (Boss, 1500 health × Autumn's scale): walks to the tree. Anything driven off within 230 of her rises (Risen only 30% of the time). With every Call she sings a **Lullaby**: Friends within 320 sleep 3 s; while she sings she stands still and takes double damage. No Big moves.
- **Late Summer's ending decides who comes:** Forge-master: woodcutters and Risen, more rising, her Deals go on. Driven out: a heavy stream of Risen from the barrows, more walkers and lights; no camp, no Logs cut, no more iron (Iron buds stay as they are; the Tap stops). Jarl spared: woodcutters, foremen, hounds and the dead together.
- **The Wakeful's Deal** (◆2 from the Amber store), once the first Autumn task is done: the Risen bud (Barrow branch, beside the roots on the right): 8% a level that an enemy you drive off rises and fights for the tree for 8 s. Mark: pale leaves; Living Wood heals 25% less a level. More levels ◆3, ◆4.
- **The end of Autumn:** the Queen and a Wakeful speak. *Show her the turning Year*: Barrow Standing +1, the barrows close (Amber got home resets). *Give her to the Wakeful*: Standing +2, a free level of the Risen. *Let Winter keep her*: Winter Court +1, blue Amber and ◆2.
- **Tasks:** Grave robbers (make walkers drop 5 Amber), Not that way (20 Barrow lights), Into the dusk (70 s), The Barrow Queen (meet her), The Queen's rest (beat her). **Uggla's Book:** walkers, Barrow lights, the Risen, with pages. Rows show once you have met that enemy.
- **Also:** fire passes on once per Burning enemy (big crowds no longer burn end to end). Fox Den opens at 10 Barrow-walkers; foxes hunt walkers carrying Amber first. Old Frostmarsh saves move to Autumn.
- **Bot balance** (Autumn scale 2.8 health, 2.2 damage, 1.7 rings): Autumn median 11 Rounds with the Forge-master (6–23), 12 with the Jarl spared (8–13), 4 with the camp driven out (1–9: too easy, to revisit). Late Summer still 14. Browser check: `node tools/v9.mjs`.

## v9.0.1 — A new game starts in Late Summer

- Starting over kept the last Chapter's look (the autumn crown, the barrows, iron on the tree) until something else redrew it. A new game, and every start, now sets the Grove from the profile. Browser check: `node tools/newgame.mjs`.

## v10: the rebellion and the empty barrow

Chapters I and II rebuilt around the new story (see docs/STORY.md).

- **Two roads in Late Summer.** The Pact comes after Round 4 if you have dug and hold 2 Logs, and after Round 6 at the latest.
  Everyone gets one wild bee after Round 3, so that the bees mean something before you may lose them. The two roads share the place beside the
  trunk: Iron Band and Iron Spikes, or Old Wood and Grasping Roots, paid with Logs.
- **The signal lamp** (first at 14 s, then every 26 s): hold 2.6 s. A rebel helps for 28 s, and one more comes to the Boss fight.
- **One bud at the start.** Others open by growing the tree or by Deeds (`DEEDS` in skills.ts). The first hedgehog costs 1 Amber; until you
  have one, a Dig spot always turns up early in the Round.
- **Balance:** woodcutters 16 → 20 health (4 hits, then 3, 3, 2 with Brighter Light), pulse 0.55 → 0.58 s, enemies from every side.
  Sunburn waits for the great fire; Gathering Light takes its place. Thorn Bark and the Tap are gone. Sun Trail 60 → 45% of a pulse.
- **Frost** is 45% of an enemy's health on top, and only light melts it.
- **The Barrow Folk** walk at 32 s; the red Amber glows for 42 s. One each Round, those you have not met first. After four Rounds of Autumn,
  fog at dusk.
- **Tree screen:** all currencies at the top, updated on every purchase. No Defend while a card is open, and it wakes 0.45 s after.
- **Saves** are v5. Older stories are kept aside (`little-light-old-1`) and the slot begins again.
- **Dev menu:** Chapter II shortcuts for both roads (with the blue Amber taken).
- **Bot, 14 players, Rounds to win (median, range):** Late Summer iron 10 (9–12), natural 12 (11–14); Autumn iron 12 (7–15), natural 9 (6–12).
- **Checks:** `npx tsx tools/bot.ts` (`ROAD`, `FOLK`, `BLUE`, `V=1`), `node tools/story.mjs iron|natural rest|kept` (plays the whole story in a
  browser), `node tools/saves.mjs`.

## v11: the Sleepless, people and tools, and a harder race

After Markus's playthrough of v10. The story is in [docs/STORY.md](docs/STORY.md); this is what changed in play.

- **The Sleepless** replace the Barrow Folk. Neither friend nor foe: nobody can hurt them (`calm`), they walk to the red spot (`seek`),
  wait (`waits`), and use one big move (`POWER`, `windT`) on everyone near. Keep a last summer and they come angry, one a Round
  (`angryThisRound`), all in Hild's fight (`folkKept`). Give back later: `giveBack` from Uggla's Book. Hidden help: `updateHelp`.
- **The race:** diggers walk 74 (was 52), dig in 2.4 s (3), carry thicker frost and come in pairs 45% of the time. Shards take 0.5 s each,
  one at a time; enemies carry them north; three north make a glowing foreman (`shardsNorth`). Red Amber takes 5 s.
- **Mirror Light only shines.** Digging and picking up is its own Amber skill, Twin Hands.
- **Spells:** Mending Light is gone. The iron road forges the other three for Logs and Amber (`forged`). The natural road wakes hedgehogs
  (`wake`). Uggla's task "A full burrow" lets two hedgehogs out at once (`twins`).
- **Logs:** Iron Spikes made 3–8% of the damage and are replaced by rebels at the roots and better hammers. A **log crew** (`CREW`) comes
  every 34 s with health that follows your light, so a strong player still gets Logs.
- **Frostbite** freezes solid first, then slows. **Gathering Light** shows its charge round the rim. **Warm Light** appears once you have
  seen a Friend led astray. Enemies behind the tree get an outline over the crown.
- **Uggla:** at most three lines at a time (`onEnd` in main.ts weighs them); the rest is in her Book, now an index (`ui/book.ts`).
- **Saves** stay at v5. `migrate` renames people, gives back the Logs for Iron Spikes and drops rose Amber.
- **Balance** (bot, 12 players a path, median Rounds): Late Summer 10 iron, 11 natural. Autumn 9 iron and 9 natural if you give everything
  back, 9 and 12 if you keep everything. Skills that grow with the Chapters now grow three levels a Chapter (was two), so a player who
  struggles does not run out of things to learn.
- **Checks:** `tools/looks.mjs` stages every new moment and takes a picture.

## v12: Chapter III, Early Winter

The story and what everything does is in [docs/STORY.md](docs/STORY.md); this is how it is built.

- **Where:** all words in `data/winter.ts`, the rules in `updateWinter` and its neighbours in `sim/battle.ts` (`HEARTH`, `COLD`, `VILLAGE`,
  `VIDE`, `GIFT`), the scenes between Rounds in `winterScenes` in `main.ts`. A Chapter with `winter: true` gets hearths and the cold.
- **The choice** is `fire` ('fed' or 'refused') and turns into numbers in the profile's `config`: burn time, tree, helpers, Sunburn.
  Summers that burned are `burnt` in `folk`.
- **Gifts** (`giftDue`) are offered only after a Fall and only once she has asked about the fire. A no is respected, and asked again later.
- **Given-back summers make your light warmer** in winter (it thaws faster and hits harder). Without that, giving everything back was by far
  the harder way through the Chapter, since you have no lasting Spells.
- **Old Wood** gives a little more health a level, and Autumn has a few frost throwers late in the Round.
- **Uggla** says at most three lines at a time: when a scene is due, the talk after the Round is skipped.
- **New buds:** Quick Kindling, Deep Embers, A Wider Circle, Bark Shield, and Wildfire (fed) or Heartwood (refused).
- **Dev menu:** two shortcuts start Chapter III, one on each road.
- **Balance** (bot, 12 players a path, median Rounds in Early Winter): iron 12 if you gave everything back and
  refused the fire, 11 if you kept everything, fed it and took the gifts; natural 9 (gave back, fed) and 9 (kept, refused, gifts).

## v13: the playtest of all three Chapters, and the longest night

What everything means in the story is in [docs/STORY.md](docs/STORY.md). This is what changed in play, and why.

- **Fewer, tougher enemies** in Chapters II and III (about a third fewer at a time), and fewer Friends: Big Family, Bigger Swarm and Rebels at the Roots
  stop at level 3. It was hard to see what was going on.
- **Skills that end sooner or changed road are paid back** on load (`migrate`). Skills that only matter in one Chapter show only there (`onlyIn`).
- **The light** starts smaller (44, was 52). **Gathering Light** needs a long way (640, was 260), has three levels, and the last makes the pulse wider.
  **Sun Trail** is one ribbon: as wide as your light, beats with your pulse, burns if you have Sunburn, brighter where you had gathered light.
- **New buds:** Steady Light, Daisy Chain, Fat for Winter, Rolling Hedgehogs, Winter Coats, Honey (natural), Saplings (natural, Logs), the Old Machine (iron,
  Logs), A Third Hearth and Woodpile (Logs), Sunburn (Logs and Amber, only if you fed the fire), Lantern Light and Long Memory (Midwinter).
- **Bees:** one wild bee; the Beehive costs Amber and gives a second. **Foxes** only on the natural road: they go for throwers first, pounce, and crack frost.
- **Logs:** a Carrier picks up a second Log on the way home (`HEAVY`), you can cut a branch yourself (`cutBranch`), and the log crew comes in Early Winter too.
- **The digging race:** spots often open two at a time, far apart, a digger is already on his way to each, and they dig faster as you do (`theirDig`).
- **Hearths:** `ICE` instead of a vague cold bite. A dead one takes 3 seconds to light and starts low.
- **Captain Vide** has stronger Phases, and every Phase of the last two Bosses says what it asks of you (`bossHint`).
- **Gifts** come from the second Fall in Early Winter on, before the great fire too.
- **Uggla stays the guide** when she is tired. Tova is a child.
- **Midwinter** is `stance` '' (searching), 'stand' or 'turned' in one Chapter. A Round can also end as 'still'. The words are in `data/midwinter.ts`, the
  paintings in `render/endings.ts`, letting go in `goodbye` (GameScene) and `letGo` (main.ts). `finale` is saved, so closing the game loses nothing.
- **Balance** (bot, 12 players a path, median Rounds): Late Summer 11 iron and 14 natural, Autumn 6 to 14, Early Winter 4 to 14, Midwinter 5 to 6 including two Rounds of searching.
- **Dev menu:** shortcuts to Chapter IV, both last fights, the road against the tree, and letting go.

## v14: worse nights, and a tree that fights back

- **Nights in the fog** (`FOGNIGHT`) get worse until the tree is about to fall, always (after about 65 to 110 seconds). At most two memories a night. After five
  nights you are told the rest (`NIGHTS`, `foundOwn`).
- **The camp and the hearths** lie under snow in Midwinter (`camp_snow`, `drift`).
- **Turned on the tree** (`TURNED`, `WINTER_SPELL`): your light freezes Friends, freezes Spells while they gather (`counter`), and digs for winter Spells. The
  tree gathers itself twice. The snow alone does little: standing still loses or takes about twice as long. The last strike takes 17 seconds.
- **Letting go** no longer needs a finger held down. The light stays where you put it, and you move it away when she asks.
- **The Forge-master's Amber work** (the Lens, Iron Thorns, the Horn) can be had on both roads: from Late Summer with iron, from Autumn without. The Lens has
  three levels and ends in fire, and she comes to look at your golden Amber in Autumn, so that the great lens does not come from nowhere.
- **The Iron Jarl** has a portrait of his own once he is free (`jarl_free`): no stone, no ice.
- **Balance** (bot): Midwinter 6 to 14 Rounds, at least three of them in the fog.

## v15: who the Little Light has become decides the Ending

- **No choice card, and no Midsummer button.** `src/meta/temper.ts` works out `coldness` and `heat` from what you have done. Never shown as a number.
- **Talks** (`src/data/talks.ts`): three, with answers that depend on `temper`. A wintry light has no "no" to give, and is not told to resist.
- **The pull** (`src/sim/pull.ts`), used for his hand and for the fire. Left alone the light only glides (about 9 to 16 seconds to his hand). Pulling back
  takes about 2 seconds for a steady light and 9 for the coldest, holding on the whole time. The further ahead the finger is, the harder it pulls.
- **The fire** (`lightLens`, `carry`) comes in the King's last Phase, or when less than a quarter of the tree is left. Everything else stands still meanwhile.
  Carried out into the snow it shakes the King and freezes the snowmen for a moment.
- **The last page** lists what led there (`ledHere`), and goes back to his hand or to the last fight (`goBack`).

## v16: one story from the first touch to the last

- **Why the tree gets up again** is now one fact that everything follows from (docs/STORY.md; replaced in v17). Seen from Round 1
  (`newRing`, `syncFeathers`), counted by Tova, understood by the Winter King. It is why he says stop, and why he needs you.
- **Waking the light** (`waking`): you put your finger on it. The mirror of letting go.
- **The gentle end of a Boss** (`MERCY`, `beginMercy`, `spare`): thaw the Jarl, walk Hild home, the Captain's roll call. No time passes, nothing can hurt the tree, and
  it goes on by itself after 50 seconds.
- **Midwinter:** the first upside-down snowman comes after 64 seconds, well after the big ones. "Stop." fills the screen. The goodbye goes on with a tap, like all other talk.
- **Fixed:** the tree was felled again and again behind the results.
- `node tools/moments.mjs` plays all of these.

## v17: every ring is a year, and everybody has a name

- **Why the tree gets up again** was changed with Markus: not Uggla paying for it (which made the tree weak), but a tree that nobody can keep down. Every ring is one of
  the hundred years that Glim held back, and it catches up with Uggla (and nobody else). See docs/STORY.md.
- **Names:** Torkel, Ylva, Inga, Elin, Ture Vide, Gudrun. See docs/CHARACTERS.md for when you hear them.

## v18: the story register and the story tool

- **One story, two readers.** All scenes moved from `main.ts` to the register, `src/story/script.ts`. It hands out beats; the game performs them, and the story tool
  (`story.html`, same build, same release) plays the same scenes with a made-up player. The tool has no text of its own, so it cannot go stale.
- **The tool** is made for the phone: Script (read a path, compare two), Map (every scene and what each choice changes), Threads (secrets and people),
  Backstory (docs/STORY.md and docs/CHARACTERS.md as they are), Notes (yours, and what 154 played-through paths tell us: unheard lines, names that come too early, long reading).
- **Play from here** opens the game at any stop, in the test slot.
- `npm run build` stops if a thread points to words that are gone (`tools/check-story.ts`). `npm run story` prints every warning.
- **Same story as v17:** the wording was not touched. `tools/tell.ts` records every word of whole stories in the real game, and `tools/same.ts` compares them with the register.
- **Fixed:** an error when you tapped quickly past Mother Rime while she was still walking.
- **v18.1, found with the tool:** Ylva no longer talks about a great fire that you did not feed. What Uggla says about a finished task is told even when a scene waits
  (Early Winter), so you hear who Captain Vide is. Two Book pages for enemies that are gone were removed. Two good lines that nobody could hear are now heard: the second
  offer of One More Night, and the first talk for a light that is a little of everything.

## v19: the story, gone through from end to end

- **Six names.** Everybody else is called what they are. The Captain counts his men instead of naming them. One old man with a red sled carries what the great fire costs.
- **You get to answer Uggla,** once, in the goodbye. She owns up if you ask for it, and finishes the sentence she began when the snow stopped.
- **You learn who he is later:** the Winter King says "he" about the light until the fourth memory. Talk two waits for the third memory.
- **Doubt:** *"What has she asked of you?"* in place of the long explanation before the last fight.
- **Each branch has something of its own to tell.** Keeping the last summers: what they say about you is true about Glim. The fire: Ylva and her glass the first night.
  The Long Winter: Uggla is awake for tonight only, so there is a reason to fell the tree. Torkel has a part in all of them.
- **Early Winter evenings:** each gift once, one of them twice, and others talk in between. Before: six offers in a row.
- **Contradictions removed:** when the lock was made, how old the tree is, why Uggla fades, why it is so cold, when the snowmen got their orders, March before April,
  who said thank you, how he could leave a locked gate.
- **Memories you do not find** are told over three nights instead of all at once (203 s of reading before the last fight is now 110).

## v20: every decision grows on the tree

- **The Sleepless have their names back:** Old Halvar, Signe, Master Lykt, Grandmother Hild. The Captain and the old man with the red sled stay without.
- **Every decision opens a bud, whichever way you answer.** Both answers sit in the same place on the tree, and each is the answer turned into play:

| Decision | One answer | The other |
|---|---|---|
| The Pact | iron: + Tin Helmets, Hammer and Light, The Next Shift | natural: as before |
| The blue amber | took: **Deep Frost** (Frostbite sooner, further) | buried: **Blue Roots** (whoever strikes the tree may freeze) |
| The last summers | kept: **Hold It Tighter** (your Spells grow) | given back: **They Get Up** (they come and help, one per level and per person) |
| The great fire | fed: Sunburn, Wildfire, and one more villager for every summer on the fire | refused: Heartwood, **Room Under the Tree** |
| The gifts | taken: **Pale Light** (what you touch gets slow), a level per gift | refused: **Nice and Warm** (Friends mend in your light), a level per no |
| His hand | taken: **Frost Flowers**, three buds on a tree that is otherwise closed | home: **Torkel** stands by the tree in the last fight |

- **How much of the tree is yours:** 52 buds became 65. 36 are there in every story; those that depend on what you decide went from 16 to 29. Two stories share 75% of
  their buds on average (was 84%), and the two that differ most 55% (was 69%).
- **Changing your mind** (giving back, the fire, a first gift after saying no) gives back the Rings you paid for a bud that closes.
- **Balance** (bot, 9 players a branch, Rounds for the whole story, sum of the medians): 31 to 36 on all eight branches. Iron hammers crack frost (Autumn was twice as long on that
  road), *Nobody Is Gone* takes longer (24 Friends got up again in one Round), the Winter King stands longer, and the last fight of the Long Winter takes about three minutes instead of two.
- `ROAD= FOLK= FIRE= GIFTS= BLUE= STANCE= npx tsx tools/bot.ts 9` measures one branch. `node tools/trees.mjs saves.json` takes pictures of the tree for given saves.

## v21: a tree you can read

- **Two steps instead of one.** Between Rounds you see the whole tree with at most six **Boughs**. Each shows how much of it has grown (the golden ring and the blossoms round it)
  and how many Buds you can afford. Tap one and you are inside it: every Bud with its picture, name, levels and price, on branches that show what grows from what.
  Before: up to 53 Buds without names in one picture, about 30 of them ready at once.
- **Every Bud has a picture** (`src/ui/icons.ts`) instead of a symbol.
- **The heart** tells you what you have decided, in order, with whoever you decided it with, and the Buds that grew from it.
- Inside a Bough: swipe or tap at the bottom to go to the next one, the tree at the top left to go back. A new Bud is chosen first, otherwise one you can afford. No Defend button.
- Where things sit: `src/ui/boughs.ts`. `node tools/trees.mjs saves.json` and `node tools/first.mjs saves.json` take the pictures.

## v22: what you get is what it means

Every reward a decision gives is tried against the story, and Markus approves or rejects it.

- **Burying the blue amber gives no power.** *Blue Roots* is gone (its Rings come back). Instead Uggla thanks you with a secret: once a Round, from Autumn until she falls
  asleep, a feather of hers points at a **hiding place** close to the tree. The diggers do not know about it. "Somebody and I used to hide Amber here." Somebody is Glim.
- **Frost Flowers are given, not bought.** The tree does not pay for what you use against it. The Winter King leaves one each night, and you choose which. Paid Rings come back.
- **The fox has a reason to come:** the foremen felled the fir he lived under, and you sent them home. Uggla says so when his den opens.

## v23: what they left by the bed

*They Get Up* woke those you had let sleep, every Round. It is gone (its Rings come back). Each last summer you give back is a bud of its own instead, built on what is already in the
Round, and on what that person was good at:

| You let sleep | Bud | What it does (levels 1 / 2 / 3) |
|---|---|---|
| Old Halvar | **Put It Down** | whoever you thaw puts down his axe and warms his hands for 2 / 3 / 4 s |
| Signe | **Her Song** | when a Friend falls, every enemy near stops and listens for 2 / 3 / 4 s (then a pause of 5 s) |
| Master Lykt | **A Lamp Left On** | 1 / 2 / 3 hearths a Round light again by themselves; you see memories in the fog from further away |
| Grandmother Hild | **A Place at the Table** | Friends below 35% walk home, eat (13 / 18 / 23% a second) and go out again; no enemy stops them on the way |

They get out of bed once only: in Hild's fight, if the tree is about to fall.

## v24: Only Once More

Replaces *Hold It Tighter* (its Rings come back). If you keep somebody's last summer, this bud lets you use every Spell you kept **once more a Round** (level 2: twice more), 8 seconds apart,
and each lasts half as long again per level (Hammerfall hits harder). The same 40 battles with the same tree: 170 s without it, 206 s at level 1, 232 s at level 2.

- **Costs only Amber** (2, then 3; at 4 and 8 nobody ever reached level 2: you bring home about one piece every other Round). Amber is summers: you spend others to make one last. That is what the Winter King does, and the name is his: *"only one more night"*.
- **The owner notices:** the second time you use a Spell in a Round, its owner comes out of the hill, angry, at once, makes one
  big move, and goes home: there was nothing left of it to come for. (First they stayed, and the bud made you weaker: 16 Rounds in Early Winter instead of 10.) Hild sends one of the others whose summers you kept. Nobody comes in
  the last fight against the Winter King.
- **It makes you colder:** +0.05 a level, so his hand pulls harder. The bud does not say so, and nobody tells you that it is wrong.
- **The simulated player** now saves the last summers for when the tree is in trouble or the Boss is there. `SAVE=oncemore` saves Amber for a bud, `SKIP=` leaves it alone.

## v25: keeping is the easy road

Giving the last summers back was easier than keeping them (Early Winter on the natural road: 7 Rounds against 11). The story says the opposite: holding on is tempting because it works.

- **Why it was so** (same tree, same 30 battles): those who gave back won 24, those who kept won 0 without their bud and 11 with all of it. The Spells bought time, but could not beat the Captain.
- **Summer in the Grove:** while a last summer is out, your light is twice as strong, Friends bite through frost and the animals bite twice as hard. You see it: warm light, green ground, fireflies.
- **The Spells work on Bosses too:** Hammerfall hits them seven times harder and cracks all frost in the Grove, Stand Still holds them for 6 s, The Last Lamp leads them away from the tree. Not the Winter King.
  All four last longer (7, 8 and 13 s). Only Once More adds 40% a level.
- **Giving back is a little gentler:** +10% light a summer in winter (was 13%), frost melts at 1.5 + 0.25 a summer (was 1 + 0.5), Put It Down 1 / 1.5 / 2 s, a meal 7 / 9 / 11% a second.
- **Rounds to win Early Winter** (median, 18 players): natural 5 kept, 7 given back. Iron 4 kept, 8 given back. If the summers burn on the great fire it is 9 whichever you chose.
