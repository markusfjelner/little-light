# Glossary: the ubiquitous language

The one set of words we use for the game, in docs, code comments, UI text and conversation.
If a word is not here, add it before using it in a second place. Each term lists words to
**avoid**, so one thing never has two names. Code identifiers are listed where they differ
from the term; renaming them is allowed, introducing new synonyms is not.

Status: **settled** terms are in use. **Proposed** terms are agreed in direction but not yet
built or renamed in code.

## World and story

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **The Little Light** | The player character: sunlight caught in the Guardian Tree's leaves, dragged with a finger. Uggla calls it "little light". | cursor, circle, ring (ring means a Growth Ring), player, spirit, ember | `light` |
| **The Guardian Tree** | The magic tree the game is about. As long as it stands, the year turns. | spire, base, hearth, tower, vårdträd (in English text) | `tree` |
| **Uggla** | The old owl in the Guardian Tree. Narrator, guide, friend of the Light before you. | the owl (fine in prose, but not as a name), narrator | `owl` |
| **The Year** | The turning of the seasons that the Guardian Tree keeps going. What the Winter King wants to stop. | time, cycle (in story text) | — |
| **Chapter** | One part of the story, like a chapter of a book. Each Chapter happens at the Grove during a Season. | level, map, world, act, stage | `chapter` |
| **Season** | A time of the Year: Late Summer, Autumn, Early Winter, Midwinter, Spring. Central to the story; its full meaning in play is still open. Not a synonym for Chapter. | chapter (they are different things) | — |
| **The Grove** | The one place the whole game happens: the Guardian Tree and the land around it. Its look changes with the Season and with Faction marks. | map, arena, level, battlefield | `WORLD`, ground textures |
| **The Long Winter** | The time, long ago, when the Light before held back the Year to keep Uggla alive. Ended when she lured him out and planted the Guardian Tree. | the Great Winter, the old winter | — |
| **The Light before** *(proposed)* | The old tree's Light, called **Glim** (working name). Uggla's best friend, who became the Winter King. A secret until Midwinter. | the first light, old light | — |
| **Frost gate** *(proposed)* | The gate in the north, once sealed with iron, that shut the Light before out. The Winter Court's Home. | portal, ice door | — |

