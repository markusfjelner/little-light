// Secrets, and things that come back: where they are planted, hinted at, revealed or echoed. Nothing is copied here. Each mark is a few words from
// a line in the game; if nobody says them any more, tools/check-story.ts stops the build. `truth` is a heading in docs/STORY.md.
export type Role = 'plant' | 'hint' | 'reveal' | 'echo';
export interface Thread { id: string; title: string; asks: string; truth?: string; open?: string; marks: [Role, string][] }

export const THREADS: Thread[] = [
  { id: 'rings', title: 'Every ring is a year', asks: 'Why does the tree get up again, and why does Uggla fade?', truth: 'Why the tree gets up again', marks: [
    ['plant', 'Every ring is strength'], ['hint', 'how fast the year is going'], ['hint', 'That is only a feather. I have plenty'], ['hint', 'Somebody has lined it with feathers'], ['hint', 'feathers under the tree. Grey ones'], ['hint', 'it has begun to catch up with me'], ['reveal', 'One of those that I held back for her'], ['echo', 'of the years I owed'],
  ] },
  { id: 'glim', title: 'The light before you', asks: 'Who was Glim?', truth: 'What happened before', marks: [
    ['plant', 'Come, Glim— come, little light'], ['hint', 'I knew someone who shone like that, once'], ['hint', 'There was a light in the old tree, just like you'], ['hint', 'some other time, Gl— little light'], ['reveal', 'Glim. I am an owl. I can see in the dark'], ['echo', 'Glim. You have snow on you'],
  ] },
  { id: 'owl', title: 'The owl who should have died', asks: 'Who was the fifth bed for?', truth: 'What happened before', marks: [
    ['hint', 'There is one chair empty'], ['hint', 'An owl lay ill up there'], ['hint', 'Only four of us came'], ['hint', 'There was a night when I was supposed to die'], ['reveal', 'One more night. That is all. Only one more'], ['echo', 'I have had a hundred summers too many'],
  ] },
  { id: 'gate', title: 'The frost gate', asks: 'What was Halvar’s lock for?', truth: 'What happened before', marks: [
    ['plant', 'I had promised to finish a lock'], ['hint', 'He keeps it safe'], ['reveal', 'Old Halvar was good at locks'], ['echo', 'the frost gate opens from the inside'],
  ] },
  { id: 'stone', title: 'The blue stone', asks: 'Who made Torkel do it?', truth: 'What drives the living', marks: [
    ['plant', 'Then he found a blue stone'], ['plant', 'There was a snowflake on the bark'], ['hint', 'It lay under my window'], ['hint', 'I gave each of my men a splinter of it'], ['hint', 'I do not think that somebody is done'], ['hint', 'They kept those splinters of the stone'], ['reveal', 'I sent them to cut it down'],
  ] },
  { id: 'cough', title: 'Tova’s cough', asks: 'What are Torkel and Ylva so afraid of?', truth: 'What drives the living', marks: [
    ['plant', 'My girl does not take her coat off indoors'], ['plant', 'little girl coughs at night'], ['hint', 'I sleep in it because it is mine'], ['reveal', 'She coughs. It takes a while'], ['echo', 'Then Tova can take her coat off'], ['echo', 'I will not have to cough any more'], ['echo', 'She does not cough any more'],
  ] },
  { id: 'siblings', title: 'Brother and sister', asks: 'What are Torkel and Ylva to each other?', truth: 'What drives the living', marks: [
    ['reveal', 'I make his axes, more fool me. He is my brother'], ['echo', 'he has locked his own sister in her forge'], ['echo', 'She is holding on to her brother'], ['echo', 'She did not say a word to her brother'],
  ] },
  { id: 'morning', title: 'Good morning', asks: 'What was Torkel like before?', marks: [
    ['plant', 'He used to say good morning to me'], ['echo', '...Good morning, Torkel'], ['echo', 'Good morning, tree'],
  ] },
  { id: 'inga', title: 'The girl by the river', asks: 'Who was Halvar’s Inga?', truth: 'III. Early Winter: the great fire', open: 'Only if you kept his summer, and fed it to the fire.', marks: [
    ['plant', 'the summer my Inga learned to walk'], ['reveal', 'Inga. That was my great-grandmother'],
  ] },
  { id: 'lens', title: 'The great lens', asks: 'Where does the fire in the last fight come from?', truth: 'III. Early Winter: the great fire', open: 'It is lit during the last fight, if you stand by the tree.', marks: [
    ['plant', 'Ground thin enough, it bends the light'], ['plant', 'How long does a thing like that burn?'], ['hint', 'why ever let it go out?'], ['hint', 'I could grind a glass as big as a cartwheel'], ['hint', 'I have one glass left'], ['hint', 'The biggest one I ever ground is up on the hill'], ['reveal', 'It has caught! The whole tree!'], ['echo', 'Did you hear me say that?'],
  ] },
  { id: 'stop', title: 'Why he says stop', asks: 'He wants the tree down. Why does he not let it fall?', truth: 'Why the tree gets up again', marks: [
    ['plant', 'That was the'], ['plant', 'No. Not once more'], ['hint', 'I do not think that he wants it to fall'], ['reveal', 'I was chasing it. Straight at her'], ['reveal', 'But it listens to its own light'],
  ] },
  { id: 'finger', title: 'A finger on the light', asks: 'The first thing you do is the last thing you undo.', marks: [
    ['plant', 'Put your finger on the light'], ['echo', 'I told you to put your finger on the light'], ['echo', 'Move your light away, when you are ready'], ['echo', 'Hoo! Wake up, little one'],
  ] },
  { id: 'early', title: 'Winter comes too early', asks: 'Why is there snow already?', truth: 'Why the tree gets up again', open: 'Only hinted at, on purpose (1 January 2027).', marks: [
    ['plant', 'In August'], ['hint', 'It should be warm for weeks yet'], ['hint', 'It is much too early for snow'], ['hint', 'what month is it?'],
  ] },
];

/** When you learn what somebody is called: the words that tell you. Nobody should use a name before that. */
export const NAMES: { name: string; told: string[]; slip?: string }[] = [
  { name: 'Torkel', told: ['Torkel, he is called'] },
  { name: 'Ylva', told: ['Ylva. That is my name', 'That is Ylva'] },
  { name: 'Tova', told: ['I am Tova'] },
  { name: 'Glim', told: ['Glim. I am an owl'], slip: 'Come, Glim— come' }, // Uggla's slip of the tongue, on purpose
  { name: 'Button', told: ['That one is Button'] },
  { name: 'Gudrun', told: ['The goat is called Gudrun'] },
  { name: 'Captain Vide', told: ['Captain Vide. Ture Vide'] },
];
