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
| **Frost gate** | The gate in the north that shut the Light before out. In Autumn everything stolen from the tree goes there. | portal, ice door | `GATE_POS` |

## Factions *(proposed)*

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Faction** | A group with its own want, and its own home at the edge of the Grove. | team, side, clan, guild | — |
| **The Ironworks** | The village's men, led by the Iron Jarl: woodcutters, hounds, foremen. Want Logs, and the tree down. | industry, the woodcutters (as a group name), the Jarl's men | — |
| **The Barrow Folk** | Four people who were dying on the night the Year stood still: the Old Smith, the Mourner, the Lamplighter and the Barrow Queen. Each looks for their own last summer. | undead (as a name), the dead, draugr, ghosts, mini-boss | `FOLK`, `FolkId` |
| **The Sun Wardens** *(proposed)* | What the Forge-master's people become around the great fire in Early Winter. | sun cult, fire cult | — |
| **The Winter Court** | Faction of the Winter King, who wants an eternal winter. | winter faction, frost army | — |
| **The Forge-master** | Smith of the Ironworks and leader of the rebellion against the Iron Jarl. | smith, blacksmith (the Old Smith is somebody else) | — |
| **The Barrow Queen** | The fourth of the Barrow Folk, and Boss of Autumn. She cannot rest while any of the others still walk. | lich, undead queen | `barrowQueen` |
| **Iron Band, Iron Spikes** | Iron the Forge-master puts on the tree: axes do less; Thorns crack armour. | upgrade (as the object) | — |
| **Barrows** | Five mounds along the bottom edge of the Grove: four for the Barrow Folk, and a small empty one that was dug for Uggla. | crypt, tomb, graves | `MOUNDS`, `BARROWS_POS` |
| **Frost digger** | One of Winter's men with a spade. Goes for Dig spots and carries the Amber north. | Barrow-walker (old), thief | `digger` |
| **Lullaby** | The Barrow Queen's song: Friends near her fall asleep; while she sings she stands still. | sleep spell | `'sing'` |
| **Camp** | The Ironworks' Home, at the top-left edge of the Grove. Its sizes: Tents, Log yard, Sawmill, Works. Each size sends more and tougher woodcutters. | base, village, settlement | `CAMP`, `campLevel` |
| **Home** | Where a Faction lives at the edge of the Grove, and where its enemies come from: the Ironworks' camp, the barrows, the Wardens' bonfire, the frost gate. | base, spawn, camp (only for the Ironworks) | — |
| **Deal** *(retired in v10)* | The small trades of v8 and v9. See Pact. | — | — |
| **Pact** | A choice that opens one Branch and closes another for the rest of the story. Built: the Forge-master's, in Late Summer. | alliance, big Deal | `PACT`, `road` |
| **Road** | Which way you went at the Pact: iron or natural. | path, route, side | `Road` |
| **Signal lamp** | The Forge-master's lamp by the tents. Hold your light there while it burns, to give her people cover. | beacon, objective | `LAMP` |
| **War machine** | The iron catapult the Jarl took from the Forge-master. Only on the natural road. | tank, siege engine | `machine` |
| **Rebels** | The Forge-master's people. Friends, on the iron road. | traitors, militia | unit `rebel` |
| **Blue Amber** | What the Winter King gave the Iron Jarl. Taken, it is the lasting Spell Frostbite; every use makes your glow paler. | — | `blue`, `frostUses` |
| **Mark** | A visible change a Faction leaves on the Grove or on the Guardian Tree: iron bands, a sawmill, open barrows, scorched leaves, frost. | corruption, scar, effect | — |
| **Ending** | One of the ways the game can end, decided by the choices you have made. | outcome, conclusion | — |

## Rounds and combat

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Round** | One defence, from Defend until the Guardian Tree falls or the Boss is beaten. | battle, match, run, level, game | `Battle` |
| **Falls** | The Guardian Tree is cut down. It always grows back. | dies, game over, lose (in UI text) | `outcome: 'loss'` |
| **Drive off** | What happens to an enemy that is beaten: it runs away. Nobody dies. | kill, defeat (for normal enemies), destroy | `kills` (code only) |
| **Enemy** | Anyone attacking the Guardian Tree. | mob, creep, monster | `Enemy` |
| **Friend** | A creature fighting for the Guardian Tree: hedgehogs, bees, the queen, foxes. | ally, unit, minion, pet | `Unit` |
| **Boss** | The leader who arrives at sunset: the Iron Jarl, the Barrow Queen. | miniboss, champion | `boss` |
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
| **Frost** | Ice on an enemy. Only light gets through; Friends cannot bite until your light has **thawed** him. | shield, armour, frozen (that is a Friend) | `frost`, `frosted` |
| **Rot** | The Barrow Queen's patches on the trunk. They drain the tree until your light burns them off. | poison, curse, debuff | `rot` |
| **Gathering Light** | The light gathers strength as it travels, and spends it on the next pulse that hits. | charge, combo | `gather` |
| **Burning** | An enemy hurt over time by Sunburn. Fire can jump to neighbours. | sunburnt (fine in prose), on fire | `sunT` |

## Things you collect

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Growth Ring** (ring) | The Guardian Tree's main currency, earned every Round. One ring is one year of the tree. Buys most skills. | XP, coins, gold, points | `rings` |
| **Amber** | Old summers hardened into stone. Dug up during a Round. A piece in a slot is a Spell. | sun-amber (old), crystal, gem | `AmberKind` |
| **Amber slot** | One of three places for Amber during a Round. | pocket, inventory | `amber` (battle) |
| **Amber store** | Amber left unused at the end of a Round, kept by the tree (◆). Buys Amber skills. | amber bank, banked amber, amber currency | `amberBank` |
| **Spell** | Releasing a piece of Amber: Sunbeams, Mending Light, Root Trap, Owl's Screech. | power-up, ability, cast (as a noun) | `castAmber` |
| **Dig spot** | A glowing patch on the ground where Amber can be dug up. In fog, a column of light rises over it. | digging spot, treasure, dig site | `digs` |
| **Shard** | A splinter of Amber. Three scatter when a frost digger opens a Dig spot first. Sweep up three and you have one Amber; an enemy who swallows one glows and gets stronger. | fragment, splinter, crumb | `Shard` |
| **Last summer** | The one piece of Amber each of the Barrow Folk is looking for. It glows red. Give it back or keep it. | quest item, soul | `folkAmber`, `folkHeld` |
| **Lasting Spell** | A Spell that is ready every Round: Frostbite, and the last summers you kept. | ultimate, ability | `lasting`, `LASTING` |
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
| **Deed** | Something you have done over the whole story that opens a bud: digs, falls, hedgehog bites, lamps. | achievement, unlock condition | `Deed`, `DEEDS` |
| **Branch** | A group of skills: Light, Friends, Roots, the crown's top, and the one your road opened (Iron, or Old Wood). | tree (the tree is the Guardian Tree), path, line | `branch` |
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
