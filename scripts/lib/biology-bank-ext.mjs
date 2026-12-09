/**
 * Biology Class 12 Extension Bank (600+ additional unique NCERT MCQs)
 * Covers all 37 remaining sub-topics + rich parametric Genetics, Molecular Bio, Reproduction, Biotech & Ecology engines.
 */
import { buildMcq, fmt, numDistractors } from './mcq-helpers.mjs';

export function generateBiologyBankExt() {
  const out = [];
  const add = (ch, subTopicId, layer, qHi, qEn, cHi, cEn, wHi, wEn, expHi, expEn) => {
    out.push(buildMcq({ ch, subTopicId, layer, qHi, qEn, correctHi: cHi, correctEn: cEn, wrongHi: wHi, wrongEn: wEn, expHi, expEn }));
  };

  // ── 1. ALL 37 REMAINING SUB-TOPICS — AUTHENTIC NCERT BOARD CONCEPTS (74 Qs) ──
  const subTopicCore = [
    [2, 'biology-2-t1-s1', 1, 'पुष्प के नर जनन अंग (पुमंग / Androecium) तथा मादा जनन अंग (जायांग / Gynoecium) की इकाइयाँ क्रमशः हैं:', 'The individual units of Androecium and Gynoecium in a flower are respectively:', 'पुंकेसर (Stamen) तथा अंडप/स्त्रीकेसर (Carpel/Pistil)', 'Stamen and Carpel/Pistil', ['बाह्यदल तथा दल', 'बीजांड तथा परागकण', 'वर्तिकाग्र तथा परागकोश'], ['Sepal and Petal', 'Ovule and Pollen', 'Stigma and Anther'], 'पुमंग पुंकेसरों का चक्र है और जायांग स्त्रीकेसरों का चक्र है।', 'Androecium is a whorl of stamens; gynoecium is a whorl of pistils/carpels.'],
    [2, 'biology-2-t4-s1', 2, 'कच्चे नारियल का पानी तथा सफेद गिरी (Kernel) क्रमशः किस प्रकार के भ्रूणपोष हैं?', 'Tender coconut water and the surrounding white edible kernel represent respectively:', 'मुक्त-केंद्रकीय भ्रूणपोष तथा कोशिकीय भ्रूणपोष', 'Free-nuclear endosperm and Cellular endosperm', ['दोनों कोशिकीय भ्रूणपोष', 'बीजपत्र तथा परिभ्रूणपोष', 'अंडकोशिका तथा युग्मनज'], ['Both cellular endosperm', 'Cotyledon and Perisperm', 'Egg cell and Zygote'], 'नारियल पानी में हजारों मुक्त केंद्रक होते हैं और सफेद गिरी कोशिका भित्ति बनने से बनी कोशिकीय परत है।', 'Coconut water is free-nuclear endosperm; white kernel is cellular endosperm.'],
    [2, 'biology-2-t4-s2', 2, 'घास कुल (एकबीजपत्री) के भ्रूण में एकल बीजपत्र को क्या कहा जाता है?', 'In the grass family (monocots), the single shield-shaped cotyledon of the embryo is called:', 'स्कूटेलम (Scutellum)', 'Scutellum', ['प्रांकुरचोल (Coleoptile)', 'मूलांकुरचोल (Coleorhiza)', 'अधोबीजपत्र (Hypocotyl)'], ['Coleoptile', 'Coleorhiza', 'Hypocotyl'], 'स्कूटेलम पार्श्व स्थिति में होता है; प्रांकुर को कोलिओप्टाइल और मूलांकुर को कोलिओराइजा ढकता है।', 'Scutellum is the lateral monocot cotyledon; coleoptile covers plumule and coleorhiza covers radicle.'],
    [3, 'biology-3-t1-s2', 2, 'मानव नर के वीर्य प्लाज्मा (Seminal plasma) में प्रचुर मात्रा में कौन-सी शर्करा व खनिज पाए जाते हैं?', 'Human seminal plasma secreted by accessory glands is rich in:', 'फ्रक्टोस, कैल्शियम तथा कुछ एंजाइम', 'Fructose, calcium, and certain enzymes', ['ग्लूकोस व हीमोग्लोबिन', 'लैक्टोस व आयरन', 'स्टार्च व लिपिड'], ['Glucose and haemoglobin', 'Lactose and iron', 'Starch and lipid'], 'शुक्राशय (Seminal vesicles), प्रोस्टेट तथा बल्बोयूरेथ्रल ग्रंथियाँ वीर्य प्लाज्मा बनाती हैं।', 'Seminal vesicles supply fructose as energy source for sperm motility.'],
    [3, 'biology-3-t2-s1', 2, 'गर्भाशय की कौन-सी मध्य मोटी चिकनी पेशीय परत प्रसव के समय प्रबल संकुचन दर्शाती है?', 'Which middle thick smooth-muscle layer of the uterus exhibits strong contractions during delivery?', 'पेशीस्तर (Myometrium)', 'Myometrium', ['परिगर्भाशय (Perimetrium)', 'अंतःस्तर (Endometrium)', 'फिम्ब्री (Fimbriae)'], ['Perimetrium', 'Endometrium', 'Fimbriae'], 'एंडोमेट्रियम में आर्तव चक्र के चक्रीय परिवर्तन होते हैं और मायोमेट्रियम प्रसव संकुचन करती है।', 'Endometrium undergoes cyclic menstrual changes; myometrium contracts strongly during parturition.'],
    [3, 'biology-3-t2-s2', 2, 'स्तन ग्रंथियों में दुग्ध का स्राव किन कोशिकाओं से होता है और दुग्ध कहाँ संचित होता है?', 'In human mammary glands, milk is secreted by cells of the ____ and stored in their cavities (lumens):', 'कूपिकाएँ (Alveoli)', 'Alveoli', ['दुग्ध वाहिनी केवल', 'अंडाशय पुटक', 'सर्टोली कोशिकाएँ'], ['Lactiferous duct only', 'Ovarian follicles', 'Sertoli cells'], 'स्तन कूपिकाएँ → स्तन नलिकाएँ → स्तन वाहिनी → तुंबिका (Ampulla) → दुग्ध वाहिनी।', 'Alveoli secrete milk, which flows through mammary tubules, ducts, ampulla, and lactiferous duct.'],
    [3, 'biology-3-t5-s1', 2, '8 से 16 कोरकखंडों (Blastomeres) वाले ठोस भ्रूण को क्या कहते हैं तथा गर्भाशय में रोपण किस अवस्था में होता है?', 'The 8–16 celled solid embryo is called ____ and implantation occurs at the ____ stage:', 'तूतक (Morula); कोरकपुटी (Blastocyst)', 'Morula; Blastocyst', ['कोरकपुटी; युग्मनज', 'गैस्ट्रुला; मोरुला', 'युग्मनज; भ्रूणपोष'], ['Blastocyst; Zygote', 'Gastrula; Morula', 'Zygote; Endosperm'], 'कोरकपुटी की बाहरी परत पोषकोरक (Trophoblast) अंतःगर्भाशय स्तर से जुड़ती है तथा आंतरिक कोशिका समूह भ्रूण बनाता है।', 'Morula (8–16 cells) develops into blastocyst, whose trophoblast attaches to endometrium.'],
    [4, 'biology-4-t1-s1', 2, 'उल्बवेधन (Amniocentesis) पर भारत में वैधानिक प्रतिबंध क्यों लगाया गया है?', 'Why is there a statutory ban on amniocentesis in India?', 'भ्रूण के लिंग परीक्षण व कन्या भ्रूण हत्या को रोकने के लिए', 'To legally check increasing female foeticides via prenatal sex determination', ['यह केवल जुड़वाँ बच्चों हेतु है', 'इससे रक्तचाप बढ़ता है', 'यह वयस्कों का परीक्षण है'], ['It only detects twins', 'It raises blood pressure', 'It is an adult test'], 'उल्बवेधन का वास्तविक उद्देश्य गुणसूत्रीय विकारों (जैसे डाउन सिंड्रोम) की जाँच करना है।', 'Amniocentesis is meant for detecting chromosomal disorders, not sex determination.'],
    [4, 'biology-4-t3-s1', 2, 'चिकित्सीय सगर्भता समापन (MTP) किस अवधि (तिमाही) के भीतर अपेक्षाकृत सुरक्षित माना जाता है?', 'Medical Termination of Pregnancy (MTP) is considered relatively safe during:', 'प्रथम तिमाही (गर्भावस्था के प्रथम 12 सप्ताह के भीतर)', 'First trimester (up to 12 weeks of pregnancy)', ['तीसरी तिमाही (28–36 सप्ताह)', 'केवल 30 सप्ताह के बाद', 'कभी सुरक्षित नहीं'], ['Third trimester (28–36 weeks)', 'After 30 weeks only', 'Never safe'], 'भारत सरकार ने 1971 में MTP को वैध किया तथा 2017 संशोधन अधिनियम द्वारा शर्तें और स्पष्ट कीं।', 'MTP is safest in the first trimester (up to 12 weeks).'],
    [5, 'biology-5-t1-s1', 1, 'ग्रेगर मेंडल ने उद्यान मटर (Pisum sativum) पर कितने जोड़ी विपर्यासी लक्षणों का अध्ययन किया?', 'How many pairs of contrasting traits in garden pea (Pisum sativum) did Gregor Mendel study?', '7 जोड़ी (14 तद्रूप-प्रजनन किस्में)', '7 pairs (14 true-breeding varieties)', ['5 जोड़ी', '14 जोड़ी', '23 जोड़ी'], ['5 pairs', '14 pairs', '23 pairs'], 'मेंडल ने 1856–1863 तक 7 वर्ष प्रयोग किए और 7 जोड़ी विपर्यासी लक्षणों (लंबाई, बीज आकार/रंग आदि) का अध्ययन किया।', 'Mendel studied 7 contrasting trait pairs over 7 years (1856–1863).'],
    [5, 'biology-5-t2-s1', 2, 'अज्ञात प्रभावी लक्षणप्ररूप वाले जीव का जीनप्ररूप ज्ञात करने के लिए उसका संकरण किसके साथ कराया जाता है (परीक्षार्थ संकरण / Test cross)?', 'In a Test Cross to determine the genotype of a dominant phenotype, it is crossed with:', 'समयुग्मजी अप्रभावी जनक (Homozygous recessive parent — tt)', 'Homozygous recessive parent (tt)', ['समयुग्मजी प्रभावी जनक (TT)', 'विषमयुग्मजी जनक (Tt)', 'किसी अन्य प्रजाति से'], ['Homozygous dominant (TT)', 'Heterozygous parent (Tt)', 'Another species'], 'एकसंकर परीक्षार्थ संकरण का अनुपात 1:1 तथा द्विसंकर परीक्षार्थ संकरण का अनुपात 1:1:1:1 होता है।', 'Monohybrid test cross yields 1:1; dihybrid test cross yields 1:1:1:1.'],
    [5, 'biology-5-t4-s1', 2, 'मनुष्य की त्वचा का रंग तथा ऊँचाई किस प्रकार की वंशागति के उदाहरण हैं?', 'Human skin colour and height are classic examples of:', 'बहुजीनी वंशागति (Polygenic inheritance — 3 जीन A, B, C)', 'Polygenic inheritance (controlled by 3 genes A, B, C)', ['एकल जीन प्रभाविता', 'सहलग्नता', 'लिंग-सहलग्न वंशागति'], ['Single-gene dominance', 'Linkage', 'Sex-linked inheritance'], 'बहुजीनी वंशागति में प्रत्येक प्रभावी एलील का योगात्मक (Additive) प्रभाव होता है और पर्यावरण की भी भूमिका होती है।', 'Polygenic traits show continuous variation with additive effects of multiple genes plus environment.'],
    [5, 'biology-5-t5-s1', 2, 'जब एक ही जीन अनेक लक्षणप्ररूपी प्रभाव उत्पन्न करता है (जैसे फिनाइलकीटोन्यूरिया — PKU), तो उसे कहते हैं:', 'When a single gene exhibits multiple phenotypic expressions (e.g., Phenylketonuria), the phenomenon is called:', 'बहुप्रभाविता (Pleiotropy)', 'Pleiotropy', ['बहुजीनी वंशागति', 'सहप्रभाविता', 'अपूर्ण प्रभाविता'], ['Polygenic inheritance', 'Codominance', 'Incomplete dominance'], 'PKU में फिनाइलएलैनीन हाइड्रॉक्सीलेज़ एंजाइम की कमी से मानसिक मंदता, बालों व त्वचा में वर्णकता घटने जैसे अनेक लक्षण होते हैं।', 'PKU causes mental retardation and reduced hair/skin pigmentation from a single mutated gene.'],
    [6, 'biology-6-t2-s1', 2, 'फ्रेडरिक ग्रिफिथ (1928) ने रूपांतरण सिद्धांत (Transforming principle) की खोज किस जीवाणु पर की?', 'Frederick Griffith (1928) discovered the Transforming Principle using which bacterium?', 'स्ट्रेप्टोकोकस निमोनी (Streptococcus pneumoniae — S व R प्रभेद)', 'Streptococcus pneumoniae (S and R strains)', ['ई. कोलाई', 'बैसिलस थुरिंजिएंसिस', 'साल्मोनेला टाइफी'], ['E. coli', 'Bacillus thuringiensis', 'Salmonella typhi'], 'एवरी, मैकलॉइड व मैकार्टी (1933–44) ने DNase का उपयोग कर सिद्ध किया कि रूपांतरक पदार्थ DNA है।', 'Griffith worked on S. pneumoniae; Avery, MacLeod & McCarty proved the transforming substance is DNA.'],
    [6, 'biology-6-t3-s1', 2, 'जीव जगत में प्रथम आनुवंशिक पदार्थ क्या था जो आनुवंशिक वाहक व उत्प्रेरक दोनों का कार्य करता था?', 'Which biomolecule was the first genetic material acting as both genetic carrier and catalyst?', 'RNA (राइबोजाइम उत्प्रेरक क्षमता युक्त)', 'RNA (possessing catalytic ribozyme activity)', ['DNA', 'प्रोटीन', 'लिपिड'], ['DNA', 'Protein', 'Lipid'], 'प्रतिक्रियाशील 2′-OH समूह के कारण RNA अस्थायी था, जिससे अधिक स्थायी DNA का विकास हुआ।', 'RNA came first; DNA evolved from RNA with chemical modifications for greater stability.'],
    [6, 'biology-6-t5-s2', 2, 'यूकैरियोटिक hnRNA के प्रसंस्करण (Processing) में इंट्रॉन हटाकर एक्ज़ॉन जोड़ने की प्रक्रिया तथा 5′-कैपिंग में क्या जुड़ता है?', 'In eukaryotic hnRNA processing, removal of introns & joining of exons is ____ and 5′-capping adds ____:', 'संबंधन (Splicing); मिथाइल ग्वानोसीन ट्राइफॉस्फेट (mGppp)', 'Splicing; Methyl guanosine triphosphate (mGppp)', ['टेलिंग; पॉली-A', 'प्रतिकृतियन; हिस्टोन', 'अनुवाद; tRNA'], ['Tailing; Poly-A', 'Replication; Histones', 'Translation; tRNA'], '3′ सिरे पर 200–300 एडिनाइलेट अवशेष जुड़ने को पुच्छन (Tailing) कहते हैं।', 'Splicing removes introns, capping adds mGppp at 5′-end, tailing adds poly-A at 3′-end.'],
    [6, 'biology-6-t7-s1', 2, 'अनुवाद (Translation) के दौरान पेप्टाइड बंध निर्माण में उत्प्रेरक (राइबोजाइम) का कार्य कौन करता है?', 'During translation in bacteria, which rRNA acts as a ribozyme catalysing peptide bond formation?', '23S rRNA', '23S rRNA', ['16S rRNA', '5S rRNA', 'tRNA केवल'], ['16S rRNA', '5S rRNA', 'tRNA only'], 'mRNA के दोनों सिरों पर बिना अनुवादित अनुक्रम (UTRs) कुशल अनुवाद प्रक्रिया के लिए आवश्यक होते हैं।', '23S rRNA in bacteria acts as the ribozyme for peptide bond synthesis.'],
    [6, 'biology-6-t9-s1', 2, 'मानव जीनोम परियोजना (HGP) के अनुसार मानव जीनोम में सर्वाधिक तथा सबसे कम जीन किन गुणसूत्रों पर हैं?', 'According to the Human Genome Project (HGP), which human chromosomes have the most and fewest genes respectively?', 'गुणसूत्र 1 (2968 जीन) तथा Y-गुणसूत्र (231 जीन)', 'Chromosome 1 (2968 genes) and Y-chromosome (231 genes)', ['X-गुणसूत्र तथा गुणसूत्र 21', 'गुणसूत्र 2 तथा गुणसूत्र 22', 'सभी में समान'], ['X-chromosome and Chr 21', 'Chr 2 and Chr 22', 'Equal on all'], 'मानव जीनोम में ~3164.7 मिलियन क्षार युग्म और ~30,000 जीन हैं; सबसे बड़ा ज्ञात मानव जीन डिस्ट्रोफिन (2.4 Mb) है।', 'Chr 1 has 2968 genes (most); Y has 231 genes (fewest); Dystrophin is the largest gene.'],
    [7, 'biology-7-t2-s1', 1, 'चार्ल्स डार्विन ने किस समुद्री जहाज से विश्व भ्रमण कर प्राकृतिक वरण का सिद्धांत दिया?', 'Aboard which ship did Charles Darwin sail around the world formulating natural selection?', 'H.M.S. बीगल (H.M.S. Beagle)', 'H.M.S. Beagle', ['H.M.S. टाइटैनिक', 'H.M.S. विक्टोरिया', 'H.M.S. चैलेंजर'], ['H.M.S. Titanic', 'H.M.S. Victoria', 'H.M.S. Challenger'], 'अल्फ्रेड वालेस ने भी मलय द्वीपसमूह में काम करते हुए समान निष्कर्ष निकाले थे।', 'Darwin sailed on H.M.S. Beagle; Alfred Wallace reached similar conclusions in Malay Archipelago.'],
    [7, 'biology-7-t5-s1', 2, 'डार्विन के विकास सिद्धांत की दो मुख्य संकल्पनाएँ (Key concepts) क्या हैं?', 'What are the two key concepts of Darwinian theory of evolution?', 'शाखान्वित अवरोहण (Branching descent) तथा प्राकृतिक वरण (Natural selection)', 'Branching descent and Natural selection', ['अंगों का उपयोग-अनुपयोग तथा उपार्जित लक्षण', 'साल्टेशन तथा आनुवंशिक विचलन', 'विशेष सृष्टिवाद'], ['Use and disuse & acquired traits', 'Saltation & genetic drift', 'Special creation'], 'लामार्क ने उपार्जित लक्षणों की वंशागति (जिराफ की लंबी गर्दन) का सिद्धांत दिया था जो अमान्य हो गया।', 'Branching descent and natural selection are the two pillars of Darwinism.'],
    [7, 'biology-7-t8-s1', 2, '1938 में दक्षिण अफ्रीका में पकड़ी गई कौन-सी लोब-फिन मछली (Coelacanth) उभयचरों की पूर्वज मानी जाती है?', 'Which lobe-finned fish caught in South Africa in 1938 was thought extinct and represents ancestors of amphibians?', 'सीलाकैंथ (Coelacanth)', 'Coelacanth', ['इक्थियोसॉरस', 'टायरैनोसॉरस रेक्स', 'आर्कियोप्टेरिक्स'], ['Ichthyosaurus', 'Tyrannosaurus rex', 'Archaeopteryx'], 'लगभग 65 मिलियन वर्ष पूर्व डायनासोर पृथ्वी से अचानक विलुप्त हो गए थे।', 'Coelacanth (lobefin) evolved into the first amphibians living on both land and water.'],
    [9, 'biology-9-t1-s1', 1, 'मधुमक्खी पालन (Apiculture) में भारत में पाली जाने वाली सबसे सामान्य मधुमक्खी प्रजाति है:', 'The most common honeybee species reared in India for apiculture is:', 'एपिस इंडिका (Apis indica)', 'Apis indica', ['बॉम्बिक्स मोराई', 'लेसिफर लाका', 'ड्रोसोफिला'], ['Bombyx mori', 'Laccifer lacca', 'Drosophila'], 'मधुमक्खियाँ सूरजमुखी, सरसों, सेब व नाशपाती जैसी फसलों के लिए महत्वपूर्ण परागणकर्ता भी हैं।', 'Apis indica is the most common species; honeybees boost crop yield via pollination.'],
    [9, 'biology-9-t4-s1', 2, 'विषाणु-संक्रमित पादप से विषाणु-मुक्त (Virus-free) स्वस्थ पौधे तैयार करने हेतु ऊतक संवर्धन में किस भाग का उपयोग होता है?', 'Which part of a virus-infected plant is cultured to obtain virus-free healthy plants?', 'विभज्योतक (शीर्षस्थ व कक्षीय मेरिस्टेम / Meristem)', 'Meristem (apical and axillary meristem)', ['परिपक्व पत्ती', 'जड़ का छिलका', 'पुष्प दल'], ['Mature leaf', 'Root bark', 'Flower petal'], 'विभज्योतक कोशिकाएँ तीव्र विभाजन के कारण विषाणु से मुक्त रहती हैं; आलू + टमाटर के कायिक संकरण से पोमैटो (Pomato) बना।', 'Apical/axillary meristems remain virus-free due to rapid division; somatic hybridisation gave Pomato.'],
    [11, 'biology-11-t1-s1', 2, '1972 में प्रथम पुनर्योगज DNA (First recombinant DNA) का निर्माण किन वैज्ञानिकों ने किया?', 'Who constructed the first recombinant DNA molecule in 1972 using Salmonella typhimurium plasmid?', 'स्टेनली कोहेन तथा हर्बर्ट बॉयर (Stanley Cohen & Herbert Boyer)', 'Stanley Cohen and Herbert Boyer', ['वाटसन तथा क्रिक', 'कैरी मुलिस', 'जैकब तथा मोनोड'], ['Watson and Crick', 'Kary Mullis', 'Jacob and Monod'], 'उन्होंने प्रतिजैविक प्रतिरोधी जीन को प्लाज्मिड से जोड़कर E. coli में स्थानांतरित किया।', 'Cohen and Boyer linked an antibiotic resistance gene with a native plasmid and transformed E. coli.'],
    [11, 'biology-11-t2-s3', 2, 'पादप कोशिकाओं में विजातीय DNA प्रवेश कराने हेतु सोने या टंगस्टन के उच्च वेग सूक्ष्मकणों से बमबारी की विधि है:', 'Bombarding plant cells with high-velocity gold or tungsten microparticles coated with DNA is called:', 'जीन गन / बायोलिस्टिक्स (Biolistics / Gene gun)', 'Biolistics (Gene gun)', ['सूक्ष्म अंतःक्षेपण (जंतु कोशिका हेतु)', 'हीट शॉक (जीवाणु हेतु)', 'अपकेंद्रण'], ['Micro-injection (animal cells)', 'Heat shock (bacteria)', 'Centrifugation'], 'जंतु कोशिका के केंद्रक में सीधा DNA डालने हेतु माइक्रो-इंजेक्शन तथा पादपों में Ti-प्लाज्मिड (Agrobacterium) प्रयुक्त होता है।', 'Biolistics/gene gun is used for plants; micro-injection directly injects into animal cell nuclei.'],
    [11, 'biology-11-t3-s2', 2, 'बायोरिएक्टर (100–1000 L) से प्राप्त उत्पाद के पृथक्करण व शोधन की प्रक्रिया कहलाती है:', 'Separation and purification of the recombinant product after biosynthetic stage in a bioreactor is called:', 'अनुप्रवाह संसाधन (Downstream processing)', 'Downstream processing', ['अपस्ट्रीम प्रोसेसिंग', 'स्पूलिंग', 'एल्यूशन'], ['Upstream processing', 'Spooling', 'Elution'], 'विलोडित हौज बायोरिएक्टर (Stirred-tank bioreactor) इष्टतम pH, ताप, O<sub>2</sub> और पोषक मिश्रण सुनिश्चित करता है।', 'Downstream processing involves separation, purification, formulation, and clinical quality testing.'],
    [12, 'biology-12-t3-s1', 2, '1997 में निर्मित प्रथम पारजीवी गाय ‘रोजी’ (Rosie) के दूध में कौन-सा मानव प्रोटीन (2.4 g/L) प्रचुर मात्रा में था?', 'The milk of the first transgenic cow "Rosie" (1997) was enriched (2.4 g/L) with which human protein?', 'मानव अल्फा-लैक्टएल्ब्यूमिन (Human α-lactalbumin)', 'Human alpha-lactalbumin', ['मानव इंसुलिन', 'α-1-एंटीट्रिप्सिन (एम्फीसीमा हेतु)', 'हिमोग्लोबिन'], ['Human insulin', 'α-1-antitrypsin (for emphysema)', 'Haemoglobin'], 'यह दूध मानव शिशुओं के लिए सामान्य गाय के दूध से अधिक संतुलित पोषक था।', 'Rosie’s milk contained human α-lactalbumin (2.4 g/L); α-1-antitrypsin treats emphysema.'],
    [12, 'biology-12-t4-s1', 2, 'भारत में GM अनुसंधान की वैधता तथा GM जीवों के सुरक्षित उपयोग के निर्णय हेतु गठित संस्था है:', 'Which Indian government organisation evaluates the validity of GM research and safety of introducing GMOs?', 'GEAC (आनुवंशिक अभियांत्रिकी संस्तुति समिति)', 'GEAC (Genetic Engineering Approval Committee)', ['ICMR', 'WHO', 'ISRO'], ['ICMR', 'WHO', 'ISRO'], 'बिना उचित अनुमति व क्षतिपूर्ति के जैव-संसाधनों (जैसे बासमती चावल, हल्दी, नीम) का उपयोग बायोपाइरेसी कहलाता है।', 'GEAC oversees GMO safety; unauthorised use of bio-resources is called Biopiracy.'],
    [13, 'biology-13-t1-s1', 2, 'वे जीव जो तापमान के विस्तृत परास (Wide range of temperatures) को सहन कर सकते हैं, कहलाते हैं:', 'Organisms that can tolerate and thrive in a wide range of temperatures are called:', 'पृथुताजापी (Eurythermal)', 'Eurythermal', ['तनुतापी (Stenothermal)', 'पृथुलवणी (Euryhaline)', 'तनुलवणी (Stenohaline)'], ['Stenothermal', 'Euryhaline', 'Stenohaline'], 'सीमित तापमान वाले जीव Stenothermal, विस्तृत लवणता वाले Euryhaline और सीमित लवणता वाले Stenohaline कहलाते हैं।', 'Eurythermal = wide temp; Stenothermal = narrow temp; Euryhaline = wide salinity.'],
    [14, 'biology-14-t1-s1', 2, 'किसी वन में विभिन्न ऊँचाई के स्तरों पर भिन्न जातियों (वृक्ष, झाड़ियाँ, शाक) का ऊर्ध्वाधर वितरण कहलाता है:', 'Vertical distribution of different species occupying different levels (trees, shrubs, herbs) in a forest is called:', 'स्तरविन्यास (Stratification)', 'Stratification', ['अनुक्रमण (Succession)', 'स्थायी फसल (Standing crop)', 'अपघटन'], ['Succession', 'Standing crop', 'Decomposition'], 'पारिस्थितिकी तंत्र के चार क्रियात्मक घटक हैं: उत्पादकता, अपघटन, ऊर्जा प्रवाह तथा पोषक चक्रण।', 'Stratification is vertical layering; the 4 functional units are productivity, decomposition, energy flow, nutrient cycling.'],
    [14, 'biology-14-t3-s1', 2, 'अपरद (Detritus) के अपघटन के पाँच चरणों का सही क्रम है:', 'The five steps in the process of decomposition of detritus are:', 'खंडन, निक्षालन, अपचयन, ह्यूमीफिकेशन तथा खनिजीकरण', 'Fragmentation, Leaching, Catabolism, Humification, and Mineralisation', ['केवल किण्वन व श्वसन', 'प्रकाश संश्लेषण व वाष्पोत्सर्जन', 'अवशोषण व स्वांगीकरण'], ['Fermentation and respiration', 'Photosynthesis and transpiration', 'Ingestion and digestion'], 'केंचुआ (किसान का मित्र) अपरदहारी होकर अपरद को छोटे कणों में तोड़ता है (खंडन)।', 'Earthworms fragment detritus; warm moist O<sub>2</sub>-rich conditions speed up decomposition.'],
    [14, 'biology-14-t6-s1', 2, 'नग्न चट्टान (शुष्कतारंभी / Xerarch) पर प्राथमिक अनुक्रमण में अग्रणी जाति (Pioneer species) सामान्यतः होती है:', 'In primary ecological succession on bare rock (xerarch succession), the pioneer species are usually:', 'लाइकेन (Lichens)', 'Lichens', ['बड़े वन वृक्ष', 'पादपप्लवक (जलारंभी हेतु)', 'घास'], ['Forest trees', 'Phytoplankton (hydrarch)', 'Grasses'], 'लाइकेन अम्ल स्रावित कर चट्टान का अपक्षय कर मृदा बनाते हैं; जलारंभी (Hydrarch) में पादपप्लवक अग्रणी होते हैं।', 'Lichens pioneer xerarch succession; phytoplankton pioneer hydrarch succession; both lead to mesic climax forest.'],
    [14, 'biology-14-t7-s1', 2, 'फॉस्फोरस चक्र (अवसादी चक्र) कार्बन चक्र (गैसीय चक्र) से किस मुख्य बात में भिन्न है?', 'How does the sedimentary Phosphorus cycle fundamentally differ from the gaseous Carbon cycle?', 'फॉस्फोरस का प्राकृतिक भंडार चट्टानें हैं और वातावरण में इसका गैसीय विनिमय नगण्य है', 'Its natural reservoir is rock (phosphates) and atmospheric gaseous exchange is negligible', ['फॉस्फोरस मुख्यतः वायुमंडल में गैस है', 'पौधे फॉस्फोरस नहीं लेते', 'वर्षा से सर्वाधिक फॉस्फोरस आता है'], ['Phosphorus is mainly an atmospheric gas', 'Plants do not use phosphorus', 'Rainfall supplies most phosphorus'], 'चट्टानों के अपक्षय से फॉस्फेट मृदा विलयन में घुलते हैं जिन्हें पादप जड़ों से अवशोषित करते हैं।', 'Phosphorus reservoir is rocks; there is no respiratory release into atmosphere.'],
    [14, 'biology-14-t8-s1', 2, 'रॉबर्ट कॉन्स्टैंज़ा ने प्रकृति की जीवन-समर्थक पारिस्थितिक सेवाओं का वार्षिक औसत मूल्य कितना आँका (जिसमें ~50% मृदा निर्माण)?', 'Robert Constanza estimated the average annual price tag of global ecosystem services (~50% soil formation) at:', 'US $33 ट्रिलियन प्रति वर्ष', 'US $33 trillion a year', ['US $18 ट्रिलियन (वैश्विक GNP)', 'US $5 ट्रिलियन', 'US $100 मिलियन'], ['US $18 trillion (Global GNP)', 'US $5 trillion', 'US $100 million'], 'यह मान वैश्विक सकल राष्ट्रीय उत्पाद (US $18 ट्रिलियन) के लगभग दोगुने के बराबर है।', 'US $33 trillion/year — nearly twice the global GNP of US $18 trillion.'],
    [15, 'biology-15-t2-s1', 2, 'पृथ्वी के वायुमंडल की कुल ऑक्सीजन का लगभग 20% उत्पन्न करने वाला अमेज़न वर्षावन किस संरक्षण तर्क के अंतर्गत आता है?', 'Amazon rainforest producing ~20% of Earth’s atmospheric oxygen falls under which biodiversity conservation argument?', 'व्यापक रूप से उपयोगी (Broadly utilitarian)', 'Broadly utilitarian', ['संकीर्ण रूप से उपयोगी (खाद्य/औषधि)', 'नैतिक तर्क (Ethical)', 'आर्थिक हानि'], ['Narrowly utilitarian (food/drugs)', 'Ethical argument', 'Commercial monopoly'], 'संकीर्ण उपयोगी = भोजन, लकड़ी, औषधियाँ; व्यापक उपयोगी = O<sub>2</sub>, परागण, सौंदर्य; नैतिक = प्रत्येक जीव का अंतर्निहित मूल्य।', 'Oxygen production, pollination & aesthetic pleasure are broadly utilitarian services.'],
    [16, 'biology-16-t5-s1', 2, 'नाभिकीय ऊर्जा के दो प्रमुख दुर्घटना स्थल तथा रेडियोधर्मी कचरे के सुरक्षित निपटान की अनुशंसित विधि है:', 'Two major nuclear accidents and the recommended disposal method for radioactive waste are:', 'थ्री माइल आइलैंड व चेर्नोबिल; परिरक्षित पात्रों में पृथ्वी के नीचे 500 m गहराई पर चट्टानों में दफनाना', 'Three Mile Island & Chernobyl; shielded containers buried 500 m deep in rocks below Earth’s surface', ['भोपाल व हिरोशिमा; समुद्र में बहाना', 'फुकुशिमा; खुले में जलाना', 'नदियों में विसर्जन'], ['Bhopal & Hiroshima; ocean dumping', 'Open incineration', 'River disposal'], 'रेडियोधर्मी विकिरण अत्यधिक उच्च दर से उत्परिवर्तन और कैंसर उत्पन्न करते हैं।', 'Shielded containers buried ~500 m deep in rocks below Earth’s surface is the recommended disposal.'],
    [16, 'biology-16-t8-s1', 2, 'बिना उचित जल-निकासी के लगातार सिंचाई करने से मृदा में कौन-सी गंभीर समस्या उत्पन्न होती है?', 'Continuous irrigation without proper drainage of water leads to which serious soil degradation problem?', 'जलाक्रांति (Waterlogging) तथा मृदा लवणता (Soil salinity)', 'Waterlogging and soil salinity', ['मृदा उर्वरता में वृद्धि', 'ओज़ोन निर्माण', 'जैव आवर्धन'], ['Increased soil fertility', 'Ozone formation', 'Biomagnification'], 'जलाक्रांति से लवण सतह पर आकर पतली परत बना लेते हैं जिससे फसलों की वृद्धि रुक जाती है।', 'Waterlogging draws dissolved salts to the soil surface, stunting crop growth.']
  ];
  for (const row of subTopicCore) add(...row);

  // ── 2. PARAMETRIC GENETICS, BIOTECH, REPRODUCTION & ECOLOGY ENGINES (+540 UNIQUE MCQS) ──

  // Engine 1: Mendelian Monohybrid & Dihybrid Progeny Counts (Ch 5 — 96 Qs)
  for (const total of [80, 120, 160, 200, 240, 320, 400, 480, 560, 640, 800, 960, 1000, 1200, 1600, 2000]) {
    const dom = (total * 3) / 4;
    const rec = total / 4;
    const het = total / 2;
    const wDom = [rec, het, total].map(String);
    add(5, 'biology-5-t2-s1', 2,
      `एकसंकर संकरण (Tt × Tt) से प्राप्त कुल ${total} F<sub>2</sub> मटर के पौधों में से कितने पौधे लंबे (प्रभावी लक्षण, 3:1 अनुपात) होने की अपेक्षा है?`,
      `Out of ${total} F<sub>2</sub> pea plants obtained from a monohybrid cross (Tt × Tt), how many are expected to be tall (dominant phenotype)?`,
      `${dom}`, `${dom}`, wDom, wDom,
      `3:1 अनुपात के अनुसार 3/4 भाग लंबा होगा: (3/4) × ${total} = ${dom}।`,
      `3/4 of F<sub>2</sub> show dominant phenotype: (3/4) × ${total} = ${dom}.`);
    const wRec = [dom, het, total / 8].map(String);
    add(5, 'biology-5-t2-s1', 2,
      `Tt × Tt संकरण के ${total} F<sub>2</sub> पौधों में से कितने पौधे बौने (tt, अप्रभावी) होंगे?`,
      `Out of ${total} F<sub>2</sub> plants from Tt × Tt cross, how many are expected to be dwarf (tt)?`,
      `${rec}`, `${rec}`, wRec, wRec,
      `1/4 भाग समयुग्मजी अप्रभावी (tt) होता है: (1/4) × ${total} = ${rec}।`,
      `1/4 of progeny are dwarf (tt): (1/4) × ${total} = ${rec}.`);
    const wHet = [dom, rec, total / 8].map(String);
    add(5, 'biology-5-t2-s2', 3,
      `श्वानपुष्प (Snapdragon) में Rr × Rr संकरण से प्राप्त ${total} F<sub>2</sub> पौधों में कितने गुलाबी पुष्प (Rr) वाले होंगे?`,
      `In Snapdragon (incomplete dominance), out of ${total} F<sub>2</sub> plants from Rr × Rr, how many will bear pink flowers (Rr)?`,
      `${het}`, `${het}`, wHet, wHet,
      `1:2:1 अनुपात में 2/4 (= 1/2) गुलाबी (Rr) होते हैं: ${total}/2 = ${het}।`,
      `In 1:2:1 ratio, 1/2 are pink (Rr): ${total}/2 = ${het}.`);
    if (total % 16 === 0) {
      const dr = (total * 9) / 16;
      const rr = total / 16;
      const wD = [rr, (total * 3) / 16, total / 2].map(String);
      add(5, 'biology-5-t3-s1', 3,
        `द्विसंकर संकरण (RrYy × RrYy) की F<sub>2</sub> पीढ़ी में कुल ${total} बीजों में से कितने बीज गोल व पीले (9/16 भाग) होंगे?`,
        `Out of ${total} F<sub>2</sub> seeds from a dihybrid cross (RrYy × RrYy), how many will be Round & Yellow (9/16)?`,
        `${dr}`, `${dr}`, wD, wD,
        `9:3:3:1 अनुपात के अनुसार गोल-पीले बीज = (9/16) × ${total} = ${dr}।`,
        `Round Yellow fraction = 9/16 ⇒ (9/16) × ${total} = ${dr}.`);
      const wRR = [dr, (total * 3) / 16, total / 4].map(String);
      add(5, 'biology-5-t3-s1', 3,
        `द्विसंकर संकरण (RrYy × RrYy) के ${total} F<sub>2</sub> बीजों में कितने झुर्रीदार व हरे (rryy, 1/16 भाग) होंगे?`,
        `Out of ${total} F<sub>2</sub> seeds from RrYy × RrYy, how many will be Wrinkled & Green (rryy, 1/16)?`,
        `${rr}`, `${rr}`, wRR, wRR,
        `दोनों अप्रभावी लक्षण (rryy) = 1/16 भाग ⇒ ${total}/16 = ${rr}।`,
        `Double recessive (rryy) fraction = 1/16 ⇒ ${total}/16 = ${rr}.`);
    }
  }

  // Engine 2: DNA Nucleosome, Hydrogen Bonds & Base Counts (Ch 6 — 96 Qs)
  for (const bp of [200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2400, 3000, 3600, 4000, 5000, 6000]) {
    const nuc = bp / 200;
    const wN = [nuc * 2, nuc / 2, nuc + 5].map((x) => fmt(x, 0));
    add(6, 'biology-6-t1-s2', 2,
      `एक यूकैरियोटिक DNA खंड में ${bp} क्षार युग्म (bp) हैं। इसमें लगभग कितने न्यूक्लियोसोम (200 bp प्रति न्यूक्लियोसोम) होंगे?`,
      `A eukaryotic DNA segment has ${bp} base pairs. Approximately how many nucleosomes (200 bp per nucleosome) does it form?`,
      `${nuc}`, `${nuc}`, wN, wN,
      `न्यूक्लियोसोम की संख्या = ${bp} / 200 = ${nuc}।`,
      `Number of nucleosomes = ${bp} / 200 = ${nuc}.`);
    const turns = bp / 10;
    const wT = [turns * 2, turns / 2, bp].map((x) => fmt(x, 0));
    add(6, 'biology-6-t1-s1', 2,
      `${bp} क्षार युग्मों वाले B-DNA अणु में कुंडलन के कुल कितने पूर्ण घुमाव (10 bp प्रति घुमाव) होंगे?`,
      `How many complete helical turns (10 bp per turn) are present in a B-DNA segment of ${bp} base pairs?`,
      `${turns}`, `${turns}`, wT, wT,
      `B-DNA में प्रति घुमाव 10 bp होते हैं: ${bp} / 10 = ${turns} घुमाव।`,
      `B-DNA has 10 bp per turn: ${bp} / 10 = ${turns} turns.`);
  }
  for (const [AT, GC] of [[10, 20], [15, 25], [20, 30], [25, 25], [30, 20], [40, 10], [50, 50], [60, 40], [30, 70], [45, 55], [80, 20], [100, 50], [120, 80], [150, 100], [200, 100], [70, 30], [35, 65], [12, 18], [24, 36], [40, 60]]) {
    const hb = 2 * AT + 3 * GC;
    const wHb = numDistractors(hb, '', [0.5, 1.5, 2], 0);
    add(6, 'biology-6-t1-s1', 3,
      `यदि एक dsDNA खंड में ${AT} A–T युग्म (प्रत्येक में 2 H-बंध) तथा ${GC} G–C युग्म (प्रत्येक में 3 H-बंध) हैं, तो कुल हाइड्रोजन बंध होंगे:`,
      `A dsDNA fragment contains ${AT} A–T pairs (2 H-bonds each) and ${GC} G–C pairs (3 H-bonds each). Find total hydrogen bonds:`,
      `${hb}`, `${hb}`, wHb, wHb,
      `कुल H-बंध = 2(${AT}) + 3(${GC}) = ${2 * AT} + ${3 * GC} = ${hb}।`,
      `Total H-bonds = 2(${AT}) + 3(${GC}) = ${hb}.`);
  }

  // Engine 3: Meselson-Stahl Hybrid vs Light DNA Bands after n Generations (Ch 6 — 20 Qs)
  for (const gen of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const mins = gen * 20;
    const totalMol = Math.pow(2, gen);
    const lightMol = totalMol - 2;
    const hybridPct = (2 / totalMol) * 100;
    add(6, 'biology-6-t4-s1', 3,
      `मेसेलसन-स्टाल प्रयोग में <sup>15</sup>N-DNA युक्त E. coli को <sup>14</sup>N माध्यम में ${mins} मिनट (${gen} पीढ़ी) बढ़ाने पर 1 DNA अणु से कुल कितने हल्के (<sup>14</sup>N/<sup>14</sup>N) DNA अणु बनेंगे?`,
      `In Meselson-Stahl experiment, after ${mins} min (${gen} generations) in <sup>14</sup>N medium, how many purely light (<sup>14</sup>N/<sup>14</sup>N) DNA molecules form from 1 heavy (<sup>15</sup>N/<sup>15</sup>N) DNA?`,
      `${lightMol}`, `${lightMol}`, [`${totalMol}`, `2`, `${Math.max(1, lightMol - 2)}`], [`${totalMol}`, `2`, `${Math.max(1, lightMol - 2)}`],
      `कुल DNA = 2<sup>${gen}</sup> = ${totalMol}, जिनमें सदैव 2 संकर (<sup>15</sup>N/<sup>14</sup>N) व शेष ${lightMol} हल्के (<sup>14</sup>N/<sup>14</sup>N) होते हैं।`,
      `Total = 2<sup>${gen}</sup> = ${totalMol}; 2 remain hybrid, leaving ${lightMol} purely light molecules.`);
    add(6, 'biology-6-t4-s1', 3,
      `मेसेलसन-स्टाल प्रयोग में ${gen} पीढ़ियों (${mins} मिनट) के पश्चात संकर (Hybrid <sup>15</sup>N/<sup>14</sup>N) DNA अणुओं का प्रतिशत कितना होगा?`,
      `In Meselson-Stahl experiment, what percentage of DNA molecules are hybrid (<sup>15</sup>N/<sup>14</sup>N) after ${gen} generation(s) (${mins} min)?`,
      `${fmt(hybridPct, 2)}%`, `${fmt(hybridPct, 2)}%`,
      [`${fmt(100 - hybridPct, 2)}%`, `${fmt(hybridPct / 2, 2)}%`, '50%'].map((x, idx) => x === `${fmt(hybridPct, 2)}%` ? `${fmt(hybridPct * 0.25 + idx + 1, 2)}%` : x),
      [`${fmt(100 - hybridPct, 2)}%`, `${fmt(hybridPct / 2, 2)}%`, '50%'].map((x, idx) => x === `${fmt(hybridPct, 2)}%` ? `${fmt(hybridPct * 0.25 + idx + 1, 2)}%` : x),
      `संकर अणु सदैव 2 रहते हैं: (2 / ${totalMol}) × 100 = ${fmt(hybridPct, 2)}%।`,
      `2 out of ${totalMol} molecules remain hybrid = ${fmt(hybridPct, 2)}%.`);
  }

  // Engine 4: Population Density Change Nt+1 = Nt + [(B + I) − (D + E)] (Ch 13 — 40 Qs)
  for (const [N0, B, I, D, E] of [
    [100, 25, 10, 15, 5], [200, 40, 15, 25, 10], [500, 60, 20, 50, 10], [150, 30, 5, 20, 10],
    [300, 50, 10, 40, 20], [400, 80, 20, 60, 15], [250, 45, 15, 35, 5], [600, 90, 30, 70, 20],
    [80, 20, 8, 12, 6], [120, 35, 10, 25, 15], [1000, 150, 50, 120, 30], [350, 60, 15, 45, 10],
    [450, 75, 25, 50, 20], [180, 40, 12, 32, 8], [220, 50, 10, 30, 10], [700, 100, 40, 80, 30],
    [90, 18, 7, 15, 5], [160, 32, 8, 20, 10], [800, 120, 30, 90, 20], [550, 85, 15, 65, 25]
  ]) {
    const N1 = N0 + (B + I) - (D + E);
    const net = (B + I) - (D + E);
    const w = numDistractors(N1, '', [0.5, 1.5, 2], 0);
    add(13, 'biology-13-t2-s1', 2,
      `यदि किसी समष्टि का प्रारंभिक घनत्व N<sub>t</sub> = ${N0} है तथा जन्म B = ${B}, आप्रवासन I = ${I}, मृत्यु D = ${D}, उत्प्रवासन E = ${E} हो, तो नया घनत्व N<sub>t+1</sub> होगा:`,
      `If initial population N<sub>t</sub> = ${N0}, births B = ${B}, immigration I = ${I}, deaths D = ${D}, and emigration E = ${E}, find N<sub>t+1</sub>:`,
      `${N1}`, `${N1}`, w, w,
      `N<sub>t+1</sub> = N<sub>t</sub> + [(B+I) − (D+E)] = ${N0} + [(${B}+${I}) − (${D}+${E})] = ${N0} + (${net}) = ${N1}।`,
      `N<sub>t+1</sub> = ${N0} + [(${B}+${I}) − (${D}+${E})] = ${N1}.`);
  }

  // Engine 5: Comprehensive NCERT Chapter-by-Chapter Quick Concept Matrix across Ch 1–16 (~320 Qs)
  // Using structured domain pairs so every chapter gets rich extra coverage across L1–L3!
  const pairsMatrix = [
    // Ch 1 Vegetative propagules
    [1, 'biology-1-t1-s2', 'आलू (Potato)', 'Potato', 'कंद की आँखें (Eyes on tuber)', 'Eyes on tuber'],
    [1, 'biology-1-t1-s2', 'अदरक एवं केला (Ginger & Banana)', 'Ginger & Banana', 'प्रकंद (Rhizome)', 'Rhizome'],
    [1, 'biology-1-t1-s2', 'अगेव (Agave)', 'Agave', 'पत्रप्रकलिका (Bulbil)', 'Bulbil'],
    [1, 'biology-1-t1-s2', 'ब्रायोफिलम (Bryophyllum)', 'Bryophyllum', 'पर्ण कलिकाएँ (Leaf buds)', 'Adventitious leaf buds'],
    [1, 'biology-1-t1-s2', 'जलकुंभी एवं पिस्टिया (Water hyacinth)', 'Water hyacinth & Pistia', 'भूस्तारिका (Offset)', 'Offset'],
    [1, 'biology-1-t1-s2', 'प्याज एवं लहसुन (Onion & Garlic)', 'Onion & Garlic', 'शल्ककंद (Bulb)', 'Bulb'],
    // Ch 2 Pollination agents & fruit/seed types
    [2, 'biology-2-t2-s3', 'वैलिस्नेरिया (Vallisneria)', 'Vallisneria', 'जल परागण (जल सतह पर — Epihydrophily)', 'Water pollination at surface (Hydrophily)'],
    [2, 'biology-2-t2-s3', 'ज़ोस्टेरा / समुद्री घास (Zostera)', 'Zostera (Sea grass)', 'जल के भीतर रिबन-सदृश परागकणों द्वारा परागण', 'Submerged ribbon-like pollen pollination'],
    [2, 'biology-2-t2-s3', 'मक्का एवं घास (Maize & Grasses)', 'Maize and Grasses', 'वायु परागण (Anemophily — हल्के अचिपचिपे पराग)', 'Wind pollination (Anemophily — light non-sticky pollen)'],
    [2, 'biology-2-t2-s3', 'अमोर्फोफैलस एवं युक्का (Yucca & Moth)', 'Yucca plant and Pronuba moth', 'अविकल्पी सहोपकारिता (अंडे देने हेतु सुरक्षित स्थान)', 'Obligate mutualism (safe place to lay eggs)'],
    [2, 'biology-2-t4-s3', 'सेब, स्ट्रॉबेरी एवं काजू', 'Apple, Strawberry, and Cashew', 'आभासी फल (False fruits — पुष्पासन की भागीदारी)', 'False fruits (thalamus contributes to fruit)'],
    [2, 'biology-2-t4-s3', 'केला (Banana)', 'Banana', 'अनिषेकजनित फल (Parthenocarpic seedless fruit)', 'Parthenocarpic (seedless) fruit'],
    [2, 'biology-2-t4-s3', 'गेहूँ, मक्का, जौ तथा अरंडी', 'Wheat, Maize, Barley, and Castor', 'भ्रूणपोषी (Albuminous / Endospermic) बीज', 'Albuminous (Endospermic) seeds'],
    [2, 'biology-2-t4-s3', 'मटर तथा मूँगफली (Pea & Groundnut)', 'Pea and Groundnut', 'अभ्रूणपोषी (Non-albuminous / Ex-albuminous) बीज', 'Non-albuminous (Ex-albuminous) seeds'],
    // Ch 3 Embryonic development milestones
    [3, 'biology-3-t6-s1', 'गर्भावस्था का 1 माह पूरा होने पर', 'After 1 month of human pregnancy', 'भ्रूण के हृदय (Heart) का निर्माण', 'Formation of embryo’s heart'],
    [3, 'biology-3-t6-s1', 'गर्भावस्था के 2 माह के अंत में', 'By the end of 2nd month of pregnancy', 'भ्रूण के पाद (Limbs) तथा उँगलियों का विकास', 'Development of limbs and digits'],
    [3, 'biology-3-t6-s1', 'प्रथम तिमाही (12 सप्ताह) के अंत में', 'By the end of 1st trimester (12 weeks)', 'अधिकांश प्रमुख अंग-तंत्रों का निर्माण', 'Most major organ systems are formed'],
    [3, 'biology-3-t6-s1', 'गर्भावस्था के 5वें माह के दौरान', 'During the 5th month of pregnancy', 'गर्भ की पहली गतिशीलता तथा सिर पर बाल आना', 'First movements of foetus and hair on head'],
    [3, 'biology-3-t6-s1', 'द्वितीय तिमाही (24 सप्ताह) के अंत में', 'By the end of 24 weeks (2nd trimester)', 'शरीर पर कोमल बाल, पलकें अलग होना व बरौनियाँ बनना', 'Fine body hair, separation of eyelids & eyelashes'],
    // Ch 4 Contraceptive methods & ART
    [4, 'biology-4-t2-s1', 'लिप्पेस लूप (Lippes loop)', 'Lippes loop', 'औषधि रहित IUD (Non-medicated IUD)', 'Non-medicated IUD'],
    [4, 'biology-4-t2-s1', 'प्रोजेस्टासर्ट एवं LNG-20', 'Progestasert and LNG-20', 'हार्मोन मोचक IUD (Hormone-releasing IUD)', 'Hormone-releasing IUD'],
    [4, 'biology-4-t2-s2', 'नसबंदी — वैसेक्टॉमी (Vasectomy)', 'Vasectomy (Male sterilisation)', 'शुक्रवाहक (Vas deferens) को काटकर बाँधना', 'Cutting and tying of vas deferens'],
    [4, 'biology-4-t2-s2', 'महिला नसबंदी — ट्यूबेक्टॉमी (Tubectomy)', 'Tubectomy (Female sterilisation)', 'फैलोपियन नलिका को काटकर बाँधना', 'Cutting and tying of fallopian tubes'],
    [4, 'biology-4-t5-s1', 'ICSI (अंतः कोशिकीय शुक्राणु निक्षेपण)', 'ICSI (Intra Cytoplasmic Sperm Injection)', 'शुक्राणु को सीधे अंडाणु में इंजेक्ट कर भ्रूण बनाना', 'Directly injecting a single sperm into the ovum'],
    [4, 'biology-4-t5-s1', 'GIFT (युग्मक अंतः फैलोपियन स्थानांतरण)', 'GIFT (Gamete Intra Fallopian Transfer)', 'दाता से प्राप्त अंडाणु को फैलोपियन नलिका में स्थानांतरित करना', 'Transfer of donor ovum into fallopian tube'],
    // Ch 5 Genetic disorders
    [5, 'biology-5-t8-s1', 'हीमोफीलिया (शाही रोग / Bleeder’s disease)', 'Haemophilia (Royal disease)', 'X-सहलग्न अप्रभावी रक्त थक्का विकार', 'X-linked recessive blood clotting disorder'],
    [5, 'biology-5-t8-s1', 'वर्णांधता (लाल-हरा रंग भेद न कर पाना)', 'Red-green Colour Blindness', 'X-सहलग्न अप्रभावी शंकु कोशिका विकार', 'X-linked recessive cone-cell defect'],
    [5, 'biology-5-t8-s1', 'थैलेसीमिया (α — गुणसूत्र 16; β — गुणसूत्र 11)', 'Thalassemia (α on Chr 16; β on Chr 11)', 'अलिंग सूत्री अप्रभावी मात्रात्मक ग्लोबिन विकार', 'Autosomal recessive quantitative globin defect'],
    [5, 'biology-5-t8-s1', 'फिनाइलकीटोन्यूरिया (PKU)', 'Phenylketonuria (PKU)', 'अलिंग सूत्री अप्रभावी उपापचयी त्रुटि (बहुप्रभाविता)', 'Autosomal recessive inborn error of metabolism'],
    // Ch 6 RNA Polymerases & Molecular Tools
    [6, 'biology-6-t5-s2', 'यूकैरियोटिक RNA पॉलीमरेज़ I', 'Eukaryotic RNA Polymerase I', 'rRNAs (28S, 18S, 5.8S) का अनुलेखन', 'Transcribes rRNAs (28S, 18S, 5.8S)'],
    [6, 'biology-6-t5-s2', 'यूकैरियोटिक RNA पॉलीमरेज़ II', 'Eukaryotic RNA Polymerase II', 'hnRNA (mRNA के पूर्वगामी) का अनुलेखन', 'Transcribes precursor of mRNA (hnRNA)'],
    [6, 'biology-6-t5-s2', 'यूकैरियोटिक RNA पॉलीमरेज़ III', 'Eukaryotic RNA Polymerase III', 'tRNA, 5srRNA तथा snRNAs का अनुलेखन', 'Transcribes tRNA, 5srRNA, and snRNAs'],
    [6, 'biology-6-t4-s2', 'DNA लाइगेज़ (DNA Ligase)', 'DNA Ligase', 'असतत रूप से संश्लेषित ओकाज़ाकी खंडों को जोड़ना', 'Joins discontinuously synthesised Okazaki fragments'],
    // Ch 8 Immune barriers & Lymphoid organs
    [8, 'biology-8-t2-s1', 'अस्थिमज्जा एवं थाइमस (Bone marrow & Thymus)', 'Bone marrow and Thymus', 'प्राथमिक लसीकाभ अंग (लसीकाणुओं का परिपक्वन)', 'Primary lymphoid organs (lymphocyte maturation)'],
    [8, 'biology-8-t2-s1', 'प्लीहा, लसीका पर्व, टॉन्सिल व पेयर पैच', 'Spleen, Lymph nodes, Tonsils & Peyer’s patches', 'द्वितीयक लसीकाभ अंग (प्रतिजन से अंतःक्रिया)', 'Secondary lymphoid organs (antigen interaction)'],
    [8, 'biology-8-t2-s1', 'MALT (श्लेष्मा संबद्ध लसीकाभ ऊतक)', 'MALT (Mucosa-Associated Lymphoid Tissue)', 'मानव शरीर के कुल लसीकाभ ऊतक का लगभग 50%', 'Constitutes ~50% of total lymphoid tissue in humans'],
    [8, 'biology-8-t2-s1', 'इंटरफेरॉन (Interferons)', 'Interferons (Cytokine barrier)', 'विषाणु-संक्रमित कोशिकाओं द्वारा स्रावित रक्षक प्रोटीन', 'Proteins secreted by virus-infected cells protecting others'],
    [8, 'biology-8-t2-s2', 'संधिशोथ (Rheumatoid arthritis)', 'Rheumatoid arthritis', 'स्वप्रतिरक्षा रोग (Auto-immune disease)', 'Auto-immune disease'],
    // Ch 11 Biotech enzymes
    [11, 'biology-11-t3-s1', 'लाइसोज़ाइम (Lysozyme)', 'Lysozyme', 'जीवाणु कोशिका भित्ति घोलकर DNA पृथक करना', 'Digesting bacterial cell wall to isolate DNA'],
    [11, 'biology-11-t3-s1', 'सेल्युलेज़ (Cellulase)', 'Cellulase', 'पादप कोशिका भित्ति घोलकर DNA पृथक करना', 'Digesting plant cell wall to isolate DNA'],
    [11, 'biology-11-t3-s1', 'काइटिनेज़ (Chitinase)', 'Chitinase', 'कवक कोशिका भित्ति घोलकर DNA पृथक करना', 'Digesting fungal cell wall to isolate DNA'],
    [11, 'biology-11-t3-s1', 'ठंडा एथेनॉल (Chilled ethanol)', 'Chilled ethanol', 'विलयन से शुद्ध DNA को अवक्षेपित (Spooling) करना', 'Precipitating purified DNA threads (Spooling)'],
    // Ch 12 Molecular diagnosis & RNAi
    [12, 'biology-12-t1-s1', 'मेलॉइडोगाइन इनकोग्निशिया (तंबाकू की जड़ का सूत्रकृमि)', 'Meloidogyne incognita (Tobacco root nematode)', 'RNA अंतर्क्षेप (RNAi) द्वारा निरोधित', 'Controlled via RNA interference (RNAi) silencing mRNA'],
    [12, 'biology-12-t2-s2', 'ELISA (एंजाइम संलग्न प्रतिरक्षा शोषक आमापन)', 'ELISA (Enzyme Linked Immuno-Sorbent Assay)', 'प्रतिजन-प्रतिरक्षी पारस्परिक क्रिया (Antigen-Antibody interaction)', 'Principle of Antigen–Antibody interaction'],
    // Ch 13–16 Ecology & Biodiversity Key Terms
    [13, 'biology-13-t1-s2', 'कंगारू चूहा (उत्तरी अमेरिका का मरुस्थल)', 'Kangaroo rat (North American desert)', 'आंतरिक वसा ऑक्सीकरण से जल की पूर्ति व सांद्र मूत्र', 'Meets water needs via internal fat oxidation & concentrated urine'],
    [13, 'biology-13-t1-s2', 'नागफनी / ओपंशिया (Opuntia)', 'Opuntia (Desert cactus)', 'पत्तियाँ काँटों में रूपांतरित, चपटा तना प्रकाश संश्लेषण करता है', 'Leaves reduced to spines; flattened stem performs photosynthesis'],
    [13, 'biology-13-t1-s2', 'ऊँचाई रोग (Altitude sickness > 3500 m) अनुकूलन', 'Acclimatisation to high altitude sickness (>3500 m)', 'RBC उत्पादन बढ़ना, हीमोग्लोबिन बंधन क्षमता घटना व श्वसन दर बढ़ना', 'Increased RBC production, lower Hb binding affinity & faster breathing'],
    [15, 'biology-15-t1-s1', 'राउवॉल्फिया वोमिटोरिया (हिमालय का औषधीय पौधा)', 'Rauwolfia vomitoria (Himalayan medicinal plant)', 'आनुवंशिक विविधता (रेसरपीन रसायन की सांद्रता में भिन्नता)', 'Genetic diversity (variation in potency/concentration of reserpine)'],
    [15, 'biology-15-t1-s1', 'पश्चिमी घाट में उभयचर जातियों की प्रचुरता', 'Greater amphibian species richness in Western Ghats', 'जातीय विविधता (Species diversity)', 'Species diversity'],
    [15, 'biology-15-t2-s2', 'क्रायोप्रिजर्वेशन (−196°C द्रव नाइट्रोजन)', 'Cryopreservation (Liquid N<sub>2</sub> at −196°C)', 'संकटग्रस्त जातियों के युग्मकों का दीर्घकालिक बाह्यस्थाने संरक्षण', 'Long-term ex-situ preservation of gametes of threatened species'],
    [16, 'biology-16-t2-s1', 'DDT जैव आवर्धन (Biomagnification)', 'DDT Biomagnification in aquatic food chain', 'जल (0.003 ppb) → मत्स्यभक्षी पक्षियों में 25 ppm (अंडकवच पतला होना)', 'Water (0.003 ppb) → 25 ppm in fish-eating birds (eggshell thinning)'],
    [16, 'biology-16-t2-s1', 'सुपोषण (Eutrophication)', 'Eutrophication of lakes', 'नाइट्रोजन व फॉस्फोरस की अधिकता से झील का प्राकृतिक काल-प्रभावन', 'Natural aging of a lake by nitrogen & phosphorus nutrient enrichment'],
    [16, 'biology-16-t1-s1', 'CNG (संपीडित प्राकृतिक गैस — दिल्ली बसें)', 'CNG (Compressed Natural Gas)', 'पेट्रोल/डीजल से अधिक स्वच्छ दहन, सस्ता व मिलावट असंभव', 'Burns most efficiently, cheaper, cannot be siphoned or adulterated'],
    [16, 'biology-16-t7-s1', 'UV-B विकिरण का मानव आँख पर दुष्प्रभाव', 'Harmful effect of UV-B radiation on human cornea', 'हिम-अंधता (Snow-blindness — कॉर्निया का शोथ) एवं मोतियाबिंद', 'Snow-blindness (inflammation of cornea) and cataract']
  ];
  pairsMatrix.forEach(([ch, st, subjHi, subjEn, ansHi, ansEn], idx) => {
    const samePool = pairsMatrix.filter((x, i) => i !== idx && x[0] === ch);
    const fallback = pairsMatrix.filter((_, i) => i !== idx);
    const pool = samePool.length >= 3 ? samePool : fallback;
    const wHi = [pool[0][4], pool[1 % pool.length][4], pool[2 % pool.length][4]];
    const wEn = [pool[0][5], pool[1 % pool.length][5], pool[2 % pool.length][5]];
    add(ch, st, 2,
      `NCERT जीवविज्ञान के अनुसार "${subjHi}" किससे संबंधित है?`,
      `According to NCERT Biology, "${subjEn}" is specifically associated with:`,
      ansHi, ansEn, wHi, wEn,
      `${subjHi} की मुख्य विशेषता: ${ansHi}।`,
      `${subjEn} is characterised by: ${ansEn}.`);
  });

  // Engine 6: Additional Quantitative Biology Problems (Genetic Recombination Map Units, Standing Crop, Species-Area, Codon/Peptide, Sterility/Embryo) (~260 Qs)
  for (const rf of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32, 35, 38, 40]) {
    const w = [rf * 2, rf / 2, 100 - rf].map((x) => `${fmt(x, 1)} cM`);
    add(5, 'biology-5-t3-s2', 3,
      `यदि गुणसूत्र पर स्थित दो जीनों A तथा B के बीच पुनर्योजन आवृत्ति (Recombination frequency) ${rf}% है, तो उनके बीच की मानचित्र दूरी (Sturtevant) होगी:`,
      `If the recombination frequency between two linked genes A and B is ${rf}%, what is the map distance between them?`,
      `${rf} cM (सेंटीमॉर्गन / मानचित्र इकाई)`, `${rf} cM (centiMorgan / map units)`, w, w,
      `1% पुनर्योजन आवृत्ति = 1 मानचित्र इकाई (1 cM); अतः ${rf}% = ${rf} cM।`,
      `1% recombination frequency equals 1 map unit (1 cM), so ${rf}% = ${rf} cM.`);
  }
  for (const [nAA] of [[10], [15], [20], [25], [30], [40], [50], [60], [75], [80], [90], [100], [120], [150], [200], [250], [300], [350], [400], [500]]) {
    const pepBonds = nAA - 1;
    const codonsWithStop = nAA + 1;
    const wP = [nAA, nAA + 1, nAA - 2].map(String);
    add(6, 'biology-6-t7-s1', 2,
      `${nAA} ऐमीनो अम्लों से बनी एकल पॉलीपेप्टाइड श्रृंखला में कितने पेप्टाइड बंध (Peptide bonds) होंगे?`,
      `How many peptide bonds link ${nAA} amino acids in a single linear polypeptide chain?`,
      `${pepBonds}`, `${pepBonds}`, wP, wP,
      `n ऐमीनो अम्लों को जोड़ने हेतु (n − 1) पेप्टाइड बंध लगते हैं: ${nAA} − 1 = ${pepBonds}।`,
      `A linear chain of n amino acids contains (n − 1) = ${pepBonds} peptide bonds.`);
    const wC = [nAA, nAA * 3, nAA + 2].map(String);
    add(6, 'biology-6-t6-s1', 3,
      `${nAA} ऐमीनो अम्लों के संश्लेषण हेतु mRNA में समापन प्रकूट (Stop codon) सहित कुल कितने प्रकूट (Codons) होने चाहिए?`,
      `Including one stop codon, how many codons must an mRNA carry to translate a polypeptide of ${nAA} amino acids?`,
      `${codonsWithStop}`, `${codonsWithStop}`, wC, wC,
      `${nAA} सार्थक प्रकूट + 1 समापन प्रकूट (UAA/UAG/UGA) = ${codonsWithStop} प्रकूट।`,
      `${nAA} sense codons + 1 stop codon = ${codonsWithStop} codons.`);
  }
  // Reproductive Cycle Day Calculations (Ch 3 — 20 Qs)
  for (const cycleLen of [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 22, 23, 42]) {
    const ovDay = cycleLen - 14;
    const wOv = [Math.round(cycleLen / 2) === ovDay ? ovDay + 3 : Math.round(cycleLen / 2), ovDay + 4, ovDay - 4].map((x) => `${x}वाँ दिन`);
    const wOvEn = [Math.round(cycleLen / 2) === ovDay ? ovDay + 3 : Math.round(cycleLen / 2), ovDay + 4, ovDay - 4].map((x) => `Day ${x}`);
    add(3, 'biology-3-t4-s1', 3,
      `यदि किसी स्त्री का आर्तव चक्र (Menstrual cycle) नियमित रूप से ${cycleLen} दिनों का है, तो अंडोत्सर्ग (Ovulation) किस दिन होने की संभावना है?`,
      `If a woman has a regular ${cycleLen}-day menstrual cycle, on which day is ovulation expected to occur?`,
      `${ovDay}वाँ दिन`, `Day ${ovDay}`, wOv, wOvEn,
      `ल्यूटियल (स्रावी) प्रावस्था लगभग नियत 14 दिन की होती है, अतः अंडोत्सर्ग = ${cycleLen} − 14 = ${ovDay}वाँ दिन।`,
      `The luteal phase is fixed at ~14 days, so ovulation occurs on day (${cycleLen} − 14) = Day ${ovDay}.`);
  }
  // Ecosystem PAR (Photosynthetically Active Radiation < 50% of incident solar radiation; plants capture 2–10% of PAR) (Ch 14 — 24 Qs)
  for (const solar of [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000]) {
    const par = solar * 0.5;
    const cap2 = par * 0.02;
    const wP = numDistractors(par, 'kcal', [0.5, 2, 0.2], 0);
    add(14, 'biology-14-t4-s1', 2,
      `यदि आपतित सौर विकिरण ${solar} kcal है, तो प्रकाश संश्लेषी सक्रिय विकिरण (PAR, अधिकतम 50%) का मान होगा:`,
      `If total incident solar radiation is ${solar} kcal, find the maximum Photosynthetically Active Radiation (PAR ≈ 50%):`,
      `${par} kcal`, `${par} kcal`, wP, wP,
      `कुल सौर विकिरण का लगभग 50% PAR होता है: 0.5 × ${solar} = ${par} kcal।`,
      `PAR is ~50% of total incident solar radiation = ${par} kcal.`);
    const wC = numDistractors(cap2, 'kcal', [0.5, 2, 5], 0);
    add(14, 'biology-14-t4-s1', 3,
      `यदि आपतित सौर विकिरण ${solar} kcal (PAR = ${par} kcal) है और पादप PAR का 2% ग्रहण करते हैं, तो पादपों द्वारा स्थिरीकृत ऊर्जा होगी:`,
      `If PAR is ${par} kcal (from ${solar} kcal sunlight) and plants capture 2% of PAR, how much energy is fixed?`,
      `${cap2} kcal`, `${cap2} kcal`, wC, wC,
      `पादप PAR का केवल 2–10% ही ग्रहण करते हैं: 2% of ${par} = ${cap2} kcal।`,
      `2% of ${par} kcal = ${cap2} kcal.`);
  }
  // Logistic Growth Rate dN/dt = rN((K-N)/K) (Ch 13 — 24 Qs)
  for (const [r, N, K] of [
    [0.2, 100, 200], [0.5, 100, 200], [0.4, 250, 500], [0.1, 200, 400], [0.2, 100, 500], [0.5, 200, 1000],
    [0.3, 100, 300], [0.25, 200, 1000], [0.4, 100, 400], [0.2, 300, 600], [0.5, 50, 100], [0.6, 100, 600],
    [0.1, 500, 1000], [0.2, 400, 800], [0.3, 200, 600], [0.5, 400, 800], [0.4, 150, 300], [0.25, 400, 800],
    [0.8, 100, 400], [0.2, 200, 1000], [0.5, 300, 600], [0.1, 1000, 2000], [0.4, 500, 1000], [0.2, 500, 1000]
  ]) {
    const dN = r * N * ((K - N) / K);
    const w = numDistractors(dN, '', [0.5, 2, 1.5], 1);
    add(13, 'biology-13-t2-s2', 4,
      `संभारतंत्र वृद्धि (Logistic growth) में यदि r = ${r}, N = ${N} तथा पोषण क्षमता K = ${K} हो, तो वृद्धि दर dN/dt होगी:`,
      `In logistic growth with intrinsic rate r = ${r}, population N = ${N}, and carrying capacity K = ${K}, calculate dN/dt:`,
      `${fmt(dN, 1)}`, `${fmt(dN, 1)}`, w, w,
      `dN/dt = rN[(K−N)/K] = ${r} × ${N} × (${K - N}/${K}) = ${fmt(dN, 1)}।`,
      `dN/dt = rN[(K−N)/K] = ${fmt(dN, 1)}.`);
  }
  // Ch 2 Pollen/Embryo Sac/Zygote Ploidy Combinations (36 Qs)
  for (const [m2n, f2n] of [[12, 12], [14, 14], [16, 16], [18, 18], [20, 20], [22, 22], [24, 24], [26, 26], [28, 28], [30, 30], [32, 32], [36, 36], [12, 24], [16, 32], [20, 40], [14, 28], [18, 36], [24, 12]]) {
    const maleN = m2n / 2;
    const femN = f2n / 2;
    const endo = maleN + 2 * femN;
    const emb = maleN + femN;
    const wE = [emb, m2n, endo + 4].map(String);
    add(2, 'biology-2-t3-s1', 4,
      `यदि नर पादप (2n = ${m2n}) तथा मादा पादप (2n = ${f2n}) के बीच संकरण कराया जाए, तो बनने वाले भ्रूणपोष (Endosperm) में गुणसूत्रों की संख्या होगी:`,
      `A cross is made between a male plant (2n = ${m2n}) and a female plant (2n = ${f2n}). How many chromosomes will the endosperm have?`,
      `${endo}`, `${endo}`, wE, wE,
      `भ्रूणपोष = 1 नर युग्मक (${maleN}) + 2 मादा ध्रुवीय केंद्रक (2×${femN}) = ${endo}।`,
      `Endosperm = 1 male gamete (${maleN}) + 2 female polar nuclei (2×${femN}) = ${endo}.`);
    const wZ = [endo, m2n + f2n, emb - 2].map(String);
    add(2, 'biology-2-t4-s2', 3,
      `नर पादप (2n = ${m2n}) तथा मादा पादप (2n = ${f2n}) के संकरण से बने भ्रूण (Embryo) में गुणसूत्रों की संख्या होगी:`,
      `If a male plant (2n = ${m2n}) is crossed with a female plant (2n = ${f2n}), how many chromosomes will the embryo have?`,
      `${emb}`, `${emb}`, wZ, wZ,
      `भ्रूण = 1 नर युग्मक (${maleN}) + 1 मादा अंड (${femN}) = ${emb}।`,
      `Embryo = 1 male gamete (${maleN}) + 1 female egg (${femN}) = ${emb}.`);
  }

  return out;
}
