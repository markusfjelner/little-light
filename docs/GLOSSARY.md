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
| **Season** | A time of the Year: Late Summer, Autumn, Early Winter, Midwinter, and Spring as an Ending. Not a synonym for Chapter. | chapter (they are different things) | — |
| **The Grove** | The one place the whole game happens: the Guardian Tree and the land around it. Its look changes with the Season and with Faction marks. | map, arena, level, battlefield | `WORLD`, ground textures |
| **The Long Winter** | The time, long ago, when the Light before held back the Year to keep Uggla alive. Ended when she lured him out and planted the Guardian Tree. | the Great Winter, the old winter | — |
| **The Light before** *(proposed)* | The old tree's Light, called **Glim** (working name). Uggla's best friend, who became the Winter King. A secret until Midwinter. | the first light, old light | — |
| **Frost gate** | The gate in the north that shut the Light before out. In Autumn everything stolen from the tree goes there. | portal, ice door | `GATE_POS` |

## Factions *(proposed)*

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Faction** | A group with its own want, and its own home at the edge of the Grove. | team, side, clan, guild | — |
| **The Ironworks** | The village's men, led by the Iron Jarl: woodcutters, hounds, foremen. Want Logs, and the tree down. | industry, the woodcutters (as a group name), the Jarl's men | — |
| **The Sleepless** | Four people who were dying on the night the Year stood still, and have not been able to sleep since: **Old Halvar**, **Signe**, **Master Lykt** and **Grandmother Hild**. Each looks for their own last summer. Neither friend nor foe. | Barrow Folk (old), undead, the dead, ghosts, mini-boss | `FOLK`, `FolkId` |
| **Angry** | One of the Sleepless whose last summer you kept, come to get it. One a Round, in turn; all of them in Hild's fight. | hostile, enraged | `angry` |
| **The great fire** | What the Forge-master builds on the hill in Early Winter. Fed with last summers, or a living branch. | Sun Wardens (old), sun cult, bonfire | `fire` |
| **Torkel, the Iron Jarl** | Ylva's brother, leader of the Ironworks. Torkel once he has thawed. | the Jarl (after Late Summer) | `ironJarl` |
| **Tova** | Ylva's young daughter. | — | — |
| **Villager** | One of the village's people in scarf and cap, with a sled, out for firewood. Neither friend nor foe: nobody can hurt them. Warm one and he goes home; leave him and he takes a Log to a hearth. | civilian, neutral, thief | `villager` |
| **The village's helpers** | Villagers who fight beside you once you have fed the great fire. | soldiers, rebels (they are the Forge-master's) | unit `militia` |
| **The frozen men** | The Winter King's men: villagers and the old watch, covered in Frost. | Winter Court (old), frost army, undead | `frosted` |
| **the Captain** *(working name)* | Led the village watch, and leads the frozen men. Boss of Early Winter. | winter general | `vide` |
| **Mother Rime** *(working name)* | Death, and the real winter that belongs to the Year. Never fought. | Rime Hag (old), the reaper | — |
| **Ylva, the Forge-master** | Smith of the Ironworks and leader of the rebellion against the Iron Jarl. Halvar's great-great-grandchild; his hammer is hers. | smith, blacksmith (Old Halvar was the smith) | — |
| **Grandmother Hild** | The fourth of the Sleepless, and Boss of Autumn. Nobody leaves the table until everyone is home. | Barrow Queen (old), queen (that is a bee), witch | `hild` |
| **Iron Band** | Iron the Forge-master puts round the trunk: every blow bites less. | upgrade (as the object) | `ironBand` |
| **Forged Spell** | A Spell the Forge-master has worked on, for Logs and Amber: Sunbeams through **the Lens**, the Root Trap with **Iron Thorns**, the Screech through **the Horn**. | upgraded spell, enchanted | `forged` |
| **The Lens** | Ground out of Amber for the Sunbeams. **The great lens** is the biggest one, up on the hill: the fire comes through it. | mirror, glass | `lens` |
| **The hill** | The low hill along the bottom edge of the Grove, with five doors and a **bed** behind each: four for the Sleepless, and the small **fifth bed**, lined with feathers, that was made up for Uggla. | barrow (old), crypt, tomb, grave | `MOUNDS`, `BEDS_POS` |
| **Frost digger** | One of Winter's men with a spade. Fast, thick with Frost, often two at a time. Goes for Dig spots and carries the Amber north. | thief | `digger` |
| **Log crew** | Two men in green who come at regular intervals, take one Log each and carry it home. Tough on the way in, tired on the way out. | loggers (code only), woodcutters | `logger`, `CREW` |
| **Lullaby** | Hild's song: Friends near her fall asleep; while she sings she stands still. | sleep spell | `'sing'` |
| **The Long Table** | Hild's last summer as a lasting Spell: for a while your light gives the tree and your Friends what it takes from the enemies. | lifesteal (in UI text), heal | `tableT` |
| **Led astray** | A Friend who follows Master Lykt, or has been sung to sleep. Warm Light holds on to them. | charmed, stunned | `astray` |
| **Camp** | The Ironworks' Home, at the top-left edge of the Grove. Its sizes: Tents, Log yard, Sawmill, Works. Each size sends more and tougher woodcutters. | base, village, settlement | `CAMP`, `campLevel` |
| **Home** | Where a Faction lives at the edge of the Grove, and where its enemies come from: the Ironworks' camp, the hill, the great fire, the frost gate. | base, spawn, camp (only for the Ironworks) | — |
| **Deal** *(retired in v10)* | The small trades of v8 and v9. See Pact. | — | — |
| **Pact** | A choice that opens one Branch and closes another for the rest of the story. Built: the Forge-master's, in Late Summer. | alliance, big Deal | `PACT`, `road` |
| **Road** | Which way you went at the Pact: iron or natural. | path, route, side | `Road` |
| **Signal lamp** | The Forge-master's lamp by the tents. Hold your light there while it burns, to give her people cover. | beacon, objective | `LAMP` |
| **War machine** | The iron catapult the Jarl took from the Forge-master. Only on the natural road. | tank, siege engine | `machine` |
| **Rebels** | The Forge-master's people. Friends, on the iron road. | traitors, militia | unit `rebel` |
| **Blue Amber** | What the Winter King gave the Iron Jarl. Taken, it is the lasting Spell Frostbite; every use makes your glow paler. | — | `blue`, `frostUses` |
| **Glim** *(working name)* | The Winter King's name when he was the old tree's light, and again when the crown is gone. | the first light | `'glim'` |
| **Memory** | One of five evenings Uggla has dropped in the fog. Hold your light on it. In the last fight you show them to the Winter King. | clue, fragment, flashback | `memories`, `MEMORY` |
| **Snowman**, **big snowman** | What the Winter King makes when his men have gone home. Nobody is inside. A big one falls into three. | golem, minion | `snowman`, `giant` |
| **Upside-down snowman** | The worst of them. Freezes every Friend near it when it breathes out, and Friends' bites hardly hurt it. | mini-boss | `topsy` |
| **The night stands still** | How a night in the fog ends: the tree is about to fall, and the Winter King says stop. | defeat, time-out | outcome `still` |
| **Winter Spells** | What Amber does once you have turned on the tree: **Hail**, **Black Ice**, **North Wind**. | dark amber | `WINTER_AMBER`, `castWinter` |
| **To freeze a Spell** | Turned on the tree: hold your light on a Spell of the tree's while it gathers. | counter (code only), interrupt | `counter` |
| **Cold light** | A small light nobody lit. Freezes Friends it touches. | wisp (code only), ghost | `wisp` |
| **Stand by the tree** / **turn on the tree** | Which side you are on in the last fight. Decided by his hand. | good/evil path, betray | `stance` |
| **The last strike** | Turned on the tree, your light rests on the trunk until it falls. Move it away, and it stops. | finisher | `last` |
| **Letting go** | The end of Spring: you move your light away from Uggla. | quick-time event | `goodbye`, `letGo` |
| **Mark** | A visible change a Faction leaves on the Grove or on the Guardian Tree: iron bands, a sawmill, open doors in the hill, scorched leaves, frost. | corruption, scar, effect | — |
| **Ending** | One of three ways the game can end: **Spring**, **The Long Summer**, **The Long Winter**. | outcome, conclusion | — |
| **The fire** | What comes down through the great lens into your light, once, in the last fight. It wants to go to the tree. | Midsummer (as a Spell), nuke | `fire`, `lightLens` |
| **A new ring** | What the tree has when it gets up again. Every ring is one of the hundred years that Glim held back, and they catch up with Uggla. | healing, mending | `newRing` |
| **Feather** | One of Uggla's, grey. One for every time the tree has fallen. | — | `syncFeathers` |
| **Splinter** | A piece of the blue stone. The Jarl gave one to each of his men, and the frost comes from them. | shard (that is Amber) | — |
| **Waking the light** | The very first thing in the story: you put your finger on it. | tutorial | `waking` |
| **The gentle end** | What you do after a Boss is beaten: thaw the Jarl, walk Hild home, the Captain's roll call. | finisher, execution | `mercy` |
| **His hand** | The moment before the last fight when the Winter King holds out his hand and your light glides to him. | the choice, choice card | `reach`, `stance` |
| **The pull** | What draws your light towards his hand, or the fire towards the tree. Felt, never shown. | corruption meter | `sim/pull.ts` |
| **A talk** | What the Winter King asks after a night in the fog, and what you answer. | dialogue tree | `talks.ts` |
| **Wintry / burning / steady light** | Who the Little Light has become by its earlier choices. Never named in the game. | good/evil, corrupted, alignment | `temper` |
| **Gift** | Small, real help from the Winter King, offered again and again: **One More Night**, **Nobody Is Gone** and **Nothing Runs Out**. Each makes your light a little paler. | bribe, buff | `gifts`, `GIFT` |

