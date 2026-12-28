// Everything on the library page: the books, the reading paths, and why books connect.
// To add a book, add a line to its section. To connect two, add a line to `ideas` or `opposing`.
// A link to an id that doesn't exist stops the build.

export type Length = 'short' | 'medium' | 'long' | 'dip' | 'reference';
/** How each length reads on the page. */
export const LENGTHS: Record<Length, string> = {
  short: 'Short read',
  medium: 'Medium length',
  long: 'Long read',
  dip: 'One to dip into',
  reference: 'Reference book',
};

export type Book = { id: string; title: string; author: string; length: Length };
export type Section = {
  key: string;
  name: string;
  /** The short name on the map, one string per line. */
  label: string[];
  color: string;
  books: Book[];
};
export type LinkKind = 'path' | 'author' | 'idea' | 'opposing';
export type Link = { from: string; to: string; kind: LinkKind; why: string };

const book = (id: string, title: string, author: string, length: Length): Book => ({ id, title, author, length });

// In the order they sit around the map: neighbours have the most in common.
export const sections: Section[] = [
  {
    key: 'sci',
    name: 'Science and the universe',
    label: ['Science'],
    color: '#4aa3df',
    books: [
      book('a-brief-history-of-time', 'A Brief History of Time', 'Stephen Hawking', 'medium'),
      book('the-theory-of-everything', 'The Theory of Everything', 'Stephen Hawking', 'short'),
      book('seven-brief-lessons-on-physics', 'Seven Brief Lessons on Physics', 'Carlo Rovelli', 'short'),
      book('reality-is-not-what-it-seems', 'Reality Is Not What It Seems', 'Carlo Rovelli', 'medium'),
      book('surely-youre-joking-mr-feynman', "Surely You're Joking, Mr. Feynman!", 'Richard P. Feynman', 'medium'),
      book('the-feynman-lectures-on-physics-vols-1-3', 'The Feynman Lectures on Physics (vols 1–3)', 'Feynman, Leighton, Sands', 'reference'),
      book('the-zoomable-universe', 'The Zoomable Universe', 'Caleb Scharf', 'medium'),
      book('this-book-will-blow-your-mind', 'This Book Will Blow Your Mind', 'New Scientist', 'dip'),
      book('why-we-sleep', 'Why We Sleep', 'Matthew Walker', 'medium'),
      book('the-song-of-the-cell', 'The Song of the Cell', 'Siddhartha Mukherjee', 'long'),
      book('quantum-computing', 'Quantum Computing', 'Brian Clegg', 'medium'),
    ],
  },
  {
    key: 'math',
    name: 'Maths and CS foundations',
    label: ['Maths', '& CS'],
    color: '#8b97e8',
    books: [
      book('discrete-mathematics-and-its-applications', 'Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', 'reference'),
      book('linear-algebra-and-its-applications', 'Linear Algebra and Its Applications', 'Gilbert Strang', 'reference'),
      book('a-first-course-in-probability', 'A First Course in Probability', 'Sheldon Ross', 'reference'),
      book('a-course-of-pure-mathematics', 'A Course of Pure Mathematics', 'G. H. Hardy', 'reference'),
      book('digital-logic-and-computer-design', 'Digital Logic and Computer Design', 'M. Morris Mano', 'reference'),
      book('computer-system-architecture', 'Computer System Architecture', 'M. Morris Mano', 'reference'),
      book('computer-organization-and-architecture', 'Computer Organization and Architecture', 'William Stallings', 'reference'),
      book('the-big-bang-of-numbers', 'The Big Bang of Numbers', 'Manil Suri', 'medium'),
      book('mathematics-inside-out', 'Mathematics Inside Out', 'Chandrahas Halai', 'medium'),
    ],
  },
  {
    key: 'eng',
    name: 'Engineering craft',
    label: ['Engineering'],
    color: '#36b59e',
    books: [
      book('designing-data-intensive-applications', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'long'),
      book('system-design-interview', 'System Design Interview', 'Alex Xu', 'medium'),
      book('the-c-programming-language', 'The C Programming Language', 'Kernighan & Ritchie', 'medium'),
      book('head-first-java', 'Head First Java', 'Kathy Sierra & Bert Bates', 'long'),
      book('java-the-complete-reference', 'Java: The Complete Reference', 'Herbert Schildt', 'reference'),
      book('the-managers-path', "The Manager's Path", 'Camille Fournier', 'medium'),
    ],
  },
  {
    key: 'biz',
    name: 'Business and technology',
    label: ['Business'],
    color: '#e2774f',
    books: [
      book('zero-to-one', 'Zero to One', 'Peter Thiel', 'short'),
      book('the-hard-thing-about-hard-things', 'The Hard Thing About Hard Things', 'Ben Horowitz', 'medium'),
      book('no-rules-rules', 'No Rules Rules', 'Reed Hastings & Erin Meyer', 'medium'),
      book('steve-jobs', 'Steve Jobs', 'Walter Isaacson', 'long'),
      book('no-filter', 'No Filter', 'Sarah Frier', 'medium'),
      book('like-comment-subscribe', 'Like, Comment, Subscribe', 'Mark Bergen', 'long'),
      book('doglapan', 'Doglapan', 'Ashneer Grover', 'medium'),
      book('the-infinite-game', 'The Infinite Game', 'Simon Sinek', 'medium'),
      book('start-with-why', 'Start With Why', 'Simon Sinek', 'medium'),
      book('work-30', 'Work 3.0', 'Avik Chanda & Siddhartha Bandyopadhyay', 'medium'),
      book('the-maverick-effect', 'The Maverick Effect', 'Harish Mehta', 'medium'),
      book('heavy-metal', 'Heavy Metal', 'Ameer Shahul', 'medium'),
      book('the-great-tech-game', 'The Great Tech Game', 'Anirudh Suri', 'medium'),
      book('ai-for-good', 'AI for Good', 'Josh Tyrangiel', 'medium'),
      book('the-decision-book', 'The Decision Book', 'Krogerus & Tschäppeler', 'dip'),
    ],
  },
  {
    key: 'money',
    name: 'Investing and economics',
    label: ['Investing'],
    color: '#d8b63e',
    books: [
      book('coffee-can-investing', 'Coffee Can Investing', 'Mukherjea, Ranjan & Uniyal', 'short'),
      book('diamonds-in-the-dust', 'Diamonds in the Dust', 'Mukherjea, Ranjan & Desai', 'medium'),
      book('the-unusual-billionaires', 'The Unusual Billionaires', 'Saurabh Mukherjea', 'medium'),
      book('the-victory-project', 'The Victory Project', 'Saurabh Mukherjea & Anupam Gupta', 'medium'),
      book('good-economics-for-hard-times', 'Good Economics for Hard Times', 'Abhijit Banerjee & Esther Duflo', 'long'),
    ],
  },
  {
    key: 'mind',
    name: 'Mind and behaviour',
    label: ['Mind'],
    color: '#c86fb4',
    books: [
      book('thinking-fast-and-slow', 'Thinking, Fast and Slow', 'Daniel Kahneman', 'long'),
      book('fooled-by-randomness', 'Fooled by Randomness', 'Nassim Nicholas Taleb', 'medium'),
      book('the-laws-of-human-nature', 'The Laws of Human Nature', 'Robert Greene', 'long'),
      book('emotional-intelligence', 'Emotional Intelligence', 'Daniel Goleman', 'medium'),
      book('surrounded-by-idiots', 'Surrounded by Idiots', 'Thomas Erikson', 'medium'),
      book('stop-overthinking', 'Stop Overthinking', 'Nick Trenton', 'short'),
      book('the-courage-to-be-disliked', 'The Courage to Be Disliked', 'Ichiro Kishimi & Fumitake Koga', 'medium'),
    ],
  },
  {
    key: 'self',
    name: 'Self-help and success',
    label: ['Self-help'],
    color: '#eaa2a2',
    books: [
      book('think-and-grow-rich', 'Think and Grow Rich', 'Napoleon Hill', 'medium'),
      book('the-power-of-your-subconscious-mind', 'The Power of Your Subconscious Mind', 'Joseph Murphy', 'medium'),
      book('the-code-of-the-extraordinary-mind', 'The Code of the Extraordinary Mind', 'Vishen Lakhiani', 'medium'),
      book('creative-visualization', 'Creative Visualization', '', 'short'),
      book('tools-of-titans', 'Tools of Titans', 'Tim Ferriss', 'dip'),
      book('how-to-fail-at-almost-everything-and-still-win-big', 'How to Fail at Almost Everything and Still Win Big', 'Scott Adams', 'medium'),
      book('the-almanack-of-naval-ravikant', 'The Almanack of Naval Ravikant', 'Eric Jorgenson', 'dip'),
    ],
  },
  {
    key: 'spirit',
    name: 'Spirit and inner work',
    label: ['Spirit'],
    color: '#9ed07a',
    books: [
      book('freedom-from-the-known', 'Freedom from the Known', 'J. Krishnamurti', 'short'),
      book('think-on-these-things', 'Think on These Things', 'J. Krishnamurti', 'medium'),
      book('the-book-of-life', 'The Book of Life', 'J. Krishnamurti', 'dip'),
      book('awareness', 'Awareness', 'Osho', 'medium'),
      book('joy', 'Joy', 'Osho', 'medium'),
      book('love-freedom-aloneness', 'Love, Freedom, Aloneness', 'Osho', 'medium'),
      book('death-an-inside-story', 'Death: An Inside Story', 'Sadhguru', 'long'),
      book('the-science-of-self-realization', 'The Science of Self-Realization', 'A. C. Bhaktivedanta Swami Prabhupada', 'medium'),
      book('the-way-to-love', 'The Way to Love', 'Anthony de Mello', 'dip'),
      book('the-new-human-revolution-vol-26', 'The New Human Revolution, Vol. 26', 'Daisaku Ikeda', 'medium'),
      book('the-modern-monk', 'The Modern Monk', 'Hindol Sengupta', 'medium'),
      book('hindu-rites-and-rituals', 'Hindu Rites and Rituals', 'K. V. Singh', 'reference'),
    ],
  },
  {
    key: 'poet',
    name: 'Poetry and Hindustani writing',
    label: ['Poetry'],
    color: '#b993f2',
    books: [
      book('madhushala', 'मधुशाला (Madhushala)', 'Harivansh Rai Bachchan', 'dip'),
      book('gitanjali', 'Gitanjali', 'Rabindranath Tagore', 'dip'),
      book('best-of-faraz', 'Best of Faraz', 'Ahmed Faraz', 'dip'),
      book('gulon-mein-rang-bhare', 'गुलों में रंग भरे (Gulon Mein Rang Bhare)', 'Faiz Ahmad Faiz', 'dip'),
      book('the-fervor-of-meer', 'The Fervor of Meer', 'Mir Taqi Mir, tr. Swati Sani', 'dip'),
      book('hungama-hai-kyon-barpa', 'हंगामा है क्यों बरपा (Hungama Hai Kyon Barpa)', 'Akbar Allahabadi', 'dip'),
      book('kavyanjali', 'काव्यांजलि (Kavyanjali)', 'Gopaldas Neeraj', 'dip'),
      book('tumhari-auqaat-kya-hai', 'तुम्हारी औक़ात क्या है (Tumhari Auqaat Kya Hai)', 'Piyush Mishra', 'dip'),
      book('main-urdu-hoon', 'मैं उर्दू हूँ (Main Urdu Hoon)', 'Dhirendra Singh Faiyaz', 'dip'),
      book('tumhare-shahar-ka-mausam', 'तुम्हारे शहर का मौसम बड़ा सुहाना लगे', 'Qaiser-ul-Jafri', 'dip'),
    ],
  },
  {
    key: 'fic',
    name: 'Fiction',
    label: ['Fiction'],
    color: '#e85d5d',
    books: [
      book('a-game-of-thrones', 'A Game of Thrones', 'George R. R. Martin', 'long'),
      book('a-clash-of-kings', 'A Clash of Kings', 'George R. R. Martin', 'long'),
      book('a-storm-of-swords-1-steel-and-snow', 'A Storm of Swords 1: Steel and Snow', 'George R. R. Martin', 'long'),
      book('a-storm-of-swords-2-blood-and-gold', 'A Storm of Swords 2: Blood and Gold', 'George R. R. Martin', 'long'),
      book('a-feast-for-crows', 'A Feast for Crows', 'George R. R. Martin', 'long'),
      book('a-dance-with-dragons-1-dreams-and-dust', 'A Dance with Dragons 1: Dreams and Dust', 'George R. R. Martin', 'long'),
      book('a-dance-with-dragons-2-after-the-feast', 'A Dance with Dragons 2: After the Feast', 'George R. R. Martin', 'long'),
      book('the-immortals-of-meluha', 'The Immortals of Meluha', 'Amish', 'medium'),
      book('the-secret-of-the-nagas', 'The Secret of the Nagas', 'Amish', 'medium'),
      book('the-oath-of-the-vayuputras', 'The Oath of the Vayuputras', 'Amish', 'long'),
      book('ram-scion-of-ikshvaku', 'Ram: Scion of Ikshvaku', 'Amish', 'medium'),
      book('the-hidden-hindu', 'The Hidden Hindu', 'Akshat Gupta', 'short'),
      book('nineteen-eighty-four', 'Nineteen Eighty-Four', 'George Orwell', 'medium'),
      book('the-trial', 'The Trial', 'Franz Kafka', 'medium'),
      book('siddhartha', 'Siddhartha', 'Hermann Hesse', 'short'),
      book('the-alchemist', 'The Alchemist', 'Paulo Coelho', 'short'),
      book('eleven-minutes', 'Eleven Minutes', 'Paulo Coelho', 'medium'),
      book('jonathan-livingston-seagull', 'Jonathan Livingston Seagull', 'Richard Bach', 'short'),
      book('i-too-had-a-love-story', 'I Too Had a Love Story', 'Ravinder Singh', 'short'),
      book('the-man-from-the-egg', 'The Man from the Egg', 'Sudha Murty', 'short'),
      book('fragments-of-being-and-other-stories', 'Fragments of Being and Other Stories', 'Naseem Iqtidar Ali, tr. Saleem Kidwai', 'dip'),
      book('premchands-best-stories', "प्रेमचंद की सर्वश्रेष्ठ कहानियाँ (Premchand's best stories)", 'Munshi Premchand', 'dip'),
    ],
  },
  {
    key: 'fam',
    name: 'Family and parenting',
    label: ['Family'],
    color: '#f3c3dc',
    books: [
      book('the-book-you-wish-your-parents-had-read', 'The Book You Wish Your Parents Had Read', 'Philippa Perry', 'medium'),
      book('your-pregnancy-week-by-week', 'Your Pregnancy Week by Week', 'Lesley Regan', 'reference'),
      book('dummy', 'Dummy', 'Matt Coyne', 'medium'),
    ],
  },
  {
    key: 'ref',
    name: 'Reference and games',
    label: ['Reference'],
    color: '#d6d6d6',
    books: [
      book('oxford-advanced-learners-dictionary', "Oxford Advanced Learner's Dictionary", 'Oxford', 'reference'),
      book('david-vs-goliath-chess', 'David vs Goliath Chess', 'Andrew Soltis', 'dip'),
    ],
  },
  {
    key: 'world',
    name: 'Big history and the future',
    label: ['Big', 'history'],
    color: '#5ccbe0',
    books: [
      book('21-lessons-for-the-21st-century', '21 Lessons for the 21st Century', 'Yuval Noah Harari', 'medium'),
      book('homo-deus', 'Homo Deus', 'Yuval Noah Harari', 'long'),
      book('the-earth-transformed', 'The Earth Transformed', 'Peter Frankopan', 'long'),
      book('the-history-of-the-world', 'The History of the World', 'Frank Welsh', 'dip'),
      book('the-lessons-of-history', 'The Lessons of History', 'Will & Ariel Durant', 'short'),
      book('how-the-world-really-works', 'How the World Really Works', 'Vaclav Smil', 'medium'),
      book('the-rational-optimist', 'The Rational Optimist', 'Matt Ridley', 'medium'),
      book('the-uninhabitable-earth', 'The Uninhabitable Earth', 'David Wallace-Wells', 'medium'),
      book('how-to-prevent-the-next-pandemic', 'How to Prevent the Next Pandemic', 'Bill Gates', 'medium'),
      book('the-illustrated-history-of-the-nazis', 'The Illustrated History of the Nazis', 'Paul Roland', 'dip'),
    ],
  },
  {
    key: 'hist',
    name: 'Indian history and civilisation',
    label: ['Indian', 'history'],
    color: '#c99a64',
    books: [
      book('the-great-hindu-civilisation', 'The Great Hindu Civilisation', 'Pavan K. Varma', 'long'),
      book('why-i-am-a-hindu', 'Why I Am a Hindu', 'Shashi Tharoor', 'medium'),
      book('waiting-for-shiva', 'Waiting for Shiva', 'Vikram Sampath', 'long'),
      book('avatars-of-brahma', 'Avatars of Brahma', 'Kaudinya Arpan & Pareekshit Dahal', 'medium'),
      book('rebels-against-the-raj', 'Rebels Against the Raj', 'Ramachandra Guha', 'long'),
      book('makers-of-modern-india', 'Makers of Modern India', 'Ramachandra Guha', 'long'),
      book('lokdev-nehru', 'लोकदेव नेहरू (Lokdev Nehru)', 'Ramdhari Singh Dinkar', 'medium'),
      book('nehrus-first-recruits', "Nehru's First Recruits", 'Kallol Bhattacherjee', 'medium'),
      book('the-man-who-saved-india', 'The Man Who Saved India', 'Hindol Sengupta', 'long'),
    ],
  },
  {
    key: 'india',
    name: 'Modern Indian politics',
    label: ['Indian', 'politics'],
    color: '#ff8a4c',
    books: [
      book('jugalbandi', 'Jugalbandi', 'Vinay Sitapati', 'long'),
      book('the-rise-of-the-bjp', 'The Rise of the BJP', 'Bhupender Yadav & Ila Patnaik', 'medium'),
      book('modis-india', "Modi's India", 'Christophe Jaffrelot', 'long'),
      book('price-of-the-modi-years', 'Price of the Modi Years', 'Aakar Patel', 'long'),
      book('our-hindu-rashtra', 'Our Hindu Rashtra', 'Aakar Patel', 'medium'),
      book('hindus-in-hindu-rashtra', 'Hindus in Hindu Rashtra', 'Anand Ranganathan', 'medium'),
      book('the-crooked-timber-of-new-india', 'The Crooked Timber of New India', 'Parakala Prabhakar', 'medium'),
      book('india-unmade', 'India Unmade', 'Yashwant Sinha with Aditya Sinha', 'medium'),
      book('relentless', 'Relentless', 'Yashwant Sinha', 'long'),
      book('atal-bihari-vajpayee', 'Atal Bihari Vajpayee', 'Sagarika Ghose', 'long'),
      book('democrats-and-dissenters', 'Democrats and Dissenters', 'Ramachandra Guha', 'dip'),
      book('indias-experiment-with-democracy', "India's Experiment with Democracy", 'S. Y. Quraishi', 'medium'),
      book('the-verdict', 'The Verdict', 'Prannoy Roy & Dorab Sopariwala', 'medium'),
      book('when-crime-pays', 'When Crime Pays', 'Milan Vaishnav', 'medium'),
      book('the-art-of-conjuring-alternate-realities', 'The Art of Conjuring Alternate Realities', 'Shivam Shankar Singh & Anand Venkatanarayanan', 'medium'),
      book('indias-tipping-point', "India's Tipping Point", 'S. Narendra', 'medium'),
      book('the-india-way', 'The India Way', 'S. Jaishankar', 'medium'),
      book('the-kashmir-conundrum', 'The Kashmir Conundrum', 'Gen. N. C. Vij', 'medium'),
      book('bombay-after-ayodhya', 'Bombay After Ayodhya', 'Jyoti Punwani', 'medium'),
    ],
  },
  {
    key: 'law',
    name: 'Law and the Constitution',
    label: ['Law'],
    color: '#9fb2bf',
    books: [
      book('you-must-know-your-constitution', 'You Must Know Your Constitution', 'Fali S. Nariman', 'medium'),
      book('a-constitution-to-keep', 'A Constitution to Keep', 'Rohan J. Alva', 'medium'),
      book('fifteen-judgments', 'Fifteen Judgments', 'Saurabh Kirpal', 'medium'),
    ],
  },
  {
    key: 'spy',
    name: 'Spies, soldiers and crime',
    label: ['Spies', '& crime'],
    color: '#a9bcd0',
    books: [
      book('the-billion-dollar-spy', 'The Billion Dollar Spy', 'David E. Hoffman', 'medium'),
      book('spy-stories', 'Spy Stories', 'Adrian Levy & Cathy Scott-Clark', 'long'),
      book('raw-a-history-of-indias-covert-operations', "RAW: A History of India's Covert Operations", 'Yatish Yadav', 'medium'),
      book('undercover', 'Undercover', 'Ashish Khetan', 'medium'),
      book('the-khalistan-conspiracy', 'The Khalistan Conspiracy', 'G. B. S. Sidhu', 'medium'),
      book('indias-biggest-cover-up', "India's Biggest Cover-up", 'Anuj Dhar', 'long'),
      book('kitne-ghazi-aaye-kitne-ghazi-gaye', 'Kitne Ghazi Aaye Kitne Ghazi Gaye', 'Lt Gen K. J. S. Dhillon', 'long'),
      book('as-far-as-the-saffron-fields', 'As Far as the Saffron Fields', 'Danesh Rana', 'medium'),
      book('the-counterfeiter', 'The Counterfeiter', 'Bhaswar Mukherjee', 'medium'),
    ],
  },
];