## Factions *(proposed)*

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Faction** | A group with its own want, its own home at the edge of the Grove and a Standing with you. | team, side, clan, guild | — |
| **The Ironworks** | (Built: the camp, Logs, Carriers. Deals and Standing: proposed.) Faction of the Iron Jarl: woodcutters, foremen, later the works. Want Logs. | industry, the woodcutters (as a group name), the Jarl's men | — |
| **The Barrow Folk** | Faction of the undead from the barrows: neither living nor dead, stuck in a late summer that never ends. Want Amber for their dark magic. | undead (as a name), the dead, draugr, ghosts | — |
| **The Sun Wardens** | Faction of the summer cult that wants winter burned away. Seem to be friends. | sun cult, fire cult | — |
| **The Winter Court** | Faction of the Winter King, who wants an eternal winter. | winter faction, frost army | — |
| **Voice** *(retired from the outline)* | One of two sides inside a Faction. Still how v9 is built (Iron Jarl and Forge-master, Barrow Queen and the Wakeful). | wing, sub-faction, side | — |
| **The Forge-master** | Smith of the Ironworks. Built: trades iron for Logs behind the Iron Jarl's back. Proposed: leads the rebellion against him. | smith, blacksmith | — |
| **The Barrow Queen** | Leader of the Barrow Folk: old and tired, kept awake by the cold. | lich, undead queen | — |
| **The Wakeful** *(retired from the outline, still in the game)* | The Barrow Folk's hungry Voice in v9. | ghosts, draugr | — |
| **The Tap** | The Forge-master's iron device on the trunk: Logs every Round, at a cost to the tree. | machine, log generator | — |
| **Iron Band, Iron Spikes** | Iron the Forge-master puts on the tree: axes do less; Thorns crack armour. | upgrade (as the object) | — |
| **Barrows** | The Barrow Folk's Home, along the bottom edge of the Grove. They wake further with every piece of Amber that gets home. | crypt, tomb, graves (a Grave is something else) | `BARROWS_POS`, `barrowLevel` |
| **Barrow-walker** | A Barrow Folk who digs up Amber and carries it home. Does not attack the tree. | draugr, zombie, digger | `walker` |
| **Barrow light** | A floating light from the barrows: only light hurts it, and it lures Friends away. | wisp (that was the Frostmarsh's), will-o'-wisp | `barrowLight` |
| **The Risen** | The old dead of the barrows, climbing out of Graves. As Friends (Pact with the Barrow Queen): dead you summon. Never anyone you drove off: nobody dies. *(v9 still raises driven-off enemies; to be changed.)* | zombies, skeletons, undead (as a name) | `risen`, unit `risen` |
| **Grave** *(proposed)* | A visible place in the Grove where the Risen climb out. The Light can close it. Not the same as the Barrows, the Barrow Folk's Home. | spawn point, hole, mound | — |
| **Lullaby** | The Barrow Queen's song: Friends near her fall asleep; while she sings she stands still. | sleep spell | `'sing'` |
| **Camp** | The Ironworks' Home, at the top-left edge of the Grove. Its sizes: Tents, Log yard, Sawmill, Works. Each size sends more and tougher woodcutters. | base, village, settlement | `CAMP`, `campLevel` |
| **Home** | Where a Faction lives at the edge of the Grove, and where its enemies come from: the Ironworks' camp, the barrows, the Wardens' bonfire, the frost gate. | base, spawn, camp (only for the Ironworks) | — |
| **Standing** | (Built in v8.) Where a Faction stands with you: enemy, neutral, friend, bound. A number per Faction, shown as the word. | reputation, rep, favour, alignment, karma | `standing` |
| **Deal** | (Built in v8.) A trade offered by a Faction on the Tree screen: you give something (Logs, Amber, Fire), you get power, and Standings move. You can always say no. | offer, bargain, trade (as a noun) | `DealDef`, `deals` |
| **Pact** *(proposed)* | The one big choice of a Chapter: a Faction opens a Branch for you and another closes. Bends later Chapters. A Deal is small and paid with things you collect; a Pact is paid with what you are. | alliance, big Deal | — |
| **Rebels** *(proposed)* | Woodcutters who follow the Forge-master against the Iron Jarl. Friends, if you join her. | traitors, militia | — |
| **Winter's gift** | One of the three things Winter gives you on the way to the King's last offer: blue Amber, the Lullaby, the Frost Branch. (Built: blue Amber, when you spare the Iron Jarl.) | reward, bonus | `endings.grove = 'jarl'` |
| **Mark** | A visible change a Faction leaves on the Grove or on the Guardian Tree: iron bands, a sawmill, open barrows, scorched leaves, frost. | corruption, scar, effect | — |
| **Ending** | One of the ways the game can end, decided by Standings and the Guardian Tree's state. | outcome, conclusion | — |

## Rounds and combat

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Round** | One defence, from Defend until the Guardian Tree falls or the Boss is beaten. | battle, match, run, level, game | `Battle` |
| **Falls** | The Guardian Tree is cut down. It always grows back. | dies, game over, lose (in UI text) | `outcome: 'loss'` |
| **Drive off** | What happens to an enemy that is beaten: it runs away. Nobody dies. | kill, defeat (for normal enemies), destroy | `kills` (code only) |
| **Enemy** | Anyone attacking the Guardian Tree. | mob, creep, monster | `Enemy` |
| **Friend** | A creature fighting for the Guardian Tree: hedgehogs, bees, the queen, foxes. | ally, unit, minion, pet | `Unit` |
| **Boss** | The leader who arrives at sunset: the Iron Jarl, the Rime Hag (to be reworked). | miniboss, champion | `boss` |
| **Phase** | A third of a Boss's health. The Boss Staggers between Phases. | stage | `phase` |
| **Stagger** | The Boss reeling when a Phase ends. | stun (stun is for Friends) | `'stagger'` |
| **Call** | A Boss summoning a wave: the Jarl's horn, the Hag's wail. | summon, horn wave | `bossCall` |
| **Big move** | A Boss move that throws crowding Friends away: Whirlwind, Shockwave, Blizzard. | special, ability, ult | `MOVES`, `'windup'` |
| **Stuck** | The Jarl's axe stuck in the ground: the moment to hit him. | stunned, vulnerable | `'stuck'` |
| **Catch his breath** | The Iron Jarl getting health back while he blows his horn, never past the top of his Phase. | heal, regenerate | `BREATH` |
| **Stunned** | A Friend dazed by a Big move, shown with dizzy stars. | stuck (that is the Boss) | `stunT` |
| **Frozen** | A Friend iced by a wisp or the Hag. | stunned | `freezeT` |
| **Den** | The foxes' home by the tree. A hurt fox runs back to it and heals. | lair, base | `FOX_DEN` |
| **Rest** | A tired bee back in the hive after a few stings. The queen never rests. | cooldown, sleep | `restT` |
| **Trapped** | An enemy held by Root Trap until its friends chop it free. | rooted, held, snared | `rootHp` |
| **Burning** | An enemy hurt over time by Sunburn. Fire can jump to neighbours. | sunburnt (fine in prose), on fire | `sunT` |

## Things you collect

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Growth Ring** (ring) | The Guardian Tree's main currency, earned every Round. One ring is one year of the tree. Buys most skills. | XP, coins, gold, points | `rings` |
| **Amber** | Old summers hardened into stone. Dug up during a Round. A piece in a slot is a Spell. | sun-amber (old), crystal, gem | `AmberKind` |
| **Amber slot** | One of three places for Amber during a Round. | pocket, inventory | `amber` (battle) |
| **Amber store** | Amber left unused at the end of a Round, kept by the tree (◆). Buys Amber skills. | amber bank, banked amber, amber currency | `amberBank` |
| **Spell** | Releasing a piece of Amber: Sunbeams, Root Trap, Owl's Screech, Frostbite. | power-up, ability, cast (as a noun) | `castAmber` |
| **Dig spot** | A glowing patch on the ground where Amber can be dug up. In fog, a column of light rises over it. | digging spot, treasure, dig site | `digs` |
| **Shard** *(proposed)* | A piece of Amber that scatters when an enemy digs a Dig spot open first. Three Shards make one Amber. An enemy who picks one up gets stronger. | fragment, splinter, crumb | — |
| **Log** | A piece of the Guardian Tree's own wood. Cut out by a woodcutter or foreman, dropped when its Carrier is driven off, picked up by holding the Light over it. Kept between Rounds (🪵). The Ironworks will want it. | wood (as currency), timber, lumber | `logsHeld`, `drops`, `LOG` |
| **Carrier** | A woodcutter or foreman walking home to the camp with a Log. Slower, does not fight. | thief, hauler | `carrying` |
| **Logs got home** | Logs a Carrier brought to the camp. They make the camp grow. | stolen logs, lost logs | `logsAway` |
| **Uggla's Book** | The 📖 record of enemies driven off and their milestones. Milestones give a few rings, Book pages or, rarely, Amber, and can open buds. | hunting log, log, journal, bestiary | `LOGS`, `logs.ts` (rename) |

## The tree screen

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Tree screen** | The screen between Rounds: the Guardian Tree with its skills, Uggla's task and Defend. | grove screen, shop, menu, hub | `grove` (UI state) |
| **Bud** | A skill drawn on the Guardian Tree. | node, upgrade (as the object) | `BudView` |
| **Skill** | What a Bud gives when learned. Has levels. | upgrade, perk, talent | `SkillDef` |
| **Branch** | A group of skills: Light, Friends, Roots, Winter, Iron (beside the trunk, paid with Logs, opened by Deals), later one per Faction. | tree (the tree is the Guardian Tree), path, line | `branch` |
| **Amber skill** | A big skill paid from the Amber store (◆) and with Growth Rings, with a golden ring. | premium skill | `currency: 'amber'` |
| **Task** | What Uggla asks of you next. One at a time. | quest (code only), mission, objective | `QuestDef` |
| **Results** | The card after a Round: your side, the tree, Amber, gains. | stats screen, summary, score | `results` |
| **Play log** | The copyable text log of Rounds, for balancing. One per Save slot. | telemetry, metrics, analytics | `playlog.ts` |
| **Save slot** | One of three stories kept side by side, chosen on the title screen. | save file, profile (code only), game | `SlotId`, `slots.ts` |
| **Start over** | Clear the active Save slot and begin a new story in it. | reset, new game, restart | `newGame` |
| **Test slot** | A fourth slot, only in dev mode. Snapshots and pasted saves load into it, so a playtest never touches a real story. | sandbox, debug slot | `'test'` |
| **Best time** | How long the Guardian Tree has stood at best, in this Chapter. | high score, record | `bestTimes` |
| **Book page** | Something Uggla tells about an enemy, earned at a milestone in Uggla's Book and kept there to read again. | lore, codex entry, note | `page` |
| **Snapshot** | The progress saved automatically after every Round (last 40). Stores choices, not computed values, so it plays with today's balance. | checkpoint, save state | `takeSnapshot` |
| **Dev menu** | Hidden playtest tools: Snapshots, copy and paste a save, speed, jump to the Boss, rings and amber. Opened by tapping the version five times. | debug menu, cheats, admin | `devMenu` |