## Rounds and combat

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Round** | One defence, from Defend until the Guardian Tree falls or the Boss is beaten. | battle, match, run, level, game | `Battle` |
| **Falls** | The Guardian Tree is cut down. It always grows back. | dies, game over, lose (in UI text) | `outcome: 'loss'` |
| **Drive off** | What happens to an enemy that is beaten: it runs away. Nobody dies. | kill, defeat (for normal enemies), destroy | `kills` (code only) |
| **Enemy** | Anyone attacking the Guardian Tree. | mob, creep, monster | `Enemy` |
| **Friend** | A creature fighting for the Guardian Tree: hedgehogs, bees, the queen, foxes (on the natural road). | ally, unit, minion, pet | `Unit` |
| **Boss** | The leader who arrives at sunset: the Iron Jarl, Grandmother Hild. | miniboss, champion | `boss` |
| **Phase** | A third of a Boss's health. The Boss Staggers between Phases. | stage | `phase` |
| **Stagger** | The Boss reeling when a Phase ends. | stun (stun is for Friends) | `'stagger'` |
| **Call** | A Boss summoning a wave: the Jarl's horn, the Hag's wail. | summon, horn wave | `bossCall` |
| **Big move** | A slow, obvious move that hits everybody near. The Bosses throw crowding Friends away (Whirlwind, Shockwave, Blizzard). Each of the Sleepless has one too, and it hits enemies and Friends alike. | special, ability, ult | `MOVES`, `POWER`, `'windup'` |
| **Stuck** | The Jarl's axe stuck in the ground: the moment to hit him. | stunned, vulnerable | `'stuck'` |
| **Catch his breath** | The Iron Jarl getting health back while he blows his horn, never past the top of his Phase. | heal, regenerate | `BREATH` |
| **Stunned** | A Friend dazed by a Big move, shown with dizzy stars. | stuck (that is the Boss) | `stunT` |
| **Frozen** | A Friend iced by a wisp or the Hag. | stunned | `freezeT` |
| **Den** | The foxes' home by the tree. A hurt fox runs back to it and heals. | lair, base | `FOX_DEN` |
| **Rest** | A tired bee back in the hive after a few stings. The queen never rests. | cooldown, sleep | `restT` |
| **Trapped** | An enemy held by Root Trap until its friends chop it free. | rooted, held, snared | `rootHp` |
| **Frost** | Ice on an enemy. Only light gets through; Friends cannot bite until your light has **thawed** him. | shield, armour, frozen (that is a Friend) | `frost`, `frosted` |
| **Hearth** | A fire by the tree in Early Winter. Hold your light on it to **light** it; it burns down again. Keeps the cold away, heals Friends, thaws frozen men. | campfire, brazier, tower | `hearths`, `HEARTH` |
| **The cold** | Winter creeping in over the Grove from the edges. Friends are slow in it, and thawed men freeze again. | fog, storm, aura | `coldR`, `COLD` |
| **Ice** (from a hearth) | Creeps from a dead hearth to the tree. When it gets there the tree loses health until the hearth burns. | frost line | `ice`, `ICE` |
| **Daisy Chain** | Closing a circle with your trail: everything inside flares up. | loop (code only), lasso | `loop`, `chain` |
| **Steady Light** | The light grows stronger while it rests in one place, away from the tree. | focus, charge | `steady` |
| **Pounce** | A fox jumping on somebody far out. Frost cracks under it. | dash, leap attack | `pounce` |
| **Sapling** | A small tree by the big one, on the natural road. Woodcutters stop for it. | decoy, wall, turret | `sapling` |
| **The Old Machine** | The Forge-master's war machine, turned round to help the tree. | catapult, turret | `engine` |
| **Boss hint** | The few words under a Boss's health that say what the Phase asks of you. | tooltip, tutorial | `bossHint` |
| **Snuffer** | A small, quick frozen man with a bucket of snow. Goes for the hearths. | imp, runner | `snuffer` |
| **Frost thrower** | A frozen man who throws snowballs from further out than the hedgehogs go. | archer, ranged unit | `thrower` |
| **Ice shield** | What the Captain's shield bearers carry. Protects everyone close until light or a hearth has melted it. | barrier, armour | `shield` |
| **The fallen** | Frozen men lying in the snow in the Captain's fight. He raises them, unless your light frees them first. | corpses, dead | `fallen` |
| **Rot** | Patches on the trunk from Hild's feast, which has stood for a hundred years. They drain the tree until your light burns them off. | poison, curse, debuff | `rot` |
| **Gathering Light** | The light gathers strength as it travels, and spends it on the next pulse that hits. | charge, combo | `gather` |
| **Burning** | An enemy hurt over time by Sunburn. Fire can jump to neighbours. | sunburnt (fine in prose), on fire | `sunT` |