// Books in an order where each one makes the next easier.
export const paths = [
  {
    name: 'The universe, small to big',
    about: "Start with Rovelli's 80 pages and end with Feynman's own lectures.",
    books: [
      'seven-brief-lessons-on-physics',
      'the-theory-of-everything',
      'a-brief-history-of-time',
      'reality-is-not-what-it-seems',
      'the-zoomable-universe',
      'surely-youre-joking-mr-feynman',
      'the-feynman-lectures-on-physics-vols-1-3',
    ],
  },
  {
    name: 'The machine under the code',
    about: 'From logic gates up to distributed systems. The textbooks are for picking chapters, not reading cover to cover.',
    books: [
      'digital-logic-and-computer-design',
      'computer-system-architecture',
      'the-c-programming-language',
      'computer-organization-and-architecture',
      'designing-data-intensive-applications',
      'system-design-interview',
    ],
  },
  {
    name: 'Why people do what they do',
    about: "Begin with the short, practical ones, then Kahneman, then Greene's long book.",
    books: [
      'stop-overthinking',
      'the-courage-to-be-disliked',
      'thinking-fast-and-slow',
      'fooled-by-randomness',
      'emotional-intelligence',
      'the-laws-of-human-nature',
    ],
  },
  {
    name: 'Inner work: stories first, then silence',
    about: 'Two short novels prepare you for Krishnamurti. The Book of Life is one page a day.',
    books: [
      'jonathan-livingston-seagull',
      'siddhartha',
      'the-way-to-love',
      'freedom-from-the-known',
      'think-on-these-things',
      'the-book-of-life',
    ],
  },
  {
    name: 'Builders and how they lead',
    about: 'From founder thinking to the daily work of leading engineers.',
    books: [
      'zero-to-one',
      'steve-jobs',
      'the-hard-thing-about-hard-things',
      'no-rules-rules',
      'the-managers-path',
      'the-infinite-game',
    ],
  },
  {
    name: 'How India votes and governs',
    about: 'How the institutions work, before the arguments about who runs them.',
    books: [
      'makers-of-modern-india',
      'indias-experiment-with-democracy',
      'the-verdict',
      'when-crime-pays',
      'jugalbandi',
      'you-must-know-your-constitution',
      'fifteen-judgments',
    ],
  },
  {
    name: 'Spies and shadows',
    about: "Page-turners, for evenings when you're too tired for anything else.",
    books: [
      'the-billion-dollar-spy',
      'raw-a-history-of-indias-covert-operations',
      'spy-stories',
      'undercover',
      'the-khalistan-conspiracy',
      'the-counterfeiter',
    ],
  },
  {
    name: 'Big history, then the future',
    about: "From the Durants' 100 pages to AI.",
    books: [
      'the-lessons-of-history',
      'the-earth-transformed',
      'how-the-world-really-works',
      'the-rational-optimist',
      'the-uninhabitable-earth',
      'homo-deus',
      '21-lessons-for-the-21st-century',
      'ai-for-good',
    ],
  },
  {
    name: 'Money, the Indian way',
    about: "Mukherjea's books in order, then the economists.",
    books: [
      'coffee-can-investing',
      'diamonds-in-the-dust',
      'the-unusual-billionaires',
      'the-victory-project',
      'good-economics-for-hard-times',
    ],
  },
  {
    name: 'Finish Westeros',
    about: 'Publication order. The split volumes count as one book each.',
    books: [
      'a-game-of-thrones',
      'a-clash-of-kings',
      'a-storm-of-swords-1-steel-and-snow',
      'a-storm-of-swords-2-blood-and-gold',
      'a-feast-for-crows',
      'a-dance-with-dragons-1-dreams-and-dust',
      'a-dance-with-dragons-2-after-the-feast',
    ],
  },
  {
    name: 'Shiva Trilogy, then Ram',
    about: 'The Shiva books are complete. Ram starts a new series.',
    books: [
      'the-immortals-of-meluha',
      'the-secret-of-the-nagas',
      'the-oath-of-the-vayuputras',
      'ram-scion-of-ikshvaku',
    ],
  },
];

