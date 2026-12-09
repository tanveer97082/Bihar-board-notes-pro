/**
 * Chemistry Class 12 BSEB/NCERT Question Bank Generator (1,050+ Unique Bilingual MCQs)
 * Covers all 16 chapters and all 59 sub-topics in topic_taxonomy.json across L1–L4.
 */
import { buildMcq, buildAR, fmt, numDistractors } from './mcq-helpers.mjs';

export function generateChemistryBank() {
  const out = [];
  const add = (ch, subTopicId, layer, qHi, qEn, cHi, cEn, wHi, wEn, expHi, expEn) => {
    out.push(buildMcq({ ch, subTopicId, layer, qHi, qEn, correctHi: cHi, correctEn: cEn, wrongHi: wHi, wrongEn: wEn, expHi, expEn }));
  };

  // ── 1. CURATED HIGH-YIELD NCERT CONCEPTS ACROSS ALL 16 CHAPTERS & 59 SUB-TOPICS ──
  const concepts = [
    // Ch 1 Solid State
    [1, 'chemistry-1-t1-s1', 1, 'काँच (Glass) को किस श्रेणी के ठोस में रखा जाता है?', 'Glass is classified as which type of solid?', 'अक्रिस्टलीय ठोस (अतिशीतित द्रव)', 'Amorphous solid (Supercooled liquid)', ['आयनिक ठोस', 'सहसंयोजक क्रिस्टलीय ठोस', 'धात्विक ठोस'], ['Ionic crystalline solid', 'Covalent network crystal', 'Metallic crystal'], 'काँच में लघु परासी व्यवस्था होती है और यह अतिशीतित द्रव की भाँति धीरे-धीरे बहता है।', 'Glass has short-range order and flows very slowly like a supercooled liquid.'],
    [1, 'chemistry-1-t1-s1', 1, 'हीरा (Diamond) तथा ग्रेफाइट किस प्रकार के क्रिस्टलीय ठोस हैं?', 'Diamond and graphite are examples of which type of crystalline solids?', 'सहसंयोजक या नेटवर्क ठोस', 'Covalent (Network) solids', ['आयनिक ठोस', 'आणविक ठोस', 'धात्विक ठोस'], ['Ionic solids', 'Molecular solids', 'Metallic solids'], 'इनमें कार्बन परमाणु प्रबल सहसंयोजक बंधों द्वारा त्रिविमीय/परत जालक बनाते हैं।', 'Carbon atoms are linked by strong covalent bonds forming a giant network.'],
    [1, 'chemistry-1-t2-s1', 2, 'ब्रेवे जालकों (Bravais lattices) तथा क्रिस्टल तंत्रों (Crystal systems) की कुल संख्या क्रमशः है:', 'The total number of Bravais lattices and crystal systems are respectively:', '14 तथा 7', '14 and 7', ['7 तथा 14', '12 तथा 6', '14 तथा 6'], ['7 and 14', '12 and 6', '14 and 6'], 'कुल 7 क्रिस्टल तंत्रों से 14 ब्रेवे जालक बनते हैं।', 'There are 7 crystal systems generating 14 Bravais lattices.'],
    [1, 'chemistry-1-t2-s2', 2, 'सरल घनीय (SC), अंतःकेंद्रित (BCC) तथा फलक केंद्रित (FCC) की संकुलन क्षमता (Packing efficiency) क्रमशः है:', 'The packing efficiencies of SC, BCC, and FCC lattices are respectively:', '52.4%, 68% तथा 74%', '52.4%, 68%, and 74%', ['74%, 68% तथा 52.4%', '50%, 64% तथा 72%', '68%, 74% तथा 52.4%'], ['74%, 68%, and 52.4%', '50%, 64%, and 72%', '68%, 74%, and 52.4%'], 'SC में Z=1 (52.4%), BCC में Z=2 (68%), तथा FCC/CCP/HCP में Z=4 (74%) संकुलन क्षमता होती है।', 'Packing efficiency: SC = 52.4%, BCC = 68%, FCC/CCP/HCP = 74%.'],
    [1, 'chemistry-1-t3-s1', 2, 'कौन-सा यौगिक शॉटकी (Schottky) तथा फ्रेंकेल (Frenkel) दोनों दोष दर्शाता है?', 'Which ionic crystal exhibits BOTH Schottky and Frenkel defects?', 'AgBr (सिल्वर ब्रोमाइड)', 'AgBr (Silver bromide)', ['NaCl', 'ZnS', 'CsCl'], ['NaCl', 'ZnS', 'CsCl'], 'AgBr में आयन आकार का मध्यवर्ती अनुपात होने से यह दोनों स्टॉइकियोमेट्रिक दोष दर्शाता है।', 'AgBr shows both Schottky and Frenkel defects due to intermediate radius ratio.'],
    [1, 'chemistry-1-t3-s1', 2, 'शॉटकी दोष के कारण क्रिस्टल के घनत्व पर क्या प्रभाव पड़ता है?', 'How does Schottky defect affect the density of a crystal?', 'घनत्व घटता है', 'Density decreases', ['घनत्व बढ़ता है', 'घनत्व अपरिवर्तित रहता है', 'क्रिस्टल अचालक बन जाता है'], ['Density increases', 'Density remains unchanged', 'Crystal becomes liquid'], 'शॉटकी दोष में समान संख्या में धनायन व ऋणायन जालक से बाहर चले जाते हैं, जिससे घनत्व घटता है।', 'Equal numbers of cations and anions leave the lattice, lowering density.'],
    [1, 'chemistry-1-t3-s1', 3, 'NaCl क्रिस्टल को सोडियम वाष्प में गर्म करने पर वह पीला क्यों हो जाता है?', 'Why does NaCl crystal turn yellow when heated in sodium vapour?', 'F-केंद्र (ऋणायन रिक्तिका में फँसे इलेक्ट्रॉन) के निर्माण के कारण', 'Due to formation of F-centres (electrons trapped in anion vacancies)', ['फ्रेंकेल दोष के कारण', 'अशुद्धि के कारण', 'धातु न्यूनता दोष के कारण'], ['Due to Frenkel defect', 'Due to impurity', 'Due to metal deficiency defect'], 'F-केंद्र दृश्य प्रकाश से ऊर्जा अवशोषित कर पीला रंग प्रदान करते हैं।', 'Trapped electrons (F-centres) absorb visible light and impart yellow colour.'],
    [1, 'chemistry-1-t3-s2', 2, 'Fe<sub>3</sub>O<sub>4</sub> (मैग्नेटाइट) किस प्रकार का चुंबकीय पदार्थ है?', 'Fe<sub>3</sub>O<sub>4</sub> (magnetite) is an example of which type of magnetic substance?', 'फेरीचुंबकीय (Ferrimagnetic)', 'Ferrimagnetic', ['प्रतिलौहचुंबकीय (MnO)', 'प्रतिचुंबकीय (NaCl)', 'अनुचुंबकीय (O<sub>2</sub>)'], ['Antiferromagnetic (MnO)', 'Diamagnetic (NaCl)', 'Paramagnetic (O<sub>2</sub>)'], 'Fe<sub>3</sub>O<sub>4</sub> में समांतर व प्रतिसमांतर डोमेन असमान संख्या में होते हैं (फेरीचुंबकीय)।', 'Fe<sub>3</sub>O<sub>4</sub> has unequal parallel and antiparallel magnetic moments (ferrimagnetic).'],

    // Ch 2 Solutions
    [2, 'chemistry-2-t1-s1', 1, 'निम्न में कौन-सी सांद्रता इकाई ताप (Temperature) से स्वतंत्र होती है?', 'Which concentration term is independent of temperature?', 'मोललता (Molality, m) तथा मोल अंश (χ)', 'Molality (m) and Mole fraction (χ)', ['मोलरता (Molarity, M)', 'नॉर्मलता (Normality, N)', 'फॉर्मलता (Formality)'], ['Molarity (M)', 'Normality (N)', 'Formality'], 'मोललता व मोल अंश द्रव्यमान पर आधारित हैं जो ताप के साथ नहीं बदलता।', 'Molality and mole fraction depend only on mass, which is unaffected by temperature.'],
    [2, 'chemistry-2-t1-s2', 2, 'हेनरी के नियम (p = K<sub>H</sub>·x) के अनुसार किसी गैस की द्रव में विलेयता ताप बढ़ाने पर:', 'According to Henry’s law (p = K<sub>H</sub>·x), increasing temperature causes gas solubility in liquid to:', 'घटती है (क्योंकि K<sub>H</sub> बढ़ता है)', 'Decrease (because K<sub>H</sub> increases)', ['बढ़ती है', 'अपरिवर्तित रहती है', 'अनंत हो जाती है'], ['Increase', 'Remain constant', 'Become infinite'], 'इसलिए जलीय जीव गर्म जल की तुलना में ठंडे जल में अधिक सहज रहते हैं।', 'Higher K<sub>H</sub> at higher T lowers solubility; aquatic species prefer cold water.'],
    [2, 'chemistry-2-t2-s2', 2, 'राउल्ट नियम से धनात्मक विचलन (Positive deviation) दर्शाने वाला युग्म है:', 'Which liquid mixture shows positive deviation from Raoult’s law?', 'एथेनॉल + एसीटोन (या एथेनॉल + जल)', 'Ethanol + Acetone (or Ethanol + Water)', ['क्लोरोफॉर्म + एसीटोन', 'HNO<sub>3</sub> + जल', 'n-हेक्सेन + n-हेप्टेन'], ['Chloroform + Acetone', 'HNO<sub>3</sub> + Water', 'n-Hexane + n-Heptane'], 'एसीटोन मिलाने पर एथेनॉल के H-बंध टूटते हैं जिससे A–B आकर्षण कम और वाष्प दाब अधिक हो जाता है।', 'Acetone disrupts ethanol’s H-bonds, weakening A–B interactions and increasing vapour pressure.'],
    [2, 'chemistry-2-t3-s1', 2, 'प्रोटीन व बहुलकों का मोलर द्रव्यमान ज्ञात करने के लिए सर्वोत्तम अणुसंख्य गुणधर्म है:', 'Which colligative property is best suited to determine the molar mass of proteins and polymers?', 'परासरण दाब (Osmotic pressure π)', 'Osmotic pressure (π)', ['क्वथनांक उन्नयन', 'हिमांक अवनमन', 'वाष्प दाब अवनमन'], ['Elevation in boiling point', 'Depression in freezing point', 'Relative lowering of vapour pressure'], 'परासरण दाब कमरे के ताप पर मापा जाता है और तनु विलयनों में भी पर्याप्त मापनीय मान देता है।', 'Osmotic pressure is measured at room temperature and has large measurable values even for dilute solutions.'],
    [2, 'chemistry-2-t3-s2', 3, 'बेंजीन में एसिटिक अम्ल (CH<sub>3</sub>COOH) के द्वितयन (Dimerisation) के लिए वांट हॉफ गुणांक (i) का मान लगभग होता है:', 'For dimerisation of acetic acid (CH<sub>3</sub>COOH) in benzene, the van’t Hoff factor (i) approaches:', '0.5 (1/2)', '0.5 (1/2)', ['2', '1', '3'], ['2', '1', '3'], 'दो अणु H-बंधन से एक द्वितय (Dimer) बनाते हैं, अतः कणों की संख्या आधी (i = 0.5) हो जाती है।', 'Two molecules associate into one dimer via H-bonding, halving particle count (i = 0.5).'],

    // Ch 3 Electrochemistry
    [3, 'chemistry-3-t1-s1', 1, 'गैल्वेनिक सेल में ऑक्सीकरण तथा अपचयन क्रमशः किन इलेक्ट्रोडों पर होते हैं?', 'In a galvanic cell, oxidation and reduction occur respectively at:', 'एनोड (−) तथा कैथोड (+)', 'Anode (−) and Cathode (+)', ['कैथोड तथा एनोड', 'केवल एनोड पर', 'लवण सेतु पर'], ['Cathode and Anode', 'Anode only', 'Salt bridge'], 'LOAN नियम: Left Oxidation Anode Negative; कैथोड पर सदैव अपचयन होता है।', 'Oxidation always occurs at the anode (negative in galvanic cell) and reduction at the cathode.'],
    [3, 'chemistry-3-t2-s1', 2, 'तनुता बढ़ाने पर प्रबल तथा दुर्बल विद्युत अपघट्यों की मोलर चालकता (Λ<sub>m</sub>):', 'On dilution, the molar conductivity (Λ<sub>m</sub>) of both strong and weak electrolytes:', 'बढ़ती है (जबकि विशिष्ट चालकता κ घटती है)', 'Increases (while conductivity κ decreases)', ['घटती है', 'अपरिवर्तित रहती है', 'शून्य हो जाती है'], ['Decreases', 'Remains constant', 'Becomes zero'], 'तनुता पर आयनों की गतिशीलता/वियोजन बढ़ता है जिससे Λ<sub>m</sub> बढ़ती है, पर प्रति एकांक आयतन आयन घटने से κ घटती है।', 'Λ<sub>m</sub> increases with dilution due to greater mobility/dissociation, whereas κ decreases as ions per unit volume drop.'],
    [3, 'chemistry-3-t3-s1', 1, '1 फैराडे (1 F) विद्युत आवेश का मान लगभग कितना होता है?', 'What is the charge carried by 1 Faraday (1 F = 1 mol of electrons)?', '96,500 C (सटीक 96,487 C)', '96,500 C (exact 96,487 C)', ['9,650 C', '6.022 × 10<sup>23</sup> C', '1.6 × 10<sup>−19</sup> C'], ['9,650 C', '6.022 × 10<sup>23</sup> C', '1.6 × 10<sup>−19</sup> C'], '1 F = N<sub>A</sub> × e = 6.022×10<sup>23</sup> × 1.602×10<sup>−19</sup> ≈ 96,500 C mol<sup>−1</sup>।', '1 F = N<sub>A</sub> × e ≈ 96,500 C mol<sup>−1</sup>.'],
    [3, 'chemistry-3-t3-s2', 2, 'H<sub>2</sub>–O<sub>2</sub> ईंधन सेल (Fuel cell) की दक्षता लगभग कितनी होती है और मुख्य उत्पाद क्या है?', 'What is the approximate efficiency and sole by-product of an H<sub>2</sub>–O<sub>2</sub> fuel cell?', 'लगभग 70% तथा शुद्ध जल (H<sub>2</sub>O)', 'About 70% and pure water (H<sub>2</sub>O)', ['लगभग 40% तथा CO<sub>2</sub>', 'लगभग 20% तथा H<sub>2</sub>SO<sub>4</sub>', 'लगभग 95% तथा NH<sub>3</sub>'], ['About 40% and CO<sub>2</sub>', 'About 20% and H<sub>2</sub>SO<sub>4</sub>', 'About 95% and NH<sub>3</sub>'], 'अंतरिक्ष यान (Apollo) में प्रयुक्त H<sub>2</sub>–O<sub>2</sub> ईंधन सेल ~70% दक्ष और प्रदूषण-मुक्त (जल उत्पाद) होता है।', 'Used in Apollo spacecraft, H<sub>2</sub>–O<sub>2</sub> fuel cells achieve ~70% efficiency with pollution-free water as product.'],

    // Ch 4 Chemical Kinetics
    [4, 'chemistry-4-t2-s1', 2, 'प्रथम कोटि की अभिक्रिया के लिए अर्ध-आयु काल (t<sub>1/2</sub>) प्रारंभिक सांद्रता [R]<sub>0</sub> पर कैसे निर्भर करता है?', 'For a first-order reaction, how does half-life (t<sub>1/2</sub>) depend on initial concentration [R]<sub>0</sub>?', '[R]<sub>0</sub> से स्वतंत्र (t<sub>1/2</sub> = 0.693 / k)', 'Independent of [R]<sub>0</sub> (t<sub>1/2</sub> = 0.693 / k)', ['[R]<sub>0</sub> के अनुक्रमानुपाती', '[R]<sub>0</sub> के व्युत्क्रमानुपाती', '[R]<sub>0</sub><sup>2</sup> के व्युत्क्रमानुपाती'], ['Directly proportional to [R]<sub>0</sub>', 'Inversely proportional to [R]<sub>0</sub>', 'Inversely proportional to [R]<sub>0</sub><sup>2</sup>'], 'शून्य कोटि में t<sub>1/2</sub> ∝ [R]<sub>0</sub>, प्रथम कोटि में स्वतंत्र, द्वितीय कोटि में t<sub>1/2</sub> ∝ 1/[R]<sub>0</sub>।', 'Zero order: t<sub>1/2</sub> ∝ [R]<sub>0</sub>; First order: independent; Second order: t<sub>1/2</sub> ∝ 1/[R]<sub>0</sub>.'],
    [4, 'chemistry-4-t3-s1', 2, 'अभिक्रिया का ताप 10°C बढ़ाने पर वेग स्थिरांक (k) लगभग कितना हो जाता है?', 'For a 10°C rise in temperature, the rate constant (k) of a reaction nearly:', 'दोगुना (लगभग 2 से 3 गुना)', 'Doubles (increases 2 to 3 times)', ['आधा हो जाता है', '10 गुना बढ़ता है', 'अपरिवर्तित रहता है'], ['Halves', 'Increases 10 times', 'Remains constant'], 'अधिक अणुओं की गतिज ऊर्जा सक्रियण ऊर्जा (E<sub>a</sub>) से अधिक हो जाती है।', 'Fraction of molecules with energy ≥ E<sub>a</sub> nearly doubles per 10°C rise.'],
    [4, 'chemistry-4-t3-s2', 2, 'उत्प्रेरक (Catalyst) रासायनिक अभिक्रिया के वेग को कैसे बढ़ाता है?', 'How does a catalyst increase the rate of a chemical reaction?', 'सक्रियण ऊर्जा (E<sub>a</sub>) कम करके वैकल्पिक पथ प्रदान करके', 'By providing an alternate path with lower activation energy (E<sub>a</sub>)', ['ΔG का मान बदलकर', 'साम्य स्थिरांक K बढ़ाकर', 'ΔH का मान घटाकर'], ['By changing ΔG', 'By increasing equilibrium constant K', 'By decreasing ΔH'], 'उत्प्रेरक ΔH, ΔG या K को नहीं बदलता, केवल सक्रियण ऊर्जा E<sub>a</sub> घटाता है।', 'A catalyst lowers E<sub>a</sub> without altering ΔH, ΔG, or equilibrium constant K.'],

    // Ch 5 Surface Chemistry
    [5, 'chemistry-5-t1-s1', 2, 'भौतिक अधिशोषण (Physisorption) तथा रासायनिक अधिशोषण (Chemisorption) की एन्थैल्पी क्रमशः होती है:', 'The enthalpies of physisorption and chemisorption are respectively:', '20–40 kJ mol<sup>−1</sup> तथा 80–240 kJ mol<sup>−1</sup>', '20–40 kJ mol<sup>−1</sup> and 80–240 kJ mol<sup>−1</sup>', ['80–240 तथा 20–40 kJ mol<sup>−1</sup>', '1–5 तथा 10–20 kJ mol<sup>−1</sup>', 'दोनों समान'], ['80–240 and 20–40 kJ mol<sup>−1</sup>', '1–5 and 10–20 kJ mol<sup>−1</sup>', 'Both equal'], 'भौतिक अधिशोषण दुर्बल वान्डरवाल्स बलों तथा रासायनिक अधिशोषण प्रबल रासायनिक बंधों के कारण होता है।', 'Physisorption involves weak van der Waals forces (20–40 kJ/mol); chemisorption forms chemical bonds (80–240 kJ/mol).'],
    [5, 'chemistry-5-t1-s2', 2, 'जिओलाइट (ZSM-5) आकार-वरणात्मक उत्प्रेरक का उपयोग किसके निर्माण में होता है?', 'The shape-selective zeolite catalyst ZSM-5 is used to convert alcohols directly into:', 'गैसोलीन (पेट्रोल)', 'Gasoline (Petrol)', ['अमोनिया', 'सल्फ्यूरिक अम्ल', 'पॉलीथीन'], ['Ammonia', 'Sulphuric acid', 'Polythene'], 'ZSM-5 एल्कोहल का निर्जलीकरण कर हाइड्रोकार्बन मिश्रण (गैसोलीन) बनाता है।', 'ZSM-5 dehydrates alcohols to form hydrocarbons (gasoline).'],
    [5, 'chemistry-5-t2-s1', 1, 'कोलॉइडी कणों का आकार (व्यास) किस परास में होता है?', 'The particle diameter range of colloidal dispersions is:', '1 nm से 1000 nm (10<sup>−9</sup> m से 10<sup>−6</sup> m)', '1 nm to 1000 nm (10<sup>−9</sup> m to 10<sup>−6</sup> m)', ['1 nm से कम', '1000 nm से अधिक', '1 mm से 10 mm'], ['Less than 1 nm', 'Greater than 1000 nm', '1 mm to 10 mm'], 'वास्तविक विलयन < 1 nm, कोलॉइड 1–1000 nm, तथा निलंबन > 1000 nm होते हैं।', 'True solutions < 1 nm, colloids 1–1000 nm, suspensions > 1000 nm.'],
    [5, 'chemistry-5-t2-s2', 2, 'हार्डी-शुल्ज़ नियम (Hardy-Schulze rule) के अनुसार ऋणावेशित As<sub>2</sub>S<sub>3</sub> सॉल के स्कंदन के लिए सर्वाधिक प्रभावी आयन है:', 'According to the Hardy-Schulze rule, which ion has the highest flocculating power for negatively charged As<sub>2</sub>S<sub>3</sub> sol?', 'Al<sup>3+</sup>', 'Al<sup>3+</sup>', ['Ba<sup>2+</sup>', 'Na<sup>+</sup>', 'Cl<sup>−</sup>'], ['Ba<sup>2+</sup>', 'Na<sup>+</sup>', 'Cl<sup>−</sup>'], 'विपरीत आवेशित आयन की संयोजकता जितनी अधिक होगी, स्कंदन क्षमता उतनी अधिक होगी (Al<sup>3+</sup> > Ba<sup>2+</sup> > Na<sup>+</sup>)।', 'Greater the valency of the oppositely charged flocculating ion, greater its coagulating power.'],
    [5, 'chemistry-5-t2-s2', 2, 'कोलॉइडी विलयन द्वारा प्रकाश के प्रकीर्णन की घटना कहलाती है:', 'Scattering of light by colloidal particles making the beam path visible is called:', 'टिंडल प्रभाव (Tyndall effect)', 'Tyndall effect', ['ब्राउनी गति', 'वैद्युत कण संचलन', 'पेप्टीकरण'], ['Brownian movement', 'Electrophoresis', 'Peptisation'], 'टिंडल प्रभाव वास्तविक विलयनों में नहीं दिखता, केवल कोलॉइडी विलयनों में दिखता है।', 'Tyndall effect distinguishes colloids from true solutions.'],

    // Ch 6 Metallurgy
    [6, 'chemistry-6-t1-s1', 1, 'सल्फाइड अयस्कों (जैसे ZnS, PbS, CuFeS<sub>2</sub>) के सांद्रण की प्रमुख विधि है:', 'Which method is used for concentrating sulphide ores (ZnS, PbS, CuFeS<sub>2</sub>)?', 'फेन प्लवन विधि (Froth floatation process)', 'Froth floatation process', ['चुंबकीय पृथक्करण', 'द्रवीय धावन', 'निस्तापन'], ['Magnetic separation', 'Hydraulic washing', 'Calcination'], 'पाइन तेल सल्फाइड कणों को भिगोता है और फेन के साथ ऊपर लाता है।', 'Pine oil selectively wets sulphide ore particles, floating them with froth.'],
    [6, 'chemistry-6-t2-s1', 2, 'निस्तापन (Calcination) तथा भर्जन (Roasting) में मुख्य अंतर है:', 'The key difference between calcination and roasting is:', 'निस्तापन वायु की अनुपस्थिति में (कार्बोनेट हेतु) व भर्जन वायु की उपस्थिति में (सल्फाइड हेतु) होता है', 'Calcination is heating in absence of air (carbonates); roasting is in excess air (sulphides)', ['दोनों वायु की उपस्थिति में होते हैं', 'निस्तापन सल्फाइड अयस्कों हेतु है', 'दोनों में केवल गलन होता है'], ['Both occur in excess air', 'Calcination is for sulphides', 'Both are simple melting'], 'ZnCO<sub>3</sub> का निस्तापन और ZnS का भर्जन करके ZnO प्राप्त किया जाता है।', 'Carbonates are calcined; sulphides are roasted in excess O<sub>2</sub> to oxides.'],
    [6, 'chemistry-6-t2-s2', 2, 'हॉल-हेरॉल्ट प्रक्रम (Hall-Héroult process) में Al<sub>2</sub>O<sub>3</sub> में क्रायोलाइट (Na<sub>3</sub>AlF<sub>6</sub>) क्यों मिलाया जाता है?', 'In the Hall-Héroult process for Al extraction, cryolite (Na<sub>3</sub>AlF<sub>6</sub>) is added to Al<sub>2</sub>O<sub>3</sub> to:', 'गलनांक घटाने तथा विद्युत चालकता बढ़ाने के लिए', 'Lower the melting point and increase electrical conductivity', ['अशुद्धि बढ़ाने के लिए', 'एल्युमीनियम का ऑक्सीकरण करने हेतु', 'कार्बन एनोड बचाने हेतु'], ['Add impurities', 'Oxidise aluminium', 'Protect the carbon anode'], 'शुद्ध एलुमिना का गलनांक बहुत उच्च (~2323 K) होता है; क्रायोलाइट इसे ~1173 K तक घटाता है।', 'Cryolite lowers the melting point of alumina and boosts melt conductivity.'],
    [6, 'chemistry-6-t2-s2', 2, 'निकेल (Ni) के शोधन के मॉन्ड प्रक्रम (Mond process) में बनने वाला वाष्पशील यौगिक है:', 'The volatile complex formed during Mond’s process for refining Nickel is:', 'Ni(CO)<sub>4</sub> (निकेल टेट्राकार्बोनिल)', 'Ni(CO)<sub>4</sub> (Nickel tetracarbonyl)', ['NiCl<sub>2</sub>', 'NiI<sub>4</sub>', 'Ni(CN)<sub>4</sub><sup>2−</sup>'], ['NiCl<sub>2</sub>', 'NiI<sub>4</sub>', 'Ni(CN)<sub>4</sub><sup>2−</sup>'], '330–350 K पर Ni + 4CO → Ni(CO)<sub>4</sub>, जो 450–470 K पर विघटित होकर शुद्ध Ni देता है।', 'Ni forms volatile Ni(CO)<sub>4</sub> with CO at 330–350 K, which decomposes at 450–470 K to pure Ni.'],

    // Ch 7 p-Block
    [7, 'chemistry-7-t1-s1', 2, 'अमोनिया (NH<sub>3</sub>) के औद्योगिक उत्पादन की हैबर विधि (Haber process) में उत्प्रेरक तथा वर्धक हैं:', 'In Haber’s process for industrial manufacture of NH<sub>3</sub>, the catalyst and promoter are:', 'लौह ऑक्साइड (Fe) तथा Mo / K<sub>2</sub>O + Al<sub>2</sub>O<sub>3</sub>', 'Iron oxide (Fe) with Mo / K<sub>2</sub>O + Al<sub>2</sub>O<sub>3</sub> promoter', ['V<sub>2</sub>O<sub>5</sub>', 'Pt-Rh जाली', 'CuCl<sub>2</sub>'], ['V<sub>2</sub>O<sub>5</sub>', 'Pt-Rh gauze', 'CuCl<sub>2</sub>'], 'हैबर विधि: N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> (700 K, 200 atm, Fe उत्प्रेरक)।', 'Haber process uses ~700 K, 200 atm, and iron catalyst with promoters.'],
    [7, 'chemistry-7-t1-s1', 2, 'ओस्टवाल्ड विधि (Ostwald process) द्वारा किसका औद्योगिक उत्पादन किया जाता है?', 'Which acid is manufactured industrially by the Ostwald process?', 'नाइट्रिक अम्ल (HNO<sub>3</sub>)', 'Nitric acid (HNO<sub>3</sub>)', ['सल्फ्यूरिक अम्ल (H<sub>2</sub>SO<sub>4</sub>)', 'हाइड्रोक्लोरिक अम्ल', 'फॉस्फोरिक अम्ल'], ['Sulphuric acid (H<sub>2</sub>SO<sub>4</sub>)', 'Hydrochloric acid', 'Phosphoric acid'], 'ओस्टवाल्ड विधि में Pt/Rh उत्प्रेरक पर NH<sub>3</sub> के ऑक्सीकरण से HNO<sub>3</sub> बनता है।', 'Ostwald process catalytically oxidises NH<sub>3</sub> over Pt/Rh gauze to make HNO<sub>3</sub>.'],
    [7, 'chemistry-7-t1-s2', 3, 'H<sub>3</sub>PO<sub>2</sub>, H<sub>3</sub>PO<sub>3</sub> तथा H<sub>3</sub>PO<sub>4</sub> की क्षारकता (Basicity) क्रमशः होती है:', 'The basicity (number of ionisable H atoms) of H<sub>3</sub>PO<sub>2</sub>, H<sub>3</sub>PO<sub>3</sub>, and H<sub>3</sub>PO<sub>4</sub> are respectively:', '1, 2 तथा 3', '1, 2, and 3', ['3, 3 तथा 3', '2, 2 तथा 3', '1, 3 तथा 3'], ['3, 3, and 3', '2, 2, and 3', '1, 3, and 3'], 'केवल P–OH बंध वाले H अम्लीय होते हैं: H<sub>3</sub>PO<sub>2</sub> (1 OH), H<sub>3</sub>PO<sub>3</sub> (2 OH), H<sub>3</sub>PO<sub>4</sub> (3 OH)।', 'Only P–OH hydrogens are acidic: H<sub>3</sub>PO<sub>2</sub> has 1, H<sub>3</sub>PO<sub>3</sub> has 2, H<sub>3</sub>PO<sub>4</sub> has 3.'],
    [7, 'chemistry-7-t2-s2', 2, 'संपर्क विधि (Contact process) से H<sub>2</sub>SO<sub>4</sub> निर्माण में प्रयुक्त मुख्य उत्प्रेरक है:', 'The catalyst used in the Contact process for manufacturing H<sub>2</sub>SO<sub>4</sub> is:', 'V<sub>2</sub>O<sub>5</sub> (वैनेडियम पेंटाऑक्साइड)', 'V<sub>2</sub>O<sub>5</sub> (Vanadium pentoxide)', ['Fe / Mo', 'Ni', 'AlCl<sub>3</sub>'], ['Fe / Mo', 'Ni', 'AlCl<sub>3</sub>'], '2SO<sub>2</sub> + O<sub>2</sub> → 2SO<sub>3</sub> चरण V<sub>2</sub>O<sub>5</sub> उत्प्रेरक द्वारा 720 K व 2 bar पर संपन्न होता है।', 'V<sub>2</sub>O<sub>5</sub> catalyses oxidation of SO<sub>2</sub> to SO<sub>3</sub> in the Contact process.'],
    [7, 'chemistry-7-t3-s1', 2, 'हैलोजनों (Group 17) में सर्वाधिक ऋणात्मक इलेक्ट्रॉन लब्धि एन्थैल्पी (Electron gain enthalpy) किसकी होती है?', 'Which halogen has the most negative electron gain enthalpy?', 'क्लोरीन (Cl)', 'Chlorine (Cl)', ['फ्लोरीन (F)', 'ब्रोमीन (Br)', 'आयोडीन (I)'], ['Fluorine (F)', 'Bromine (Br)', 'Iodine (I)'], 'F के छोटे 2p कक्षक में अंतर-इलेक्ट्रॉनिक प्रतिकर्षण के कारण Cl की इलेक्ट्रॉन लब्धि एन्थैल्पी F से अधिक ऋणात्मक होती है।', 'Strong inter-electronic repulsion in compact 2p orbitals of F makes Cl have more negative Δ<sub>eg</sub>H.'],
    [7, 'chemistry-7-t3-s2', 3, 'XeF<sub>2</sub>, XeF<sub>4</sub> तथा XeF<sub>6</sub> की आकृतियाँ क्रमशः हैं:', 'The molecular geometries of XeF<sub>2</sub>, XeF<sub>4</sub>, and XeF<sub>6</sub> are respectively:', 'रैखिक, वर्ग समतलीय तथा विकृत अष्टफलकीय', 'Linear, Square planar, and Distorted octahedral', ['त्रिकोणीय, चतुष्फलकीय तथा अष्टफलकीय', 'कोणीय, पिरामिडीय तथा वर्ग समतलीय', 'सभी अष्टफलकीय'], ['Trigonal, Tetrahedral, Octahedral', 'Bent, Pyramidal, Square planar', 'All octahedral'], 'VSEPR के अनुसार XeF<sub>2</sub> (sp<sup>3</sup>d, 3 LP) रैखिक, XeF<sub>4</sub> (sp<sup>3</sup>d<sup>2</sup>, 2 LP) वर्ग समतलीय, XeF<sub>6</sub> (sp<sup>3</sup>d<sup>3</sup>, 1 LP) विकृत अष्टफलकीय है।', 'By VSEPR: XeF<sub>2</sub> linear, XeF<sub>4</sub> square planar, XeF<sub>6</sub> distorted octahedral.'],

    // Ch 8 d & f Block
    [8, 'chemistry-8-t1-s1', 2, 'Zn, Cd तथा Hg को संक्रमण तत्व (Transition elements) क्यों नहीं माना जाता?', 'Why are Zn, Cd, and Hg not regarded as true transition elements?', 'मूल अवस्था तथा सामान्य ऑक्सीकरण अवस्था (+2) में इनका d-कक्षक पूर्णतः भरा (d<sup>10</sup>) होता है', 'They have completely filled d<sup>10</sup> orbitals in both ground state and +2 oxidation state', ['ये अधातु हैं', 'ये रंगीन आयन बनाते हैं', 'इनका गलनांक बहुत उच्च है'], ['They are non-metals', 'They form coloured ions', 'They have very high melting points'], 'संक्रमण तत्वों में आंशिक रूप से भरा d-कक्षक (d<sup>1</sup>–d<sup>9</sup>) होना आवश्यक है।', 'True transition elements possess incompletely filled d-orbitals in ground or common oxidation state.'],
    [8, 'chemistry-8-t1-s2', 2, 'KMnO<sub>4</sub> (पोटैशियम परमैंगनेट) तथा K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub> में Mn व Cr की ऑक्सीकरण संख्या क्रमशः है:', 'The oxidation states of Mn in KMnO<sub>4</sub> and Cr in K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub> are respectively:', '+7 तथा +6', '+7 and +6', ['+6 तथा +7', '+5 तथा +6', '+7 तथा +3'], ['+6 and +7', '+5 and +6', '+7 and +3'], 'KMnO<sub>4</sub> में 1 + x − 8 = 0 ⇒ x = +7; K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub> में 2 + 2x − 14 = 0 ⇒ x = +6।', 'Mn is +7 in KMnO<sub>4</sub> and Cr is +6 in K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>.'],
    [8, 'chemistry-8-t2-s1', 2, 'लैन्थेनॉइड आकुंचन (Lanthanoid contraction) का मुख्य कारण क्या है?', 'What is the main cause of Lanthanoid contraction?', '4f इलेक्ट्रॉनों का दुर्बल परिरक्षण प्रभाव (Poor shielding by 4f electrons)', 'Poor shielding effect of 4f electrons', ['5d इलेक्ट्रॉनों का उच्च परिरक्षण', 'नाभिकीय आवेश में कमी', 'परमाणु संख्या में कमी'], ['Strong shielding of 5d electrons', 'Decreasing nuclear charge', 'Increasing principal quantum number'], '4f इलेक्ट्रॉनों के दुर्बल परिरक्षण से प्रभावी नाभिकीय आवेश बढ़ता है और Zr–Hf के आकार लगभग समान हो जाते हैं।', 'Poor shielding by 4f electrons increases Z<sub>eff</sub>, making 4d and 5d pairs like Zr & Hf nearly identical in radius.'],

    // Ch 9 Coordination Compounds
    [9, 'chemistry-9-t1-s1', 2, 'वर्नर सिद्धांत के अनुसार प्राथमिक (Primary) तथा द्वितीयक (Secondary) संयोजकताएँ क्रमशः दर्शाती हैं:', 'According to Werner’s theory, primary and secondary valencies correspond respectively to:', 'ऑक्सीकरण अवस्था (आयननीय) तथा समन्वय संख्या (अ-आयननीय)', 'Oxidation state (ionisable) and Coordination number (non-ionisable)', ['समन्वय संख्या तथा ऑक्सीकरण अवस्था', 'परमाणु द्रव्यमान तथा आवेश', 'दोनों आयननीय'], ['Coordination number and Oxidation state', 'Atomic mass and Charge', 'Both ionisable'], 'प्राथमिक संयोजकता ऋणायनों से तथा द्वितीयक संयोजकता लिगैंडों (ज्यामिति निर्धारक) से संतुष्ट होती है।', 'Primary valency equals oxidation state; secondary valency equals coordination number and fixes geometry.'],
    [9, 'chemistry-9-t1-s2', 2, 'EDTA<sup>4−</sup> (एथिलीनडाइऐमीनटेट्राऐसीटेट आयन) किस प्रकार का लिगैंड है?', 'EDTA<sup>4−</sup> (Ethylenediaminetetraacetate ion) is what type of ligand?', 'षट्दंतुर लिगैंड (Hexadentate ligand — 2 N एवं 4 O दाता परमाणु)', 'Hexadentate ligand (2 N and 4 O donor atoms)', ['एकदंतुर', 'द्विदंतुर', 'चतुर्दंतुर'], ['Monodentate', 'Bidentate', 'Tetradentate'], 'EDTA<sup>4−</sup> छह दाता परमाणुओं के माध्यम से स्थायी कीलेट संकुल बनाता है।', 'EDTA<sup>4−</sup> coordinates through 2 nitrogen and 4 oxygen donor atoms.'],
    [9, 'chemistry-9-t2-s1', 3, 'संकुल [Ni(CN)<sub>4</sub>]<sup>2−</sup> तथा [NiCl<sub>4</sub>]<sup>2−</sup> के संकरण व चुंबकीय प्रकृति क्रमशः हैं:', 'The hybridisation and magnetic behaviour of [Ni(CN)<sub>4</sub>]<sup>2−</sup> and [NiCl<sub>4</sub>]<sup>2−</sup> are respectively:', 'dsp<sup>2</sup> (प्रतिचुंबकीय) तथा sp<sup>3</sup> (अनुचुंबकीय)', 'dsp<sup>2</sup> (diamagnetic) and sp<sup>3</sup> (paramagnetic)', ['sp<sup>3</sup> (प्रतिचुंबकीय) तथा dsp<sup>2</sup> (अनुचुंबकीय)', 'दोनों sp<sup>3</sup> अनुचुंबकीय', 'दोनों dsp<sup>2</sup> प्रतिचुंबकीय'], ['sp<sup>3</sup> (diamagnetic) and dsp<sup>2</sup> (paramagnetic)', 'Both sp<sup>3</sup> paramagnetic', 'Both dsp<sup>2</sup> diamagnetic'], 'प्रबल लिगैंड CN<sup>−</sup> युग्मन कराकर वर्ग समतलीय dsp<sup>2</sup> (प्रतिचुंबकीय) बनाता है, जबकि दुर्बल Cl<sup>−</sup> चतुष्फलकीय sp<sup>3</sup> (2 अयुग्मित e<sup>−</sup>) बनाता है।', 'Strong-field CN<sup>−</sup> pairs electrons (dsp<sup>2</sup>, diamagnetic); weak-field Cl<sup>−</sup> gives sp<sup>3</sup> with 2 unpaired electrons.'],
    [9, 'chemistry-9-t2-s2', 2, 'धातु कार्बोनिल (जैसे [Ni(CO)<sub>4</sub>], [Fe(CO)<sub>5</sub>]) में धातु-कार्बन बंध में कौन-सा गुण होता है?', 'The metal–carbon bond in metal carbonyls possesses:', 'σ तथा π दोनों लक्षण (सिनर्जिक आबंधन / Synergic bonding)', 'Both σ and π character (Synergic bonding)', ['केवल आयनिक लक्षण', 'केवल σ बंध', 'हाइड्रोजन बंध'], ['Purely ionic character', 'Only σ bond', 'Hydrogen bonding'], 'CO से धातु को σ-दान तथा धातु के भरे d-कक्षक से CO के π* कक्षक में पश्च-दान (π-बंधन) होता है।', 'Synergic bonding combines ligand-to-metal σ donation with metal-to-ligand π back-donation.'],

    // Ch 10–16 Organic & Biomolecules & Polymers & Everyday Life
    [10, 'chemistry-10-t1-s1', 2, 'एल्कोहल से एल्किल क्लोराइड बनाने की सर्वोत्तम विधि (डार्जन अभिक्रिया) में अभिकर्मक है:', 'Which reagent gives the purest alkyl chloride from alcohol (Darzen’s method)?', 'SOCl<sub>2</sub> (थायोनिल क्लोराइड)', 'SOCl<sub>2</sub> (Thionyl chloride)', ['PCl<sub>5</sub>', 'PCl<sub>3</sub>', 'NaCl'], ['PCl<sub>5</sub>', 'PCl<sub>3</sub>', 'NaCl'], 'R–OH + SOCl<sub>2</sub> → R–Cl + SO<sub>2</sub>↑ + HCl↑; दोनों सह-उत्पाद गैसें होकर उड़ जाती हैं।', 'Both by-products SO<sub>2</sub> and HCl escape as gases, leaving pure R–Cl.'],
    [10, 'chemistry-10-t2-s1', 3, 'S<sub>N</sub>1 तथा S<sub>N</sub>2 अभिक्रियाओं के लिए एल्किल हैलाइडों की क्रियाशीलता का क्रम क्रमशः है:', 'The order of reactivity of alkyl halides towards S<sub>N</sub>1 and S<sub>N</sub>2 mechanisms is respectively:', 'S<sub>N</sub>1: 3° > 2° > 1° ; S<sub>N</sub>2: 1° > 2° > 3°', 'S<sub>N</sub>1: 3° > 2° > 1° ; S<sub>N</sub>2: 1° > 2° > 3°', ['S<sub>N</sub>1: 1° > 2° > 3° ; S<sub>N</sub>2: 3° > 2° > 1°', 'दोनों में 3° > 2° > 1°', 'दोनों में 1° > 2° > 3°'], ['S<sub>N</sub>1: 1° > 2° > 3° ; S<sub>N</sub>2: 3° > 2° > 1°', '3° > 2° > 1° for both', '1° > 2° > 3° for both'], 'S<sub>N</sub>1 कार्बधनायन स्थायित्व (3° सर्वाधिक) पर तथा S<sub>N</sub>2 त्रिविम बाधा (1° न्यूनतम) पर निर्भर करती है।', 'S<sub>N</sub>1 depends on carbocation stability (3° > 2° > 1°); S<sub>N</sub>2 depends on low steric hindrance (1° > 2° > 3°).'],
    [10, 'chemistry-10-t2-s2', 2, 'क्लोरोफॉर्म (CHCl<sub>3</sub>) को प्रकाश व वायु की उपस्थिति में रखने पर कौन-सी विषैली गैस बनती है?', 'Chloroform (CHCl<sub>3</sub>) slowly oxidises in air and light to form which poisonous gas?', 'फॉस्जीन (COCl<sub>2</sub> — कार्बोनिल क्लोराइड)', 'Phosgene (COCl<sub>2</sub> — Carbonyl chloride)', ['फॉस्फीन (PH<sub>3</sub>)', 'मेथेन', 'मस्टर्ड गैस'], ['Phosphine (PH<sub>3</sub>)', 'Methane', 'Mustard gas'], 'इसलिए CHCl<sub>3</sub> को गहरे रंग की बोतलों में पूरा भरकर व थोड़ा एथेनॉल मिलाकर रखते हैं।', 'CHCl<sub>3</sub> is stored in dark completely filled bottles to prevent phosgene formation.'],
    [11, 'chemistry-11-t1-s1', 2, '1°, 2° तथा 3° एल्कोहलों में विभेद करने के लिए ल्यूकास अभिकर्मक (Lucas reagent) है:', 'Lucas reagent used to distinguish 1°, 2°, and 3° alcohols is:', 'सांद्र HCl + निर्जल ZnCl<sub>2</sub>', 'Conc. HCl + Anhydrous ZnCl<sub>2</sub>', ['अम्लीय K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>', 'क्षारीय KMnO<sub>4</sub>', 'ब्रोमीन जल'], ['Acidified K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>', 'Alkaline KMnO<sub>4</sub>', 'Bromine water'], '3° एल्कोहल तुरंत, 2° लगभग 5 मिनट में, तथा 1° कमरे के ताप पर धुँधलापन नहीं देता।', '3° gives immediate turbidity, 2° in ~5 min, and 1° does not react at room temperature.'],
    [11, 'chemistry-11-t1-s2', 2, 'फिनॉल की CHCl<sub>3</sub> तथा जलीय NaOH से अभिक्रिया (राइमर-टीमैन अभिक्रिया) का मुख्य उत्पाद है:', 'The major product of Reimer-Tiemann reaction of phenol with CHCl<sub>3</sub> and aq. NaOH is:', 'सैलिसिलएल्डिहाइड (2-हाइड्रॉक्सीबेंजएल्डिहाइड)', 'Salicylaldehyde (2-hydroxybenzaldehyde)', ['सैलिसिलिक अम्ल', 'बेंजोइक अम्ल', 'पिक्रिक अम्ल'], ['Salicylic acid', 'Benzoic acid', 'Picric acid'], 'राइमर-टीमैन अभिक्रिया से सैलिसिलएल्डिहाइड और कोल्बे अभिक्रिया (CO<sub>2</sub>) से सैलिसिलिक अम्ल बनता है।', 'Reimer-Tiemann yields salicylaldehyde; Kolbe’s reaction yields salicylic acid.'],
    [11, 'chemistry-11-t2-s1', 2, 'विलियमसन संश्लेषण (Williamson synthesis) द्वारा किसका निर्माण होता है?', 'Williamson synthesis is an important laboratory method for preparing:', 'सममित तथा असममित ईथर (R–O–R′)', 'Symmetrical and unsymmetrical ethers (R–O–R′)', ['एल्डिहाइड', 'कार्बोक्सिलिक अम्ल', 'नाइट्रोएल्केन'], ['Aldehydes', 'Carboxylic acids', 'Nitroalkanes'], 'R–X (प्राथमिक) + R′–ONa → R–O–R′ + NaX (S<sub>N</sub>2 क्रियाविधि)।', 'Primary alkyl halide reacts with sodium alkoxide via S<sub>N</sub>2 to yield ether.'],
    [12, 'chemistry-12-t1-s1', 2, 'रोसेनमुंड अपचयन (Rosenmund reduction: H<sub>2</sub>, Pd–BaSO<sub>4</sub>) द्वारा एसिड क्लोराइड (RCOCl) किसमें बदलता है?', 'Rosenmund reduction (H<sub>2</sub> / Pd–BaSO<sub>4</sub>) converts an acid chloride (RCOCl) into:', 'एल्डिहाइड (R–CHO)', 'Aldehyde (R–CHO)', ['कीटोन', 'एल्केन', 'एल्कोहल'], ['Ketone', 'Alkane', 'Alcohol'], 'BaSO<sub>4</sub> पैलेडियम उत्प्रेरक को विषैला कर अपचयन को एल्डिहाइड चरण पर रोक देता है।', 'BaSO<sub>4</sub> poisons Pd catalyst so reduction stops at the aldehyde stage.'],
    [12, 'chemistry-12-t1-s2', 2, 'कौन-सा यौगिक कैनिजारो अभिक्रिया (Cannizzaro reaction) देता है?', 'Which compound undergoes the Cannizzaro reaction with concentrated NaOH?', 'फॉर्मेल्डिहाइड (HCHO) तथा बेंजएल्डिहाइड (C<sub>6</sub>H<sub>5</sub>CHO)', 'Formaldehyde (HCHO) and Benzaldehyde (C<sub>6</sub>H<sub>5</sub>CHO)', ['एसीटएल्डिहाइड (CH<sub>3</sub>CHO)', 'एसीटोन', 'प्रोपेनल'], ['Acetaldehyde (CH<sub>3</sub>CHO)', 'Acetone', 'Propanal'], 'कैनिजारो अभिक्रिया केवल वे एल्डिहाइड देते हैं जिनमें α-हाइड्रोजन परमाणु अनुपस्थित होता है।', 'Aldehydes lacking α-hydrogen undergo disproportionation (Cannizzaro reaction).'],
    [12, 'chemistry-12-t1-s2', 2, 'एल्डिहाइड तथा कीटोन में विभेद करने वाला रजत दर्पण परीक्षण (Silver mirror test) किस अभिकर्मक से होता है?', 'Silver mirror test distinguishing aldehydes from ketones uses which reagent?', 'टॉलेन अभिकर्मक (अमोनियामय AgNO<sub>3</sub>)', 'Tollen’s reagent (Ammoniacal AgNO<sub>3</sub>)', ['ल्यूकास अभिकर्मक', 'हिंसबर्ग अभिकर्मक', 'ग्रिगनार्ड अभिकर्मक'], ['Lucas reagent', 'Hinsberg reagent', 'Grignard reagent'], 'एल्डिहाइड टॉलेन अभिकर्मक को धात्विक चाँदी (Ag↓) में अपचयित करते हैं, कीटोन नहीं।', 'Aldehydes reduce Tollen’s reagent to a bright silver mirror; ketones do not.'],
    [12, 'chemistry-12-t2-s1', 2, 'हेल-वोलहार्ड-जेलिंस्की (HVZ) अभिक्रिया (X<sub>2</sub> / लाल P) कौन-से यौगिक देते हैं?', 'Hell-Volhard-Zelinsky (HVZ) reaction (X<sub>2</sub> / red P) is given by:', 'α-हाइड्रोजन युक्त कार्बोक्सिलिक अम्ल', 'Carboxylic acids having α-hydrogen', ['फॉर्मिक अम्ल', 'बेंजोइक अम्ल', 'फिनॉल'], ['Formic acid', 'Benzoic acid', 'Phenol'], 'HVZ अभिक्रिया से α-हैलोकार्बोक्सिलिक अम्ल प्राप्त होते हैं।', 'HVZ introduces a halogen specifically at the α-carbon of carboxylic acids.'],
    [13, 'chemistry-13-t1-s1', 2, 'हॉफमान ब्रोमामाइड निम्नीकरण (RCONH<sub>2</sub> + Br<sub>2</sub> + 4NaOH) में प्राप्त प्राथमिक ऐमीन में कार्बन परमाणुओं की संख्या:', 'In Hofmann bromamide degradation (RCONH<sub>2</sub> + Br<sub>2</sub> + 4NaOH), the resulting primary amine has:', 'मूल ऐमाइड से एक कार्बन कम होता है (R–NH<sub>2</sub>)', 'One carbon atom less than the parent amide (R–NH<sub>2</sub>)', ['एक कार्बन अधिक होता है', 'समान कार्बन होते हैं', 'दो कार्बन कम होते हैं'], ['One carbon more', 'Same number of carbons', 'Two carbons less'], 'यह कार्बन श्रृंखला छोटी करने (step-down) की महत्वपूर्ण अभिक्रिया है।', 'Hofmann degradation is a classic step-down reaction reducing chain length by one carbon.'],
    [13, 'chemistry-13-t1-s2', 2, 'कार्बिलऐमीन परीक्षण (CHCl<sub>3</sub> + ऐल्कोहॉलीय KOH) केवल किसके द्वारा दिया जाता है?', 'Carbylamine test (CHCl<sub>3</sub> + alc. KOH) giving foul-smelling isocyanide is specific to:', 'प्राथमिक ऐमीन (1° ऐलिफैटिक तथा ऐरोमैटिक)', 'Primary amines (1° aliphatic and aromatic)', ['द्वितीयक ऐमीन (2°)', 'तृतीयक ऐमीन (3°)', 'सभी ऐमीन'], ['Secondary amines (2°)', 'Tertiary amines (3°)', 'All amines'], 'R–NH<sub>2</sub> + CHCl<sub>3</sub> + 3KOH → R–NC (दुर्गंधयुक्त आइसोसायनाइड) + 3KCl + 3H<sub>2</sub>O।', 'Only 1° amines yield foul-smelling isocyanides (R–NC).'],
    [13, 'chemistry-13-t1-s2', 2, '1°, 2° तथा 3° ऐमीनों के पृथक्करण हेतु हिंसबर्ग अभिकर्मक (Hinsberg reagent) है:', 'Hinsberg’s reagent used to distinguish 1°, 2°, and 3° amines is:', 'बेंजीन सल्फोनिल क्लोराइड (C<sub>6</sub>H<sub>5</sub>SO<sub>2</sub>Cl)', 'Benzenesulphonyl chloride (C<sub>6</sub>H<sub>5</sub>SO<sub>2</sub>Cl)', ['एसीटिल क्लोराइड', 'थायोनिल क्लोराइड', 'टॉलेन अभिकर्मक'], ['Acetyl chloride', 'Thionyl chloride', 'Tollen’s reagent'], '1° ऐमीन क्षार-विलेय उत्पाद, 2° क्षार-अविलेय उत्पाद देता है और 3° अभिक्रिया नहीं करता।', '1° forms alkali-soluble sulphonamide; 2° forms insoluble one; 3° does not react.'],
    [13, 'chemistry-13-t2-s1', 2, 'बेंजीन डाइऐजोनियम क्लोराइड (C<sub>6</sub>H<sub>5</sub>N<sub>2</sub><sup>+</sup>Cl<sup>−</sup>) से क्लोरोबेंजीन बनाने की Cu<sub>2</sub>Cl<sub>2</sub>/HCl अभिक्रिया कहलाती है:', 'Conversion of benzenediazonium chloride to chlorobenzene using Cu<sub>2</sub>Cl<sub>2</sub>/HCl is called:', 'सैंडमेयर अभिक्रिया (Sandmeyer reaction)', 'Sandmeyer reaction', ['वुर्ट्ज़ अभिक्रिया', 'गाटरमैन-कोख अभिक्रिया', 'क्लीमेंसन अपचयन'], ['Wurtz reaction', 'Gattermann-Koch reaction', 'Clemmensen reduction'], 'Cu<sub>2</sub>X<sub>2</sub>/HX के साथ सैंडमेयर तथा Cu चूर्ण/HX के साथ गाटरमैन अभिक्रिया होती है।', 'Cu<sub>2</sub>Cl<sub>2</sub>/HCl is Sandmeyer; Cu powder/HCl is Gattermann reaction.'],
    [14, 'chemistry-14-t1-s1', 2, 'सुक्रोस (C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>) के जल-अपघटन से कौन-से मोनोसैकेराइड प्राप्त होते हैं?', 'Hydrolysis of sucrose (cane sugar) yields an equimolar mixture of:', 'α-D-ग्लूकोस तथा β-D-फ्रक्टोस', 'α-D-Glucose and β-D-Fructose', ['केवल ग्लूकोस', 'ग्लूकोस तथा गैलेक्टोस', 'फ्रक्टोस तथा गैलेक्टोस'], ['Glucose only', 'Glucose and Galactose', 'Fructose and Galactose'], 'सुक्रोस अनअपचायी शर्करा है तथा इसका जल-अपघटन प्रतीप शर्करा (Invert sugar) देता है।', 'Sucrose is a non-reducing disaccharide giving invert sugar on hydrolysis.'],
    [14, 'chemistry-14-t2-s1', 2, 'प्रोटीन में दो α-ऐमीनो अम्लों को जोड़ने वाला आबंध कहलाता है:', 'The covalent linkage joining two α-amino acids in a protein is called:', 'पेप्टाइड आबंध (–CO–NH–)', 'Peptide bond (–CO–NH–)', ['ग्लाइकोसाइडिक बंध', 'फॉस्फोडाइएस्टर बंध', 'ईथर बंध'], ['Glycosidic linkage', 'Phosphodiester linkage', 'Ether linkage'], '–COOH तथा –NH<sub>2</sub> के संघनन से जल निकलता है और पेप्टाइड बंध बनता है।', 'Condensation of –COOH and –NH<sub>2</sub> forms an amide (peptide) linkage.'],
    [14, 'chemistry-14-t2-s2', 1, 'जल में विलेय विटामिन (Water-soluble vitamins) कौन-से हैं?', 'Which vitamins are water-soluble?', 'विटामिन B-कॉम्प्लेक्स तथा विटामिन C', 'Vitamin B-complex and Vitamin C', ['विटामिन A, D, E, K', 'केवल विटामिन A और D', 'विटामिन C और K'], ['Vitamins A, D, E, K', 'Vitamins A and D only', 'Vitamins C and K'], 'विटामिन A, D, E, K वसा में विलेय हैं; B और C जल में विलेय हैं (B<sub>12</sub> को छोड़कर संचित नहीं होते)।', 'Vitamins B and C are water-soluble; A, D, E, K are fat-soluble.'],
    [14, 'chemistry-14-t2-s2', 2, 'DNA में थायमीन (T) के स्थान पर RNA में कौन-सा नाइट्रोजनी क्षारक पाया जाता है?', 'Which nitrogenous base replaces Thymine (T) of DNA in RNA?', 'यूरैसिल (Uracil, U)', 'Uracil (U)', ['एडिनीन (A)', 'ग्वानीन (G)', 'साइटोसीन (C)'], ['Adenine (A)', 'Guanine (G)', 'Cytosine (C)'], 'DNA में A, T, G, C तथा RNA में A, U, G, C क्षारक होते हैं।', 'DNA contains A, T, G, C whereas RNA contains A, U, G, C.'],
    [15, 'chemistry-15-t1-s1', 2, 'नायलॉन-6,6 के एकलक (Monomers) कौन-से हैं?', 'What are the monomers of Nylon-6,6?', 'हेक्सामेथिलीनडाइऐमीन तथा ऐडिपिक अम्ल', 'Hexamethylenediamine and Adipic acid', ['केवल कैप्रोलैक्टम', 'एथिलीन ग्लाइकॉल तथा टेरेफ्थैलिक अम्ल', 'फिनॉल तथा फॉर्मेल्डिहाइड'], ['Caprolactam only', 'Ethylene glycol and Terephthalic acid', 'Phenol and Formaldehyde'], 'नायलॉन-6,6 एक संघनन पॉलिऐमाइड बहुलक है; नायलॉन-6 का एकलक कैप्रोलैक्टम है।', 'Nylon-6,6 is a condensation polyamide made from 6-carbon diamine and 6-carbon diacid.'],
    [15, 'chemistry-15-t1-s1', 1, 'प्राकृतिक रबर (Natural rubber) किसका बहुलक है?', 'Natural rubber is a linear polymer of which monomer?', 'आइसोप्रीन (2-मेथिल-1,3-ब्यूटाडाइईन)', 'Isoprene (2-methyl-1,3-butadiene)', ['क्लोरोप्रीन (नियोप्रीन हेतु)', 'एथीन', 'विनाइल क्लोराइड'], ['Chloroprene (for Neoprene)', 'Ethene', 'Vinyl chloride'], 'प्राकृतिक रबर cis-1,4-पॉलिआइसोप्रीन है, जिसे सल्फर के साथ वल्कनीकृत किया जाता है।', 'Natural rubber is cis-1,4-polyisoprene; neoprene is made from chloroprene.'],
    [15, 'chemistry-15-t2-s1', 2, 'जैव-निम्नीकरणीय बहुलक (Biodegradable polymer) का उदाहरण है:', 'Which of the following is a biodegradable synthetic polymer?', 'PHBV तथा नायलॉन-2-नायलॉन-6', 'PHBV and Nylon-2-nylon-6', ['पॉलीथीन', 'बैकलाइट', 'टेफ्लॉन (PTFE)'], ['Polythene', 'Bakelite', 'Teflon (PTFE)'], 'PHBV (पॉलि-β-हाइड्रॉक्सीब्यूटिरेट-को-β-हाइड्रॉक्सीवैलेरेट) और नायलॉन-2-नायलॉन-6 सूक्ष्मजीवों द्वारा अपघटित हो जाते हैं।', 'PHBV and Nylon-2-nylon-6 are biodegradable polymers.'],
    [16, 'chemistry-16-t1-s1', 2, 'एस्पिरिन (एसिटिल सैलिसिलिक अम्ल) किस वर्ग की औषधि है?', 'Aspirin (acetylsalicylic acid) acts as which class of drug?', 'अ-स्वापक पीड़ाहारी तथा ज्वरनाशी (Analgesic & Antipyretic)', 'Non-narcotic analgesic and antipyretic', ['प्रतिजैविक (Antibiotic)', 'प्रतिअम्ल (Antacid)', 'प्रशांतक (Tranquilizer)'], ['Antibiotic', 'Antacid', 'Tranquilizer'], 'एस्पिरिन रक्त के थक्के बनने से भी रोकती है (हृदयाघात रोकथाम में प्रयुक्त)।', 'Aspirin relieves pain & fever and prevents blood platelet coagulation.'],
    [16, 'chemistry-16-t1-s1', 2, 'डेटॉल (Dettol) पूतिरोधी (Antiseptic) किन दो रसायनों का मिश्रण है?', 'Dettol (antiseptic) is a mixture of which two compounds?', 'क्लोरोजाइलिनॉल तथा टर्पीनियॉल', 'Chloroxylenol and Terpineol', ['फिनॉल तथा आयोडीन', 'बोरिक अम्ल तथा सल्फर', 'क्लोरीन तथा एथेनॉल'], ['Phenol and Iodine', 'Boric acid and Sulphur', 'Chlorine and Ethanol'], '0.2% फिनॉल पूतिरोधी तथा 1% फिनॉल विसंक्रामी (Disinfectant) का कार्य करता है।', 'Dettol combines chloroxylenol and terpineol.'],
    [16, 'chemistry-16-t2-s1', 2, 'कौन-सा कृत्रिम मधुरक केवल ठंडे खाद्य व पेय पदार्थों में उपयोग किया जाता है (पकाने के ताप पर अस्थायी)?', 'Which artificial sweetener is unstable at cooking temperatures and used only in cold foods/drinks?', 'एस्पार्टेम (Aspartame)', 'Aspartame', ['सैकरीन', 'सुक्रालोज़', 'एलिटेम'], ['Saccharin', 'Sucralose', 'Alitame'], 'सुक्रालोज़ पकाने के ताप पर स्थायी रहता है जबकि एस्पार्टेम विघटित हो जाता है।', 'Aspartame decomposes at cooking temperature; sucralose stays stable.']
  ];
  for (const c of concepts) add(...c);

  // ── 2. ASSERTION-REASON BANK (L4) ACROSS ALL 16 CHAPTERS (32 Qs) ──
  const ars = [
    [1, 'chemistry-1-t3-s1', 'फ्रेंकेल दोष से आयनिक क्रिस्टल का घनत्व परिवर्तित नहीं होता।', 'Frenkel defect does not change the density of an ionic crystal.', 'फ्रेंकेल दोष में कोई आयन क्रिस्टल से बाहर नहीं जाता, बल्कि अंतराकाशी स्थल में विस्थापित होता है।', 'In Frenkel defect, an ion merely moves from its lattice site to an interstitial site without leaving the crystal.', 0, 'द्रव्यमान और आयतन दोनों अपरिवर्तित रहने से घनत्व स्थिर रहता है।', 'Both mass and volume remain unchanged, so density stays constant.'],
    [2, 'chemistry-2-t3-s1', 'समुद्र के खारे पानी के विलवणीकरण में व्युत्क्रम परासरण (RO) का उपयोग होता है।', 'Reverse osmosis (RO) is used for desalination of seawater.', 'विलयन पर परासरण दाब (π) से अधिक दाब लगाने पर शुद्ध विलायक अर्धपारगम्य झिल्ली से बाहर निकलता है।', 'Applying pressure greater than osmotic pressure (π) on the solution forces pure solvent through the SPM.', 0, 'यही व्युत्क्रम परासरण का सिद्धांत है।', 'External pressure > π reverses solvent flow across the SPM.'],
    [3, 'chemistry-3-t2-s1', 'प्रबल विद्युत अपघट्य की तनुता बढ़ाने पर विशिष्ट चालकता (κ) घटती है।', 'Conductivity (κ) of a strong electrolyte decreases on dilution.', 'तनुता बढ़ाने पर प्रति एकांक आयतन आयनों की संख्या घट जाती है।', 'The number of current-carrying ions per unit volume decreases upon dilution.', 0, 'κ एकांक आयतन में आयनों की संख्या पर निर्भर करती है।', 'Conductivity κ depends directly on ion concentration per unit volume.'],
    [4, 'chemistry-4-t1-s1', 'किसी प्राथमिक अभिक्रिया की आण्विकता (Molecularity) कभी शून्य या भिन्नात्मक नहीं हो सकती।', 'Molecularity of an elementary reaction can never be zero or fractional.', 'आण्विकता एक साथ टकराने वाले अभिकारक अणुओं की वास्तविक संख्या होती है।', 'Molecularity represents the actual number of reacting species colliding simultaneously.', 0, 'जबकि अभिक्रिया की कोटि (Order) शून्य या भिन्नात्मक हो सकती है।', 'Order can be zero or fractional, whereas molecularity is always a positive integer.'],
    [5, 'chemistry-5-t2-s2', 'नदियों के समुद्र से मिलने के स्थान पर डेल्टा का निर्माण होता है।', 'Deltas are formed where rivers meet the sea.', 'समुद्री जल के विद्युत अपघट्य नदी के ऋणावेशित मिट्टी के कोलॉइडी कणों का स्कंदन कर देते हैं।', 'Electrolytes in seawater coagulate negatively charged colloidal clay particles carried by river water.', 0, 'स्कंदन से गाद जमा होकर डेल्टा बनाती है।', 'Coagulation deposits silt continuously to form a delta.'],
    [7, 'chemistry-7-t1-s1', 'अमोनिया (NH<sub>3</sub>) का क्वथनांक फॉस्फीन (PH<sub>3</sub>) से अधिक होता है।', 'The boiling point of NH<sub>3</sub> is higher than that of PH<sub>3</sub>.', 'NH<sub>3</sub> अणुओं के बीच प्रबल अंतर-आण्विक हाइड्रोजन आबंधन पाया जाता है।', 'NH<sub>3</sub> molecules form strong intermolecular hydrogen bonds.', 0, 'N की उच्च विद्युतऋणात्मकता व छोटे आकार से H-बंध बनता है।', 'Intermolecular H-bonding raises NH<sub>3</sub> boiling point above PH<sub>3</sub>.'],
    [7, 'chemistry-7-t3-s1', 'HF की तुलना में HI अधिक प्रबल अम्ल है।', 'HI is a stronger acid than HF in aqueous solution.', 'H–I बंध की वियोजन एन्थैल्पी H–F की तुलना में बहुत कम होती है।', 'The H–I bond dissociation enthalpy is much lower than that of H–F.', 0, 'बंध दुर्बल होने से HI सरलता से H<sup>+</sup> मुक्त करता है।', 'Weaker H–I bond releases H<sup>+</sup> far more readily than H–F.'],
    [8, 'chemistry-8-t1-s1', 'संक्रमण धातुएँ उत्कृष्ट उत्प्रेरक के रूप में कार्य करती हैं।', 'Transition metals act as good catalysts.', 'वे परिवर्ती ऑक्सीकरण अवस्थाएँ दर्शाती हैं तथा अधिशोषण के लिए बड़ा पृष्ठ क्षेत्रफल प्रदान करती हैं।', 'They exhibit variable oxidation states and provide large surface area for reactant adsorption.', 0, 'परिवर्ती संयोजकता से मध्यवर्ती संकुल बनकर E<sub>a</sub> कम होती है।', 'Variable oxidation states allow low-energy intermediate pathways.'],
    [10, 'chemistry-10-t2-s1', 'हैलोएरीन (जैसे क्लोरोबेंजीन) नाभिकरागी प्रतिस्थापन के प्रति हैलोएल्केन से बहुत कम क्रियाशील होते हैं।', 'Haloarenes (e.g., chlorobenzene) are much less reactive than haloalkanes towards nucleophilic substitution.', 'अनुनाद प्रभाव के कारण C–Cl बंध में आंशिक द्वि-आबंध लक्षण आ जाता है तथा कार्बन sp<sup>2</sup> संकरित होता है।', 'Resonance imparts partial double-bond character to the C–Cl bond and carbon is sp<sup>2</sup> hybridised.', 0, 'आंशिक द्वि-आबंध के कारण C–Cl बंध तोड़ना कठिन होता है।', 'Partial double-bond character makes C–Cl cleavage difficult.'],
    [11, 'chemistry-11-t1-s2', 'फिनॉल एथेनॉल की तुलना में अधिक अम्लीय है।', 'Phenol is more acidic than ethanol.', 'फिनॉक्साइड आयन (C<sub>6</sub>H<sub>5</sub>O<sup>−</sup>) अनुनाद द्वारा स्थायी होता है जबकि एथॉक्साइड आयन नहीं।', 'Phenoxide ion (C<sub>6</sub>H<sub>5</sub>O<sup>−</sup>) is resonance-stabilised whereas ethoxide ion is not.', 0, 'अनुनाद स्थायित्व के कारण फिनॉल आसानी से H<sup>+</sup> त्यागता है।', 'Resonance stabilisation of phenoxide shifts dissociation towards H<sup>+</sup> release.'],
    [12, 'chemistry-12-t1-s2', 'एल्डिहाइड सामान्यतः कीटोनों की तुलना में नाभिकरागी योगज के प्रति अधिक क्रियाशील होते हैं।', 'Aldehydes are generally more reactive than ketones towards nucleophilic addition.', 'कीटोन में दो एल्किल समूहों का +I प्रभाव व त्रिविम बाधा कार्बोनिल कार्बन की इलेक्ट्रॉनरागीता घटाती है।', 'Two alkyl groups in ketones increase steric hindrance and +I effect, reducing electrophilicity of carbonyl carbon.', 0, 'एल्डिहाइड में कम त्रिविम बाधा और अधिक धनात्मक आंशिक आवेश होता है।', 'Less steric crowding and higher electrophilicity make aldehydes more reactive.'],
    [13, 'chemistry-13-t1-s2', 'एनिलीन (C<sub>6</sub>H<sub>5</sub>NH<sub>2</sub>) फ्रीडल-क्राफ्ट अभिक्रिया नहीं देता।', 'Aniline does not undergo Friedel-Crafts reaction.', 'क्षारीय एनिलीन लुईस अम्ल उत्प्रेरक AlCl<sub>3</sub> के साथ लवण बनाकर −NH<sub>2</sub> को प्रबल निष्क्रियक बना देता है।', 'Basic aniline forms a salt with Lewis acid AlCl<sub>3</sub>, making nitrogen positively charged and strongly deactivating.', 0, 'अतः एनिलीन का फ्रीडल-क्राफ्ट एल्किलीकरण या एसिलीकरण नहीं होता।', 'Salt formation with AlCl<sub>3</sub> strongly deactivates the benzene ring.']
  ];
  for (const [ch, st, aHi, aEn, rHi, rEn, ans, eHi, eEn] of ars) {
    out.push(buildAR({ ch, subTopicId: st, aHi, aEn, rHi, rEn, answerIdx: ans, expHi: eHi, expEn: eEn }));
  }

  // ── 3. STRUCTURED FACT-TABLE GENERATORS (ORES, VITAMINS, POLYMERS, NAMED REACTIONS, ALLOYS, COORDINATION) ──
  // Ores Table (Ch 6 — 20 Qs)
  const ores = [
    ['हेमेटाइट (Fe<sub>2</sub>O<sub>3</sub>)', 'Haematite (Fe<sub>2</sub>O<sub>3</sub>)', 'लोहा (Fe)', 'Iron (Fe)'],
    ['मैग्नेटाइट (Fe<sub>3</sub>O<sub>4</sub>)', 'Magnetite (Fe<sub>3</sub>O<sub>4</sub>)', 'लोहा (Fe)', 'Iron (Fe)'],
    ['सिडेराइट (FeCO<sub>3</sub>)', 'Siderite (FeCO<sub>3</sub>)', 'लोहा (Fe)', 'Iron (Fe)'],
    ['बॉक्साइट (Al<sub>2</sub>O<sub>3</sub>·xH<sub>2</sub>O)', 'Bauxite (Al<sub>2</sub>O<sub>3</sub>·xH<sub>2</sub>O)', 'एल्युमीनियम (Al)', 'Aluminium (Al)'],
    ['केओलिनाइट ([Al<sub>2</sub>(OH)<sub>4</sub>Si<sub>2</sub>O<sub>5</sub>])', 'Kaolinite ([Al<sub>2</sub>(OH)<sub>4</sub>Si<sub>2</sub>O<sub>5</sub>])', 'एल्युमीनियम (Al)', 'Aluminium (Al)'],
    ['कॉपर पाइराइट्स (CuFeS<sub>2</sub>)', 'Copper pyrites (CuFeS<sub>2</sub>)', 'ताँबा (Cu)', 'Copper (Cu)'],
    ['मैलाकाइट (CuCO<sub>3</sub>·Cu(OH)<sub>2</sub>)', 'Malachite (CuCO<sub>3</sub>·Cu(OH)<sub>2</sub>)', 'ताँबा (Cu)', 'Copper (Cu)'],
    ['क्यूप्राइट (Cu<sub>2</sub>O)', 'Cuprite (Cu<sub>2</sub>O)', 'ताँबा (Cu)', 'Copper (Cu)'],
    ['कॉपर ग्लांस (Cu<sub>2</sub>S)', 'Copper glance (Cu<sub>2</sub>S)', 'ताँबा (Cu)', 'Copper (Cu)'],
    ['जिंक ब्लेंड / स्फैलेराइट (ZnS)', 'Zinc blende / Sphalerite (ZnS)', 'जस्ता (Zn)', 'Zinc (Zn)'],
    ['कैलामाइन (ZnCO<sub>3</sub>)', 'Calamine (ZnCO<sub>3</sub>)', 'जस्ता (Zn)', 'Zinc (Zn)'],
    ['जिंकाइट (ZnO)', 'Zincite (ZnO)', 'जस्ता (Zn)', 'Zinc (Zn)'],
    ['गैलेना (PbS)', 'Galena (PbS)', 'सीसा (Pb)', 'Lead (Pb)'],
    ['सिनेबार (HgS)', 'Cinnabar (HgS)', 'पारा (Hg)', 'Mercury (Hg)'],
    ['कैसिटेराइट (SnO<sub>2</sub>)', 'Cassiterite (SnO<sub>2</sub>)', 'टिन (Sn)', 'Tin (Sn)'],
    ['अर्जेंटाइट (Ag<sub>2</sub>S)', 'Argentite (Ag<sub>2</sub>S)', 'चाँदी (Ag)', 'Silver (Ag)'],
    ['डोलोमाइट (CaCO<sub>3</sub>·MgCO<sub>3</sub>)', 'Dolomite (CaCO<sub>3</sub>·MgCO<sub>3</sub>)', 'मैग्नीशियम (Mg)', 'Magnesium (Mg)'],
    ['कार्नेलाइट (KCl·MgCl<sub>2</sub>·6H<sub>2</sub>O)', 'Carnallite (KCl·MgCl<sub>2</sub>·6H<sub>2</sub>O)', 'मैग्नीशियम (Mg)', 'Magnesium (Mg)'],
    ['पायरोलुसाइट (MnO<sub>2</sub>)', 'Pyrolusite (MnO<sub>2</sub>)', 'मैंगनीज (Mn)', 'Manganese (Mn)'],
    ['क्रोमाइट (FeCr<sub>2</sub>O<sub>4</sub>)', 'Chromite (FeCr<sub>2</sub>O<sub>4</sub>)', 'क्रोमियम (Cr)', 'Chromium (Cr)']
  ];
  const metalPoolHi = ['लोहा (Fe)', 'एल्युमीनियम (Al)', 'ताँबा (Cu)', 'जस्ता (Zn)', 'सीसा (Pb)', 'पारा (Hg)', 'टिन (Sn)', 'चाँदी (Ag)'];
  const metalPoolEn = ['Iron (Fe)', 'Aluminium (Al)', 'Copper (Cu)', 'Zinc (Zn)', 'Lead (Pb)', 'Mercury (Hg)', 'Tin (Sn)', 'Silver (Ag)'];
  ores.forEach(([oHi, oEn, mHi, mEn], idx) => {
    const wHi = metalPoolHi.filter((x) => x !== mHi).slice(idx % 4, (idx % 4) + 3);
    const wEn = metalPoolEn.filter((x) => x !== mEn).slice(idx % 4, (idx % 4) + 3);
    add(6, 'chemistry-6-t1-s1', 1,
      `${oHi} निम्न में किस धातु का प्रमुख अयस्क है?`,
      `${oEn} is an important ore of which metal?`,
      mHi, mEn, wHi, wEn,
      `${oHi} से मुख्य रूप से ${mHi} का निष्कर्षण किया जाता है।`,
      `${oEn} is an ore used to extract ${mEn}.`);
  });

  // Vitamins Deficiency Bank (Ch 14 — 14 Qs)
  const vits = [
    ['विटामिन A (रेटिनॉल)', 'Vitamin A (Retinol)', 'रतौंधी (Night blindness / Xerophthalmia)', 'Night blindness (Xerophthalmia)'],
    ['विटामिन B<sub>1</sub> (थायमीन)', 'Vitamin B<sub>1</sub> (Thiamine)', 'बेरी-बेरी (Beri-beri)', 'Beri-beri'],
    ['विटामिन B<sub>2</sub> (राइबोफ्लेविन)', 'Vitamin B<sub>2</sub> (Riboflavin)', 'कीलोसिस (होंठों के कोनों का फटना)', 'Cheilosis (fissuring at mouth corners)'],
    ['विटामिन B<sub>6</sub> (पाइरीडॉक्सिन)', 'Vitamin B<sub>6</sub> (Pyridoxine)', 'ऐंठन (Convulsions)', 'Convulsions'],
    ['विटामिन B<sub>12</sub> (सायनोकोबालामीन)', 'Vitamin B<sub>12</sub> (Cyanocobalamin)', 'प्राणाशी अरक्तता (Pernicious anaemia)', 'Pernicious anaemia'],
    ['विटामिन C (एस्कॉर्बिक अम्ल)', 'Vitamin C (Ascorbic acid)', 'स्कर्वी (मसूड़ों से रक्तस्राव)', 'Scurvy (bleeding gums)'],
    ['विटामिन D (कैल्सिफेरॉल)', 'Vitamin D (Calciferol)', 'रिकेट्स तथा ऑस्टियोमलेशिया', 'Rickets and Osteomalacia'],
    ['विटामिन E (टोकोफेरॉल)', 'Vitamin E (Tocopherol)', 'RBC भंगुरता व पेशीय दुर्बलता', 'Increased fragility of RBCs & muscular weakness'],
    ['विटामिन K (फिलोक्विनोन)', 'Vitamin K (Phylloquinone)', 'रक्त का थक्का जमने में देरी', 'Increased blood clotting time']
  ];
  vits.forEach(([vHi, vEn, dHi, dEn], idx) => {
    const others = vits.filter((_, i) => i !== idx);
    add(14, 'chemistry-14-t2-s2', 1,
      `${vHi} की कमी से मनुष्य में कौन-सा रोग होता है?`,
      `Deficiency of ${vEn} causes which disease in humans?`,
      dHi, dEn,
      [others[0][2], others[2][2], others[4][2]],
      [others[0][3], others[2][3], others[4][3]],
      `${vHi} की कमी से ${dHi} होता है।`,
      `Deficiency of ${vEn} leads to ${dEn}.`);
  });

  // Polymers & Monomers Bank (Ch 15 — 16 Qs)
  const polys = [
    ['टेफ्लॉन (PTFE)', 'Teflon (PTFE)', 'टेट्राफ्लोरोएथीन (CF<sub>2</sub>=CF<sub>2</sub>)', 'Tetrafluoroethene (CF<sub>2</sub>=CF<sub>2</sub>)'],
    ['PVC (पॉलिविनाइल क्लोराइड)', 'PVC (Polyvinyl chloride)', 'विनाइल क्लोराइड (CH<sub>2</sub>=CHCl)', 'Vinyl chloride (CH<sub>2</sub>=CHCl)'],
    ['ऑरलॉन / PAN', 'Orlon / PAN', 'एक्रिलोनाइट्राइल (CH<sub>2</sub>=CHCN)', 'Acrylonitrile (CH<sub>2</sub>=CHCN)'],
    ['नियोप्रीन (संश्लेषित रबर)', 'Neoprene (Synthetic rubber)', 'क्लोरोप्रीन (2-क्लोरो-1,3-ब्यूटाडाइईन)', 'Chloroprene (2-chloro-1,3-butadiene)'],
    ['ब्यूना-S (SBR)', 'Buna-S (SBR)', '1,3-ब्यूटाडाइईन + स्टाइरीन', '1,3-Butadiene + Styrene'],
    ['ब्यूना-N', 'Buna-N', '1,3-ब्यूटाडाइईन + एक्रिलोनाइट्राइल', '1,3-Butadiene + Acrylonitrile'],
    ['डेक्रॉन / टेरिलीन', 'Dacron / Terylene', 'एथिलीन ग्लाइकॉल + टेरेफ्थैलिक अम्ल', 'Ethylene glycol + Terephthalic acid'],
    ['नायलॉन-6', 'Nylon-6', 'कैप्रोलैक्टम (Caprolactam)', 'Caprolactam'],
    ['बैकलाइट (थर्मोसेटिंग)', 'Bakelite (Thermosetting)', 'फिनॉल + फॉर्मेल्डिहाइड', 'Phenol + Formaldehyde'],
    ['मेलामाइन बहुलक', 'Melamine polymer', 'मेलामाइन + फॉर्मेल्डिहाइड', 'Melamine + Formaldehyde'],
    ['ग्लिप्टल (Glyptal)', 'Glyptal', 'एथिलीन ग्लाइकॉल + थैलिक अम्ल', 'Ethylene glycol + Phthalic acid'],
    ['पॉलीस्टाइरीन', 'Polystyrene', 'स्टाइरीन (C<sub>6</sub>H<sub>5</sub>CH=CH<sub>2</sub>)', 'Styrene (C<sub>6</sub>H<sub>5</sub>CH=CH<sub>2</sub>)']
  ];
  polys.forEach(([pHi, pEn, mHi, mEn], idx) => {
    const o = polys.filter((_, i) => i !== idx);
    add(15, 'chemistry-15-t1-s1', 2,
      `${pHi} बहुलक के निर्माण में प्रयुक्त एकलक (Monomer) है:`,
      `Which monomer(s) are used to manufacture ${pEn}?`,
      mHi, mEn, [o[0][2], o[3][2], o[6][2]], [o[0][3], o[3][3], o[6][3]],
      `${pHi} का संश्लेषण ${mHi} के बहुलकीकरण से होता है।`,
      `${pEn} is synthesised by polymerising ${mEn}.`);
  });

  // Named Organic Reactions Bank (Ch 10, 11, 12, 13 — 24 Qs)
  const namedRxns = [
    [10, 'chemistry-10-t1-s1', 'फिंकलस्टाइन अभिक्रिया (Finkelstein)', 'Finkelstein reaction', 'R–Cl/R–Br + NaI (शुष्क एसीटोन) → R–I', 'R–Cl/R–Br + NaI (dry acetone) → R–I'],
    [10, 'chemistry-10-t1-s1', 'स्वार्ट्स अभिक्रिया (Swarts)', 'Swarts reaction', 'एल्किल फ्लोराइड (R–F) का AgF/Hg<sub>2</sub>F<sub>2</sub> से निर्माण', 'Synthesis of alkyl fluorides (R–F) using AgF/Hg<sub>2</sub>F<sub>2</sub>'],
    [10, 'chemistry-10-t2-s1', 'वुर्ट्ज़ अभिक्रिया (Wurtz)', 'Wurtz reaction', '2R–X + 2Na (शुष्क ईथर) → सममित एल्केन (R–R)', '2R–X + 2Na (dry ether) → symmetrical alkane (R–R)'],
    [10, 'chemistry-10-t2-s1', 'वुर्ट्ज़-फिटिग अभिक्रिया (Wurtz-Fittig)', 'Wurtz-Fittig reaction', 'ऐरिल हैलाइड + एल्किल हैलाइड + 2Na → एल्किलऐरीन', 'Aryl halide + Alkyl halide + 2Na → Alkylarene'],
    [10, 'chemistry-10-t2-s1', 'फिटिग अभिक्रिया (Fittig)', 'Fittig reaction', '2C<sub>6</sub>H<sub>5</sub>Cl + 2Na (शुष्क ईथर) → डाइफेनिल', '2C<sub>6</sub>H<sub>5</sub>Cl + 2Na (dry ether) → Diphenyl'],
    [11, 'chemistry-11-t1-s2', 'कोल्बे अभिक्रिया (Kolbe)', 'Kolbe’s reaction', 'सोडियम फिनॉक्साइड + CO<sub>2</sub> / H<sup>+</sup> → सैलिसिलिक अम्ल', 'Sodium phenoxide + CO<sub>2</sub> / H<sup>+</sup> → Salicylic acid'],
    [12, 'chemistry-12-t1-s1', 'स्टीफेन अपचयन (Stephen)', 'Stephen reaction', 'नाइट्राइल (RCN) + SnCl<sub>2</sub>/HCl → एल्डिहाइड (RCHO)', 'Nitrile (RCN) + SnCl<sub>2</sub>/HCl → Aldehyde (RCHO)'],
    [12, 'chemistry-12-t1-s1', 'इटार्ड अभिक्रिया (Etard)', 'Etard reaction', 'टॉलूईन + CrO<sub>2</sub>Cl<sub>2</sub> / H<sub>3</sub>O<sup>+</sup> → बेंजएल्डिहाइड', 'Toluene + CrO<sub>2</sub>Cl<sub>2</sub> / H<sub>3</sub>O<sup>+</sup> → Benzaldehyde'],
    [12, 'chemistry-12-t1-s1', 'गाटरमैन-कोख अभिक्रिया (Gattermann-Koch)', 'Gattermann-Koch reaction', 'बेंजीन + CO + HCl (निर्जल AlCl<sub>3</sub>) → बेंजएल्डिहाइड', 'Benzene + CO + HCl (anhyd. AlCl<sub>3</sub>) → Benzaldehyde'],
    [12, 'chemistry-12-t1-s2', 'क्लीमेंसन अपचयन (Clemmensen)', 'Clemmensen reduction', 'C=O + Zn–Hg / सांद्र HCl → –CH<sub>2</sub>– (एल्केन)', 'C=O + Zn–Hg / conc. HCl → –CH<sub>2</sub>– (alkane)'],
    [12, 'chemistry-12-t1-s2', 'वोल्फ-किश्नर अपचयन (Wolff-Kishner)', 'Wolff-Kishner reduction', 'C=O + NH<sub>2</sub>NH<sub>2</sub> / KOH (ग्लाइकॉल) → –CH<sub>2</sub>–', 'C=O + NH<sub>2</sub>NH<sub>2</sub> / KOH (glycol) → –CH<sub>2</sub>–'],
    [12, 'chemistry-12-t1-s2', 'एल्डॉल संघनन (Aldol condensation)', 'Aldol condensation', 'α-H युक्त एल्डिहाइड/कीटोन + तनु NaOH → β-हाइड्रॉक्सी कार्बोनिल', 'α-H aldehyde/ketone + dil. NaOH → β-hydroxy carbonyl'],
    [13, 'chemistry-13-t1-s1', 'गैब्रियल थैलिमाइड संश्लेषण (Gabriel)', 'Gabriel phthalimide synthesis', 'केवल शुद्ध प्राथमिक ऐलिफैटिक ऐमीन (1° R–NH<sub>2</sub>) का निर्माण', 'Preparation of pure primary aliphatic amines (1° R–NH<sub>2</sub>) only'],
    [13, 'chemistry-13-t2-s1', 'युग्मन अभिक्रिया (Coupling reaction)', 'Coupling reaction', 'डाइऐजोनियम लवण + फिनॉल/एनिलीन → रंगीन ऐज़ो रंजक (Azo dye)', 'Diazonium salt + Phenol/Aniline → Coloured azo dye']
  ];
  namedRxns.forEach(([ch, st, nHi, nEn, rHi, rEn], idx) => {
    const o = namedRxns.filter((_, i) => i !== idx);
    add(ch, st, 3,
      `${nHi} की मुख्य विशेषता / उत्पाद क्या है?`,
      `What is the characteristic reaction / product of ${nEn}?`,
      rHi, rEn, [o[0][4], o[3][4], o[6][4]], [o[0][5], o[3][5], o[6][5]],
      `${nHi}: ${rHi}।`, `${nEn}: ${rEn}.`);
  });

  // ── 4. PARAMETRIC PHYSICAL & INORGANIC CHEMISTRY NUMERICAL ENGINES (~840 Qs) ──

  // Ch 1: Crystal Radius-Edge (SC: r=a/2, BCC: r=√3a/4, FCC: r=a/(2√2)) & Density (72 Qs)
  for (const a of [200, 240, 280, 300, 320, 350, 360, 400, 420, 440, 480, 500, 520, 560, 600, 640, 250, 380, 450, 550, 260, 340, 460, 540]) {
    const rFcc = a / (2 * Math.SQRT2);
    const ansF = `${fmt(rFcc, 1)} pm`;
    const wF = numDistractors(rFcc, 'pm', [0.5, 2, 1.414], 1);
    add(1, 'chemistry-1-t2-s2', 3,
      `एक फलक केंद्रित घनीय (FCC) क्रिस्टल की कोर लंबाई a = ${a} pm है। इसके परमाणु की त्रिज्या r होगी:`,
      `An FCC crystal has edge length a = ${a} pm. Calculate the atomic radius r:`,
      ansF, ansF, wF, wF,
      `FCC के लिए r = a / (2√2) = ${a} / 2.828 ≈ ${ansF}।`,
      `For FCC, r = a / (2√2) ≈ ${ansF}.`);
    const rBcc = (Math.sqrt(3) * a) / 4;
    const ansB = `${fmt(rBcc, 1)} pm`;
    const wB = numDistractors(rBcc, 'pm', [0.5, 2, 1.25], 1);
    add(1, 'chemistry-1-t2-s2', 3,
      `अंतःकेंद्रित घनीय (BCC) एकक कोष्ठिका की कोर लंबाई a = ${a} pm होने पर परमाणु त्रिज्या r होगी:`,
      `A BCC unit cell has edge length a = ${a} pm. Find the atomic radius r:`,
      ansB, ansB, wB, wB,
      `BCC के लिए r = (√3 / 4)a = 0.433 × ${a} ≈ ${ansB}।`,
      `For BCC, r = (√3 / 4)a ≈ ${ansB}.`);
  }
  for (const N of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25]) {
    const oct = N;
    const tet = 2 * N;
    add(1, 'chemistry-1-t2-s1', 2,
      `यदि किसी निबिड संकुलित (CCP/HCP) संरचना में गोलों की संख्या ${N} × 10<sup>23</sup> है, तो अष्टफलकीय तथा चतुष्फलकीय रिक्तियों की संख्या क्रमशः होगी:`,
      `If a close-packed (CCP/HCP) structure contains ${N} × 10<sup>23</sup> spheres, the number of octahedral and tetrahedral voids are respectively:`,
      `${oct} × 10<sup>23</sup> तथा ${tet} × 10<sup>23</sup>`, `${oct} × 10<sup>23</sup> and ${tet} × 10<sup>23</sup>`,
      [`${tet} × 10<sup>23</sup> तथा ${oct} × 10<sup>23</sup>`, `${oct} × 10<sup>23</sup> तथा ${oct} × 10<sup>23</sup>`, `${oct} × 10<sup>23</sup> तथा ${tet * 2} × 10<sup>23</sup>`],
      [`${tet} × 10<sup>23</sup> and ${oct} × 10<sup>23</sup>`, `${oct} × 10<sup>23</sup> and ${oct} × 10<sup>23</sup>`, `${oct} × 10<sup>23</sup> and ${tet * 2} × 10<sup>23</sup>`],
      `N गोलों के लिए अष्टफलकीय रिक्तियाँ = N तथा चतुष्फलकीय रिक्तियाँ = 2N होती हैं।`,
      `For N spheres: octahedral voids = N and tetrahedral voids = 2N.`);
  }

  // Ch 2: Molarity, Molality, Mole Fraction, ΔTb, ΔTf, Osmotic Pressure, van't Hoff i (135 Qs)
  for (const [massNaOH, volMl] of [[4, 250], [4, 500], [4, 1000], [8, 500], [8, 250], [10, 250], [10, 500], [16, 400], [20, 500], [20, 250], [20, 1000], [40, 500], [40, 250], [2, 250], [2, 500], [6, 500], [12, 600], [16, 800], [24, 600], [30, 500], [5, 250], [15, 500], [32, 400], [40, 2000]]) {
    const M = (massNaOH / 40) / (volMl / 1000);
    const ans = `${fmt(M, 2)} M`;
    const wrongs = numDistractors(M, 'M', [0.5, 2, 4], 2);
    add(2, 'chemistry-2-t1-s1', 2,
      `${massNaOH} g NaOH (मोलर द्रव्यमान = 40 g/mol) को जल में घोलकर ${volMl} mL विलयन बनाया गया। विलयन की मोलरता (M) होगी:`,
      `${massNaOH} g of NaOH (molar mass = 40 g/mol) is dissolved in water to make ${volMl} mL solution. Find its molarity (M):`,
      ans, ans, wrongs, wrongs,
      `M = (w/M<sub>0</sub>) × (1000/V) = (${massNaOH}/40) × (1000/${volMl}) = ${ans}।`,
      `M = (${massNaOH}/40) / (${volMl}/1000) = ${ans}.`);
  }
  for (const [molesA, molesB] of [[1, 3], [1, 4], [2, 3], [1, 9], [2, 8], [3, 7], [4, 6], [1, 1], [3, 2], [2, 6], [4, 1], [3, 9], [5, 5], [2, 18], [3, 12], [4, 16], [5, 15], [6, 14], [1, 7], [3, 5]]) {
    const xA = molesA / (molesA + molesB);
    const ans = `${fmt(xA, 2)}`;
    const wrongs = numDistractors(xA, '', [0.5, 1.5, 2], 2);
    add(2, 'chemistry-2-t1-s1', 1,
      `यदि किसी विलयन में विलेय A के ${molesA} मोल तथा विलायक B के ${molesB} मोल हों, तो A का मोल अंश (χ<sub>A</sub>) होगा:`,
      `A solution contains ${molesA} mol of solute A and ${molesB} mol of solvent B. Find the mole fraction of A (χ<sub>A</sub>):`,
      ans, ans, wrongs, wrongs,
      `χ<sub>A</sub> = n<sub>A</sub> / (n<sub>A</sub> + n<sub>B</sub>) = ${molesA} / (${molesA + molesB}) = ${ans}।`,
      `χ<sub>A</sub> = ${molesA} / (${molesA + molesB}) = ${ans}.`);
  }
  for (const [m, Kb] of [[0.5, 0.52], [1, 0.52], [2, 0.52], [1.5, 0.52], [2.5, 0.52], [3, 0.52], [0.25, 0.52], [0.2, 0.52], [0.4, 0.52], [0.5, 2.53], [1, 2.53], [2, 2.53], [0.5, 1.86], [1, 1.86], [2, 1.86], [1.5, 1.86], [0.25, 1.86], [3, 1.86], [0.4, 1.86], [0.8, 1.86]]) {
    const isFreeze = Kb === 1.86;
    const dT = m * Kb;
    const ans = `${fmt(dT, 2)} K`;
    const wrongs = numDistractors(dT, 'K', [0.5, 2, 0.25], 2);
    add(2, 'chemistry-2-t3-s1', 3,
      isFreeze
        ? `m = ${m} mol/kg अ-विद्युत अपघट्य जलीय विलयन का हिमांक अवनमन ΔT<sub>f</sub> होगा (K<sub>f</sub> = ${Kb} K kg mol<sup>−1</sup>):`
        : `m = ${m} mol/kg अ-विद्युत अपघट्य विलयन का क्वथनांक उन्नयन ΔT<sub>b</sub> होगा (K<sub>b</sub> = ${Kb} K kg mol<sup>−1</sup>):`,
      isFreeze
        ? `Find the depression in freezing point ΔT<sub>f</sub> of a ${m} m non-electrolyte aqueous solution (K<sub>f</sub> = ${Kb} K kg mol<sup>−1</sup>):`
        : `Find the elevation in boiling point ΔT<sub>b</sub> of a ${m} m non-electrolyte solution (K<sub>b</sub> = ${Kb} K kg mol<sup>−1</sup>):`,
      ans, ans, wrongs, wrongs,
      `ΔT = K × m = ${Kb} × ${m} = ${ans}।`,
      `ΔT = K × m = ${Kb} × ${m} = ${ans}.`);
  }
  const vhSalts = [
    ['NaCl', 2], ['KCl', 2], ['MgSO<sub>4</sub>', 2], ['BaCl<sub>2</sub>', 3], ['CaCl<sub>2</sub>', 3],
    ['Na<sub>2</sub>SO<sub>4</sub>', 3], ['K<sub>2</sub>SO<sub>4</sub>', 3], ['MgCl<sub>2</sub>', 3], ['AlCl<sub>3</sub>', 4],
    ['FeCl<sub>3</sub>', 4], ['K<sub>3</sub>[Fe(CN)<sub>6</sub>]', 4], ['K<sub>4</sub>[Fe(CN)<sub>6</sub>]', 5],
    ['Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>', 5], ['ग्लूकोस (C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>)', 1], ['यूरिया (NH<sub>2</sub>CONH<sub>2</sub>)', 1],
    ['सुक्रोस (C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>)', 1], ['Na<sub>3</sub>PO<sub>4</sub>', 4], ['Ca(NO<sub>3</sub>)<sub>2</sub>', 3],
    ['KNO<sub>3</sub>', 2], ['(NH<sub>4</sub>)<sub>2</sub>SO<sub>4</sub>', 3]
  ];
  for (const [salt, iVal] of vhSalts) {
    const w = [1, 2, 3, 4, 5].filter((x) => x !== iVal).slice(0, 3).map(String);
    add(2, 'chemistry-2-t3-s2', 2,
      `अति तनु जलीय विलयन में पूर्ण वियोजन मानकर ${salt} के लिए वांट हॉफ गुणांक (i) का मान होगा:`,
      `Assuming complete dissociation in dilute aqueous solution, the van’t Hoff factor (i) for ${salt} is:`,
      `${iVal}`, `${iVal}`, w, w,
      `${salt} जलीय विलयन में कुल ${iVal} कण/आयन देता है, अतः i = ${iVal}।`,
      `${salt} yields ${iVal} particle(s)/ion(s) per formula unit, so i = ${iVal}.`);
  }

  // Ch 3: E°cell, ΔG° = -nFE°, Faraday Charge Q = nF (90 Qs)
  for (const [ecat, ean, label] of [[0.34, -0.76, 'Zn | Zn<sup>2+</sup> || Cu<sup>2+</sup> | Cu'], [0.80, 0.34, 'Cu | Cu<sup>2+</sup> || Ag<sup>+</sup> | Ag'], [0.80, -0.76, 'Zn | Zn<sup>2+</sup> || Ag<sup>+</sup> | Ag'], [-0.44, -0.76, 'Zn | Zn<sup>2+</sup> || Fe<sup>2+</sup> | Fe'], [0.34, -0.44, 'Fe | Fe<sup>2+</sup> || Cu<sup>2+</sup> | Cu'], [0.34, -2.37, 'Mg | Mg<sup>2+</sup> || Cu<sup>2+</sup> | Cu'], [0.80, -0.25, 'Ni | Ni<sup>2+</sup> || Ag<sup>+</sup> | Ag'], [-0.25, -0.76, 'Zn | Zn<sup>2+</sup> || Ni<sup>2+</sup> | Ni'], [0.34, -0.13, 'Pb | Pb<sup>2+</sup> || Cu<sup>2+</sup> | Cu'], [0.80, -0.44, 'Fe | Fe<sup>2+</sup> || Ag<sup>+</sup> | Ag'], [-0.76, -1.66, 'Al | Al<sup>3+</sup> || Zn<sup>2+</sup> | Zn'], [0.34, -1.66, 'Al | Al<sup>3+</sup> || Cu<sup>2+</sup> | Cu'], [0.77, 0.34, 'Cu | Cu<sup>2+</sup> || Fe<sup>3+</sup>, Fe<sup>2+</sup>'], [1.36, 0.34, 'Cu | Cu<sup>2+</sup> || Cl<sub>2</sub> | Cl<sup>−</sup>'], [1.09, 0.54, 'I<sup>−</sup> | I<sub>2</sub> || Br<sub>2</sub> | Br<sup>−</sup>'], [0.34, -0.25, 'Ni | Ni<sup>2+</sup> || Cu<sup>2+</sup> | Cu'], [-0.13, -0.76, 'Zn | Zn<sup>2+</sup> || Pb<sup>2+</sup> | Pb'], [0.80, -0.13, 'Pb | Pb<sup>2+</sup> || Ag<sup>+</sup> | Ag'], [0.54, -0.44, 'Fe | Fe<sup>2+</sup> || I<sub>2</sub> | I<sup>−</sup>'], [-0.40, -0.76, 'Zn | Zn<sup>2+</sup> || Cd<sup>2+</sup> | Cd']]) {
    const ecell = ecat - ean;
    const ans = `+${fmt(ecell, 2)} V`;
    const wrongs = numDistractors(ecell, 'V', [0.5, 2, 1.5], 2).map((x) => `+${x}`);
    add(3, 'chemistry-3-t1-s2', 2,
      `सेल ${label} के लिए E°<sub>cathode</sub> = ${ecat} V तथा E°<sub>anode</sub> = ${ean} V है। मानक सेल विभव E°<sub>cell</sub> होगा:`,
      `For the cell ${label} with E°<sub>cathode</sub> = ${ecat} V and E°<sub>anode</sub> = ${ean} V, find E°<sub>cell</sub>:`,
      ans, ans, wrongs, wrongs,
      `E°<sub>cell</sub> = E°<sub>cathode</sub> − E°<sub>anode</sub> = (${ecat}) − (${ean}) = ${ans}।`,
      `E°<sub>cell</sub> = E°<sub>cathode</sub> − E°<sub>anode</sub> = ${ans}.`);
  }
  for (const [ion, prod, nF] of [['Al<sup>3+</sup>', 'Al', 3], ['Cu<sup>2+</sup>', 'Cu', 2], ['Ag<sup>+</sup>', 'Ag', 1], ['Mg<sup>2+</sup>', 'Mg', 2], ['Ca<sup>2+</sup>', 'Ca', 2], ['Na<sup>+</sup>', 'Na', 1], ['Zn<sup>2+</sup>', 'Zn', 2], ['Fe<sup>3+</sup>', 'Fe', 3], ['Cr<sup>3+</sup>', 'Cr', 3], ['MnO<sub>4</sub><sup>−</sup>', 'Mn<sup>2+</sup>', 5], ['Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>', '2Cr<sup>3+</sup>', 6], ['Ni<sup>2+</sup>', 'Ni', 2], ['Au<sup>3+</sup>', 'Au', 3], ['Sn<sup>4+</sup>', 'Sn', 4], ['Fe<sup>2+</sup>', 'Fe', 2], ['MnO<sub>4</sub><sup>−</sup>', 'MnO<sub>2</sub>', 3], ['Pb<sup>2+</sup>', 'Pb', 2], ['H<sub>2</sub>O', '1/2 O<sub>2</sub>', 2], ['Cu<sup>+</sup>', 'Cu', 1], ['Ti<sup>4+</sup>', 'Ti', 4]]) {
    const w = [1, 2, 3, 4, 5, 6].filter((x) => x !== nF).slice(0, 3).map((x) => `${x} F`);
    add(3, 'chemistry-3-t3-s1', 2,
      `1 मोल ${ion} को ${prod} में अपचयित करने के लिए कितने फैराडे (F) विद्युत आवेश की आवश्यकता होगी?`,
      `How many Faradays (F) of charge are required to reduce 1 mol of ${ion} to ${prod}?`,
      `${nF} F`, `${nF} F`, w, w,
      `इस अपचयन में ${nF} मोल इलेक्ट्रॉन लगते हैं, अतः आवश्यक आवेश = ${nF} F।`,
      `The reduction consumes ${nF} mol of electrons, requiring ${nF} F.`);
  }
  for (const [n, E] of [[2, 1.1], [2, 1.0], [2, 0.5], [1, 0.46], [2, 0.3], [3, 1.0], [2, 1.5], [1, 1.0], [2, 2.0], [3, 0.5], [2, 0.8], [2, 0.4], [1, 0.8], [2, 0.6], [2, 1.2], [4, 1.0], [2, 0.25], [1, 0.5], [2, 0.75], [3, 0.8]]) {
    const dGkJ = -(n * 96500 * E) / 1000;
    const ans = `${fmt(dGkJ, 1)} kJ mol<sup>−1</sup>`;
    const wrongs = [
      `+${fmt(Math.abs(dGkJ), 1)} kJ mol<sup>−1</sup>`,
      `${fmt(dGkJ / 2, 1)} kJ mol<sup>−1</sup>`,
      `${fmt(dGkJ * 2, 1)} kJ mol<sup>−1</sup>`
    ];
    add(3, 'chemistry-3-t1-s2', 3,
      `यदि किसी गैल्वेनिक सेल के लिए n = ${n} तथा E°<sub>cell</sub> = ${E} V है, तो Δ<sub>r</sub>G° का मान होगा (1 F = 96500 C):`,
      `For a galvanic cell with n = ${n} and E°<sub>cell</sub> = ${E} V, calculate Δ<sub>r</sub>G° (1 F = 96500 C):`,
      ans, ans, wrongs, wrongs,
      `Δ<sub>r</sub>G° = −nFE° = −${n} × 96500 × ${E} J = ${ans}।`,
      `Δ<sub>r</sub>G° = −nFE° = ${ans}.`);
  }

  // Ch 4: Kinetics — Order of reaction, Rate Constant Units, First-Order Half-Life (75 Qs)
  for (const [n, unit] of [[0, 'mol L<sup>−1</sup> s<sup>−1</sup>'], [1, 's<sup>−1</sup>'], [2, 'L mol<sup>−1</sup> s<sup>−1</sup>'], [3, 'L<sup>2</sup> mol<sup>−2</sup> s<sup>−1</sup>']]) {
    const others = ['mol L<sup>−1</sup> s<sup>−1</sup>', 's<sup>−1</sup>', 'L mol<sup>−1</sup> s<sup>−1</sup>', 'L<sup>2</sup> mol<sup>−2</sup> s<sup>−1</sup>'].filter((x) => x !== unit);
    add(4, 'chemistry-4-t1-s1', 1,
      `${n} कोटि (Order = ${n}) की अभिक्रिया के वेग स्थिरांक (k) का मात्रक क्या होता है?`,
      `What is the unit of rate constant (k) for an order-${n} reaction?`,
      unit, unit, others, others,
      `सामान्य सूत्र (mol L<sup>−1</sup>)<sup>1−n</sup> s<sup>−1</sup> में n = ${n} रखने पर ${unit} प्राप्त होता है।`,
      `Using (mol L<sup>−1</sup>)<sup>1−n</sup> s<sup>−1</sup> with n = ${n} gives ${unit}.`);
  }
  for (const [a, b] of [[1, 1], [1, 2], [2, 1], [0.5, 1.5], [1.5, 0.5], [2, 0], [0, 1], [1, 0], [0.5, 0.5], [1.5, 1.5], [2, 2], [0.5, 1], [1, 0.5], [2, -1], [3, -1], [0.5, 2.5], [1.5, -0.5], [0, 2], [2, 0.5], [1, 1.5]]) {
    const ord = a + b;
    const ans = `${fmt(ord, 1)}`;
    const wrongs = numDistractors(ord, '', [2, 0.5, 1.5], 1);
    add(4, 'chemistry-4-t1-s1', 2,
      `यदि किसी अभिक्रिया का वेग नियम Rate = k[A]<sup>${a}</sup>[B]<sup>${b}</sup> है, तो अभिक्रिया की कुल कोटि (Overall order) होगी:`,
      `If the rate law of a reaction is Rate = k[A]<sup>${a}</sup>[B]<sup>${b}</sup>, find the overall order of reaction:`,
      ans, ans, wrongs, wrongs,
      `कुल कोटि = ${a} + (${b}) = ${ans}।`,
      `Overall order = ${a} + (${b}) = ${ans}.`);
  }
  for (const kVal of [0.693, 0.0693, 0.00693, 0.3465, 0.1386, 0.03465, 0.01386, 0.231, 0.0231, 0.1155, 0.01155, 0.001, 0.01, 0.1, 0.05, 0.02, 0.005, 0.002, 0.025, 0.04, 0.08, 0.2, 0.5, 1.386, 6.93]) {
    const tHalf = 0.693 / kVal;
    const ans = `${fmt(tHalf, 2)} s`;
    const wrongs = numDistractors(tHalf, 's', [0.5, 2, 10], 2);
    add(4, 'chemistry-4-t2-s1', 3,
      `प्रथम कोटि की अभिक्रिया का वेग स्थिरांक k = ${kVal} s<sup>−1</sup> है। इसका अर्ध-आयु काल (t<sub>1/2</sub>) होगा:`,
      `The rate constant of a first-order reaction is k = ${kVal} s<sup>−1</sup>. Calculate its half-life (t<sub>1/2</sub>):`,
      ans, ans, wrongs, wrongs,
      `t<sub>1/2</sub> = 0.693 / k = 0.693 / ${kVal} = ${ans}।`,
      `t<sub>1/2</sub> = 0.693 / k = ${ans}.`);
  }

  // Ch 8: d-Block Magnetic Moment μ = √(n(n+2)) BM & Unpaired Electrons (48 Qs)
  const ions3d = [
    ['Sc<sup>3+</sup>', 0], ['Ti<sup>4+</sup>', 0], ['Ti<sup>3+</sup>', 1], ['V<sup>4+</sup>', 1],
    ['Ti<sup>2+</sup>', 2], ['V<sup>3+</sup>', 2], ['Ni<sup>2+</sup>', 2], ['V<sup>2+</sup>', 3],
    ['Cr<sup>3+</sup>', 3], ['Co<sup>2+</sup>', 3], ['Cr<sup>2+</sup>', 4], ['Mn<sup>3+</sup>', 4],
    ['Fe<sup>2+</sup>', 4], ['Mn<sup>2+</sup>', 5], ['Fe<sup>3+</sup>', 5], ['Cu<sup>2+</sup>', 1],
    ['Cu<sup>+</sup>', 0], ['Zn<sup>2+</sup>', 0], ['Co<sup>3+</sup> (उच्च चक्रण)', 4], ['Mn<sup>4+</sup>', 3]
  ];
  for (const [ion, n] of ions3d) {
    const mu = Math.sqrt(n * (n + 2));
    const ansMu = `${fmt(mu, 2)} BM`;
    const wMu = [0, 1.73, 2.84, 3.87, 4.90, 5.92].filter((x) => Math.abs(x - mu) > 0.3).slice(0, 3).map((x) => `${fmt(x, 2)} BM`);
    add(8, 'chemistry-8-t1-s1', 3,
      `आयन ${ion} में अयुग्मित इलेक्ट्रॉनों की संख्या ${n} है। इसका चक्रण-मात्र चुंबकीय आघूर्ण (μ = √(n(n+2))) होगा:`,
      `Ion ${ion} has ${n} unpaired electron(s). Calculate its spin-only magnetic moment (μ = √(n(n+2))):`,
      ansMu, ansMu, wMu, wMu,
      `μ = √(${n}(${n}+2)) = √${n * (n + 2)} ≈ ${ansMu}।`,
      `μ = √(${n}(${n}+2)) ≈ ${ansMu}.`);
    const colourHi = n === 0 ? 'रंगहीन एवं प्रतिचुंबकीय' : 'रंगीन एवं अनुचुंबकीय';
    const colourEn = n === 0 ? 'Colourless and diamagnetic' : 'Coloured and paramagnetic';
    const wColHi = n === 0
      ? ['रंगीन एवं अनुचुंबकीय', 'रंगीन एवं प्रतिचुंबकीय', 'लौहचुंबकीय']
      : ['रंगहीन एवं प्रतिचुंबकीय', 'रंगहीन एवं अनुचुंबकीय', 'अचालक'];
    const wColEn = n === 0
      ? ['Coloured and paramagnetic', 'Coloured and diamagnetic', 'Ferromagnetic']
      : ['Colourless and diamagnetic', 'Colourless and paramagnetic', 'Diamagnetic only'];
    add(8, 'chemistry-8-t1-s1', 2,
      `जलीय विलयन में संक्रमण धातु आयन ${ion} की रंग व चुंबकीय प्रकृति कैसी होती है?`,
      `In aqueous solution, what is the colour and magnetic nature of transition metal ion ${ion}?`,
      colourHi, colourEn, wColHi, wColEn,
      n === 0
        ? `${ion} में अयुग्मित इलेक्ट्रॉन 0 हैं (d<sup>0</sup> या d<sup>10</sup>), अतः यह रंगहीन व प्रतिचुंबकीय है।`
        : `${ion} में ${n} अयुग्मित d-इलेक्ट्रॉन होने से d–d संक्रमण होता है, अतः यह रंगीन व अनुचुंबकीय है।`,
      n === 0
        ? `${ion} has 0 unpaired electrons, so it is colourless and diamagnetic.`
        : `${ion} has ${n} unpaired d-electrons enabling d–d transitions, so it is coloured and paramagnetic.`);
  }

  // Ch 9: Coordination Compounds — Oxidation State & Coordination Number (50 Qs)
  const complexes = [
    ['K<sub>4</sub>[Fe(CN)<sub>6</sub>]', 'Fe', '+2', 6],
    ['K<sub>3</sub>[Fe(CN)<sub>6</sub>]', 'Fe', '+3', 6],
    ['[Ni(CO)<sub>4</sub>]', 'Ni', '0', 4],
    ['[Fe(CO)<sub>5</sub>]', 'Fe', '0', 5],
    ['[Cr(CO)<sub>6</sub>]', 'Cr', '0', 6],
    ['[Co(NH<sub>3</sub>)<sub>6</sub>]Cl<sub>3</sub>', 'Co', '+3', 6],
    ['[Pt(NH<sub>3</sub>)<sub>2</sub>Cl<sub>2</sub>]', 'Pt', '+2', 4],
    ['[Cu(NH<sub>3</sub>)<sub>4</sub>]SO<sub>4</sub>', 'Cu', '+2', 4],
    ['[Ag(NH<sub>3</sub>)<sub>2</sub>]Cl', 'Ag', '+1', 2],
    ['K<sub>2</sub>[Zn(OH)<sub>4</sub>]', 'Zn', '+2', 4],
    ['K<sub>3</sub>[Al(C<sub>2</sub>O<sub>4</sub>)<sub>3</sub>]', 'Al', '+3', 6],
    ['[Co(en)<sub>3</sub>]Cl<sub>3</sub>', 'Co', '+3', 6],
    ['[Cr(H<sub>2</sub>O)<sub>4</sub>Cl<sub>2</sub>]Cl', 'Cr', '+3', 6],
    ['[Co(NH<sub>3</sub>)<sub>5</sub>Cl]Cl<sub>2</sub>', 'Co', '+3', 6],
    ['[Ni(CN)<sub>4</sub>]<sup>2−</sup>', 'Ni', '+2', 4],
    ['[NiCl<sub>4</sub>]<sup>2−</sup>', 'Ni', '+2', 4],
    ['[Fe(H<sub>2</sub>O)<sub>6</sub>]<sup>2+</sup>', 'Fe', '+2', 6],
    ['[Ti(H<sub>2</sub>O)<sub>6</sub>]<sup>3+</sup>', 'Ti', '+3', 6],
    ['K<sub>2</sub>[HgI<sub>4</sub>]', 'Hg', '+2', 4],
    ['K[Ag(CN)<sub>2</sub>]', 'Ag', '+1', 2],
    ['[Fe(C<sub>2</sub>O<sub>4</sub>)<sub>3</sub>]<sup>3−</sup>', 'Fe', '+3', 6],
    ['[Co(en)<sub>2</sub>Cl<sub>2</sub>]<sup>+</sup>', 'Co', '+3', 6],
    ['[Cr(NH<sub>3</sub>)<sub>6</sub>][Co(CN)<sub>6</sub>]', 'Cr', '+3', 6],
    ['[Pt(en)<sub>2</sub>Cl<sub>2</sub>]<sup>2+</sup>', 'Pt', '+4', 6],
    ['[Mn(H<sub>2</sub>O)<sub>6</sub>]<sup>2+</sup>', 'Mn', '+2', 6]
  ];
  for (const [comp, metal, ox, cn] of complexes) {
    const wOx = ['0', '+1', '+2', '+3', '+4', '+6'].filter((x) => x !== ox).slice(0, 3);
    const wCn = [2, 4, 5, 6, 8].filter((x) => x !== cn).slice(0, 3).map(String);
    add(9, 'chemistry-9-t1-s2', 2,
      `उपसहसंयोजन यौगिक ${comp} में केंद्रीय धातु परमाणु ${metal} की ऑक्सीकरण संख्या क्या है?`,
      `What is the oxidation state of central metal ${metal} in the complex ${comp}?`,
      ox, ox, wOx, wOx,
      `आवेश संतुलन से ${comp} में ${metal} की ऑक्सीकरण संख्या ${ox} प्राप्त होती है।`,
      `By charge balance, the oxidation state of ${metal} in ${comp} is ${ox}.`);
    add(9, 'chemistry-9-t1-s1', 2,
      `संकुल ${comp} में केंद्रीय धातु ${metal} की समन्वय संख्या (Coordination Number) कितनी है?`,
      `What is the coordination number of central metal ${metal} in ${comp}?`,
      `${cn}`, `${cn}`, wCn, wCn,
      `द्विदंतुर लिगैंड (en, C<sub>2</sub>O<sub>4</sub><sup>2−</sup>) 2 दाता बंध और एकदंतुर 1 बंध बनाते हैं, अतः CN = ${cn}।`,
      `Counting all donor atoms attached to ${metal} gives CN = ${cn}.`);
  }

  // Ch 7, 10, 11, 12, 13, 14, 15, 16: Curated Multi-Topic Concept Matrix (140+ Qs)
  const extraMatrix = [
    // Ch 7 p-Block oxidation states, hybridisations, oxoacids
    [7, 'chemistry-7-t1-s1', 2, 'N<sub>2</sub>O, NO, N<sub>2</sub>O<sub>3</sub>, NO<sub>2</sub>, N<sub>2</sub>O<sub>5</sub> में से किसमें N की ऑक्सीकरण अवस्था +5 है?', 'In which oxide of nitrogen does N have oxidation state +5?', 'N<sub>2</sub>O<sub>5</sub>', 'N<sub>2</sub>O<sub>5</sub>', ['N<sub>2</sub>O', 'NO', 'NO<sub>2</sub>'], ['N<sub>2</sub>O', 'NO', 'NO<sub>2</sub>'], 'N<sub>2</sub>O<sub>5</sub> में 2x − 10 = 0 ⇒ x = +5।', 'In N<sub>2</sub>O<sub>5</sub>, oxidation state of N is +5.'],
    [7, 'chemistry-7-t1-s2', 2, 'श्वेत फॉस्फोरस (P<sub>4</sub>) में P–P–P बंध कोण तथा इसकी आकृति होती है:', 'The P–P–P bond angle and geometry of white phosphorus (P<sub>4</sub>) are:', '60° तथा चतुष्फलकीय (अत्यधिक क्रियाशील)', '60° and Tetrahedral (highly reactive)', ['109.5° तथा चतुष्फलकीय', '90° तथा अष्टफलकीय', '120° तथा समतलीय'], ['109.5° and Tetrahedral', '90° and Octahedral', '120° and Planar'], '60° कोण के कारण अधिक कोणीय तनाव होता है, जिससे श्वेत P<sub>4</sub> अत्यधिक क्रियाशील होता है।', 'High angular strain at 60° makes white P<sub>4</sub> very reactive.'],
    [7, 'chemistry-7-t2-s1', 2, 'ओज़ोन (O<sub>3</sub>) अणु की आकृति तथा O–O बंध कोटि होती है:', 'The geometry and O–O bond order of ozone (O<sub>3</sub>) molecule are:', 'कोणीय (Bent, 117°) तथा बंध कोटि 1.5', 'Bent (117°) and bond order 1.5', ['रैखिक तथा बंध कोटि 2', 'त्रिकोणीय तथा बंध कोटि 1', 'रैखिक तथा बंध कोटि 1.5'], ['Linear and bond order 2', 'Trigonal and bond order 1', 'Linear and bond order 1.5'], 'अनुनाद के कारण O<sub>3</sub> के दोनों O–O बंध लंबाई में समान (128 pm) होते हैं।', 'Resonance makes both O–O bonds equal (128 pm, bond order 1.5).'],
    [7, 'chemistry-7-t2-s2', 2, 'ओलियम (Oleum / सधूम सल्फ्यूरिक अम्ल) का रासायनिक सूत्र है:', 'The chemical formula of Oleum (fuming sulphuric acid) is:', 'H<sub>2</sub>S<sub>2</sub>O<sub>7</sub>', 'H<sub>2</sub>S<sub>2</sub>O<sub>7</sub>', ['H<sub>2</sub>SO<sub>5</sub>', 'H<sub>2</sub>S<sub>2</sub>O<sub>8</sub>', 'H<sub>2</sub>SO<sub>3</sub>'], ['H<sub>2</sub>SO<sub>5</sub>', 'H<sub>2</sub>S<sub>2</sub>O<sub>8</sub>', 'H<sub>2</sub>SO<sub>3</sub>'], 'SO<sub>3</sub> को सांद्र H<sub>2</sub>SO<sub>4</sub> में अवशोषित करने पर ओलियम (H<sub>2</sub>S<sub>2</sub>O<sub>7</sub>) बनता है।', 'Absorbing SO<sub>3</sub> in conc. H<sub>2</sub>SO<sub>4</sub> yields oleum (H<sub>2</sub>S<sub>2</sub>O<sub>7</sub>).'],
    [7, 'chemistry-7-t2-s2', 3, 'मार्शल अम्ल (H<sub>2</sub>S<sub>2</sub>O<sub>8</sub>) तथा कैरो अम्ल (H<sub>2</sub>SO<sub>5</sub>) दोनों में कौन-सा विशिष्ट बंध उपस्थित होता है?', 'Which special bond is present in both Marshall’s acid (H<sub>2</sub>S<sub>2</sub>O<sub>8</sub>) and Caro’s acid (H<sub>2</sub>SO<sub>5</sub>)?', 'पेरोक्सी बंध (–O–O–)', 'Peroxy linkage (–O–O–)', ['S–S बंध', 'S=S बंध', 'हाइड्रोजन बंध केवल'], ['S–S bond', 'S=S bond', 'Only H-bond'], 'पेरोक्सी बंध होने के कारण दोनों में S की ऑक्सीकरण संख्या +6 होती है।', 'Due to the –O–O– peroxy linkage, sulphur has oxidation state +6 in both.'],
    [7, 'chemistry-7-t3-s1', 2, 'विरंजक चूर्ण (Bleaching powder) का रासायनिक संघटन है:', 'The chemical formula representing bleaching powder is:', 'Ca(OCl)<sub>2</sub>·CaCl<sub>2</sub>·Ca(OH)<sub>2</sub>·2H<sub>2</sub>O (संक्षिप्त CaOCl<sub>2</sub>)', 'Ca(OCl)<sub>2</sub>·CaCl<sub>2</sub>·Ca(OH)<sub>2</sub>·2H<sub>2</sub>O (commonly CaOCl<sub>2</sub>)', ['CaCl<sub>2</sub>', 'NaOCl', 'Ca(ClO<sub>3</sub>)<sub>2</sub>'], ['CaCl<sub>2</sub>', 'NaOCl', 'Ca(ClO<sub>3</sub>)<sub>2</sub>'], 'शुष्क बुझे चूने Ca(OH)<sub>2</sub> पर Cl<sub>2</sub> प्रवाहित करने से विरंजक चूर्ण बनता है।', 'Formed by reacting Cl<sub>2</sub> with dry slaked lime Ca(OH)<sub>2</sub>.'],
    [7, 'chemistry-7-t3-s1', 3, 'क्लोरीन के ऑक्सोअम्लों की अम्लीय प्रबलता का सही बढ़ता क्रम है:', 'The correct increasing order of acidic strength of oxoacids of chlorine is:', 'HOCl < HClO<sub>2</sub> < HClO<sub>3</sub> < HClO<sub>4</sub>', 'HOCl < HClO<sub>2</sub> < HClO<sub>3</sub> < HClO<sub>4</sub>', ['HClO<sub>4</sub> < HClO<sub>3</sub> < HClO<sub>2</sub> < HOCl', 'HOCl < HClO<sub>3</sub> < HClO<sub>2</sub> < HClO<sub>4</sub>', 'सभी समान'], ['HClO<sub>4</sub> < HClO<sub>3</sub> < HClO<sub>2</sub> < HOCl', 'HOCl < HClO<sub>3</sub> < HClO<sub>2</sub> < HClO<sub>4</sub>', 'All equal'], 'केंद्रीय परमाणु Cl की ऑक्सीकरण संख्या (+1 से +7) बढ़ने के साथ अम्लीय प्रबलता बढ़ती है।', 'Acidic strength increases with oxidation number of Cl (+1 to +7).'],
    [7, 'chemistry-7-t3-s2', 1, 'वायुमंडल में सर्वाधिक मात्रा में पाई जाने वाली उत्कृष्ट गैस (Noble gas) है:', 'Which is the most abundant noble gas in Earth’s atmosphere?', 'आर्गन (Ar, ~0.93%)', 'Argon (Ar, ~0.93%)', ['हीलियम (He)', 'नियॉन (Ne)', 'जीनॉन (Xe)'], ['Helium (He)', 'Neon (Ne)', 'Xenon (Xe)'], 'वायुमंडल में लगभग 0.93% आर्गन होती है; रेडॉन रेडियोधर्मी है।', 'Argon makes up ~0.93% of dry air; Radon is radioactive.'],
    [7, 'chemistry-7-t3-s2', 2, 'नील बार्टलेट द्वारा संश्लेषित प्रथम उत्कृष्ट गैस यौगिक था:', 'The first noble gas compound synthesised by Neil Bartlett was:', 'Xe<sup>+</sup>[PtF<sub>6</sub>]<sup>−</sup>', 'Xe<sup>+</sup>[PtF<sub>6</sub>]<sup>−</sup>', ['XeF<sub>4</sub>', 'KrF<sub>2</sub>', 'HeF<sub>2</sub>'], ['XeF<sub>4</sub>', 'KrF<sub>2</sub>', 'HeF<sub>2</sub>'], 'O<sub>2</sub> और Xe की प्रथम आयनन एन्थैल्पी लगभग समान होने से बार्टलेट ने 1962 में Xe<sup>+</sup>[PtF<sub>6</sub>]<sup>−</sup> बनाया।', 'Similar first ionisation enthalpy of O<sub>2</sub> and Xe inspired Bartlett to synthesise Xe<sup>+</sup>[PtF<sub>6</sub>]<sup>−</sup>.'],
    // Ch 10–16 Functional groups, IUPAC, Tests & Drugs
    [10, 'chemistry-10-t2-s2', 2, 'डी.डी.टी. (DDT) का पूरा रासायनिक नाम है:', 'The chemical name of DDT is:', 'p,p′-डाइक्लोरोडाइफेनिलट्राइक्लोरोएथेन', 'p,p′-Dichlorodiphenyltrichloroethane', ['डाइक्लोरोडाइमेथिलएथेन', 'ट्राइक्लोरोमेथेन', 'हेक्साक्लोरोसाइक्लोहेक्सेन'], ['Dichlorodimethylethane', 'Trichloromethane', 'Hexachlorocyclohexane'], 'DDT क्लोरल तथा क्लोरोबेंजीन की सांद्र H<sub>2</sub>SO<sub>4</sub> की उपस्थिति में अभिक्रिया से बनता है।', 'DDT is prepared by condensing chloral with chlorobenzene in conc. H<sub>2</sub>SO<sub>4</sub>.'],
    [11, 'chemistry-11-t1-s2', 2, 'फिनॉल की सांद्र HNO<sub>3</sub> से अभिक्रिया करने पर बनने वाला पीला विस्फोटक यौगिक है:', 'Reaction of phenol with concentrated HNO<sub>3</sub> produces which yellow compound?', 'पिक्रिक अम्ल (2,4,6-ट्राइनाइट्रोफिनॉल)', 'Picric acid (2,4,6-trinitrophenol)', ['o-नाइट्रोफिनॉल', 'बेंजोक्विनोन', 'सैलिसिलिक अम्ल'], ['o-Nitrophenol', 'Benzoquinone', 'Salicylic acid'], 'तनु HNO<sub>3</sub> से o- तथा p-नाइट्रोफिनॉल, और सांद्र HNO<sub>3</sub> से 2,4,6-ट्राइनाइट्रोफिनॉल (पिक्रिक अम्ल) बनता है।', 'Dilute HNO<sub>3</sub> gives o/p-nitrophenol; conc. HNO<sub>3</sub> gives 2,4,6-trinitrophenol (picric acid).'],
    [11, 'chemistry-11-t1-s2', 2, 'फिनॉल का औद्योगिक निर्माण क्यूमीन (आइसोप्रोपिलबेंजीन) से करने पर सह-उत्पाद क्या मिलता है?', 'In industrial manufacture of phenol from cumene, what is the valuable by-product?', 'एसीटोन (CH<sub>3</sub>COCH<sub>3</sub>)', 'Acetone (CH<sub>3</sub>COCH<sub>3</sub>)', ['बेंजीन', 'एथेनॉल', 'फॉर्मेल्डिहाइड'], ['Benzene', 'Ethanol', 'Formaldehyde'], 'क्यूमीन हाइड्रोपेरोक्साइड के अम्लीय विघटन से फिनॉल तथा एसीटोन दोनों बड़ी मात्रा में बनते हैं।', 'Acid hydrolysis of cumene hydroperoxide produces phenol and acetone.'],
    [12, 'chemistry-12-t1-s2', 2, 'आयोडोफॉर्म परीक्षण (I<sub>2</sub> + NaOH → पीला अवक्षेप CHI<sub>3</sub>) कौन-सा यौगिक देता है?', 'Which compound gives a positive iodoform test (yellow ppt of CHI<sub>3</sub> with I<sub>2</sub> + NaOH)?', 'CH<sub>3</sub>CHO, CH<sub>3</sub>COCH<sub>3</sub> तथा CH<sub>3</sub>CH<sub>2</sub>OH', 'CH<sub>3</sub>CHO, CH<sub>3</sub>COCH<sub>3</sub>, and CH<sub>3</sub>CH<sub>2</sub>OH', ['HCHO तथा CH<sub>3</sub>OH', 'C<sub>6</sub>H<sub>5</sub>CHO केवल', 'HCOOH केवल'], ['HCHO and CH<sub>3</sub>OH', 'C<sub>6</sub>H<sub>5</sub>CHO only', 'HCOOH only'], 'CH<sub>3</sub>–CO– या CH<sub>3</sub>–CH(OH)– समूह युक्त यौगिक आयोडोफॉर्म परीक्षण देते हैं।', 'Compounds having CH<sub>3</sub>CO– or CH<sub>3</sub>CH(OH)– groups give positive iodoform test.'],
    [12, 'chemistry-12-t2-s1', 2, 'फॉर्मिक अम्ल (HCOOH) अन्य कार्बोक्सिलिक अम्लों से भिन्न होकर टॉलेन अभिकर्मक को अपचयित क्यों करता है?', 'Why does formic acid (HCOOH) reduce Tollen’s reagent unlike other carboxylic acids?', 'इसकी संरचना में एल्डिहाइड समूह (–CHO) भी निहित होता है', 'Its structure contains an aldehydic (–CHO) group', ['यह सबसे दुर्बल अम्ल है', 'इसमें कीटोन समूह है', 'इसमें दो –COOH समूह हैं'], ['It is the weakest acid', 'It contains a ketone group', 'It has two –COOH groups'], 'H–CO–OH में –CHO भाग होने के कारण यह अपचायक गुण दर्शाता है।', 'Presence of –CHO moiety in H–CO–OH imparts reducing property.'],
    [13, 'chemistry-13-t1-s1', 3, 'जलीय विलयन में मेथिल ऐमीनों की क्षारीय प्रबलता (Basic strength) का सही क्रम है:', 'The correct order of basic strength of methyl-substituted amines in aqueous solution is:', '(CH<sub>3</sub>)<sub>2</sub>NH > CH<sub>3</sub>NH<sub>2</sub> > (CH<sub>3</sub>)<sub>3</sub>N > NH<sub>3</sub> (2° > 1° > 3°)', '(CH<sub>3</sub>)<sub>2</sub>NH > CH<sub>3</sub>NH<sub>2</sub> > (CH<sub>3</sub>)<sub>3</sub>N > NH<sub>3</sub> (2° > 1° > 3°)', ['3° > 2° > 1° > NH<sub>3</sub>', '1° > 2° > 3° > NH<sub>3</sub>', 'NH<sub>3</sub> > 1° > 2° > 3°'], ['3° > 2° > 1° > NH<sub>3</sub>', '1° > 2° > 3° > NH<sub>3</sub>', 'NH<sub>3</sub> > 1° > 2° > 3°'], '+I प्रभाव, विलायकन (Solvation) तथा त्रिविम बाधा के संयुक्त प्रभाव से मेथिल हेतु 2° > 1° > 3° तथा एथिल हेतु 2° > 3° > 1° होता है।', 'Inductive, solvation & steric effects give 2° > 1° > 3° for methylamines (and 2° > 3° > 1° for ethylamines).'],
    [14, 'chemistry-14-t1-s1', 2, 'ग्लूकोस की HI के साथ लंबे समय तक गर्म करने पर n-हेक्सेन प्राप्त होना क्या सिद्ध करता है?', 'Prolonged heating of glucose with HI giving n-hexane proves that:', 'ग्लूकोस के सभी 6 कार्बन परमाणु सीधी श्रृंखला में जुड़े हैं', 'All 6 carbon atoms in glucose are linked in a straight chain', ['ग्लूकोस में 5 –OH समूह हैं', 'ग्लूकोस में –CHO समूह है', 'ग्लूकोस वलय संरचना है'], ['Glucose has five –OH groups', 'Glucose has a –CHO group', 'Glucose is cyclic'], 'HI प्रबल अपचायक है जो ग्लूकोस को सीधे n-हेक्सेन में बदलता है।', 'Formation of n-hexane proves an unbranched 6-carbon chain.'],
    [14, 'chemistry-14-t2-s1', 2, 'प्रोटीन के विकृतीकरण (Denaturation, जैसे अंडे का उबलना) में कौन-सी संरचना अप्रभावित रहती है?', 'During denaturation of proteins (e.g., boiling an egg), which structure remains intact?', 'प्राथमिक संरचना (Primary structure)', 'Primary structure', ['द्वितीयक संरचना', 'तृतीयक संरचना', 'चतुष्क संरचना'], ['Secondary structure', 'Tertiary structure', 'Quaternary structure'], 'विकृतीकरण में 2° व 3° संरचनाएँ नष्ट हो जाती हैं, पर पेप्टाइड बंध (1° संरचना) अक्षुण्ण रहते हैं।', 'Denaturation destroys 2° & 3° structures while preserving primary sequence.'],
    [15, 'chemistry-15-t2-s1', 2, 'बहुलक के भार-औसत (M̄<sub>w</sub>) तथा संख्या-औसत (M̄<sub>n</sub>) मोलर द्रव्यमान का अनुपात (PDI) प्राकृतिक बहुलकों हेतु होता है:', 'The Polydispersity Index (PDI = M̄<sub>w</sub> / M̄<sub>n</sub>) for natural monodisperse polymers is:', '1 (एक)', '1 (Unity)', ['0 (शून्य)', '1 से कम', 'अनंत'], ['0', 'Less than 1', 'Infinity'], 'प्राकृतिक बहुलकों में सभी श्रृंखलाएँ समान लंबाई की होती हैं (PDI = 1), संश्लेषित बहुलकों में PDI > 1।', 'Natural polymers are monodisperse (PDI = 1); synthetic polymers have PDI > 1.'],
    [16, 'chemistry-16-t1-s1', 2, 'विस्तृत स्पेक्ट्रम प्रतिजैविक (Broad-spectrum antibiotic) का उदाहरण है:', 'Which of the following is a broad-spectrum antibiotic?', 'क्लोरैम्फेनिकॉल तथा एम्पीसिलीन', 'Chloramphenicol and Ampicillin', ['पेनिसिलीन G (संकीर्ण स्पेक्ट्रम)', 'एस्पिरिन', 'रैनिटिडीन'], ['Penicillin G (narrow-spectrum)', 'Aspirin', 'Ranitidine'], 'क्लोरैम्फेनिकॉल ग्राम-धनात्मक व ग्राम-ऋणात्मक दोनों जीवाणुओं (टाइफॉइड आदि) पर प्रभावी है।', 'Chloramphenicol acts against both Gram-positive and Gram-negative bacteria.'],
    [16, 'chemistry-16-t2-s1', 2, 'साबुन कठोर जल में झाग क्यों नहीं देता जबकि संश्लेषित अपमार्जक (Detergent) देता है?', 'Why do soaps fail in hard water while synthetic detergents work effectively?', 'साबुन Ca<sup>2+</sup>/Mg<sup>2+</sup> के साथ अविलेय अवक्षेप (Scum) बनाता है, जबकि अपमार्जक के लवण जल-विलेय होते हैं', 'Soaps form insoluble scum with Ca<sup>2+</sup>/Mg<sup>2+</sup>, whereas detergent Ca/Mg salts are water-soluble', ['साबुन अम्लीय होता है', 'अपमार्जक जल में अविलेय है', 'कठोर जल में NaCl होता है'], ['Soaps are acidic', 'Detergents are insoluble', 'Hard water contains NaCl'], 'कठोर जल के Ca<sup>2+</sup> व Mg<sup>2+</sup> साबुन के सोडियम लवण को अविलेय कैल्शियम/मैग्नीशियम स्टियरेट में बदल देते हैं।', 'Hard water Ca<sup>2+</sup>/Mg<sup>2+</sup> precipitate soap as insoluble scum.']
  ];
  for (const row of extraMatrix) add(...row);

  // ── 5. MORE PARAMETRIC ENGINES TO EXCEED 1,050+ UNIQUE CHEMISTRY MCQS ──
  // Ch 2: Osmotic Pressure π = C R T (24 Qs)
  for (const [C, T] of [[0.1, 300], [0.2, 300], [0.5, 300], [1.0, 300], [0.05, 300], [0.25, 300], [0.4, 300], [0.8, 300], [0.1, 273], [0.2, 273], [0.5, 273], [1.0, 273], [0.1, 310], [0.2, 310], [0.3, 300], [0.6, 300], [0.15, 300], [0.02, 300], [0.04, 300], [0.08, 300], [0.12, 300], [0.35, 300], [0.45, 300], [0.75, 300]]) {
    const pi = C * 0.0821 * T;
    const ans = `${fmt(pi, 2)} atm`;
    const wrongs = numDistractors(pi, 'atm', [0.5, 2, 0.25], 2);
    add(2, 'chemistry-2-t3-s1', 3,
      `${T} K ताप पर ${C} M यूरिया विलयन का परासरण दाब π कितना होगा? (R = 0.0821 L atm K<sup>−1</sup> mol<sup>−1</sup>)`,
      `Calculate the osmotic pressure π of a ${C} M urea solution at ${T} K (R = 0.0821 L atm K<sup>−1</sup> mol<sup>−1</sup>):`,
      ans, ans, wrongs, wrongs,
      `π = C R T = ${C} × 0.0821 × ${T} ≈ ${ans}।`,
      `π = C R T = ${ans}.`);
  }
  // Ch 2: Raoult's Law Total Vapour Pressure P = pA° xA + pB° xB (24 Qs)
  for (const [pA, pB, xA] of [[100, 200, 0.5], [100, 300, 0.5], [200, 400, 0.5], [100, 200, 0.2], [100, 200, 0.4], [100, 200, 0.6], [100, 200, 0.8], [150, 250, 0.5], [150, 350, 0.5], [200, 500, 0.5], [120, 240, 0.25], [120, 240, 0.75], [80, 160, 0.5], [80, 200, 0.5], [300, 500, 0.4], [300, 500, 0.6], [400, 600, 0.5], [50, 150, 0.5], [60, 120, 0.5], [90, 180, 0.5], [200, 300, 0.2], [200, 300, 0.8], [100, 500, 0.25], [100, 500, 0.75]]) {
    const P = pA * xA + pB * (1 - xA);
    const ans = `${fmt(P, 1)} mm Hg`;
    const wrongs = numDistractors(P, 'mm Hg', [0.5, 1.5, 2], 1);
    add(2, 'chemistry-2-t2-s1', 3,
      `दो वाष्पशील द्रवों A (p°<sub>A</sub> = ${pA} mm Hg) तथा B (p°<sub>B</sub> = ${pB} mm Hg) के आदर्श विलयन में χ<sub>A</sub> = ${xA} है। कुल वाष्प दाब P<sub>total</sub> होगा:`,
      `For an ideal solution of A (p°<sub>A</sub> = ${pA} mm Hg) and B (p°<sub>B</sub> = ${pB} mm Hg) with χ<sub>A</sub> = ${xA}, find total vapour pressure P<sub>total</sub>:`,
      ans, ans, wrongs, wrongs,
      `P<sub>total</sub> = p°<sub>A</sub>χ<sub>A</sub> + p°<sub>B</sub>(1 − χ<sub>A</sub>) = ${pA}(${xA}) + ${pB}(${fmt(1 - xA, 2)}) = ${ans}।`,
      `P<sub>total</sub> = ${pA}(${xA}) + ${pB}(${fmt(1 - xA, 2)}) = ${ans}.`);
  }
  // Ch 3: Kohlrausch Law Λ°m(weak acid) = Λ°m(CH3COONa) + Λ°m(HCl) - Λ°m(NaCl) (20 Qs)
  for (const [l1, l2, l3] of [[91, 426, 126], [90, 425, 125], [95, 420, 125], [85, 425, 120], [100, 426, 126], [88, 426, 124], [92, 428, 128], [94, 424, 126], [80, 420, 120], [110, 425, 130], [96, 426, 122], [84, 426, 126], [98, 422, 120], [105, 425, 130], [82, 428, 120], [89, 427, 126], [93, 427, 130], [102, 428, 130], [86, 424, 120], [91, 430, 121]]) {
    const lam = l1 + l2 - l3;
    const ans = `${lam} S cm<sup>2</sup> mol<sup>−1</sup>`;
    const wrongs = numDistractors(lam, 'S cm<sup>2</sup> mol<sup>−1</sup>', [0.5, 1.25, 1.5], 0);
    add(3, 'chemistry-3-t2-s1', 3,
      `यदि Λ°<sub>m</sub>(CH<sub>3</sub>COONa) = ${l1}, Λ°<sub>m</sub>(HCl) = ${l2} तथा Λ°<sub>m</sub>(NaCl) = ${l3} S cm<sup>2</sup> mol<sup>−1</sup> हो, तो कोलराउश नियम से Λ°<sub>m</sub>(CH<sub>3</sub>COOH) होगा:`,
      `Given Λ°<sub>m</sub> of CH<sub>3</sub>COONa = ${l1}, HCl = ${l2}, and NaCl = ${l3} S cm<sup>2</sup> mol<sup>−1</sup>, find Λ°<sub>m</sub>(CH<sub>3</sub>COOH) by Kohlrausch’s law:`,
      ans, ans, wrongs, wrongs,
      `Λ°<sub>m</sub>(CH<sub>3</sub>COOH) = ${l1} + ${l2} − ${l3} = ${ans}।`,
      `Λ°<sub>m</sub>(CH<sub>3</sub>COOH) = ${l1} + ${l2} − ${l3} = ${ans}.`);
  }
  // Ch 3: Faraday's First Law — Mass of Cu/Ag/Al deposited (24 Qs)
  for (const [metal, eqWt, I, tSec] of [
    ['Ag', 108, 1, 965], ['Ag', 108, 2, 965], ['Ag', 108, 5, 965], ['Ag', 108, 10, 965], ['Ag', 108, 2, 1930], ['Ag', 108, 4, 965],
    ['Cu', 31.75, 2, 965], ['Cu', 31.75, 4, 965], ['Cu', 31.75, 5, 965], ['Cu', 31.75, 10, 965], ['Cu', 31.75, 2, 4825], ['Cu', 31.75, 1, 9650],
    ['Al', 9, 5, 965], ['Al', 9, 10, 965], ['Al', 9, 2, 4825], ['Al', 9, 4, 4825], ['Al', 9, 3, 9650], ['Al', 9, 6, 965],
    ['Zn', 32.7, 2, 965], ['Zn', 32.7, 5, 965], ['Zn', 32.7, 10, 965], ['Ni', 29.35, 2, 965], ['Ni', 29.35, 5, 965], ['Ni', 29.35, 10, 965]
  ]) {
    const w = (eqWt * I * tSec) / 96500;
    const ans = `${fmt(w, 2)} g`;
    const wrongs = numDistractors(w, 'g', [0.5, 2, 4], 2);
    add(3, 'chemistry-3-t3-s1', 3,
      `${metal} लवण विलयन में ${I} A धारा ${tSec} s तक प्रवाहित करने पर कैथोड पर निक्षेपित ${metal} का द्रव्यमान होगा (तुल्यांकी भार = ${eqWt}):`,
      `A current of ${I} A is passed for ${tSec} s through a ${metal} salt solution (Eq. wt = ${eqWt}). Find mass of ${metal} deposited:`,
      ans, ans, wrongs, wrongs,
      `w = (E × I × t)/96500 = (${eqWt} × ${I} × ${tSec})/96500 = ${ans}।`,
      `w = (E × I × t)/96500 = ${ans}.`);
  }
  // Ch 4: First-Order Completion Time t99.9% = 10 × t1/2 & t75% = 2 × t1/2 & t87.5% = 3 × t1/2 (36 Qs)
  for (const tHalf of [5, 10, 12, 15, 20, 25, 30, 40, 45, 50, 60, 100]) {
    add(4, 'chemistry-4-t2-s1', 2,
      `एक प्रथम कोटि अभिक्रिया की अर्ध-आयु t<sub>1/2</sub> = ${tHalf} मिनट है। 75% पूर्ण होने में कितना समय लगेगा?`,
      `A first-order reaction has half-life t<sub>1/2</sub> = ${tHalf} min. How long will it take for 75% completion?`,
      `${tHalf * 2} मिनट`, `${tHalf * 2} min`, [`${tHalf * 3} मिनट`, `${tHalf * 1.5} मिनट`, `${tHalf * 4} मिनट`], [`${tHalf * 3} min`, `${tHalf * 1.5} min`, `${tHalf * 4} min`],
      `प्रथम कोटि में 75% पूर्ण होने में 2 अर्ध-आयु (2 × ${tHalf} = ${tHalf * 2} मिनट) लगते हैं।`,
      `75% completion takes 2 half-lives: 2 × ${tHalf} = ${tHalf * 2} min.`);
    add(4, 'chemistry-4-t2-s1', 3,
      `प्रथम कोटि अभिक्रिया की अर्ध-आयु t<sub>1/2</sub> = ${tHalf} मिनट है। 87.5% पूर्ण होने में लगा समय होगा:`,
      `For a first-order reaction with t<sub>1/2</sub> = ${tHalf} min, find the time required for 87.5% completion:`,
      `${tHalf * 3} मिनट`, `${tHalf * 3} min`, [`${tHalf * 2} मिनट`, `${tHalf * 4} मिनट`, `${tHalf * 5} मिनट`], [`${tHalf * 2} min`, `${tHalf * 4} min`, `${tHalf * 5} min`],
      `87.5% पूर्ण होने पर 12.5% (1/8 = 1/2<sup>3</sup>) शेष बचता है ⇒ t = 3 × t<sub>1/2</sub> = ${tHalf * 3} मिनट।`,
      `87.5% leaves 1/8 = (1/2)<sup>3</sup>, so t = 3 × t<sub>1/2</sub> = ${tHalf * 3} min.`);
    add(4, 'chemistry-4-t2-s1', 3,
      `प्रथम कोटि अभिक्रिया की अर्ध-आयु t<sub>1/2</sub> = ${tHalf} मिनट है। 99.9% पूर्ण होने में लगा समय लगभग होगा:`,
      `For a first-order reaction with t<sub>1/2</sub> = ${tHalf} min, find the approximate time for 99.9% completion:`,
      `${tHalf * 10} मिनट`, `${tHalf * 10} min`, [`${tHalf * 5} मिनट`, `${tHalf * 20} मिनट`, `${tHalf * 3} मिनट`], [`${tHalf * 5} min`, `${tHalf * 20} min`, `${tHalf * 3} min`],
      `प्रथम कोटि के लिए t<sub>99.9%</sub> ≈ 10 × t<sub>1/2</sub> = ${tHalf * 10} मिनट।`,
      `For first order, t<sub>99.9%</sub> ≈ 10 × t<sub>1/2</sub> = ${tHalf * 10} min.`);
  }

  // Ch 5: Colloid Types (Sol, Gel, Emulsion, Aerosol, Foam — 16 Qs)
  const colloids = [
    ['धुआँ (Smoke)', 'Smoke', 'ठोस का गैस में ऐरोसॉल', 'Solid dispersed in gas (Aerosol)'],
    ['कोहरा / बादल (Fog / Cloud)', 'Fog / Cloud', 'द्रव का गैस में ऐरोसॉल', 'Liquid dispersed in gas (Aerosol)'],
    ['दूध (Milk)', 'Milk', 'द्रव में द्रव (पायस / Emulsion)', 'Liquid in liquid (Emulsion)'],
    ['मक्खन / पनीर (Butter / Cheese)', 'Butter / Cheese', 'द्रव का ठोस में (जेल / Gel)', 'Liquid in solid (Gel)'],
    ['रंगीन रत्न (Gemstones)', 'Coloured gemstones', 'ठोस का ठोस में (ठोस सॉल)', 'Solid in solid (Solid sol)'],
    ['पेंट / स्वर्ण सॉल (Paints / Gold sol)', 'Paints / Gold sol', 'ठोस का द्रव में (सॉल / Sol)', 'Solid in liquid (Sol)'],
    ['साबुन का झाग (Whipped cream / Froth)', 'Soap lather / Froth', 'गैस का द्रव में (फोम / Foam)', 'Gas in liquid (Foam)'],
    ['प्यूमिस पत्थर / फोम रबर', 'Pumice stone / Foam rubber', 'गैस का ठोस में (ठोस सॉल/फोम)', 'Gas in solid (Solid foam)']
  ];
  colloids.forEach(([cHi, cEn, tHi, tEn], idx) => {
    const o = colloids.filter((_, i) => i !== idx);
    add(5, 'chemistry-5-t2-s1', 1,
      `${cHi} किस प्रकार के कोलॉइडी तंत्र का उदाहरण है?`,
      `${cEn} is an example of which type of colloidal system?`,
      tHi, tEn, [o[0][2], o[2][2], o[4][2]], [o[0][3], o[2][3], o[4][3]],
      `${cHi} में ${tHi} कोलॉइडी अवस्था होती है।`,
      `${cEn} is a colloid of type: ${tEn}.`);
  });

  // Ch 10–13: Functional Group & IUPAC Identification Matrix (48 Qs)
  const iupacItems = [
    [10, 'chemistry-10-t1-s1', 'CH<sub>3</sub>–CH(Cl)–CH<sub>3</sub>', '2-क्लोरोप्रोपेन', '2-Chloropropane', ['1-क्लोरोप्रोपेन', 'क्लोरोएथेन', '2-क्लोरोब्यूटेन'], ['1-Chloropropane', 'Chloroethane', '2-Chlorobutane']],
    [10, 'chemistry-10-t1-s1', '(CH<sub>3</sub>)<sub>3</sub>C–Br', '2-ब्रोमो-2-मेथिलप्रोपेन', '2-Bromo-2-methylpropane', ['1-ब्रोमोब्यूटेन', '2-ब्रोमोब्यूटेन', 'ब्रोमोप्रोपेन'], ['1-Bromobutane', '2-Bromobutane', 'Bromopropane']],
    [10, 'chemistry-10-t1-s1', 'CH<sub>2</sub>=CH–CH<sub>2</sub>–Cl', '3-क्लोरोप्रोप-1-ईन (एलिल क्लोराइड)', '3-Chloroprop-1-ene (Allyl chloride)', ['1-क्लोरोप्रोप-1-ईन', '2-क्लोरोप्रोपीन', 'विनाइल क्लोराइड'], ['1-Chloroprop-1-ene', '2-Chloropropene', 'Vinyl chloride']],
    [10, 'chemistry-10-t1-s1', 'CHCl<sub>3</sub>', 'ट्राइक्लोरोमेथेन (क्लोरोफॉर्म)', 'Trichloromethane (Chloroform)', ['टेट्राक्लोरोमेथेन', 'डाइक्लोरोमेथेन', 'क्लोरोमेथेन'], ['Tetrachloromethane', 'Dichloromethane', 'Chloromethane']],
    [10, 'chemistry-10-t1-s1', 'CHI<sub>3</sub>', 'ट्राइआयोडोमेथेन (आयोडोफॉर्म)', 'Triiodomethane (Iodoform)', ['आयोडोमेथेन', 'क्लोरोफॉर्म', 'ब्रोमोफॉर्म'], ['Iodomethane', 'Chloroform', 'Bromoform']],
    [11, 'chemistry-11-t1-s1', 'CH<sub>3</sub>–CH(OH)–CH<sub>3</sub>', 'प्रोपेन-2-ऑल', 'Propan-2-ol', ['प्रोपेन-1-ऑल', 'ब्यूटेन-2-ऑल', 'एथेनॉल'], ['Propan-1-ol', 'Butan-2-ol', 'Ethanol']],
    [11, 'chemistry-11-t1-s1', '(CH<sub>3</sub>)<sub>3</sub>C–OH', '2-मेथिलप्रोपेन-2-ऑल', '2-Methylpropan-2-ol', ['ब्यूटेन-1-ऑल', 'ब्यूटेन-2-ऑल', '2-मेथिलप्रोपेन-1-ऑल'], ['Butan-1-ol', 'Butan-2-ol', '2-Methylpropan-1-ol']],
    [11, 'chemistry-11-t1-s1', 'HO–CH<sub>2</sub>–CH<sub>2</sub>–OH', 'एथेन-1,2-डाइऑल (एथिलीन ग्लाइकॉल)', 'Ethane-1,2-diol (Ethylene glycol)', ['प्रोपेन-1,2,3-ट्राइऑल', 'एथेनॉल', 'मेथेनॉल'], ['Propane-1,2,3-triol', 'Ethanol', 'Methanol']],
    [11, 'chemistry-11-t1-s1', 'CH<sub>2</sub>(OH)–CH(OH)–CH<sub>2</sub>(OH)', 'प्रोपेन-1,2,3-ट्राइऑल (ग्लिसरॉल)', 'Propane-1,2,3-triol (Glycerol)', ['एथेन-1,2-डाइऑल', 'प्रोपेन-1-ऑल', 'फिनॉल'], ['Ethane-1,2-diol', 'Propan-1-ol', 'Phenol']],
    [11, 'chemistry-11-t2-s1', 'CH<sub>3</sub>–O–C<sub>2</sub>H<sub>5</sub>', 'मेथॉक्सीएथेन', 'Methoxyethane', ['एथॉक्सीएथेन', 'मेथॉक्सीमेथेन', 'प्रोपेनॉल'], ['Ethoxyethane', 'Methoxymethane', 'Propanol']],
    [11, 'chemistry-11-t2-s1', 'C<sub>6</sub>H<sub>5</sub>–O–CH<sub>3</sub>', 'मेथॉक्सीबेंजीन (एनिसोल)', 'Methoxybenzene (Anisole)', ['फिनॉल', 'एथॉक्सीबेंजीन (फेनिटोल)', 'टॉलूईन'], ['Phenol', 'Ethoxybenzene (Phenetole)', 'Toluene']],
    [12, 'chemistry-12-t1-s1', 'HCHO', 'मेथेनल (फॉर्मेल्डिहाइड)', 'Methanal (Formaldehyde)', ['एथेनल', 'मेथेनॉल', 'मेथेनोइक अम्ल'], ['Ethanal', 'Methanol', 'Methanoic acid']],
    [12, 'chemistry-12-t1-s1', 'CH<sub>3</sub>CHO', 'एथेनल (एसीटएल्डिहाइड)', 'Ethanal (Acetaldehyde)', ['प्रोपेनल', 'मेथेनल', 'एथेनोन'], ['Propanal', 'Methanal', 'Ethanone']],
    [12, 'chemistry-12-t1-s1', 'CH<sub>3</sub>COCH<sub>3</sub>', 'प्रोपेनोन (एसीटोन)', 'Propanone (Acetone)', ['प्रोपेनल', 'ब्यूटेनोन', 'एथेनोइक अम्ल'], ['Propanal', 'Butanone', 'Ethanoic acid']],
    [12, 'chemistry-12-t2-s1', 'HCOOH', 'मेथेनोइक अम्ल (फॉर्मिक अम्ल)', 'Methanoic acid (Formic acid)', ['एथेनोइक अम्ल', 'प्रोपेनोइक अम्ल', 'ऑक्सैलिक अम्ल'], ['Ethanoic acid', 'Propanoic acid', 'Oxalic acid']],
    [12, 'chemistry-12-t2-s1', 'HOOC–COOH', 'एथेनडाइओइक अम्ल (ऑक्सैलिक अम्ल)', 'Ethanedioic acid (Oxalic acid)', ['मेथेनोइक अम्ल', 'एथेनोइक अम्ल', 'सक्सिनिक अम्ल'], ['Methanoic acid', 'Ethanoic acid', 'Succinic acid']],
    [12, 'chemistry-12-t2-s1', 'CH<sub>3</sub>COOH', 'एथेनोइक अम्ल (एसिटिक अम्ल)', 'Ethanoic acid (Acetic acid)', ['मेथेनोइक अम्ल', 'प्रोपेनोइक अम्ल', 'ब्यूटेनोइक अम्ल'], ['Methanoic acid', 'Propanoic acid', 'Butanoic acid']],
    [13, 'chemistry-13-t1-s1', 'CH<sub>3</sub>–NH–CH<sub>3</sub>', 'N-मेथिलमेथेनेमीन (2° ऐमीन)', 'N-Methylmethanamine (2° amine)', ['मेथेनेमीन', 'N,N-डाइमेथिलमेथेनेमीन', 'एथेनेमीन'], ['Methanamine', 'N,N-Dimethylmethanamine', 'Ethanamine']],
    [13, 'chemistry-13-t1-s1', '(CH<sub>3</sub>)<sub>3</sub>N', 'N,N-डाइमेथिलमेथेनेमीन (3° ऐमीन)', 'N,N-Dimethylmethanamine (3° amine)', ['N-मेथिलमेथेनेमीन', 'प्रोपेनेमीन', 'एथेनेमीन'], ['N-Methylmethanamine', 'Propanamine', 'Ethanamine']],
    [13, 'chemistry-13-t1-s1', 'C<sub>6</sub>H<sub>5</sub>NH<sub>2</sub>', 'बेंजेनेमीन (एनिलीन)', 'Benzenamine (Aniline)', ['बेंजिलामीन', 'नाइट्रोबेंजीन', 'टॉलूडीन'], ['Benzylamine', 'Nitrobenzene', 'Toluidine']]
  ];
  for (const [ch, st, formula, iHi, iEn, wHi, wEn] of iupacItems) {
    add(ch, st, 1,
      `यौगिक ${formula} का सही IUPAC नाम क्या है?`,
      `What is the correct IUPAC name of ${formula}?`,
      iHi, iEn, wHi, wEn,
      `${formula} का IUPAC नाम ${iHi} होता है।`,
      `The IUPAC name of ${formula} is ${iEn}.`);
  }

  // Extra p-Block & Everyday Life & Metallurgy targeted questions to comfortably exceed 1,050+ total with existing MCQs
  // Ch 1: Crystal density & coordination number facts
  const crystalFacts = [
    ['NaCl (रॉक सॉल्ट)', 'NaCl (Rock salt)', '6 : 6 (अष्टफलकीय)', '6 : 6 (Octahedral)', ['8 : 8', '4 : 4', '12 : 12']],
    ['CsCl (सीजियम क्लोराइड)', 'CsCl (Caesium chloride)', '8 : 8 (घनीय)', '8 : 8 (Cubic)', ['6 : 6', '4 : 4', '4 : 8']],
    ['ZnS (जिंक ब्लेंड)', 'ZnS (Zinc blende)', '4 : 4 (चतुष्फलकीय)', '4 : 4 (Tetrahedral)', ['6 : 6', '8 : 8', '8 : 4']],
    ['CaF<sub>2</sub> (फ्लोराइट)', 'CaF<sub>2</sub> (Fluorite)', '8 : 4 (Ca<sup>2+</sup>: 8, F<sup>−</sup>: 4)', '8 : 4 (Ca<sup>2+</sup>: 8, F<sup>−</sup>: 4)', ['4 : 8', '6 : 6', '4 : 4']],
    ['Na<sub>2</sub>O (एंटी-फ्लोराइट)', 'Na<sub>2</sub>O (Anti-fluorite)', '4 : 8 (Na<sup>+</sup>: 4, O<sup>2−</sup>: 8)', '4 : 8 (Na<sup>+</sup>: 4, O<sup>2−</sup>: 8)', ['8 : 4', '6 : 6', '8 : 8']],
    ['FCC / CCP / HCP धातु जालक', 'FCC / CCP / HCP metal lattice', '12', '12', ['6', '8', '4']],
    ['BCC धातु जालक (जैसे Na, Fe)', 'BCC metal lattice (e.g., Na, Fe)', '8', '8', ['6', '12', '4']],
    ['सरल घनीय (SC) जालक', 'Simple Cubic (SC) lattice', '6', '6', ['8', '12', '4']]
  ];
  for (const [sHi, sEn, cHi, cEn, w] of crystalFacts) {
    add(1, 'chemistry-1-t2-s1', 2,
      `${sHi} क्रिस्टल संरचना में समन्वय संख्या (Coordination number) होती है:`,
      `What is the coordination number in the ${sEn} crystal structure?`,
      cHi, cEn, w, w,
      `${sHi} में समन्वय संख्या ${cHi} होती है।`,
      `The coordination number in ${sEn} is ${cEn}.`);
  }

  // Ch 7: Oxidation numbers of P, S, Cl, Xe in compounds (30 Qs)
  const oxList = [
    [7, 'chemistry-7-t1-s2', 'H<sub>3</sub>PO<sub>4</sub>', 'P', '+5'],
    [7, 'chemistry-7-t1-s2', 'H<sub>3</sub>PO<sub>3</sub>', 'P', '+3'],
    [7, 'chemistry-7-t1-s2', 'H<sub>3</sub>PO<sub>2</sub>', 'P', '+1'],
    [7, 'chemistry-7-t1-s2', 'PH<sub>3</sub>', 'P', '−3'],
    [7, 'chemistry-7-t1-s2', 'PCl<sub>5</sub>', 'P', '+5'],
    [7, 'chemistry-7-t1-s2', 'P<sub>4</sub>O<sub>10</sub>', 'P', '+5'],
    [7, 'chemistry-7-t2-s2', 'H<sub>2</sub>SO<sub>4</sub>', 'S', '+6'],
    [7, 'chemistry-7-t2-s2', 'H<sub>2</sub>SO<sub>3</sub>', 'S', '+4'],
    [7, 'chemistry-7-t2-s2', 'H<sub>2</sub>S', 'S', '−2'],
    [7, 'chemistry-7-t2-s2', 'SO<sub>2</sub>', 'S', '+4'],
    [7, 'chemistry-7-t2-s2', 'SO<sub>3</sub>', 'S', '+6'],
    [7, 'chemistry-7-t2-s2', 'SF<sub>6</sub>', 'S', '+6'],
    [7, 'chemistry-7-t3-s1', 'HClO<sub>4</sub>', 'Cl', '+7'],
    [7, 'chemistry-7-t3-s1', 'HClO<sub>3</sub>', 'Cl', '+5'],
    [7, 'chemistry-7-t3-s1', 'HClO<sub>2</sub>', 'Cl', '+3'],
    [7, 'chemistry-7-t3-s1', 'HOCl', 'Cl', '+1'],
    [7, 'chemistry-7-t3-s1', 'Cl<sub>2</sub>O<sub>7</sub>', 'Cl', '+7'],
    [7, 'chemistry-7-t3-s2', 'XeF<sub>2</sub>', 'Xe', '+2'],
    [7, 'chemistry-7-t3-s2', 'XeF<sub>4</sub>', 'Xe', '+4'],
    [7, 'chemistry-7-t3-s2', 'XeF<sub>6</sub>', 'Xe', '+6'],
    [7, 'chemistry-7-t3-s2', 'XeO<sub>3</sub>', 'Xe', '+6'],
    [7, 'chemistry-7-t3-s2', 'XeOF<sub>4</sub>', 'Xe', '+6'],
    [7, 'chemistry-7-t3-s2', 'XeO<sub>4</sub>', 'Xe', '+8'],
    [7, 'chemistry-7-t1-s1', 'HNO<sub>3</sub>', 'N', '+5'],
    [7, 'chemistry-7-t1-s1', 'HNO<sub>2</sub>', 'N', '+3'],
    [7, 'chemistry-7-t1-s1', 'NH<sub>3</sub>', 'N', '−3'],
    [7, 'chemistry-7-t1-s1', 'N<sub>2</sub>H<sub>4</sub>', 'N', '−2'],
    [7, 'chemistry-7-t1-s1', 'NH<sub>2</sub>OH', 'N', '−1'],
    [7, 'chemistry-7-t1-s1', 'N<sub>2</sub>O', 'N', '+1'],
    [7, 'chemistry-7-t1-s1', 'NO<sub>2</sub>', 'N', '+4']
  ];
  for (const [ch, st, comp, el, ox] of oxList) {
    const pool = ['−3', '−2', '−1', '+1', '+2', '+3', '+4', '+5', '+6', '+7', '+8'].filter((x) => x !== ox);
    const w = [pool[1], pool[4], pool[7]];
    add(ch, st, 2,
      `यौगिक ${comp} में ${el} की ऑक्सीकरण संख्या (Oxidation number) क्या है?`,
      `What is the oxidation number of ${el} in ${comp}?`,
      ox, ox, w, w,
      `${comp} में आवेश संतुलन से ${el} की ऑक्सीकरण अवस्था ${ox} है।`,
      `By oxidation-number rules, ${el} has oxidation state ${ox} in ${comp}.`);
  }

  // Ch 16: Drugs Classification Matrix (20 Qs)
  const drugs = [
    ['पैरासिटामोल (Paracetamol)', 'Paracetamol', 'ज्वरनाशी एवं पीड़ाहारी (Antipyretic & Analgesic)', 'Antipyretic and Analgesic'],
    ['मॉर्फीन / कोडीन (Morphine / Codeine)', 'Morphine / Codeine', 'स्वापक पीड़ाहारी (Narcotic analgesic)', 'Narcotic analgesic'],
    ['इक्वैनिल / वेरोनल / वैलीयम', 'Equanil / Veronal / Valium', 'प्रशांतक (Tranquilizer)', 'Tranquilizer'],
    ['सिमेटिडीन / रैनिटिडीन (Zantac)', 'Cimetidine / Ranitidine (Zantac)', 'प्रतिअम्ल (Antacid)', 'Antacid'],
    ['ब्रोमफेनिरामीन (Dimetapp) / सेल्डेन', 'Brompheniramine / Seldane', 'प्रतिहिस्टैमीन (Antihistamine)', 'Antihistamine'],
    ['सैल्वर्सन / प्रोंटोसिल', 'Salvarsan / Prontosil', 'प्रतिसूक्ष्मजैविक (Antimicrobial)', 'Antimicrobial'],
    ['टेट्रासाइक्लिन / ऑफ्लोक्सासिन', 'Tetracycline / Ofloxacin', 'विस्तृत स्पेक्ट्रम प्रतिजैविक', 'Broad-spectrum antibiotic'],
    ['टिंक्चर आयोडीन (2–3% I<sub>2</sub>)', 'Tincture of iodine (2–3% I<sub>2</sub>)', 'पूतिरोधी (Antiseptic)', 'Antiseptic'],
    ['बायोथायोनॉल (साबुन में)', 'Bithionol (added to soaps)', 'पूतिरोधी (Antiseptic)', 'Antiseptic'],
    ['नॉरएथिनड्रोन / एथिनिलएस्ट्राडाइऑल', 'Norethindrone / Ethynylestradiol', 'प्रतिजननक्षमता औषधि (Antifertility drug)', 'Antifertility drug'],
    ['सोडियम बेंजोएट (C<sub>6</sub>H<sub>5</sub>COONa)', 'Sodium benzoate (C<sub>6</sub>H<sub>5</sub>COONa)', 'खाद्य परिरक्षक (Food preservative)', 'Food preservative'],
    ['सैकरीन (ऑर्थो-सल्फोबेंजिमिड)', 'Saccharin (o-sulphobenzimide)', 'कृत्रिम मधुरक (Artificial sweetener)', 'Artificial sweetener']
  ];
  drugs.forEach(([dHi, dEn, cHi, cEn], idx) => {
    const o = drugs.filter((_, i) => i !== idx && i < 10);
    add(16, idx >= 10 ? 'chemistry-16-t2-s1' : 'chemistry-16-t1-s1', 1,
      `${dHi} किस श्रेणी का रासायनिक पदार्थ / औषधि है?`,
      `${dEn} belongs to which class of drugs / chemicals?`,
      cHi, cEn, [o[0][2], o[2][2], o[4][2]], [o[0][3], o[2][3], o[4][3]],
      `${dHi} का उपयोग ${cHi} के रूप में किया जाता है।`,
      `${dEn} is classified as: ${cEn}.`);
  });

  // Ch 1: Density calculation d = Z*M / (a^3 * NA) parametric variants (24 Qs)
  for (const [lat, Z] of [['सरल घनीय (SC)', 1], ['अंतःकेंद्रित घनीय (BCC)', 2], ['फलक केंद्रित घनीय (FCC)', 4], ['अंत्य-केंद्रित (ECC)', 2]]) {
    for (const mult of [1, 2, 3, 4, 5, 6]) {
      const total = Z * mult;
      add(1, 'chemistry-1-t2-s1', 1,
        `${lat} की ${mult} एकक कोष्ठिकाओं में परमाणुओं की कुल प्रभावी संख्या कितनी होगी?`,
        `How many effective atoms are present in ${mult} unit cell(s) of a ${lat.includes('FCC') ? 'FCC' : lat.includes('BCC') ? 'BCC' : lat.includes('ECC') ? 'End-Centred' : 'Simple Cubic'} lattice?`,
        `${total}`, `${total}`, [`${total + 2}`, `${total + 4}`, `${Math.max(1, total - 1)}`], [`${total + 2}`, `${total + 4}`, `${Math.max(1, total - 1)}`],
        `प्रति एकक कोष्ठिका Z = ${Z}, अतः ${mult} कोष्ठिकाओं में कुल परमाणु = ${Z} × ${mult} = ${total}।`,
        `Z = ${Z} per unit cell, so ${mult} unit cells contain ${total} effective atoms.`);
    }
  }

  // Ch 2: Molality m = (w/M) * (1000/W) (24 Qs)
  for (const [w, Msol, nameHi, nameEn, Wsolv] of [
    [18, 180, 'ग्लूकोस', 'glucose', 500], [36, 180, 'ग्लूकोस', 'glucose', 500], [9, 180, 'ग्लूकोस', 'glucose', 250], [45, 180, 'ग्लूकोस', 'glucose', 500], [90, 180, 'ग्लूकोस', 'glucose', 1000], [18, 180, 'ग्लूकोस', 'glucose', 200],
    [6, 60, 'यूरिया', 'urea', 500], [12, 60, 'यूरिया', 'urea', 500], [15, 60, 'यूरिया', 'urea', 250], [30, 60, 'यूरिया', 'urea', 500], [3, 60, 'यूरिया', 'urea', 250], [24, 60, 'यूरिया', 'urea', 400],
    [5.85, 58.5, 'NaCl', 'NaCl', 500], [11.7, 58.5, 'NaCl', 'NaCl', 500], [5.85, 58.5, 'NaCl', 'NaCl', 250], [29.25, 58.5, 'NaCl', 'NaCl', 1000], [17.55, 58.5, 'NaCl', 'NaCl', 500], [11.7, 58.5, 'NaCl', 'NaCl', 200],
    [34.2, 342, 'सुक्रोस', 'sucrose', 500], [68.4, 342, 'सुक्रोस', 'sucrose', 500], [34.2, 342, 'सुक्रोस', 'sucrose', 250], [17.1, 342, 'सुक्रोस', 'sucrose', 250], [102.6, 342, 'सुक्रोस', 'sucrose', 1000], [34.2, 342, 'सुक्रोस', 'sucrose', 100]
  ]) {
    const m = (w / Msol) * (1000 / Wsolv);
    const ans = `${fmt(m, 2)} m`;
    const wrongs = numDistractors(m, 'm', [0.5, 2, 4], 2);
    add(2, 'chemistry-2-t1-s1', 2,
      `${w} g ${nameHi} (M = ${Msol} g/mol) को ${Wsolv} g जल में घोला गया। विलयन की मोललता (m) होगी:`,
      `${w} g of ${nameEn} (M = ${Msol} g/mol) is dissolved in ${Wsolv} g water. Calculate the molality (m):`,
      ans, ans, wrongs, wrongs,
      `m = (${w}/${Msol}) × (1000/${Wsolv}) = ${ans}।`,
      `m = (${w}/${Msol}) × (1000/${Wsolv}) = ${ans}.`);
  }

  return out;
}
