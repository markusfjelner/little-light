// Secrets, and things that come back: where they are planted, hinted at, revealed or echoed. Nothing is copied here. Each mark is a few words from
// a line in the game; if nobody says them any more, tools/check-story.ts stops the build. `truth` is a heading in docs/STORY.md.
export type Role = 'plant' | 'hint' | 'reveal' | 'echo';
export interface Thread { id: string; title: string; asks: string; truth?: string; open?: string; marks: [Role, string][] }

export const THREADS: Thread[] = [
  { id: 'rings', title: 'Every ring is a year', asks: 'Why does the tree get up again, and why does Uggla fade?', truth: 'Why the tree gets up again', marks: [
    ['plant', 'Every ring is strength'], ['hint', 'how fast the year is going'], ['hint', 'That is only a feather. I have plenty'], ['hint', 'Somebody has lined it with feathers'], ['hint', 'feathers under the tree. Grey ones'], ['hint', 'it has begun to catch up with me'], ['reveal', 'it lets one of those years through'], ['echo', 'You never asked her where they came from'], ['echo', 'of the years I owed'],
  ] },
  { id: 'glim', title: 'The light before you', asks: 'Who was it, and where is it now?', truth: 'What happened before', marks: [
    ['plant', 'Come, Glim— come, little light'], ['hint', 'I knew someone who shone like that, once'], ['plant', 'Somebody and I used to hide Amber here'], ['hint', 'There was a light in the old tree, just like you'], ['hint', 'some other time, Gl— little light'], ['hint', 'We begged it for the morning, and it cried'], ['hint', 'an owl and a light, laughing'], ['hint', 'Glim. I am an owl. I can see in the dark'], ['reveal', 'And every night I said no'], ['echo', 'Glim. You have snow on you'],
  ] },
  { id: 'owl', title: 'The owl who should have died', asks: 'Who was the fifth bed for?', truth: 'What happened before', marks: [
    ['plant', 'I have heard somebody say that before'], ['hint', 'There is one chair empty'], ['hint', 'An owl lay ill up there'], ['hint', 'Only four of us came'], ['hint', 'There was a night when I was supposed to die'], ['reveal', 'One more night. That is all. Only one more'], ['echo', 'I have had a hundred summers too many'],
  ] },
  { id: 'gate', title: 'The frost gate', asks: 'What was the lock for?', truth: 'What happened before', marks: [
    ['plant', 'I had a hundred years to make one lock'], ['plant', 'I made a lock once'], ['hint', 'He keeps it safe'], ['reveal', 'Old Halvar was good at locks'], ['echo', 'the frost gate opens. From the inside'], ['echo', 'That lock rusted through long ago'],
  ] },
  { id: 'stone', title: 'The blue stone', asks: 'Who made Torkel do it?', truth: 'What drives the living', marks: [
    ['plant', 'Then he found a blue stone'], ['plant', 'There was a snowflake on the bark'], ['hint', 'It lay under my window'], ['hint', 'I gave each of my men a splinter of it'], ['hint', 'I do not think that somebody is done'], ['hint', 'They kept those splinters of the stone'], ['hint', 'It knew my name, too'], ['hint', 'my stone'], ['reveal', 'I sent them to cut it down'], ['echo', 'Torkel got what he was promised'], ['echo', 'the blue stone'],
  ] },
  { id: 'cough', title: 'Tova’s cough', asks: 'What are Torkel and Ylva so afraid of?', truth: 'What drives the living', marks: [
    ['plant', 'My girl does not take her coat off indoors'], ['plant', 'little girl coughs at night'], ['hint', 'I sleep in it because it is mine'], ['reveal', 'She coughs. It takes a while'], ['echo', 'Then Tova can take her coat off'], ['echo', 'I will not have to cough any more'], ['echo', 'She does not cough any more'],
  ] },
  { id: 'siblings', title: 'Brother and sister', asks: 'What are Torkel and Ylva to each other?', truth: 'What drives the living', marks: [
    ['reveal', 'I make his axes, more fool me. He is my brother'], ['echo', 'he has locked his own sister in her forge'], ['echo', 'She is holding on to her brother'], ['echo', 'She did not say a word to her brother'], ['echo', 'she hands him the cup'], ['echo', 'begun to talk to each other again'],
  ] },
  { id: 'morning', title: 'Good morning', asks: 'What was Torkel like before?', marks: [
    ['plant', 'He used to say good morning to me'], ['echo', '...Good morning, Torkel'], ['echo', 'Good morning, tree'], ['echo', 'It is not morning'], ['echo', 'waits for it to be morning'],
  ] },
  { id: 'inga', title: 'The girl by the river', asks: 'Who was Halvar’s girl?', truth: 'III. Early Winter: the great fire', open: 'Only if you kept his summer, and fed it to the fire.', marks: [
    ['plant', 'the summer my girl learned to walk'], ['reveal', 'That is my great-grandmother'],
  ] },
  { id: 'lens', title: 'The great lens', asks: 'Where does the fire in the last fight come from?', truth: 'III. Early Winter: the great fire', open: 'It is lit during the last fight, if you stand by the tree.', marks: [
    ['plant', 'Ground thin enough, it bends the light'], ['plant', 'How long does a thing like that burn?'], ['hint', 'why ever let it go out?'], ['hint', 'I could grind a glass as big as a cartwheel'], ['hint', 'And then no more winters, for anybody'], ['hint', 'I have one glass left'], ['hint', 'It did not take my glass'], ['reveal', 'It has caught! The whole tree!'], ['echo', 'Did you hear me say that?'],
  ] },
  { id: 'stop', title: 'Why he says stop', asks: 'He wants the tree down. Why does he not let it fall?', truth: 'Why the tree gets up again', marks: [
    ['plant', 'That was the'], ['plant', 'No. Not once more'], ['hint', 'I do not think that he wants it to fall'], ['reveal', 'I was chasing it. At her'], ['reveal', 'that tree listens to its own light'],
  ] },
  { id: 'finger', title: 'A finger on the light', asks: 'The first thing you do is the last thing you undo.', marks: [
    ['plant', 'Put your finger on the light'], ['echo', 'I told you to put your finger on the light'], ['echo', 'Move your light away, when you are ready'], ['echo', 'Hoo! Wake up, little one'],
  ] },
  { id: 'early', title: 'Winter comes too early', asks: 'Why is there snow already?', truth: 'Why the tree gets up again', marks: [
    ['plant', 'In August'], ['hint', 'It should be warm for weeks yet'], ['hint', 'It is much too early for snow'], ['hint', 'what month is it?'], ['hint', 'Is that why it is so cold?'], ['reveal', 'Every year has its winter with it'],
  ] },
  { id: 'say', title: 'If he ever asks you', asks: 'What did Uggla want you to tell him?', open: 'Only if you let go.', marks: [
    ['plant', 'If he ever asks you, say'], ['hint', 'What happens then?'], ['reveal', 'That is what I wanted you to tell him'],
  ] },
  { id: 'hurt', title: 'It would only hurt you', asks: 'Uggla keeps things from you. Does she ever own up to it?', open: 'She owns up if you tell her that she should have told you.', marks: [
    ['plant', 'Do not ask me how I know'], ['hint', 'We will talk about it some other time'], ['hint', 'We will talk in the morning'], ['hint', 'What has she asked of you?'], ['hint', 'She thought that it would only hurt you'], ['reveal', 'I am a very slow owl'], ['echo', 'And this time you tell it everything'],
  ] },
  { id: 'sled', title: 'The old man with the red sled', asks: 'Who pays for what you answer Ylva?', marks: [
    ['plant', 'An old man with a red sled'], ['hint', 'took off his hat to you again'], ['echo', 'is giving rides'], ['echo', 'has not lit his lamp'], ['echo', 'stands a red sled'], ['echo', 'on his red sled'],
  ] },
  { id: 'old', title: 'Another tree stood here', asks: 'What was here before?', truth: 'What happened before', marks: [
    ['plant', 'another tree stood here before this one'], ['hint', 'in an old, old tree'], ['reveal', 'Under the dead tree she finds one acorn'], ['echo', 'I lived in the one that stood here before it'],
  ] },
];

/** When you learn what somebody is called: the words that tell you. Nobody should use a name before that. */
export const NAMES: { name: string; told: string[]; slip?: string }[] = [
  { name: 'Torkel', told: ['Torkel, he is called'] },
  { name: 'Ylva', told: ['Ylva. That is my name', 'That is Ylva'] },
  { name: 'Tova', told: ['I am Tova'] },
  { name: 'Glim', told: ['Glim. I am an owl'], slip: 'Come, Glim— come' }, // Uggla's slip of the tongue, on purpose
  { name: 'Button', told: ['That one is Button'] },
];