// What a reader might feel like, and books that fit: [book, why].
export const moods: { name: string; books: [string, string][] }[] = [
  {
    name: 'Something short',
    books: [
      ['seven-brief-lessons-on-physics', 'Seven small chapters on the biggest ideas in physics. You could finish it in an evening.'],
      ['the-lessons-of-history', 'Two historians spent decades on a huge history of the world, then boiled it down to 100 pages.'],
      ['jonathan-livingston-seagull', "A seagull who'd rather fly well than fight over food. It takes about an hour."],
      ['siddhartha', 'A man leaves home to find peace, and tries nearly every way of living first.'],
      ['the-alchemist', 'A shepherd boy crosses the desert to look for treasure near the pyramids.'],
      ['freedom-from-the-known', 'Krishnamurti asks you to stop following anyone, and that includes Krishnamurti.'],
      ['coffee-can-investing', 'Buy good companies, then leave them alone for ten years.'],
    ],
  },
  {
    name: 'A good story',
    books: [
      ['a-game-of-thrones', 'There are seven volumes of this on the shelf. Clear your calendar.'],
      ['the-immortals-of-meluha', 'Shiva as a man, before anyone called him a god. Two more books follow.'],
      ['nineteen-eighty-four', 'A man starts a diary in a country where that can get you killed.'],
      ['the-trial', 'Josef K. is arrested one morning, and nobody will tell him why.'],
      ['the-hidden-hindu', 'A captured holy man remembers far more than one lifetime.'],
      ['i-too-had-a-love-story', "Two people meet on a matrimonial site. It's based on the author's own life."],
    ],
  },
  {
    name: 'A page before bed',
    books: [
      ['the-book-of-life', 'One short reading for every day of the year.'],
      ['gitanjali', 'Song offerings by Tagore. One is enough for a night.'],
      ['madhushala', "Four-line verses about wine that aren't really about wine."],
      ['gulon-mein-rang-bhare', 'Faiz. Read one slowly, then read it again.'],
      ['the-way-to-love', "Anthony de Mello's last meditations, a few pages each."],
      ['the-fervor-of-meer', 'Urdu verse from the 1700s, in translation.'],
    ],
  },
  {
    name: 'An argument',
    books: [
      ['the-rational-optimist', 'Says life keeps getting better. Read The Uninhabitable Earth next and see who wins.'],
      ['the-uninhabitable-earth', 'The worst that climate change could do. The Rational Optimist, on the same shelf, would disagree.'],
      ['our-hindu-rashtra', 'One side of the argument about Hindu nationalism. Hindus in Hindu Rashtra is the other.'],
      ['modis-india', "A scholar's critical account. The Rise of the BJP tells it from inside the party."],
      ['no-rules-rules', 'No holiday policy and no expense approvals. Would you want to work there?'],
      ['homo-deus', 'Harari thinks data could end up knowing you better than you know yourself.'],
    ],
  },
  {
    name: 'Something tense',
    books: [
      ['the-billion-dollar-spy', 'A Soviet engineer passes secrets to the CIA in Cold War Moscow. All of it happened.'],
      ['undercover', 'A reporter, a hidden camera, and the people who talked to him.'],
      ['spy-stories', "India's and Pakistan's spy agencies, from people who worked inside them."],
      ['the-counterfeiter', 'The Telgi scam: fake stamp paper, sold all over India.'],
      ['as-far-as-the-saffron-fields', 'A police officer retraces the Pulwama attack.'],
      ['the-khalistan-conspiracy', 'A former R&AW officer on the years around 1984.'],
    ],
  },
  {
    name: 'Something light',
    books: [
      ['surely-youre-joking-mr-feynman', 'A physicist picks locks at Los Alamos for fun.'],
      ['dummy', "A new father who has no idea what he's doing."],
      ['how-to-fail-at-almost-everything-and-still-win-big', 'The man who drew Dilbert, on everything that went wrong first.'],
      ['this-book-will-blow-your-mind', 'Strange questions from New Scientist. Open it anywhere.'],
    ],
  },
  {
    name: 'Something hard',
    books: [
      ['thinking-fast-and-slow', "It'll catch you making the mistakes it describes."],
      ['reality-is-not-what-it-seems', 'Space itself might come in grains. Rovelli explains how.'],
      ['designing-data-intensive-applications', 'How databases work, and all the ways they can fail you.'],
      ['the-c-programming-language', 'Under 300 pages. The exercises are where you learn it.'],
      ['the-big-bang-of-numbers', 'Builds numbers out of nothing, then a universe out of numbers.'],
      ['a-course-of-pure-mathematics', "Hardy's textbook from 1908. He proves everything."],
      ['the-feynman-lectures-on-physics-vols-1-3', 'What Feynman taught first and second year students at Caltech.'],
    ],
  },
];