## Things you collect

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Growth Ring** (ring) | The Guardian Tree's main currency, earned every Round. One ring is one year of the tree. Buys most skills. | XP, coins, gold, points | `rings` |
| **Amber** | Old summers hardened into stone. Dug up during a Round. A piece in a slot is a Spell. | sun-amber (old), crystal, gem | `AmberKind` |
| **Amber slot** | One of three places for Amber during a Round. | pocket, inventory | `amber` (battle) |
| **Amber store** | Amber left unused at the end of a Round, kept by the tree (◆). Buys Amber skills. | amber bank, banked amber, amber currency | `amberBank` |
| **Spell** | Releasing a piece of Amber: Sunbeams, Root Trap, Owl's Screech. | power-up, ability, cast (as a noun) | `castAmber` |
| **Dig spot** | A glowing patch on the ground where Amber can be dug up. | digging spot, treasure, dig site | `digs` |
| **Shard** | A splinter of Amber. Three fly off when a frost digger opens a Dig spot first. Picked up one at a time, and it takes a moment. **Three make one Amber, for you and for them.** | fragment, splinter, crumb | `Shard` |
| **Last summer** | The one piece of Amber each of the Sleepless is looking for. It glows red, under frozen ground that only your light can open. Give it back or keep it; what you kept can be given back later in Uggla's Book. | quest item, soul | `folkAmber`, `folkHeld` |
| **Lasting Spell** | A Spell that is ready every Round: Frostbite, and the last summers you kept. | ultimate, ability | `lasting`, `LASTING` |
| **Log** | A piece of the Guardian Tree's own wood. Cut out by a woodcutter or foreman, dropped when its Carrier is driven off, picked up by holding the Light over it. Kept between Rounds (🪵). The Ironworks will want it. | wood (as currency), timber, lumber | `logsHeld`, `drops`, `LOG` |
| **Carrier** | A woodcutter or foreman walking home to the camp with a Log. Slower, does not fight. | thief, hauler | `carrying` |
| **Two Logs** | A Carrier who is nearly halfway home has picked up another Log. Wait for it, if you dare. | heavy (code only), bonus | `heavy` |
| **Cut a branch yourself** | Logs at once, and the tree starts the next Round a third weaker. | sacrifice, loan | `cutBranch` |
| **Logs got home** | Logs a Carrier brought to the camp. They make the camp grow. | stolen logs, lost logs | `logsAway` |
| **Uggla's Book** | The 📖 index: one night long ago, people, Spells and Amber, who comes for the tree. New pages have a dot. Milestones for enemies driven off give a few rings, Book pages or, rarely, Amber. | hunting log, log, journal, bestiary | `book.ts`, `LOGS` |

