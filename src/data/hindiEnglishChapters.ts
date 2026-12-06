import { ChapterData, UnitInfo } from '../types/biology';

/* ============================================================================
   BIHAR BOARD CLASS 12 ENGLISH (Rainbow Part-II + Story of English + Grammar · 100 Marks)
   ============================================================================ */
export const ENGLISH_UNITS: UnitInfo[] = [
  {
    id: 'eng-u1',
    roman: 'Section I',
    titleHindi: 'Prose (Rainbow Part-II)',
    titleEnglish: 'Prose — Ch 1 to 11',
    bsebWeightage: '35 अंक',
    chapterIds: [1, 2, 3],
  },
  {
    id: 'eng-u2',
    roman: 'Section II',
    titleHindi: 'Poetry (Rainbow Part-II)',
    titleEnglish: 'Poetry — Ch 1 to 10',
    bsebWeightage: '30 अंक',
    chapterIds: [4, 5],
  },
  {
    id: 'eng-u3',
    roman: 'Section III',
    titleHindi: 'Story of English & Grammar',
    titleEnglish: 'Grammar, Essay & Story of English',
    bsebWeightage: '35 अंक',
    chapterIds: [6],
  },
];

export const ENGLISH_CHAPTERS: ChapterData[] = [
  {
    id: 1,
    unitId: 'eng-u1',
    unitLabel: 'Prose Part-1 (Ch 1–4 — Rainbow Part-II)',
    titleHindi: 'Indian Civilization, Bharat is My Home, A Pinch of Snuff & I Have a Dream',
    titleEnglish: 'Prose Chapters 1–4 Summary & Writers',
    bsebMarksRange: '12 अंक',
    overview:
      'Rainbow Part-II के पहले 4 सबसे ज्यादा पूछे जाने वाले Prose अध्याय — Mahatma Gandhi, Dr. Zakir Husain, Manohar Malgaonkar (Nanukaka) और Martin Luther King Jr. (सरल हिंदी व्याख्या + English board keywords सहित)।',
    keyPointGroups: [
      {
        heading: '1. Four High-Yield Prose Chapters (Hindi + English Keywords)',
        points: [
          'Ch 1 — Indian Civilization and Culture (Mahatma Gandhi): भारतीय सभ्यता नैतिकता (Morality) पर आधारित है जबकि पश्चिमी सभ्यता भौतिकवाद (Materialism) पर। “Mind is a restless bird — the more it gets, the more it wants.”',
          'Ch 2 — Bharat is My Home (Dr. Zakir Husain): 1967 में राष्ट्रपति शपथ भाषण; “The whole of Bharat is my home and its people are my family.” Education is the prime instrument of national purpose.',
          'Ch 3 — A Pinch of Snuff (Manohar Malgaonkar): हास्य कहानी; Nanukaka (मामाजी) अपनी चतुराई से सोहनलाल व वेलफेयर मिनिस्टर से आसानी से मिल लेते हैं।',
          'Ch 4 — I Have a Dream (Martin Luther King Jr.): 28 August 1963 को Lincoln Memorial (Washington DC) में भाषण — रंगभेद के विरुद्ध Negro समुदाय की स्वतंत्रता का सपना (1964 Nobel Peace Prize)।',
        ],
      },
    ],
    definitions: [
      { term: 'Civilization (सभ्यता)', englishTerm: 'Gandhi’s Definition', definition: '“Civilization is that mode of conduct which points out to man the path of duty.”' },
      { term: 'Emancipation Proclamation', englishTerm: '1863 Decree', definition: 'अमेरिकी राष्ट्रपति Abraham Lincoln द्वारा दास प्रथा मुक्ति की घोषणा (I Have a Dream में उल्लेख)।' },
    ],
    table: {
      title: 'Match the Following Master Table (BSEB 5 Marks Guaranteed)',
      headers: ['Chapter Name', 'Author', 'Type / Origin', 'Key Fact'],
      rows: [
        ['Indian Civilization and Culture', 'Mahatma Gandhi', 'Essay (India)', 'My Experiments with Truth'],
        ['Bharat is My Home', 'Dr. Zakir Husain', 'Speech (1967)', '3rd President of India'],
        ['A Pinch of Snuff', 'Manohar Malgaonkar', 'Short Story', 'Character: Nanukaka'],
        ['I Have a Dream', 'Martin Luther King Jr.', 'Speech (1963)', 'Nobel Peace Prize (1964)'],
      ],
    },
    importantFacts: [
      'बिहार बोर्ड में लेखक व पाठ मिलान (Match List-A with List-B) से हर साल सीधे 10 अंक (5 Prose + 5 Poetry) आते हैं।',
    ],
    diagram: {
      title: 'Prose Part-1 Writer & Theme Map',
      subtitle: 'Gandhi · Zakir Husain · Malgaonkar · Martin Luther King Jr.',
      caption: 'Figure 1.1: Rainbow Part-II Prose Chapters 1–4 Quick Recall Map',
      labels: [
        { id: 'A', label: 'Nanukaka', detail: 'Witty uncle in A Pinch of Snuff' },
        { id: 'B', label: '28 Aug 1963', detail: 'I Have a Dream Speech Date' },
      ],
    },
    mcqs: [
      {
        id: 'eng1-m1',
        year: 'BSEB 2018, 2020, 2022, 2025',
        question: '“Mind is a restless bird; the more it gets, the more it wants” — This line is taken from:',
        options: ['Bharat is My Home', 'Indian Civilization and Culture', 'A Pinch of Snuff', 'I Have a Dream'],
        correctIndex: 1,
        explanation: 'Mahatma Gandhi wrote this famous line in Indian Civilization and Culture.',
      },
      {
        id: 'eng1-m2',
        year: 'BSEB 2019, 2021, 2024, 2026',
        question: 'Dr. Zakir Husain took the oath as the President of India in:',
        options: ['1947', '1950', '1967', '1969'],
        correctIndex: 2,
        explanation: 'Dr. Zakir Husain became the President of India in 1967 and delivered the speech “Bharat is My Home”.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng1-s1',
        year: 'BSEB 2019, 2022, 2024',
        marks: 2,
        question: 'How is Indian civilization different from European (Western) civilization according to Gandhiji?',
        answerPoints: [
          'Indian civilization elevates moral being and believes in God, whereas Western civilization propagates materialism and immorality.',
          'Simple living and high thinking is the motto of Indian civilization.',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng1-l1',
        year: 'BSEB 2018, 2021, 2025',
        marks: 5,
        question: 'Write a summary of “Indian Civilization and Culture” OR “Bharat is My Home”.',
        answerPoints: [
          'Introduction of author and chapter type.',
          'Core theme: Moral foundation of Indian culture / Dr. Zakir Husain’s pledge of selfless service and education as national pillar.',
          'Concluding takeaway message.',
        ],
      },
    ],
  },
  {
    id: 2,
    unitId: 'eng-u1',
    unitLabel: 'Prose Part-2 (Ch 5–8 — Rainbow Part-II)',
    titleHindi: 'Ideas That Have Helped Mankind, The Artist, A Child is Born & How Free is the Press',
    titleEnglish: 'Prose Chapters 5–8 Summary & Writers',
    bsebMarksRange: '12 अंक',
    overview:
      'Bertrand Russell, Shiga Naoya (Seibei और लौकी/Gourd की कहानी), Germaine Greer (पारंपरिक प्रसव संस्कृति) और Dorothy L. Sayers (प्रेस की स्वतंत्रता)।',
    keyPointGroups: [
      {
        heading: '1. Prose Chapters 5–8 Key Points',
        points: [
          'Ch 5 — Ideas That Have Helped Mankind (Bertrand Russell — 1950 Nobel Prize): आग (Fire) का आविष्कार, कृषि, भाषा व लेखन कला ने मानव को सभ्य बनाया।',
          'Ch 6 — The Artist (Shiga Naoya — Japan): 12 वर्षीय जापानी बालक Seibei को लौकी (Gourds) इकट्ठा कर चमकाने का शौक था; शिक्षक ने छीनकर चपरासी को दे दी जो बाद में 600 येन में बिकी।',
          'Ch 7 — A Child is Born (Germaine Greer — Australia): पारंपरिक समाजों (जैसे बांग्लादेश का ‘रुपठोका’) में गर्भवती महिला को पूरे परिवार का स्नेह मिलता है।',
          'Ch 8 — How Free is the Press (Dorothy L. Sayers): प्रेस की स्वतंत्रता को नियंत्रित करने वाले दो प्रमुख कारक — विज्ञापनदाता (Advertisers) और समाचार-पत्र के मालिक (Proprietors)।',
        ],
      },
    ],
    definitions: [
      { term: 'Rupthoka', englishTerm: 'Bangladeshi Fairy Tales', definition: 'बांग्लादेश में बच्चों को परिवार की महिलाओं द्वारा सुनाई जाने वाली लोककथाएँ (A Child is Born)।' },
    ],
    table: {
      title: 'Prose Chapters 5–8 Quick Reference Table',
      headers: ['Chapter', 'Author', 'Nationality', 'Key Character / Concept'],
      rows: [
        ['Ideas That Have Helped Mankind', 'Bertrand Russell', 'British', 'Fire, Language, Morality'],
        ['The Artist', 'Shiga Naoya', 'Japanese', 'Seibei (12 yrs), Gourds'],
        ['A Child is Born', 'Germaine Greer', 'Australian', 'Traditional childbirth'],
        ['How Free is the Press', 'Dorothy L. Sayers', 'British', 'Advertisers & Proprietors'],
      ],
    },
    importantFacts: [
      'Seibei lived in a harbour town and bought a 5-inch gourd for 10 sen, which the curio-dealer later sold to a wealthy collector for 600 yen.',
    ],
    diagram: {
      title: 'Prose Chapters 5–8 Theme Map',
      subtitle: 'Russell · Shiga Naoya · Germaine Greer · Dorothy L. Sayers',
      caption: 'Figure 2.1: Prose Chapters 5–8 Writers & Board Questions Guide',
      labels: [
        { id: 'A', label: 'Seibei (The Artist)', detail: 'Talent crushed by rigid adults' },
        { id: 'B', label: 'Press Control', detail: 'Advertisers + Proprietors' },
      ],
    },
    mcqs: [
      {
        id: 'eng2-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: 'Seibei was a twelve-year-old ______ boy who was passionately interested in ______:',
        options: ['Chinese, toys', 'Japanese, gourds', 'Indian, painting', 'Russian, stamps'],
        correctIndex: 1,
        explanation: 'In Shiga Naoya’s “The Artist”, Seibei is a 12-year-old Japanese boy passionate about collecting gourds.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng2-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'What are the two chief factors that control the editorial policy of a popular daily?',
        answerPoints: [
          'First, the interest of the advertisers who provide revenue; second, the wealth and personal policy of the newspaper’s proprietor.',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng2-l1',
        year: 'BSEB 2019, 2023',
        marks: 5,
        question: 'Write a summary of “The Artist” by Shiga Naoya.',
        answerPoints: [
          'Seibei’s passion for gourds, his teacher confiscating the 5-inch gourd in ethics class, his father smashing his collection, and the irony of the gourd selling for 600 yen.',
        ],
      },
    ],
  },
  {
    id: 3,
    unitId: 'eng-u1',
    unitLabel: 'Prose Part-3 (Ch 9–11 — Rainbow Part-II)',
    titleHindi: 'The Earth, India Through a Traveller’s Eyes & A Marriage Proposal',
    titleEnglish: 'Prose Chapters 9–11 Summary & Writers',
    bsebMarksRange: '11 अंक',
    overview:
      'H. E. Bates (The Earth — Johnson और Benjy की कहानी), Pearl S. Buck (भारतीय गाँवों व संस्कृति का अनुभव) तथा Anton Chekhov (A Marriage Proposal — Lomov, Natalia, Chubukov)।',
    keyPointGroups: [
      {
        heading: '1. Prose Chapters 9–11 Key Points',
        points: [
          'Ch 9 — The Earth (H. E. Bates): गरीब किसान Johnson का सीधा-सादा बेटा Benjy मुर्गीपालन से अमीर बन जाता है, Florence से विवाह करता है और अंत में अपने माता-पिता को ही घर से निकाल देता है।',
          'Ch 10 — India Through a Traveller’s Eyes (Pearl S. Buck — American, 1938 Nobel Prize): लेखिका ने भारतीय किसानों की सादगी, धर्मप्राणता और गांधी के नेतृत्व की भूरि-भूरि प्रशंसा की।',
          'Ch 11 — A Marriage Proposal (Anton Chekhov — Russian One-Act Comedy): 35 वर्षीय जमींदार Lomov पड़ोसी Chubukov की बेटी Natalia (25 वर्ष) से विवाह प्रस्ताव करने आता है, पर Ox Meadows (जमीन) व कुत्तों (Guess vs Leap) पर झगड़ पड़ते हैं।',
        ],
      },
    ],
    definitions: [
      { term: 'Ox Meadows', englishTerm: 'Disputed Land', definition: 'Lomov और Natalia के बीच विवादित घास का मैदान (A Marriage Proposal)।' },
    ],
    table: {
      title: 'Prose Chapters 9–11 Quick Reference',
      headers: ['Chapter', 'Author', 'Genre', 'Main Characters'],
      rows: [
        ['The Earth', 'H. E. Bates', 'Short Story', 'Johnson, Benjy, Florence'],
        ['India Through a Traveller’s Eyes', 'Pearl S. Buck', 'Travelogue', 'Indian Villages & Culture'],
        ['A Marriage Proposal', 'Anton Chekhov', 'One-Act Comedy', 'Lomov, Natalia, Chubukov'],
      ],
    },
    importantFacts: [
      'Benjy left school at the age of 14 and had forty or fifty hens; he married Florence against his parents’ wishes.',
    ],
    diagram: {
      title: 'Prose Chapters 9–11 Story Map',
      subtitle: 'Benjy (The Earth) · Pearl S. Buck · Chekhov Comedy',
      caption: 'Figure 3.1: Prose Chapters 9–11 Characters & Themes',
      labels: [
        { id: 'A', label: 'Benjy', detail: 'Simple-minded son turns selfish' },
        { id: 'B', label: 'Lomov & Natalia', detail: 'Quarrel over Ox Meadows & Dogs' },
      ],
    },
    mcqs: [
      {
        id: 'eng3-m1',
        year: 'BSEB 2018, 2021, 2024, 2026',
        question: '“A Marriage Proposal” is a one-act comedy written by:',
        options: ['H. E. Bates', 'Anton Chekhov', 'Pearl S. Buck', 'Shiga Naoya'],
        correctIndex: 1,
        explanation: 'Russian playwright Anton Chekhov wrote the hilarious comedy “A Marriage Proposal”.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng3-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'What did Benjy understand about the business of hens?',
        answerPoints: [
          'Benjy understood that hens existed for the purpose of laying eggs, and eggs could be sold for money which grew safely in a bank passbook.',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng3-l1',
        year: 'BSEB 2019, 2023',
        marks: 5,
        question: 'Sketch the character of Lomov OR write a summary of “The Earth”.',
        answerPoints: [
          'Lomov is a 35-year-old wealthy yet nervous landowner suffering from palpitations who comes to propose to Natalia but argues over property.',
        ],
      },
    ],
  },
  {
    id: 4,
    unitId: 'eng-u2',
    unitLabel: 'Poetry Part-1 (Poems 1–5 — Rainbow Part-II)',
    titleHindi: 'Sweetest Love, Song of Myself, Now the Leaves, Ode to Autumn & An Epitaph',
    titleEnglish: 'Poetry Chapters 1–5 Summary & Poets',
    bsebMarksRange: '15 अंक',
    overview:
      'John Donne (Metaphysical poet), Walt Whitman (People’s poet), W. H. Auden, John Keats (Romantic poet — Ode to Autumn) तथा Walter de la Mare (An Epitaph)।',
    keyPointGroups: [
      {
        heading: '1. Poems 1–5 Master Notes (Poet + Theme + Famous Lines)',
        points: [
          '1. Sweetest Love, I Do Not Goe — John Donne (Metaphysical Poet): अपनी पत्नी Anne More को ढाँढस बंधाते हुए कहते हैं कि वे ऊबकर नहीं जा रहे, बल्कि सूर्य से भी तेज लौटेंगे।',
          '2. Song of Myself — Walt Whitman (American, Leaves of Grass): 37 वर्षीय कवि प्रकृति व सार्वभौमिक बंधुत्व का गान करते हैं।',
          '3. Now the Leaves are Falling Fast — W. H. Auden (1948 Pulitzer Prize): मानव जीवन की क्षणभंगुरता व मृत्यु की अपरिहार्यता (Whispering neighbours)।',
          '4. Ode to Autumn — John Keats (Romantic Poet): शरद ऋतु को “Season of mists and mellow fruitfulness” कहकर परिपक्वता व संगीत का उत्सव मनाया है।',
          '5. An Epitaph — Walter de la Mare (Children’s Poet): पश्चिम देश की अत्यंत सुंदर महिला की कब्र पर शोक — सौंदर्य नश्वर है।',
        ],
      },
    ],
    definitions: [
      { term: 'Epitaph (समाधि-लेख)', englishTerm: 'Inscription on a Tomb', definition: 'किसी मृत व्यक्ति की स्मृति में उसकी कब्र पर खुदे हुए शब्द।' },
    ],
    table: {
      title: 'Poetry Part-1: Poet, Title & Epithet (VVI Match)',
      headers: ['Poem', 'Poet', 'Famous Title / Style'],
      rows: [
        ['Sweetest Love, I Do Not Goe', 'John Donne', 'Metaphysical Poet'],
        ['Song of Myself', 'Walt Whitman', 'People’s Poet (USA)'],
        ['Now the Leaves are Falling Fast', 'W. H. Auden', 'Pulitzer Prize (1948)'],
        ['Ode to Autumn', 'John Keats', 'Romantic Poet'],
        ['An Epitaph', 'Walter de la Mare', 'Poet of Children'],
      ],
    },
    importantFacts: [
      'John Keats died of tuberculosis at the young age of 26; “Ode to Autumn” has 3 stanzas of 11 lines each.',
    ],
    diagram: {
      title: 'Poetry Part-1 Poets & Themes Map',
      subtitle: 'Donne · Whitman · Auden · Keats · Walter de la Mare',
      caption: 'Figure 4.1: Rainbow Part-II Poems 1–5 Quick Revision Chart',
      labels: [
        { id: 'A', label: 'John Donne', detail: 'Metaphysical love poem' },
        { id: 'B', label: 'John Keats', detail: 'Season of mists & mellow fruitfulness' },
      ],
    },
    mcqs: [
      {
        id: 'eng4-m1',
        year: 'BSEB 2018, 2021, 2024, 2026',
        question: '“Season of mists and mellow fruitfulness” is the opening line of:',
        options: ['An Epitaph', 'Ode to Autumn', 'The Soldier', 'Snake'],
        correctIndex: 1,
        explanation: 'John Keats begins “Ode to Autumn” with this celebrated Romantic line.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng4-s1',
        year: 'BSEB 2019, 2023',
        marks: 2,
        question: 'Why does John Donne want to go away from his beloved?',
        answerPoints: [
          'He is not tired of his beloved, nor does he hope to find a fitter love; he simply wishes to rehearse brief separation before inevitable death.',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng4-l1',
        year: 'BSEB 2020, 2024',
        marks: 5,
        question: 'Write a critical summary of “Ode to Autumn” by John Keats.',
        answerPoints: [
          'Stanza 1: Ripening fruits and conspiracy of Autumn with the Sun.',
          'Stanza 2: Personification of Autumn as harvester/gleaner.',
          'Stanza 3: Autumn’s own rich music (gnats, lambs, crickets, robin, swallows).',
        ],
      },
    ],
  },
  {
    id: 5,
    unitId: 'eng-u2',
    unitLabel: 'Poetry Part-2 (Poems 6–10 — Rainbow Part-II)',
    titleHindi: 'The Soldier, Macavity, Fire-Hymn, Snake & My Grandmother’s House',
    titleEnglish: 'Poetry Chapters 6–10 Summary & Poets',
    bsebMarksRange: '15 अंक',
    overview:
      'Rupert Brooke (War Sonnet), T. S. Eliot (Macavity the Mystery Cat), Keki N. Daruwalla (Fire-Hymn — पारसी श्मशान), D. H. Lawrence (Snake) तथा Kamala Das (My Grandmother’s House)।',
    keyPointGroups: [
      {
        heading: '1. Poems 6–10 Master Notes',
        points: [
          '6. The Soldier — Rupert Brooke (War Poet, 14-line Sonnet): यदि वे विदेशी धरती पर शहीद हों, तो वह कोना “for ever England” कहलाएगा।',
          '7. Macavity: The Mystery Cat — T. S. Eliot (1948 Nobel Prize): मैकेविटी एक रहस्यमय अपराधी बिल्ली (‘Hidden Paw’, Napoleon of Crime) है जो Scotland Yard को चकमा देती है।',
          '8. Fire-Hymn — Keki N. Daruwalla (Parsi/Zoroastrian): बर्निंग घाट पर अधजले अंग देखकर कवि को पीड़ा होती है; अपने प्रथम शिशु को अग्नि को समर्पित करने का अपराधबोध।',
          '9. Snake — D. H. Lawrence: सिसिली की जुलाई गर्मी में जल-पात्र पर आए सुनहरे साँप को शिक्षा के दबाव में लकड़ी मारने पर कवि को गहरा पश्चाताप होता है।',
          '10. My Grandmother’s House — Kamala Das (Indian English Poetess): दादी के घर के निःस्वार्थ प्रेम की स्मृति और आधुनिक जीवन के अकेलेपन की पीड़ा।',
        ],
      },
    ],
    definitions: [
      { term: 'Sonnet (सॉनेट)', englishTerm: '14-Line Poem', definition: '14 पंक्तियों की कविता (8 पंक्ति Octave + 6 पंक्ति Sestet) — उदा. “The Soldier”।' },
    ],
    table: {
      title: 'Poetry Part-2: Poet, Form & Core Symbol (VVI)',
      headers: ['Poem', 'Poet', 'Form / Key Detail'],
      rows: [
        ['The Soldier', 'Rupert Brooke', 'Patriotic Sonnet (14 lines)'],
        ['Macavity: The Mystery Cat', 'T. S. Eliot', 'Light Humorous Poem (Hidden Paw)'],
        ['Fire-Hymn', 'Keki N. Daruwalla', 'Zoroastrian Tower of Silence'],
        ['Snake', 'D. H. Lawrence', 'Sicily, Water-trough, Etna'],
        ['My Grandmother’s House', 'Kamala Das', 'Autobiographical Lyric'],
      ],
    },
    importantFacts: [
      'In “The Soldier”, the word ‘England’ or ‘English’ is used 6 times; Rupert Brooke died of septicaemia in 1915.',
    ],
    diagram: {
      title: 'Poetry Part-2 Quick Recall Map',
      subtitle: 'Brooke · Eliot · Daruwalla · Lawrence · Kamala Das',
      caption: 'Figure 5.1: Rainbow Part-II Poems 6–10 Summary Chart',
      labels: [
        { id: 'A', label: 'The Soldier', detail: '14-line War Sonnet' },
        { id: 'B', label: 'Macavity', detail: 'Called the Hidden Paw' },
      ],
    },
    mcqs: [
      {
        id: 'eng5-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: '“The Soldier” is a ______ written by ______:',
        options: ['Sonnet — Rupert Brooke', 'Ode — John Keats', 'Elegy — Walter de la Mare', 'Ballad — T. S. Eliot'],
        correctIndex: 0,
        explanation: '“The Soldier” is a famous 14-line patriotic war sonnet by Rupert Brooke.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng5-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'Why is Macavity called a criminal and the “Hidden Paw”?',
        answerPoints: [
          'Macavity breaks every human law and even the law of gravity, yet he is never found at the scene of crime, baffling Scotland Yard.',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng5-l1',
        year: 'BSEB 2019, 2023, 2025',
        marks: 5,
        question: 'Write a summary of “The Soldier” OR “My Grandmother’s House”.',
        answerPoints: [
          'Patriotic devotion of Rupert Brooke to England / Kamala Das’s nostalgic longing for her grandmother’s unconditional love.',
        ],
      },
    ],
  },
  {
    id: 6,
    unitId: 'eng-u3',
    unitLabel: 'Story of English & English Grammar (35 Marks)',
    titleHindi: 'Story of English, Tense, Voice, Narration, Preposition & Essay',
    titleEnglish: 'Story of English & Complete Board Grammar',
    bsebMarksRange: '35 अंक',
    overview:
      'Old, Middle & Modern English का इतिहास, Future of English in India, तथा BSEB Grammar के सबसे अधिक पूछे जाने वाले नियम (Tense, Active-Passive Voice, Narration, Prepositions, Modals, Essay & Application)।',
    keyPointGroups: [
      {
        heading: '1. Story of English (5-Mark VVI Short Notes)',
        points: [
          'Old English (AD 449–1066): Anglo-Saxon काल; Beowulf प्रसिद्ध रचना।',
          'Middle English (AD 1150–1500): Geoffrey Chaucer (Father of English Poetry — The Canterbury Tales); 1476 में William Caxton ने Printing Press शुरू की।',
          'Modern English (AD 1500–Present): William Shakespeare (King Lear, Hamlet, Macbeth); English आज Global/International Link Language है।',
        ],
      },
      {
        heading: '2. Essential Grammar Rules (Voice, Narration, Tense)',
        points: [
          'Passive Voice Rule: Object → Subject + Aux Verb + V₃ + by + Subject (Simple Present: is/am/are + V₃; Simple Past: was/were + V₃).',
          'Direct → Indirect Narration: Reporting verb Past में हो तो Present Tense → Past Tense में बदलता है (Universal truth नहीं बदलता)।',
          'Preposition Tricks: समय बिंदु (since 2015), अवधि (for 2 hours), स्थिर अंदर (in), गति से अंदर (into), दो के बीच (between), दो से अधिक (among)।',
        ],
      },
    ],
    definitions: [
      { term: 'Global Language', englishTerm: 'International Link Language', definition: 'व्यापार, विज्ञान, इंटरनेट और कूटनीति में विश्वभर में प्रयुक्त संपर्क भाषा — अंग्रेजी।' },
    ],
    table: {
      title: 'Three Periods of English Language (Story of English VVI)',
      headers: ['Period', 'Timeline', 'Key Milestone / Writer'],
      rows: [
        ['Old English', 'AD 449 – 1066', 'Anglo-Saxons, Beowulf'],
        ['Middle English', 'AD 1150 – 1500', 'Geoffrey Chaucer, Printing Press (1476)'],
        ['Modern English', 'AD 1500 – Present', 'Shakespeare, Standard & Global English'],
      ],
    },
    importantFacts: [
      'Great Vowel Shift (GVS) Middle English से Modern English में संक्रमण की सबसे बड़ी ध्वनि घटना थी।',
    ],
    diagram: {
      title: 'Evolution of English & Grammar Scoring Blueprint',
      subtitle: 'Old → Middle → Modern English + Voice/Narration/Essay',
      caption: 'Figure 6.1: Story of English Timeline & BSEB 35-Mark Grammar Map',
      labels: [
        { id: 'A', label: '1476 Printing Press', detail: 'William Caxton standardized spelling' },
        { id: 'B', label: 'Passive Voice', detail: 'Always uses Past Participle (V₃)' },
      ],
    },
    mcqs: [
      {
        id: 'eng6-m1',
        year: 'BSEB 2018, 2021, 2024, 2026',
        question: 'The Middle English period lasted from:',
        options: ['AD 449–1066', 'AD 1150–1500', 'AD 1500–1800', 'AD 1066–1150'],
        correctIndex: 1,
        explanation: 'In Story of English, Middle English covers AD 1150 to AD 1500.',
      },
    ],
    shortQuestions: [
      {
        id: 'eng6-s1',
        year: 'BSEB 2019, 2022, 2025',
        marks: 2,
        question: 'Name the three periods of English language with their time span.',
        answerPoints: [
          'Old English (AD 449–1066), Middle English (AD 1150–1500), and Modern English (AD 1500 onwards).',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'eng6-l1',
        year: 'BSEB 2019, 2022, 2024, 2026',
        marks: 5,
        question: 'Write a short note on “English as an International Language” OR “Future of English in India”.',
        answerPoints: [
          'English is spoken across continents as the language of science, technology, commerce, higher education, and diplomacy.',
          'In India, English serves as a vital link language and opens global employment opportunities.',
        ],
      },
    ],
  },
];