// My own line about a book, by its id. It shows wherever the book is opened, and puts a ribbon in it on the shelf.
export const notes: Record<string, string> = {};

// Books that look at the same subject from different sides: [one, other, why].
export const opposing: [string, string, string][] = [
  ['our-hindu-rashtra', 'hindus-in-hindu-rashtra', 'Two books about Hindu nationalism and Indian secularism, from opposite directions'],
  ['modis-india', 'the-rise-of-the-bjp', 'A scholar on the outside and a party insider on the same political rise'],
  ['why-i-am-a-hindu', 'the-great-hindu-civilisation', 'Two accounts of what Hinduism is'],
  ['the-crooked-timber-of-new-india', 'indias-tipping-point', "Inside Narasimha Rao's office in the reform years, and an economist's critique of today's government"],
  ['the-rational-optimist', 'the-uninhabitable-earth', 'An optimist and an alarmist on where the planet is headed'],
  ['no-rules-rules', 'the-managers-path', "Netflix's no-rules culture next to the practical manual for managing engineers"],
];

// Ideas that carry over from one book to another: [one, other, why].
const ideas: [string, string, string][] = [
  ['a-first-course-in-probability', 'fooled-by-randomness', 'The maths of luck, then the story of how luck fools people'],
  ['linear-algebra-and-its-applications', 'quantum-computing', 'Linear algebra is the language qubits are written in'],
  ['the-feynman-lectures-on-physics-vols-1-3', 'quantum-computing', 'Feynman was among the first to propose quantum computers, and volume 3 explains the physics behind them'],
  ['the-big-bang-of-numbers', 'discrete-mathematics-and-its-applications', 'Numbers built from scratch, then built into proofs'],
  ['mathematics-inside-out', 'a-course-of-pure-mathematics', 'Two ways into pure maths, one gentle and one rigorous'],
  ['digital-logic-and-computer-design', 'the-c-programming-language', 'Logic gates, then the language that sits closest to them'],
  ['thinking-fast-and-slow', 'the-decision-book', 'Know your biases, then use a framework to work around them'],
  ['thinking-fast-and-slow', 'david-vs-goliath-chess', 'Fast and slow thinking at the chessboard'],
  ['fooled-by-randomness', 'coffee-can-investing', 'Was it skill or luck? The question behind patient investing'],
  ['fooled-by-randomness', 'the-unusual-billionaires', 'Survivorship bias next to a study of companies that kept winning'],
  ['good-economics-for-hard-times', 'the-rational-optimist', 'Two views on trade, growth and who it helps'],
  ['good-economics-for-hard-times', 'premchands-best-stories', "Rural poverty measured by economists and told in Premchand's stories"],
  ['the-crooked-timber-of-new-india', 'good-economics-for-hard-times', 'Policy-making in India seen by a policymaker and by economists'],
  ['how-the-world-really-works', 'the-uninhabitable-earth', "The energy we can't easily replace, and the climate cost of using it"],
  ['the-earth-transformed', 'the-uninhabitable-earth', 'Climate across all of human history, then its future'],
  ['how-to-prevent-the-next-pandemic', 'the-song-of-the-cell', 'Pandemics start at the level of the cell'],
  ['why-we-sleep', 'the-song-of-the-cell', "The body at night, and the body's smallest unit"],
  ['homo-deus', 'ai-for-good', "Harari's warning about data and AI next to a hopeful take on AI"],
  ['21-lessons-for-the-21st-century', 'ai-for-good', 'Lessons for the AI century next to what AI can do well'],
  ['nineteen-eighty-four', 'the-art-of-conjuring-alternate-realities', 'Manufactured truth in fiction and in Indian politics today'],
  ['nineteen-eighty-four', 'homo-deus', 'Big Brother as fiction, then data surveillance as a forecast'],
  ['nineteen-eighty-four', 'the-illustrated-history-of-the-nazis', 'Totalitarianism imagined and as it actually happened'],
  ['the-trial', 'fifteen-judgments', "Kafka's nightmare court, then fifteen real Indian judgments"],
  ['surely-youre-joking-mr-feynman', 'steve-jobs', 'Two restless, curious minds who broke the rules'],
  ['no-filter', 'like-comment-subscribe', 'Inside Instagram and inside YouTube: the platforms that ate attention'],
  ['the-great-tech-game', 'the-india-way', "Technology as foreign policy, and India's place in it"],
  ['the-maverick-effect', 'the-great-tech-game', 'The Indian IT story and the global tech race it entered'],
  ['the-managers-path', 'surrounded-by-idiots', 'Managing people, then a field guide to their personalities'],
  ['the-managers-path', 'emotional-intelligence', 'Managing engineers, and understanding how people feel'],
  ['the-courage-to-be-disliked', 'the-way-to-love', "Freedom from needing others' approval, in Adlerian and Christian-mystic terms"],
  ['stop-overthinking', 'awareness', 'Stop the mental loop by watching it'],
  ['the-power-of-your-subconscious-mind', 'think-and-grow-rich', 'The New Thought idea that belief shapes outcomes'],
  ['creative-visualization', 'the-power-of-your-subconscious-mind', 'Imagination as a tool, from the same tradition'],
  ['the-almanack-of-naval-ravikant', 'zero-to-one', 'Two Silicon Valley investors on building something of your own'],
  ['the-almanack-of-naval-ravikant', 'freedom-from-the-known', "Naval often recommends Krishnamurti's books"],
  ['tools-of-titans', 'how-to-fail-at-almost-everything-and-still-win-big', 'Habits and systems instead of goals'],
  ['the-victory-project', 'tools-of-titans', 'How people at the top of their field work'],
  ['death-an-inside-story', 'hindu-rites-and-rituals', 'Death as experience, and the rituals around it'],
  ['the-great-hindu-civilisation', 'hindu-rites-and-rituals', 'The civilisation and the rituals it produced'],
  ['the-immortals-of-meluha', 'waiting-for-shiva', "Shiva as myth, and the history of Shiva's temple in Kashi"],
  ['the-man-from-the-egg', 'the-secret-of-the-nagas', 'Trimurti myths retold simply and as an epic'],
  ['atal-bihari-vajpayee', 'jugalbandi', 'Vajpayee alone, then Vajpayee with Advani'],
  ['price-of-the-modi-years', 'modis-india', 'Two critical accounts of the same decade'],
  ['lokdev-nehru', 'nehrus-first-recruits', 'Dinkar on Nehru, then the diplomats Nehru recruited'],
  ['the-man-who-saved-india', 'nehrus-first-recruits', 'Two founders of the Indian state'],
  ['indias-biggest-cover-up', 'rebels-against-the-raj', "Netaji and the freedom movement's unresolved questions"],
  ['when-crime-pays', 'undercover', 'Criminals in politics, studied by an academic and investigated by a journalist'],
  ['the-counterfeiter', 'when-crime-pays', 'The Telgi stamp scam as a case study of crime and the state'],
  ['spy-stories', 'raw-a-history-of-indias-covert-operations', 'Indian and Pakistani intelligence agencies from both sides'],
  ['the-kashmir-conundrum', 'kitne-ghazi-aaye-kitne-ghazi-gaye', "Kashmir from the army's point of view"],
  ['kitne-ghazi-aaye-kitne-ghazi-gaye', 'as-far-as-the-saffron-fields', "The Pulwama attack, from the army's corps commander and from a police officer"],
  ['the-hard-thing-about-hard-things', 'doglapan', 'What founders go through when things go wrong'],
  ['the-laws-of-human-nature', 'surrounded-by-idiots', 'Reading people at work'],
  ['think-on-these-things', 'the-book-you-wish-your-parents-had-read', 'Krishnamurti on education next to Perry on parenting'],
  ['dummy', 'the-book-you-wish-your-parents-had-read', 'Becoming a parent, told funny and told wise'],
  ['gitanjali', 'the-book-of-life', 'Devotional verse and daily meditations'],
  ['madhushala', 'gulon-mein-rang-bhare', 'Hindi and Urdu poetry of wine, longing and revolt'],
  ['the-fervor-of-meer', 'main-urdu-hoon', "Meer's Urdu and a book in Urdu's own voice"],
  ['fragments-of-being-and-other-stories', 'the-fervor-of-meer', 'Urdu stories and Urdu verse in translation'],
  ['siddhartha', 'freedom-from-the-known', 'A seeker who leaves every teacher, and a teacher who says to leave teachers'],
  ['the-alchemist', 'jonathan-livingston-seagull', 'Two fables about following your own path'],
  ['eleven-minutes', 'i-too-had-a-love-story', 'Two love stories told very differently'],
  ['the-new-human-revolution-vol-26', 'the-modern-monk', 'Living spiritual movements, Buddhist and Vedantic'],
  ['the-history-of-the-world', 'the-lessons-of-history', 'A full history, then what history teaches'],
  ['this-book-will-blow-your-mind', 'the-zoomable-universe', 'Big ideas in bite-size pieces, then the universe at every scale'],
  ['a-constitution-to-keep', 'you-must-know-your-constitution', 'Two guides to the same Constitution'],
  ['the-verdict', 'thinking-fast-and-slow', 'How India votes, and how anyone decides'],
  ['system-design-interview', 'the-managers-path', 'Designing systems and leading the people who build them'],
];

