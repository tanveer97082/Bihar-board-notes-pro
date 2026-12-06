import { ChapterData, UnitInfo } from '../types/biology';

/* ============================================================================
   BIHAR BOARD CLASS 12 HINDI (दिगंत भाग-2 + व्याकरण · 100 अंक)
   ============================================================================ */
export const HINDI_UNITS: UnitInfo[] = [
  {
    id: 'hin-u1',
    roman: 'खंड I',
    titleHindi: 'गद्य खंड (दिगंत भाग-2)',
    titleEnglish: 'Prose Section',
    bsebWeightage: '35 अंक',
    chapterIds: [1, 2, 3, 4],
  },
  {
    id: 'hin-u2',
    roman: 'खंड II',
    titleHindi: 'काव्य खंड (दिगंत भाग-2)',
    titleEnglish: 'Poetry Section',
    bsebWeightage: '35 अंक',
    chapterIds: [5, 6, 7],
  },
  {
    id: 'hin-u3',
    roman: 'खंड III',
    titleHindi: 'हिंदी व्याकरण एवं रचना',
    titleEnglish: 'Hindi Grammar & Composition',
    bsebWeightage: '30 अंक',
    chapterIds: [8],
  },
];

export const HINDI_CHAPTERS: ChapterData[] = [
  {
    id: 1,
    unitId: 'hin-u1',
    unitLabel: 'गद्य खंड — बातचीत, उसने कहा था, संपूर्ण क्रांति',
    titleHindi: 'बातचीत, उसने कहा था एवं संपूर्ण क्रांति',
    titleEnglish: 'Baatchit, Usne Kaha Tha & Sampurna Kranti',
    bsebMarksRange: '10–12 अंक',
    overview:
      'दिगंत भाग-2 के प्रारंभिक तीन सबसे महत्वपूर्ण गद्य पाठ — बालकृष्ण भट्ट (बातचीत), चंद्रधर शर्मा गुलेरी (उसने कहा था) तथा जयप्रकाश नारायण (संपूर्ण क्रांति) के लेखक परिचय, सारांश और बिहार बोर्ड PYQs।',
    keyPointGroups: [
      {
        heading: '1. बातचीत — बालकृष्ण भट्ट (निबंध)',
        points: [
          'लेखक: बालकृष्ण भट्ट (जन्म: 23 जून 1844, प्रयागराज; निधन: 20 जुलाई 1914; भारतेंदु युग के प्रमुख साहित्यकार)।',
          'मुख्य विचार: वाक्शक्ति ईश्वर का अनमोल वरदान है। बेन जॉनसन के अनुसार “बोलने से ही मनुष्य के रूप का साक्षात्कार होता है।”',
          'एडीसन का मत: “असल बातचीत सिर्फ दो व्यक्तियों में ही हो सकती है।” यूरोप के लोगों की कला को ‘आर्ट ऑफ कन्वर्सेशन’ कहते हैं।',
        ],
      },
      {
        heading: '2. उसने कहा था — चंद्रधर शर्मा गुलेरी (अमर प्रेम कहानी, 1915)',
        points: [
          'नायक: जमादार लहना सिंह (77 सिख राइफल्स), सूबेदार हजारा सिंह, बोधा सिंह व वजीरा सिंह; प्रथम विश्वयुद्ध (फ्रांस-बेल्जियम) की पृष्ठभूमि।',
          'अमृतसर के बाजार में बालिका से “तेरी कुड़माई हो गई?” पूछने वाला लहना सिंह सूबेदारनी के वचन को निभाते हुए अपने प्राण न्योछावर कर देता है।',
        ],
      },
      {
        heading: '3. संपूर्ण क्रांति — जयप्रकाश नारायण (ऐतिहासिक भाषण)',
        points: [
          '5 जून 1974 को पटना के गांधी मैदान में दिया गया ऐतिहासिक भाषण (लोकनायक JP; बचपन का नाम बाउल; 1998 में भारत रत्न)।',
          'कवि दिनकर और मित्र रामवृक्ष बेनीपुरी, अमेरिका प्रवास तथा छात्र आंदोलन का जीवंत वर्णन।',
        ],
      },
    ],
    definitions: [
      { term: 'आर्ट ऑफ कन्वर्सेशन', englishTerm: 'Art of Conversation', definition: 'यूरोप में प्रचलित बातचीत की वह सरस कला जिसमें प्रसंग सुनकर कानों को अत्यंत सुख मिलता है।' },
      { term: 'कुड़माई', englishTerm: 'Engagement (सगाई)', definition: 'पंजाबी शब्द जिसका अर्थ ‘मंगनी/सगाई’ होता है — “उसने कहा था” कहानी का केंद्रीय संवाद।' },
    ],
    table: {
      title: 'गद्य पाठ, लेखक, विधा एवं जन्म-वर्ष सारणी (VVI)',
      headers: ['पाठ का नाम', 'लेखक', 'विधा', 'प्रमुख तथ्य'],
      rows: [
        ['बातचीत', 'बालकृष्ण भट्ट (1844–1914)', 'ललित निबंध', 'हिंदी प्रदीप पत्रिका का संपादन'],
        ['उसने कहा था', 'चंद्रधर शर्मा गुलेरी (1883–1922)', 'कहानी (1915)', 'फ्लैशबैक शैली की प्रथम हिंदी कहानी'],
        ['संपूर्ण क्रांति', 'जयप्रकाश नारायण (1902–1979)', 'भाषण', '5 जून 1974, गांधी मैदान, पटना'],
      ],
    },
    importantFacts: [
      'बालकृष्ण भट्ट ने 33 वर्षों तक ‘हिंदी प्रदीप’ मासिक पत्रिका का संपादन किया।',
      'लहना सिंह ने मरते समय वजीरा सिंह से कहा — “अब के हाड़ में यह आम खूब फलेगा।”',
    ],
    diagram: {
      title: 'गद्य खंड मानचित्र (पाठ 1–3)',
      subtitle: 'लेखक, विधा, पात्र एवं केंद्रीय संदेश',
      caption: 'चित्र 1.1: बातचीत, उसने कहा था एवं संपूर्ण क्रांति — त्वरित स्मरण चार्ट',
      labels: [
        { id: 'A', label: 'लहना सिंह', detail: 'निःस्वार्थ प्रेम व कर्तव्य का प्रतीक' },
        { id: 'B', label: 'लोकनायक JP', detail: '5 जून 1974 पटना भाषण' },
      ],
    },
    mcqs: [
      {
        id: 'hin1-m1',
        year: 'BSEB 2018, 2020, 2022, 2025',
        question: '“असल बातचीत सिर्फ दो व्यक्तियों में ही हो सकती है” — यह किसका मत है?',
        options: ['बेन जॉनसन', 'एडीसन', 'बालकृष्ण भट्ट', 'रामचंद्र शुक्ल'],
        correctIndex: 1,
        explanation: 'निबंध “बातचीत” के अनुसार यह प्रसिद्ध कथन एडीसन का है।',
      },
      {
        id: 'hin1-m2',
        year: 'BSEB 2019, 2021, 2024, 2026',
        question: '“उसने कहा था” कहानी किस वर्ष प्रकाशित हुई तथा इसके नायक कौन हैं?',
        options: ['1915 — लहना सिंह', '1920 — बोधा सिंह', '1910 — वजीरा सिंह', '1930 — हजारा सिंह'],
        correctIndex: 0,
        explanation: 'चंद्रधर शर्मा गुलेरी की अमर कहानी 1915 में सरस्वती पत्रिका में छपी; नायक लहना सिंह हैं।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin1-s1',
        year: 'BSEB 2019, 2022, 2024',
        marks: 2,
        question: 'अगर हममें वाक्शक्ति न होती तो क्या होता? (“बातचीत” के आधार पर)',
        answerPoints: [
          'यदि मनुष्य में वाक्शक्ति न होती तो यह समस्त सृष्टि गूंगी प्रतीत होती।',
          'सभी लोग चुपचाप कोने में बैठे रहते और अपने सुख-दुख का अनुभव एक-दूसरे से साझा न कर पाते।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin1-l1',
        year: 'BSEB 2018, 2021, 2025',
        marks: 5,
        question: '“उसने कहा था” कहानी के नायक लहना सिंह का चरित्र-चित्रण करें।',
        answerPoints: [
          'सच्चा प्रेमी, वचनपालक, अद्भुत साहसी व प्रत्युत्पन्नमति (नकली लपटन साहब को पहचानना)।',
          'अंततः सूबेदार हजारा सिंह व बोधा सिंह की रक्षा करते हुए सर्वोच्च बलिदान।',
        ],
      },
    ],
  },
  {
    id: 2,
    unitId: 'hin-u1',
    unitLabel: 'गद्य खंड — अर्धनारीश्वर, रोज, एक लेख और एक पत्र',
    titleHindi: 'अर्धनारीश्वर, रोज एवं एक लेख और एक पत्र',
    titleEnglish: 'Ardhanarishwar, Roz & Ek Lekh Aur Ek Patra',
    bsebMarksRange: '9–10 अंक',
    overview:
      'राष्ट्रकवि रामधारी सिंह ‘दिनकर’ (अर्धनारीश्वर), सच्चिदानंद हीरानंद वात्स्यायन ‘अज्ञेय’ (रोज — मालती व गैंग्रीन) तथा शहीद भगत सिंह (एक लेख और एक पत्र)।',
    keyPointGroups: [
      {
        heading: '1. तीनों पाठों का त्वरित सार',
        points: [
          'अर्धनारीश्वर (दिनकर — जन्म: 23 सितंबर 1908, सिमरिया, बेगूसराय): शिव और पार्वती का कल्पित रूप; नर में नारी के गुण (दया, करुणा) व नारी में नर के गुण (साहस) होने चाहिए।',
          'रोज (अज्ञेय): पहले नाम ‘गैंग्रीन’ था; मुख्य पात्र मालती, पति डॉ. महेश्वर (गैंग्रीन का ऑपरेशन करते हैं), पुत्र टिटी — पहाड़ी गाँव की नीरस एकाकी गृहस्थी का चित्रण।',
          'एक लेख और एक पत्र (भगत सिंह — जन्म: 28 सितंबर 1907, शहादत: 23 मार्च 1931): सुखदेव के नाम पत्र — आत्महत्या को कायरता बताते हुए देशसेवा हेतु साहस का आह्वान।',
        ],
      },
    ],
    definitions: [
      { term: 'गैंग्रीन', englishTerm: 'Gangrene', definition: 'पहाड़ी क्षेत्रों में काँटा चुभने के बाद संक्रमण से होने वाला गंभीर घाव जिसमें अंग काटना पड़ता है।' },
    ],
    table: {
      title: 'पाठ 4–6: लेखक एवं मुख्य बिंदु',
      headers: ['पाठ', 'लेखक', 'विधा', 'मुख्य प्रतीक / पात्र'],
      rows: [
        ['अर्धनारीश्वर', 'रामधारी सिंह दिनकर', 'निबंध', 'शिव-पार्वती (स्त्री-पुरुष समानता)'],
        ['रोज', 'अज्ञेय', 'कहानी', 'मालती, महेश्वर, टिटी, गैंग्रीन'],
        ['एक लेख और एक पत्र', 'भगत सिंह', 'लेख व पत्र', 'विद्यार्थी और राजनीति; सुखदेव को पत्र'],
      ],
    },
    importantFacts: [
      'दिनकर को ‘संस्कृति के चार अध्याय’ पर साहित्य अकादमी तथा ‘उर्वशी’ पर ज्ञानपीठ पुरस्कार मिला।',
    ],
    diagram: {
      title: 'पाठ 4–6 त्वरित स्मरण आरेख',
      subtitle: 'दिनकर, अज्ञेय एवं भगत सिंह के विचार',
      caption: 'चित्र 2.1: अर्धनारीश्वर, रोज व एक लेख और एक पत्र — मुख्य तथ्य',
      labels: [
        { id: 'A', label: 'राष्ट्रकवि दिनकर', detail: 'सिमरिया, बेगूसराय (बिहार)' },
        { id: 'B', label: 'भगत सिंह', detail: 'विद्यार्थियों को राजनीति की समझ जरूरी' },
      ],
    },
    mcqs: [
      {
        id: 'hin2-m1',
        year: 'BSEB 2019, 2021, 2024',
        question: '“रोज” कहानी की नायिका मालती के पति पेशे से क्या थे?',
        options: ['वकील', 'डॉक्टर (महेश्वर)', 'शिक्षक', 'इंजीनियर'],
        correctIndex: 1,
        explanation: 'मालती के पति डॉ. महेश्वर सरकारी डिस्पेंसरी में चिकित्सक थे जो गैंग्रीन का इलाज करते थे।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin2-s1',
        year: 'BSEB 2020, 2023, 2025',
        marks: 2,
        question: 'भगत सिंह के अनुसार विद्यार्थियों को राजनीति में क्यों भाग लेना चाहिए?',
        answerPoints: [
          'आज के विद्यार्थी ही कल देश की बागडोर सँभालेंगे, अतः उन्हें देश की समस्याओं व राजनीति का ज्ञान होना आवश्यक है।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin2-l1',
        year: 'BSEB 2019, 2023',
        marks: 5,
        question: '“अर्धनारीश्वर” निबंध का सारांश अपने शब्दों में लिखें।',
        answerPoints: [
          'नर-नारी की पूर्ण समानता का दर्शन; कृषि के आविष्कार के बाद श्रम विभाजन से नारी की पराधीनता का विश्लेषण।',
        ],
      },
    ],
  },
  {
    id: 3,
    unitId: 'hin-u1',
    unitLabel: 'गद्य खंड — ओ सदानीरा, सिपाही की माँ, प्रगीत और समाज',
    titleHindi: 'ओ सदानीरा, सिपाही की माँ एवं प्रगीत और समाज',
    titleEnglish: 'O Sadanira, Sipahi Ki Maa & Prageet Aur Samaj',
    bsebMarksRange: '8–9 अंक',
    overview:
      'जगदीशचंद्र माथुर (ओ सदानीरा — गंडक नदी व चंपारण), मोहन राकेश (सिपाही की माँ — बिशनी, मानक व मुन्नी) और नामवर सिंह (प्रगीत और समाज)।',
    keyPointGroups: [
      {
        heading: '1. प्रमुख पाठ बिंदु (चंपारण, बर्मा युद्ध व आलोचना)',
        points: [
          'ओ सदानीरा (जगदीशचंद्र माथुर): ‘सदानीरा’ = गंडक नदी; चंपारण में नील की खेती (तिनकठिया प्रथा), 1917 का गांधी सत्याग्रह, भितिहरवा आश्रम व पुंडलिक जी।',
          'सिपाही की माँ (मोहन राकेश — एकांकी): बिशनी (माँ), मानक (बर्मा में सिपाही), मुन्नी (बहन), कुंती (पड़ोसन) — युद्ध की विभीषिका व माँ की ममता।',
          'प्रगीत और समाज (नामवर सिंह — आलोचनात्मक निबंध): ‘वाद विवाद संवाद’ से संकलित।',
        ],
      },
    ],
    definitions: [
      { term: 'तिनकठिया प्रथा', englishTerm: 'Tinkathia System', definition: 'चंपारण के किसानों को प्रति बीघा 3 कट्ठा भूमि पर नील की खेती करने की अंग्रेजों की बाध्यकारी प्रथा।' },
    ],
    table: {
      title: 'पाठ 7–9: लेखक, विधा एवं प्रमुख विषय',
      headers: ['पाठ', 'लेखक', 'विधा', 'मुख्य केंद्र बिंदु'],
      rows: [
        ['ओ सदानीरा', 'जगदीशचंद्र माथुर', 'निबंध', 'गंडक नदी, चंपारण, गांधीजी'],
        ['सिपाही की माँ', 'मोहन राकेश', 'एकांकी', 'बिशनी, मानक, मुन्नी (बर्मा युद्ध)'],
        ['प्रगीत और समाज', 'नामवर सिंह', 'आलोचना', 'कविता की सामाजिकता'],
      ],
    },
    importantFacts: [
      'धांगड़ शब्द का ओराँव भाषा में अर्थ ‘भाड़े का मजदूर’ होता है जिन्हें नील की खेती हेतु छोटानागपुर से चंपारण लाया गया था।',
    ],
    diagram: {
      title: 'चंपारण एवं सिपाही की माँ पात्र-चित्रण',
      subtitle: 'पाठ 7–9 के प्रमुख स्थान, पात्र व घटनाएँ',
      caption: 'चित्र 3.1: ओ सदानीरा व सिपाही की माँ — बोर्ड रिवीजन मानचित्र',
      labels: [
        { id: 'A', label: 'सदानीरा नदी', detail: 'गंडक नदी (चंपारण)' },
        { id: 'B', label: 'बिशनी व मानक', detail: 'सिपाही की माँ एकांकी' },
      ],
    },
    mcqs: [
      {
        id: 'hin3-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: '“ओ सदानीरा” निबंध बिहार के किस क्षेत्र की संस्कृति पर आधारित है?',
        options: ['मगध', 'चंपारण', 'मिथिला', 'भोजपुर'],
        correctIndex: 1,
        explanation: 'यह निबंध गंडक नदी और चंपारण की ऐतिहासिक व सांस्कृतिक धरोहर पर आधारित है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin3-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'बिशनी मानक को लड़ाई में क्यों भेजती है?',
        answerPoints: [
          'गरीबी के कारण मुन्नी के विवाह हेतु पैसे जुटाने के लिए बिशनी ने विवश होकर मानक को फौज में भेजा था।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin3-l1',
        year: 'BSEB 2019, 2023',
        marks: 5,
        question: '“ओ सदानीरा” शीर्षक की सार्थकता स्पष्ट करते हुए गांधीजी के चंपारण योगदान का वर्णन करें।',
        answerPoints: [
          'गंडक नदी (सदानीरा) के किनारे विकसित चंपारण संस्कृति।',
          '1917 में गांधीजी द्वारा तिनकठिया प्रथा समाप्ति तथा बड़हरवा, मधुबन व भितिहरवा में आश्रम विद्यालयों की स्थापना।',
        ],
      },
    ],
  },
  {
    id: 4,
    unitId: 'hin-u1',
    unitLabel: 'गद्य खंड — जूठन, हँसते हुए मेरा अकेलापन, तिरिछ, शिक्षा',
    titleHindi: 'जूठन, हँसते हुए मेरा अकेलापन, तिरिछ एवं शिक्षा',
    titleEnglish: 'Joothan, Hanste Hue Mera Akelapan, Tirichh & Shiksha',
    bsebMarksRange: '8–9 अंक',
    overview:
      'ओमप्रकाश वाल्मीकि (जूठन — दलित आत्मकथा), मलयज (डायरी), उदय प्रकाश (तिरिछ — जादुई यथार्थवादी कहानी) तथा जे. कृष्णमूर्ति (शिक्षा — संभाषण)।',
    keyPointGroups: [
      {
        heading: '1. पाठ 10–13 त्वरित नोट्स',
        points: [
          'जूठन (ओमप्रकाश वाल्मीकि): हेडमास्टर कलीराम द्वारा झाड़ू लगवाने की घटना व शिक्षा के बल पर संघर्ष।',
          'हँसते हुए मेरा अकेलापन (मलयज — मूल नाम भरतजी श्रीवास्तव): डायरी साहित्य — “रचना और भोगना एक ही सिक्के के दो पहलू हैं।”',
          'तिरिछ (उदय प्रकाश): विषैला छिपकलीनुमा जीव ‘तिरिछ’ (आँख मिला लेने पर पीछा करने का लोकविश्वास) — आधुनिक शहरी संवेदनहीनता का प्रतीक।',
          'शिक्षा (जे. कृष्णमूर्ति): शिक्षा का उद्देश्य केवल नौकरी नहीं बल्कि भयमुक्त, मेधावी व संपूर्ण जीवन की समझ विकसित करना है।',
        ],
      },
    ],
    definitions: [
      { term: 'तिरिछ', englishTerm: 'Tirichh', definition: 'कहानी में वर्णित विषैला जीव जो ग्रामीण भय व शहरी क्रूरता का प्रतीक है।' },
    ],
    table: {
      title: 'पाठ 10–13: लेखक एवं विधा सारणी',
      headers: ['पाठ', 'लेखक', 'विधा'],
      rows: [
        ['जूठन', 'ओमप्रकाश वाल्मीकि', 'आत्मकथा'],
        ['हँसते हुए मेरा अकेलापन', 'मलयज', 'डायरी'],
        ['तिरिछ', 'उदय प्रकाश', 'कहानी'],
        ['शिक्षा', 'जे. कृष्णमूर्ति', 'संभाषण'],
      ],
    },
    importantFacts: [
      'जे. कृष्णमूर्ति को ‘विश्व शिक्षक’ (World Teacher) के रूप में जाना जाता है।',
    ],
    diagram: {
      title: 'गद्य खंड अंतिम चार पाठ सार',
      subtitle: 'आत्मकथा, डायरी, कहानी व संभाषण विधाएँ',
      caption: 'चित्र 4.1: जूठन, मलयज की डायरी, तिरिछ व शिक्षा — त्वरित मानचित्र',
      labels: [
        { id: 'A', label: 'जूठन', detail: 'सामाजिक असमानता के विरुद्ध संघर्ष' },
        { id: 'B', label: 'शिक्षा (जे. कृष्णमूर्ति)', detail: 'भयमुक्त मेधा का विकास' },
      ],
    },
    mcqs: [
      {
        id: 'hin4-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: '“जूठन” किस विधा की रचना है और इसके रचनाकार कौन हैं?',
        options: ['आत्मकथा — ओमप्रकाश वाल्मीकि', 'कहानी — उदय प्रकाश', 'डायरी — मलयज', 'निबंध — नामवर सिंह'],
        correctIndex: 0,
        explanation: 'जूठन ओमप्रकाश वाल्मीकि की प्रसिद्ध दलित आत्मकथा है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin4-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'जे. कृष्णमूर्ति के अनुसार जीवन में शिक्षा का वास्तविक उद्देश्य क्या है?',
        answerPoints: [
          'भय से मुक्ति पाकर सत्य की खोज करना और संपूर्ण जीवन की प्रक्रिया को समझकर स्वतंत्र मेधा का विकास करना।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin4-l1',
        year: 'BSEB 2021, 2024',
        marks: 5,
        question: '“तिरिछ” कहानी के प्रतीकार्थ को स्पष्ट करते हुए कथाकार के पिता के साथ शहर में हुई घटना का वर्णन करें।',
        answerPoints: [
          'तिरिछ से अधिक खतरनाक शहरी समाज की संवेदनहीनता, क्रूरता व भीड़ की हिंसा है।',
        ],
      },
    ],
  },
  {
    id: 5,
    unitId: 'hin-u2',
    unitLabel: 'काव्य खंड — भक्तिकाल एवं रीतिकाल',
    titleHindi: 'कड़बक, सूरदास के पद, तुलसीदास के पद, छप्पय एवं कवित्त',
    titleEnglish: 'Bhakti & Riti Period Poetry (Ch 1–5)',
    bsebMarksRange: '12–14 अंक',
    overview:
      'मलिक मुहम्मद जायसी (कड़बक — पद्मावत), सूरदास (वात्सल्य पद), तुलसीदास (विनय पत्रिका), नाभादास (छप्पय — कबीर व सूर) तथा भूषण (वीर रस कवित्त — शिवाजी व छत्रसाल)।',
    keyPointGroups: [
      {
        heading: '1. भक्तिकाल व रीतिकाल के पाँचों कवि (VVI)',
        points: [
          'कड़बक (जायसी — प्रेममार्गी सूफी कवि, अवधी भाषा): “एक नैन कवि मुहम्मद गुनी”; पद्मावत से संकलित — गुण रूप से श्रेष्ठ होता है।',
          'सूरदास के पद (ब्रजभाषा, वात्सल्य रस, सूरसागर): प्रथम पद में बालक कृष्ण को जगाना (“जागिए ब्रजराज कुँवर”); द्वितीय पद में नंद की गोद में भोजन का वर्णन।',
          'तुलसीदास के पद (विनय पत्रिका, ब्रजभाषा): माँ सीता से राम के समक्ष अपनी दीनता का संदेश पहुँचाने की विनती (“कबहूँक अंब अवसर पाइ”)।',
          'छप्पय (नाभादास — भक्तमाल): कबीर की निर्भीक भक्ति व सूरदास के अद्भुत काव्यत्व की प्रशंसा।',
          'कवित्त (भूषण — रीतिकाल के वीर रस कवि): छत्रपति शिवाजी के पराक्रम व महाराज छत्रसाल की तलवार (बरछी) का ओजस्वी वर्णन।',
        ],
      },
    ],
    definitions: [
      { term: 'वात्सल्य रस', englishTerm: 'Vatsalya Rasa', definition: 'माता-पिता का संतान के प्रति निश्छल प्रेम — सूरदास वात्सल्य रस के सम्राट माने जाते हैं।' },
    ],
    table: {
      title: 'काव्य खंड (पाठ 1–5): कवि, ग्रंथ, भाषा व रस',
      headers: ['कविता', 'कवि', 'प्रमुख ग्रंथ', 'भाषा / रस'],
      rows: [
        ['कड़बक', 'मलिक मुहम्मद जायसी', 'पद्मावत', 'अवधी / प्रेम'],
        ['पद', 'सूरदास', 'सूरसागर', 'ब्रजभाषा / वात्सल्य'],
        ['पद', 'तुलसीदास', 'विनय पत्रिका', 'ब्रजभाषा / भक्ति'],
        ['छप्पय', 'नाभादास', 'भक्तमाल', 'ब्रजभाषा / भक्ति'],
        ['कवित्त', 'भूषण', 'शिवराज भूषण', 'ब्रजभाषा / वीर रस'],
      ],
    },
    importantFacts: [
      'नाभादास के गुरु अग्रदास तथा तुलसीदास के दीक्षा गुरु नरहरिदास थे।',
    ],
    diagram: {
      title: 'भक्तिकाल व रीतिकाल काव्य धारा',
      subtitle: 'निर्गुण (जायसी) · सगुण (सूर, तुलसी, नाभादास) · वीर रस (भूषण)',
      caption: 'चित्र 5.1: काव्य खंड पाठ 1–5 — कवि, काल एवं ग्रंथ मानचित्र',
      labels: [
        { id: 'A', label: 'जायसी', detail: 'प्रेम के पीर के कवि (पद्मावत)' },
        { id: 'B', label: 'भूषण', detail: 'रीतिकाल के एकमात्र प्रमुख वीर रस कवि' },
      ],
    },
    mcqs: [
      {
        id: 'hin5-m1',
        year: 'BSEB 2018, 2021, 2024, 2026',
        question: '“कड़बक” किस महाकाव्य से लिया गया है और इसकी भाषा क्या है?',
        options: ['रामचरितमानस — अवधी', 'पद्मावत — अवधी', 'सूरसागर — ब्रजभाषा', 'भक्तमाल — ब्रजभाषा'],
        correctIndex: 1,
        explanation: 'जायसी कृत कड़बक उनके प्रसिद्ध महाकाव्य पद्मावत (अवधी भाषा) से संकलित है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin5-s1',
        year: 'BSEB 2019, 2022, 2025',
        marks: 2,
        question: 'जायसी ने अपनी एक आँख की तुलना किससे की है और क्यों?',
        answerPoints: [
          'जायसी ने अपनी एक आँख की तुलना स्वच्छ दर्पण (आईने) से की है क्योंकि दर्पण की तरह उनकी दृष्टि भी निर्मल और सत्यदर्शक है।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin5-l1',
        year: 'BSEB 2020, 2024',
        marks: 5,
        question: 'तुलसीदास ने सीता माँ को ‘अंब’ कहकर क्या विनती की है? अपने शब्दों में भावार्थ लिखें।',
        answerPoints: [
          'विनय पत्रिका के पद में तुलसी माँ सीता से विनती करते हैं कि अनुकूल अवसर पाकर वे प्रभु श्रीराम को इस दीन-हीन भक्त की करुण दशा स्मरण करा दें।',
        ],
      },
    ],
  },
  {
    id: 6,
    unitId: 'hin-u2',
    unitLabel: 'काव्य खंड — आधुनिक काव्य (छायावाद व प्रगतिवाद)',
    titleHindi: 'तुमुल कोलाहल कलह में, पुत्र वियोग, उषा एवं जन-जन का चेहरा एक',
    titleEnglish: 'Modern Poetry Part-1 (Ch 6–9)',
    bsebMarksRange: '11–12 अंक',
    overview:
      'जयशंकर प्रसाद (कामायनी — श्रद्धा का गीत), सुभद्रा कुमारी चौहान (पुत्र वियोग — शोकगीत), शमशेर बहादुर सिंह (उषा — प्रातःकालीन बिंब) तथा गजानन माधव मुक्तिबोध (जन-जन का चेहरा एक)।',
    keyPointGroups: [
      {
        heading: '1. आधुनिक काव्य के चार स्तंभ',
        points: [
          'तुमुल कोलाहल कलह में (जयशंकर प्रसाद — कामायनी के निर्वेद सर्ग से): श्रद्धा स्वयं को जीवन के कोलाहल में मन की बात व शीतल पवन बताती है।',
          'पुत्र वियोग (सुभद्रा कुमारी चौहान — मुकुल संग्रह से): असमय पुत्र निधन पर माँ की मार्मिक पीड़ा (“खिलौना मेरा खो गया”)।',
          'उषा (शमशेर बहादुर सिंह — कवियों के कवि): सूर्योदय से पूर्व के बदलते आकाश के सुंदर ग्रामीण बिंब (राख से लीपा चौका, काली सिल, नील जल)।',
          'जन-जन का चेहरा एक (मुक्तिबोध): एशिया, यूरोप, अमेरिका — दुनिया के हर शोषित-पीड़ित इंसान की पीड़ा व संघर्ष की एकता।',
        ],
      },
    ],
    definitions: [
      { term: 'शोकगीत (Elegy)', englishTerm: 'Elegy', definition: 'प्रियजन के निधन की वेदना को व्यक्त करने वाली करुण कविता — उदा. “पुत्र वियोग”।' },
    ],
    table: {
      title: 'पाठ 6–9: कवि एवं काव्य-संग्रह',
      headers: ['कविता', 'कवि / कवयित्री', 'संग्रह / स्रोत'],
      rows: [
        ['तुमुल कोलाहल कलह में', 'जयशंकर प्रसाद', 'कामायनी (महाकाव्य)'],
        ['पुत्र वियोग', 'सुभद्रा कुमारी चौहान', 'मुकुल'],
        ['उषा', 'शमशेर बहादुर सिंह', 'चुका भी हूँ नहीं मैं'],
        ['जन-जन का चेहरा एक', 'गजानन माधव मुक्तिबोध', 'चाँद का मुँह टेढ़ा है'],
      ],
    },
    importantFacts: [
      'शमशेर बहादुर सिंह को ‘कवियों का कवि’ कहा जाता है।',
    ],
    diagram: {
      title: 'उषा के बदलते प्रातःकालीन बिंब',
      subtitle: 'नीला शंख → राख से लीपा चौका → काली सिल → स्लेट पर लाल खड़िया → जादू टूटना',
      caption: 'चित्र 6.1: शमशेर बहादुर सिंह की “उषा” कविता का क्रमिक बिंब चक्र',
      labels: [
        { id: 'A', label: 'प्रातः नभ', detail: 'बहुत नीला शंख जैसा' },
        { id: 'B', label: 'उषा का जादू टूटना', detail: 'सूर्योदय होते ही' },
      ],
    },
    mcqs: [
      {
        id: 'hin6-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: '“पुत्र वियोग” शीर्षक कविता सुभद्रा कुमारी चौहान के किस काव्य-संग्रह से ली गई है?',
        options: ['झरना', 'मुकुल', 'पल्लव', 'कामायनी'],
        correctIndex: 1,
        explanation: 'पुत्र वियोग सुभद्रा कुमारी चौहान के ‘मुकुल’ संग्रह से संकलित है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin6-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: 'प्रातःकाल का नभ कैसा था? (“उषा” कविता के आधार पर)',
        answerPoints: [
          'प्रातःकाल का नभ बहुत नीले शंख जैसा, राख से लीपे हुए गीले चौके जैसा पवित्र तथा केसर धुली काली सिल जैसा दिखता था।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin6-l1',
        year: 'BSEB 2019, 2023',
        marks: 5,
        question: '“पुत्र वियोग” कविता का केंद्रीय भाव अपने शब्दों में लिखें।',
        answerPoints: [
          'एक माँ का अपने दिवंगत बालक के प्रति अगाध वात्सल्य, असहाय पीड़ा तथा तड़प का मार्मिक चित्रण।',
        ],
      },
    ],
  },
  {
    id: 7,
    unitId: 'hin-u2',
    unitLabel: 'काव्य खंड — समकालीन काव्य (पाठ 10–13)',
    titleHindi: 'अधिनायक, प्यारे नन्हे बेटे को, हार-जीत एवं गाँव का घर',
    titleEnglish: 'Contemporary Poetry (Ch 10–13)',
    bsebMarksRange: '10–11 अंक',
    overview:
      'रघुवीर सहाय (अधिनायक — हरचरना), विनोद कुमार शुक्ल (प्यारे नन्हे बेटे को — लोहा कर्म का प्रतीक), अशोक वाजपेयी (हार-जीत — गद्य कविता) तथा ज्ञानेंद्रपति (गाँव का घर — लोकसंस्कृति)।',
    keyPointGroups: [
      {
        heading: '1. समकालीन चार कविताएँ — मुख्य प्रतीक',
        points: [
          'अधिनायक (रघुवीर सहाय — आत्महत्या के विरुद्ध): फटा सुथन्ना पहने ‘हरचरना’ आम गरीब भारतीय का प्रतीक है जो सत्ताधारियों का गुणगान करने को विवश है।',
          'प्यारे नन्हे बेटे को (विनोद कुमार शुक्ल): ‘लोहा’ हर मेहनतकश आदमी और दबी-सताई औरत के कर्म व संघर्ष का प्रतीक है।',
          'हार-जीत (अशोक वाजपेयी — गद्य कविता): शासक उत्सव मनाते हैं, केवल बूढ़ा मशकवाला सच जानता है कि कितने सैनिक लौटकर आए।',
          'गाँव का घर (ज्ञानेंद्रपति — संशयात्मा, साहित्य अकादमी पुरस्कार): पंचायती राज में खोए पंच परमेश्वर व बदलते गाँव की पीड़ा।',
        ],
      },
    ],
    definitions: [
      { term: 'गद्य कविता', englishTerm: 'Prose Poem', definition: 'छंदमुक्त गद्यात्मक शैली में लिखी गई भावात्मक कविता — उदा. अशोक वाजपेयी की “हार-जीत”।' },
    ],
    table: {
      title: 'पाठ 10–13: कवि, प्रतीक एवं मुख्य संदेश',
      headers: ['कविता', 'कवि', 'मुख्य पात्र / प्रतीक'],
      rows: [
        ['अधिनायक', 'रघुवीर सहाय', 'हरचरना (आम गरीब आदमी)'],
        ['प्यारे नन्हे बेटे को', 'विनोद कुमार शुक्ल', 'लोहा (मेहनतकश इंसान का प्रतीक)'],
        ['हार-जीत', 'अशोक वाजपेयी', 'बूढ़ा मशकवाला (सत्य का साक्षी)'],
        ['गाँव का घर', 'ज्ञानेंद्रपति', 'पंच परमेश्वर, सर्कस का प्रकाश बुलौआ'],
      ],
    },
    importantFacts: [
      'ज्ञानेंद्रपति का जन्म झारखंड (तत्कालीन बिहार) के गोड्डा जिले के पथरगामा गाँव में 1 जनवरी 1950 को हुआ था।',
    ],
    diagram: {
      title: 'समकालीन काव्य के 4 प्रमुख प्रतीक',
      subtitle: 'हरचरना · लोहा · मशकवाला · गाँव का घर',
      caption: 'चित्र 7.1: पाठ 10–13 के प्रतीकार्थ एवं कवि परिचय',
      labels: [
        { id: 'A', label: 'हरचरना', detail: 'सत्ता-व्यंग्य का आम नागरिक' },
        { id: 'B', label: 'लोहा', detail: 'हर मेहनतकश मनुष्य का प्रतीक' },
      ],
    },
    mcqs: [
      {
        id: 'hin7-m1',
        year: 'BSEB 2019, 2022, 2025',
        question: '“प्यारे नन्हे बेटे को” कविता में ‘लोहा’ किसका प्रतीक है?',
        options: ['युद्ध का', 'कर्म एवं मेहनतकश इंसान का', 'अमीरी का', 'प्रकृति का'],
        correctIndex: 1,
        explanation: 'कविता में लोहा हर मेहनतकश आदमी और श्रमशील नारी का प्रतीक है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin7-s1',
        year: 'BSEB 2020, 2024',
        marks: 2,
        question: '“अधिनायक” कविता में हरचरना कौन है और उसकी क्या पहचान है?',
        answerPoints: [
          'हरचरना आम गरीब भारतीय नागरिक का प्रतिनिधि है जो फटा सुथन्ना पहने राष्ट्रीय पर्व पर सत्ता का गुणगान गाता है।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin7-l1',
        year: 'BSEB 2021, 2024',
        marks: 5,
        question: '“गाँव का घर” कविता का सारांश लिखते हुए बदलते ग्रामीण परिवेश पर प्रकाश डालें।',
        answerPoints: [
          'शहरीकरण के दबाव में गाँव की पारंपरिक सादगी, लोकगीत, चौखट की मर्यादा व पंच परमेश्वर के आदर्शों का क्षरण।',
        ],
      },
    ],
  },
  {
    id: 8,
    unitId: 'hin-u3',
    unitLabel: 'हिंदी व्याकरण एवं लेखन (30 अंक)',
    titleHindi: 'संधि, समास, उपसर्ग-प्रत्यय, मुहावरे, निबंध व पत्र',
    titleEnglish: 'Hindi Grammar, Essay & Letter Writing',
    bsebMarksRange: '30 अंक',
    overview:
      'बिहार बोर्ड 100 अंक हिंदी में व्याकरण से सीधे 25–30 अंक के प्रश्न आते हैं — संधि, समास, लिंग, कारक, उपसर्ग-प्रत्यय, पर्यायवाची, विलोम, मुहावरे, निबंध (8 अंक) व पत्र लेखन (5 अंक)।',
    keyPointGroups: [
      {
        heading: '1. संधि एवं समास के त्वरित नियम',
        points: [
          'संधि के 3 भेद: स्वर संधि (दीर्घ, गुण, वृद्धि, यण, अयादि), व्यंजन संधि तथा विसर्ग संधि।',
          'समास के 6 भेद: अव्ययीभाव (यथाशक्ति), तत्पुरुष (राजपुत्र), कर्मधारय (नीलकमल), द्विगु (चौराहा — संख्यावाची), द्वंद्व (माता-पिता), बहुव्रीहि (दशानन, लंबोदर)।',
          'उपसर्ग शब्द के पहले (प्र + हार = प्रहार) तथा प्रत्यय शब्द के अंत में (पढ़ + आई = पढ़ाई) जुड़ते हैं।',
        ],
      },
    ],
    definitions: [
      { term: 'समास', englishTerm: 'Compound Word', definition: 'दो या दो से अधिक शब्दों के मेल से नया संक्षिप्त सार्थक शब्द बनाना।' },
    ],
    table: {
      title: '6 प्रमुख समास की पहचान ट्रिक (BSEB VVI)',
      headers: ['समास', 'पहचान ट्रिक', 'बोर्ड उदाहरण'],
      rows: [
        ['अव्ययीभाव', 'प्रथम पद अव्यय (यथा, प्रति, आ, भर)', 'यथाशक्ति, प्रतिदिन, आजन्म'],
        ['तत्पुरुष', 'कारक चिह्न का लोप (का, के, में, से)', 'राजपुत्र, देवालय, हस्तलिखित'],
        ['कर्मधारय', 'विशेषण-विशेष्य / उपमान-उपमेय', 'नीलकमल, चंद्रमुख, महापुरुष'],
        ['द्विगु', 'प्रथम पद संख्यावाची', 'चौराहा, त्रिभुवन, पंचवटी'],
        ['द्वंद्व', 'दोनों पद प्रधान (बीच में योजक चिह्न)', 'माता-पिता, दिन-रात, भाई-बहन'],
        ['बहुव्रीहि', 'दोनों पद मिलकर तीसरा विशेष अर्थ दें', 'दशानन (रावण), लंबोदर (गणेश)'],
      ],
    },
    importantFacts: [
      'निबंध लेखन (8 अंक) में भूमिका → विषय-विस्तार (3–4 उपशीर्षक) → उपसंहार का क्रम सबसे अधिक अंक दिलाता है।',
    ],
    diagram: {
      title: 'हिंदी व्याकरण व लेखन अंक विभाजन',
      subtitle: 'वस्तुनिष्ठ व्याकरण + निबंध (8) + पत्र (5) + संक्षेपण (4)',
      caption: 'चित्र 8.1: BSEB 100-अंक हिंदी व्याकरण त्वरित मानचित्र',
      labels: [
        { id: 'A', label: 'समास व संधि', detail: '8–10 वस्तुनिष्ठ प्रश्न हर वर्ष' },
        { id: 'B', label: 'निबंध व पत्र', detail: '13 अंक निश्चित स्कोरिंग खंड' },
      ],
    },
    mcqs: [
      {
        id: 'hin8-m1',
        year: 'BSEB 2018, 2021, 2024, 2026',
        question: '“लंबोदर” तथा “चौराहा” में क्रमशः कौन-से समास हैं?',
        options: ['बहुव्रीहि तथा द्विगु', 'द्वंद्व तथा तत्पुरुष', 'कर्मधारय तथा अव्ययीभाव', 'द्विगु तथा बहुव्रीहि'],
        correctIndex: 0,
        explanation: 'लंबोदर (गणेश — विशेष अर्थ) बहुव्रीहि तथा चौराहा (चार राहों का समूह — संख्यावाची) द्विगु समास है।',
      },
    ],
    shortQuestions: [
      {
        id: 'hin8-s1',
        year: 'BSEB 2019, 2023',
        marks: 2,
        question: 'संधि और समास में दो प्रमुख अंतर लिखें।',
        answerPoints: [
          'संधि दो वर्णों के मेल से होती है (विद्या + आलय = विद्यालय), जबकि समास दो शब्दों के मेल से होता है (राजा का पुत्र = राजपुत्र)।',
        ],
      },
    ],
    longQuestions: [
      {
        id: 'hin8-l1',
        year: 'BSEB 2020, 2024, 2026',
        marks: 5,
        question: 'अपने प्रधानाचार्य को शुल्क माफी (या पुस्तकालय में पुस्तकें मँगवाने) हेतु एक आवेदन-पत्र लिखें।',
        answerPoints: [
          'सेवा में, श्रीमान प्रधानाचार्य महोदय, विद्यालय का नाम → विषय → महाशय, सविनय निवेदन है... → आपका आज्ञाकारी छात्र (नाम, वर्ग, क्रमांक)।',
        ],
      },
    ],
  },
];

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