## The tree screen

| Term | Meaning | Avoid | Code |
|---|---|---|---|
| **Tree screen** | The screen between Rounds: the Guardian Tree with its skills, Uggla's task and Defend. | grove screen, shop, menu, hub | `grove` (UI state) |
| **Bud** | A skill on the Guardian Tree. It has a drawn icon, and sits on a Bough. | node, upgrade (as the object) | `BudView` |
| **Bough** | One part of the tree with the Buds that belong together: Your light, Friends, Warmth, The trunk, The roots, The heart. Not a Branch: that is what a Faction offers. | category, tab | `BOUGHS` |
| **The heart** | The Bough that remembers what you have decided, and the Buds that grew from it. | choices menu | `decisions()` |
| **Skill** | What a Bud gives when learned. Has levels. | upgrade, perk, talent | `SkillDef` |
| **Deed** | Something you have done over the whole story that opens a bud: digs, falls, hedgehog bites, lamps, Friends led astray. | achievement, unlock condition | `Deed`, `DEEDS` |
| **Branch** | A group of skills: Light, Friends, Roots, the crown's top, and the one your road opened (Iron, or Old Wood). | tree (the tree is the Guardian Tree), path, line | `branch` |
| **Amber skill** | A big skill paid from the Amber store (◆) and with Growth Rings, with a golden ring. **Twin Hands** lets Mirror Light dig and pick things up; **Something Stirs** wakes hedgehogs when you dig. | premium skill | `currency: 'amber'` |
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

