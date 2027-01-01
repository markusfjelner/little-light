# Working on The Little Light and the Guardian Tree

- **Language:** use the words in [docs/GLOSSARY.md](docs/GLOSSARY.md) in code comments, UI text,
  docs and conversation. Never use a listed "avoid" word for the same thing. When a new concept
  appears, add it to the glossary in the same change.
- **Story:** [docs/STORY.md](docs/STORY.md) (skeleton, Seasons, Factions, Endings) and
  [docs/CHARACTERS.md](docs/CHARACTERS.md) are living documents. Keep them in step with what we
  decide. Mark how settled each part is: decided, direction, open.
- **Scenes:** what is said when, and what it depends on, is decided in `src/story/script.ts` and nowhere else. New choices go in `src/story/paths.ts`, new secrets and
  names in `src/story/threads.ts`, so that the story tool (`story.html`) sees them. Story notes pasted from the tool name the scene, the file and line, and the path.
- **Names:** only nine people have one (the four Sleepless are among them) (docs/CHARACTERS.md). Do not name anybody else: call them what they are, and let them come back.
- **Design notes per version:** [DESIGN.md](DESIGN.md).
- **Way of working:** for each next version, zoom out, lay out options and agree on the way forward
  before implementing.
- **Checks:** `npx tsc -p .`, `npx tsx tools/bot.ts` (balance), and the browser scripts in `tools/`.