// Authors with more than one book here, as their name appears in every one of them.
const repeatAuthors = [
  'Hawking', 'Rovelli', 'Feynman', 'Mano', 'Krishnamurti', 'Osho', 'R. R. Martin', 'Amish', 'Coelho', 'Sinek',
  'Mukherjea', 'Guha', 'Harari', 'Aakar Patel', 'Yashwant Sinha', 'Hindol Sengupta',
];

export const books = sections.flatMap((section) => section.books.map((b) => ({ ...b, section })));
export type ShelvedBook = (typeof books)[number];
export const bookById = new Map(books.map((b) => [b.id, b]));

for (const id of [...moods.flatMap((mood) => mood.books.map(([book]) => book)), ...Object.keys(notes)]) {
  if (!bookById.has(id)) throw new Error(`Library: no book with the id "${id}"`);
}

function buildLinks(): Link[] {
  const links = new Map<string, Link>();
  // The first reason given for a pair of books is the one that's kept.
  const add = (from: string, to: string, kind: LinkKind, why: string) => {
    for (const id of [from, to]) if (!bookById.has(id)) throw new Error(`Library: no book with the id "${id}"`);
    const key = [from, to].sort().join('|');
    if (!links.has(key)) links.set(key, { from, to, kind, why });
  };

  opposing.forEach(([a, b, why]) => add(a, b, 'opposing', why));
  ideas.forEach(([a, b, why]) => add(a, b, 'idea', why));
  paths.forEach((path) => path.books.slice(1).forEach((id, i) => add(path.books[i], id, 'path', path.name)));
  repeatAuthors.forEach((name) => {
    const theirs = books.filter((b) => b.author.includes(name));
    theirs.forEach((a, i) => theirs.slice(i + 1).forEach((b) => add(a.id, b.id, 'author', '')));
  });
  return [...links.values()];
}

export const links = buildLinks();

const RADIUS: Record<Length, number> = { short: 5, dip: 5.5, medium: 6.5, long: 8.5, reference: 9 };

/** The sections as the mind map wants them. */
export const mapSections = sections.map((section) => ({
  ...section,
  items: section.books.map(({ id, title, length }) => ({ id, title, radius: RADIUS[length] })),
}));