## Working on the story

| Word | Meaning | Avoid |
| --- | --- | --- |
| **Story register** | `src/story/script.ts`: every scene, in order, with what decides which lines you get. The game performs it, the story tool reads it. | script file, dialogue data |
| **Scene** | A piece of story between two Rounds, for example "The cough". | cutscene, event |
| **Beat** | The smallest step in a scene: a line, a card, a question, a change in the picture. | step |
| **Stop** | The pause between two Rounds, with all its scenes. | break, hub |
| **Path** | One answer to every choice in the story. Written as a row of digits (`pathCode`). | route, run |
| **Thread** | A secret or a question that is planted, hinted at and revealed (`src/story/threads.ts`). | plot line, arc |
| **Story tool** | `story.html`, next to the game: read every path, follow threads, write notes, play from any stop. | viewer, editor |

## Buds that grow from a decision

| Word | Meaning | Avoid | Code |
| --- | --- | --- | --- |
| **Frost Flowers** | The three buds that grow on the bark when you lead the snow. The Winter King gives you one each night, and you choose which. | ice skills | `turned` |
| **Deep Frost** | What the blue amber becomes if you take it. Buried, it gives no power. | | `rime` |
| **Hiding place** | An Amber spot close to the tree that Uggla points out with a feather, once a Round, if you buried the blue amber. | secret spot | `hiding` |
| **Put It Down, Her Song, A Lamp Left On, A Place at the Table** | One bud for each last summer you gave back (Old Halvar, Signe, Master Lykt, Grandmother Hild). They sleep: it is what they left by the bed. | | `putdown`, `hersong`, `lampleft`, `table`; `cfg.asleep` |
| **Summer in the Grove** | While a last summer you kept is out (its Spell lasts): your light burns twice as strong, Friends bite through frost, and Bosses obey the Spells as well. | | `summerT` |
| **Only Once More** | What the last summers you keep become: each can be used again in the same Round, for Amber. Glim's own words. | | `oncemore`, `cfg.onceMore` |
| **Nice and Warm / Pale Light** | What your light becomes when you say no to the Winter King, or yes. | | `nicewarm`, `pale` |
| **Room Under the Tree** | The tree as a shelter for your Friends, if you kept it whole. | | `shelter` |

