#!/usr/bin/env node
/**
 * Populates official NCERT Class 12 / BSEB Class 12 numbered Topics & granular Sub-Topics
 * across ALL 78 chapter JSON files in android/app/src/main/assets/notes_data/
 * and outputs a compact master index: notes_data/topic_taxonomy.json
 *
 * Includes all BSEB-retained NCERT rationalized chapters (Bio Ch 1,9,16; Phy Ch 15;
 * Chem Ch 1,5,6,7,15,16) plus Digant-2 Hindi, Rainbow-2 English, and Kahkashan-2 Urdu.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const NOTES_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'notes_data');

/**
 * Helper to create a clean topic entry with numbered code, EN/HI labels, and granular subTopics.
 * Each subTopic is [code, titleEn, titleHi].
 */
function T(code, titleEn, titleHi, subTopics) {
  return {
    code,
    titleEn,
    titleHi,
    subTopics: (subTopics || []).map(([sc, se, sh]) => ({
      code: sc,
      titleEn: se,
      titleHi: sh,
    })),
  };
}

const TAXONOMY = {
  biology: {
    1: [
      T('1.1', 'Asexual Reproduction', 'अलैंगिक जनन', [
        ['1.1.1', 'Binary Fission, Budding & Zoospores', 'द्विखंडन, मुकुलन एवं चलबीजाणु'],
        ['1.1.2', 'Vegetative Propagules in Plants', 'पादपों में कायिक प्रवर्ध (प्रकंद, कंद, भूस्तारी)'],
      ]),
      T('1.2', 'Sexual Reproduction', 'लैंगिक जनन', [
        ['1.2.1', 'Pre-fertilisation Events: Gametogenesis & Transfer', 'निषेचन-पूर्व घटनाएँ: युग्मकजनन एवं स्थानांतरण'],
        ['1.2.2', 'Fertilisation: Syngamy, External & Internal', 'निषेचन: युग्मकसंलयन, बाह्य एवं आंतरिक निषेचन'],
        ['1.2.3', 'Post-fertilisation Events: Zygote & Embryogenesis', 'निषेचन-पश्च घटनाएँ: युग्मनज एवं भ्रूणोद्भव'],
      ]),
    ],
    2: [
      T('2.1', 'Flower — A Fascinating Organ of Angiosperms', 'पुष्प — आवृतबीजियों का आकर्षक अंग', [
        ['2.1.1', 'Floral Whorls & Pre-fertilisation Structure', 'पुष्पीय चक्र एवं संरचना'],
      ]),
      T('2.2', 'Pre-fertilisation: Structures and Events', 'निषेचन-पूर्व: संरचनाएँ एवं घटनाएँ', [
        ['2.2.1', 'Stamen, Microsporangium & Pollen Grain', 'पुंकेसर, लघुबीजाणुधानी एवं परागकण'],
        ['2.2.2', 'Pistil, Megasporangium (Ovule) & Embryo Sac', 'स्त्रीकेसर, गुरुबीजाणुधानी (बीजांड) एवं भ्रूणकोष'],
        ['2.2.3', 'Pollination: Autogamy, Geitonogamy & Xenogamy', 'परागण: स्वयुग्मन, सजातपुष्पी एवं परनिषेचन'],
        ['2.2.4', 'Outbreeding Devices & Pollen-Pistil Interaction', 'बहिर्प्रजनन युक्तियाँ एवं पराग-स्त्रीकेसर संकर्षण'],
      ]),
      T('2.3', 'Double Fertilisation', 'दोहरा निषेचन', [
        ['2.3.1', 'Syngamy & Triple Fusion (PEN)', 'संलयन एवं त्रिसंलयन (प्राथमिक भ्रूणपोष केंद्रक)'],
      ]),
      T('2.4', 'Post-fertilisation: Structures and Events', 'निषेचन-पश्च: संरचनाएँ एवं घटनाएँ', [
        ['2.4.1', 'Endosperm & Embryo Development', 'भ्रूणपोष एवं भ्रूण विकास'],
        ['2.4.2', 'Seed, Fruit, Apomixis & Polyembryony', 'बीज, फल, असंगजनन एवं बहुभ्रूणता'],
      ]),
    ],
    3: [
      T('3.1', 'The Male Reproductive System', 'नर जनन तंत्र', [
        ['3.1.1', 'Testes, Seminiferous Tubules & Leydig Cells', 'वृषण, शुक्रजनक नलिकाएँ एवं लीडिग कोशिकाएँ'],
        ['3.1.2', 'Accessory Ducts & Male Accessory Glands', 'सहायक नलिकाएँ एवं सहायक ग्रंथियाँ'],
      ]),
      T('3.2', 'The Female Reproductive System', 'मादा जनन तंत्र', [
        ['3.2.1', 'Ovaries, Fallopian Tubes, Uterus & Mammary Glands', 'अंडाशय, डिंबवाहिनी, गर्भाशय एवं स्तन ग्रंथियाँ'],
      ]),
      T('3.3', 'Gametogenesis', 'युग्मकजनन', [
        ['3.3.1', 'Spermatogenesis & Structure of Human Sperm', 'शुक्रजनन एवं मानव शुक्राणु की संरचना'],
        ['3.3.2', 'Oogenesis & Graafian Follicle', 'अंडजनन एवं ग्राफी पुटक'],
      ]),
      T('3.4', 'Menstrual Cycle', 'आर्तव चक्र (मासिक धर्म)', [
        ['3.4.1', 'Menstrual, Follicular, Ovulatory & Luteal Phases', 'आर्तव, पुटकीय, अंडोत्सर्ग एवं पीतपिंड प्रावस्था'],
        ['3.4.2', 'Pituitary (LH, FSH) & Ovarian Hormones', 'पीयूष (LH, FSH) एवं अंडाशयी हार्मोन नियंत्रण'],
      ]),
      T('3.5', 'Fertilisation, Implantation, Pregnancy & Parturition', 'निषेचन, अंतर्रोपण, सगर्भता एवं प्रसव', [
        ['3.5.1', 'Acrosomal Reaction, Cleavage & Blastocyst', 'एक्रोसोमल अभिक्रिया, विदलन एवं कोरकपुटी'],
        ['3.5.2', 'Placenta Hormones, Parturition & Lactation (Colostrum)', 'अपरा हार्मोन, प्रसव एवं दुग्धस्रवण (कोलोस्ट्रम)'],
      ]),
    ],
    4: [
      T('4.1', 'Reproductive Health — Problems and Strategies', 'जनन स्वास्थ्य — समस्याएँ एवं कार्यनीतियाँ', [
        ['4.1.1', 'RCH Programmes & Amniocentesis Ban', 'RCH कार्यक्रम एवं उल्वबेधन (एम्नियोसेंटेसिस)'],
      ]),
      T('4.2', 'Population Explosion and Birth Control', 'जनसंख्या विस्फोट एवं जन्म नियंत्रण', [
        ['4.2.1', 'Natural, Barrier & IUD Methods (Cu-T, LNG-20)', 'प्राकृतिक, रोधक एवं अंतःगर्भाशयी युक्तियाँ (IUDs)'],
        ['4.2.2', 'Oral Pills (Saheli), Implants & Surgical Sterilisation', 'मुखीय गोलियाँ (सहेली), अंतर्रोप एवं शल्यक्रिया (बंध्यकरण)'],
      ]),
      T('4.3', 'MTP & Sexually Transmitted Infections (STIs)', 'सगर्भता का चिकित्सीय समापन एवं यौन संचारित रोग', [
        ['4.3.1', 'MTP Amendment Rules & Safe Period', 'MTP नियम एवं सुरक्षित अवधि'],
        ['4.3.2', 'STIs: HIV/AIDS, Hepatitis-B, Syphilis & Gonorrhoea', 'यौन संचारित संक्रमण: एड्स, हेपेटाइटिस-B, सिफलिस'],
      ]),
      T('4.4', 'Infertility and Assisted Reproductive Technologies (ART)', 'बंध्यता एवं सहायक जनन प्रौद्योगिकियाँ (ART)', [
        ['4.4.1', 'IVF-ET, ZIFT, IUT, GIFT, ICSI & Artificial Insemination', 'IVF-ET, ZIFT, IUT, GIFT, ICSI एवं कृत्रिम वीर्यसेचन'],
      ]),
    ],
    5: [
      T('5.1', "Mendel's Laws of Inheritance", 'मेंडल के वंशागति के नियम', [
        ['5.1.1', 'Monohybrid Cross, Dominance & Segregation', 'एकसंकर संकरण, प्रभाविता एवं विसंयोजन का नियम'],
        ['5.1.2', 'Test Cross, Incomplete Dominance & Co-dominance (ABO)', 'परीक्षार्थ संकरण, अपूर्ण प्रभाविता एवं सहप्रभाविता'],
        ['5.1.3', 'Dihybrid Cross & Law of Independent Assortment', 'द्विसंकर संकरण एवं स्वतंत्र अपव्यूहन का नियम'],
      ]),
      T('5.2', 'Chromosomal Theory, Linkage & Recombination', 'वंशागति का क्रोमोसोम सिद्धांत, सहलग्नता एवं पुनर्योजन', [
        ['5.2.1', 'Sutton-Boveri Theory & Morgan’s Drosophila Experiments', 'सटन-बोवेरी सिद्धांत एवं मॉर्गन का ड्रोसोफिला प्रयोग'],
        ['5.2.2', 'Polygenic Inheritance & Pleiotropy', 'बहुजीनी वंशागति एवं बहुप्रभाविता'],
      ]),
      T('5.3', 'Sex Determination & Mutation', 'लिंग निर्धारण एवं उत्परिवर्तन', [
        ['5.3.1', 'XX-XY, XX-XO, ZZ-ZW & Haplodiploidy (Honey Bee)', 'XX-XY, ZZ-ZW एवं मधुमक्खी में अगुणित-द्विगुणित निर्धारण'],
      ]),
      T('5.4', 'Genetic Disorders & Pedigree Analysis', 'आनुवंशिक विकार एवं वंशावली विश्लेषण', [
        ['5.4.1', 'Mendelian Disorders: Haemophilia, Colour Blindness, Sickle-Cell, Thalassemia', 'मेंडलीय विकार: हीमोफीलिया, वर्णांधता, सिकल-सेल, थैलेसीमिया'],
        ['5.4.2', 'Chromosomal Disorders: Down’s, Klinefelter’s & Turner’s Syndrome', 'गुणसूत्रीय विकार: डाउन, क्लाइनफेल्टर एवं टर्नर सिंड्रोम'],
      ]),
    ],
    6: [
      T('6.1', 'The DNA & Packaging of DNA Helix', 'DNA एवं DNA कुंडलिनी की पैकेजिंग', [
        ['6.1.1', 'Polynucleotide Chain, Watson-Crick Model & Chargaff Rule', 'पॉलीन्यूक्लियोटाइड श्रृंखला, वॉटसन-क्रिक मॉडल एवं चारगाफ नियम'],
        ['6.1.2', 'Nucleosome, Histone Octamer, Euchromatin & Heterochromatin', 'न्यूक्लियोसोम, हिस्टोन अष्टक, यूक्रोमैटिन एवं हेटेरोक्रोमैटिन'],
      ]),
      T('6.2', 'The Search for Genetic Material', 'आनुवंशिक पदार्थ की खोज', [
        ['6.2.1', 'Griffith Transformation & Avery-MacLeod-McCarty', 'ग्रिफिथ रूपांतरण एवं एवरी-मैकलियॉड-मैकार्टी प्रयोग'],
        ['6.2.2', 'Hershey-Chase Blender Experiment & RNA World', 'हर्षे-चेज़ प्रयोग एवं RNA संसार'],
      ]),
      T('6.3', 'DNA Replication', 'DNA प्रतिकृति', [
        ['6.3.1', 'Meselson-Stahl Semi-Conservative Experiment', 'मेसेल्सन-स्टाहल अर्ध-संरक्षी प्रयोग'],
        ['6.3.2', 'Replication Fork, DNA Polymerase, Leading & Lagging Strands', 'प्रतिकृति द्विशाख, DNA पॉलीमरेज़ एवं ओकाज़ाकी खंड'],
      ]),
      T('6.4', 'Transcription & Genetic Code', 'अनुलेखन एवं आनुवंशिक कूट', [
        ['6.4.1', 'Transcription Unit, Splicing, Capping & Tailing', 'अनुलेखन इकाई, स्प्लाइसिंग, कैपिंग एवं टेलिंग'],
        ['6.4.2', 'Salient Features of Genetic Code & Wobble/Degeneracy', 'आनुवंशिक कूट की विशेषताएँ (AUG, UAA, UAG, UGA)'],
      ]),
      T('6.5', 'Translation, Lac Operon, HGP & DNA Fingerprinting', 'स्थानांतरण, लैक ओपेरॉन, HGP एवं DNA फिंगरप्रिंटिंग', [
        ['6.5.1', 'tRNA Adapter, Ribosome & Peptide Synthesis', 'tRNA अनुकूलक अणु, राइबोसोम एवं प्रोटीन संश्लेषण'],
        ['6.5.2', 'Lac Operon Regulation (Jacob & Monod)', 'लैक ओपेरॉन नियमन (जैकब एवं मोनोड)'],
        ['6.5.3', 'Human Genome Project (HGP) & VNTR DNA Fingerprinting', 'मानव जीनोम परियोजना एवं VNTR DNA फिंगरप्रिंटिंग'],
      ]),
    ],
    7: [
      T('7.1', 'Origin of Life & Evolution of Life Forms', 'जीवन की उत्पत्ति एवं जीवन स्वरूपों का विकास', [
        ['7.1.1', 'Oparin-Haldane Chemical Evolution & Miller-Urey Experiment', 'ओपैरिन-हाल्डेन सिद्धांत एवं मिलर-यूरे प्रयोग'],
      ]),
      T('7.2', 'Evidences for Evolution & Adaptive Radiation', 'विकास के प्रमाण एवं अनुकूली विकिरण', [
        ['7.2.1', 'Homologous vs Analogous Organs (Divergent & Convergent)', 'समजात एवं समवृत्ति अंग (अपसारी व अभिसारी विकास)'],
        ['7.2.2', "Darwin's Finches, Australian Marsupials & Industrial Melanism", 'डार्विन फिंच, ऑस्ट्रेलियाई मार्सुपियल एवं औद्योगिक मेलेनिज्म'],
      ]),
      T('7.3', 'Theories & Mechanism of Evolution', 'विकास के सिद्धांत एवं क्रियाविधि', [
        ['7.3.1', 'Darwinian Natural Selection vs Hugo de Vries Mutation', 'डार्विन का प्राकृतिक वरण एवं ह्यूगो डी व्रीज़ का उत्परिवर्तन'],
        ['7.3.2', 'Hardy-Weinberg Principle (p² + 2pq + q² = 1) & 5 Factors', 'हार्डी-वाइनबर्ग सिद्धांत एवं इसे प्रभावित करने वाले 5 कारक'],
      ]),
      T('7.4', 'Origin and Evolution of Man', 'मानव का उद्भव और विकास', [
        ['7.4.1', 'Dryopithecus to Homo sapiens Cranial Capacity Timeline', 'ड्रायोपिथेकस से होमो सैपियंस तक मानव विकास क्रम'],
      ]),
    ],
    8: [
      T('8.1', 'Common Diseases in Humans', 'मानव में सामान्य रोग', [
        ['8.1.1', 'Bacterial & Viral: Typhoid, Pneumonia, Common Cold', 'जीवाणु व विषाणु रोग: टाइफाइड, निमोनिया, जुकाम'],
        ['8.1.2', 'Protozoan & Helminthic: Malaria (Plasmodium Cycle), Amoebiasis, Filariasis', 'मलेरिया (प्लाज्मोडियम जीवन-चक्र), अमीबता, फाइलेरिया'],
      ]),
      T('8.2', 'Immunity, Vaccination & Allergies', 'प्रतिरक्षा, टीकाकरण एवं एलर्जी', [
        ['8.2.1', 'Innate vs Acquired Immunity, Active vs Passive', 'सहज व उपार्जित प्रतिरक्षा, सक्रिय एवं निष्क्रिय प्रतिरक्षा'],
        ['8.2.2', 'Antibody Structure (H₂L₂), B-cells, T-cells & Auto-immunity', 'प्रतिरक्षी संरचना (H₂L₂), B व T कोशिकाएँ, स्वप्रतिरक्षा'],
      ]),
      T('8.3', 'AIDS & Cancer', 'एड्स (AIDS) एवं कैंसर', [
        ['8.3.1', 'HIV Retrovirus Replication, ELISA & Prevention', 'HIV रेट्रोवायरस प्रतिकृति, ELISA जाँच एवं रोकथाम'],
        ['8.3.2', 'Benign vs Malignant Tumours, Metastasis & Biopsy', 'सुदम व दुर्दम अर्बुद, मेटास्टैसिस एवं उपचार'],
      ]),
      T('8.4', 'Drugs and Alcohol Abuse', 'ड्रग्स और ऐल्कोहॉल कुप्रयोग', [
        ['8.4.1', 'Opioids, Cannabinoids, Coca Alkaloids & Adolescence Addiction', 'ओपियोइड्स, कैनाबिनोइड्स, कोका ऐल्केलॉइड्स एवं व्यसन'],
      ]),
    ],
    9: [
      T('9.1', 'Animal Husbandry', 'पशुपालन', [
        ['9.1.1', 'Dairy, Poultry, Apiculture & Fisheries', 'डेयरी, कुक्कुट, मधुमक्खी पालन एवं मत्स्यकी'],
        ['9.1.2', 'Inbreeding, Outbreeding, MOET & Hisardale', 'अंतःप्रजनन, बहिर्प्रजनन, MOET एवं हिसारडेल'],
      ]),
      T('9.2', 'Plant Breeding', 'पादप प्रजनन', [
        ['9.2.1', 'Green Revolution Varieties (Sonalika, Kalyan Sona, Jaya, Ratna)', 'हरित क्रांति किस्में (सोनालिका, कल्याण सोना, जया, रत्ना)'],
        ['9.2.2', 'Disease Resistance, Insect Resistance & Biofortification', 'रोग प्रतिरोधकता, कीट प्रतिरोधकता एवं जैव प्रबलीकरण'],
      ]),
      T('9.3', 'Single Cell Protein (SCP) & Tissue Culture', 'एकल कोशिका प्रोटीन (SCP) एवं ऊतक संवर्धन', [
        ['9.3.1', 'Spirulina, Methylophilus, Totipotency, Micropropagation & Somatic Hybridisation', 'स्पाइरुलिना, पूर्णशक्तता, सूक्ष्मप्रवर्धन एवं कायिक संकरण (पोमैटो)'],
      ]),
    ],
    10: [
      T('10.1', 'Microbes in Household & Industrial Products', 'घरेलू एवं औद्योगिक उत्पादों में सूक्ष्मजीव', [
        ['10.1.1', 'LAB Curd, Saccharomyces, Swiss Cheese & Roquefort', 'लैक्टिक एसिड बैक्टीरिया, यीस्ट एवं चीज़ उत्पादन'],
        ['10.1.2', 'Antibiotics (Penicillin), Organic Acids & Bioactive Molecules (Cyclosporin A, Statins)', 'प्रतिजैविक, कार्बनिक अम्ल, साइक्लोस्पोरिन-A एवं स्टैटिन'],
      ]),
      T('10.2', 'Microbes in Sewage Treatment & Biogas', 'वाहित मल उपचार एवं बायोगैस उत्पादन में सूक्ष्मजीव', [
        ['10.2.1', 'Primary vs Secondary Treatment, Flocs, BOD & Activated Sludge', 'प्राथमिक व द्वितीयक उपचार, ऊर्णक, BOD एवं सक्रियित आपंक'],
        ['10.2.2', 'Methanogens (Methanobacterium) & Biogas Plant', 'मीथेनोजेन एवं गोबर गैस संयंत्र'],
      ]),
      T('10.3', 'Microbes as Biocontrol Agents & Biofertilisers', 'जैव नियंत्रण कारक एवं जैव उर्वरक के रूप में सूक्ष्मजीव', [
        ['10.3.1', 'Bacillus thuringiensis (Bt), Trichoderma & Baculoviruses', 'Bt, ट्राइकोडर्मा एवं बैक्यूलोवायरस'],
        ['10.3.2', 'Rhizobium, Azospirillum, Mycorrhiza (Glomus) & Cyanobacteria', 'राइजोबियम, माइकोराइज़ा (ग्लोमस) एवं सायनोबैक्टीरिया'],
      ]),
    ],
    11: [
      T('11.1', 'Principles of Biotechnology', 'जैव प्रौद्योगिकी के सिद्धांत', [
        ['11.1.1', 'Genetic Engineering & Bioprocess Engineering', 'आनुवंशिक इंजीनियरिंग एवं जैव प्रक्रम इंजीनियरिंग'],
      ]),
      T('11.2', 'Tools of Recombinant DNA Technology', 'पुनर्योगज DNA तकनीक के साधन', [
        ['11.2.1', 'Restriction Enzymes (EcoRI), Palindromes & Gel Electrophoresis', 'प्रतिबंधन एंजाइम (EcoRI), पैलिंड्रोम एवं जेल इलेक्ट्रोफोरेसिस'],
        ['11.2.2', 'Cloning Vectors: pBR322, Ori, Selectable Markers & Ti Plasmid', 'क्लोनिंग संवाहक: pBR322, Ori, वरणयोग्य चिह्नक एवं Ti प्लाज्मिड'],
        ['11.2.3', 'Competent Host, Micro-injection & Biolistics (Gene Gun)', 'सक्षम परपोषी, सूक्ष्म अंतःक्षेपण एवं जीन गन'],
      ]),
      T('11.3', 'Processes of Recombinant DNA Technology', 'पुनर्योगज DNA तकनीक के प्रक्रम', [
        ['11.3.1', 'DNA Isolation, PCR (Denaturation, Annealing, Extension)', 'DNA पृथक्करण एवं PCR के तीन चरण'],
        ['11.3.2', 'Bioreactors (Stirred-Tank) & Downstream Processing', 'बायोरिएक्टर एवं अनुप्रवाह संसाधन'],
      ]),
    ],
    12: [
      T('12.1', 'Biotechnological Applications in Agriculture', 'कृषि में जैव प्रौद्योगिकी के उपयोग', [
        ['12.1.1', 'GMO Crops, Bt Cotton (cryIAc, cryIIAb) & Golden Rice', 'GMO फसलें, Bt कपास (cry जीन) एवं गोल्डन राइस'],
        ['12.1.2', 'RNA Interference (RNAi) against Meloidegyne incognitia', 'RNA अंतःक्षेप (RNAi) द्वारा सूत्रकृमि प्रतिरोध'],
      ]),
      T('12.2', 'Biotechnological Applications in Medicine', 'चिकित्सा में जैव प्रौद्योगिकी के उपयोग', [
        ['12.2.1', 'Genetically Engineered Insulin (Eli Lilly A & B Chains)', 'आनुवंशिकतः निर्मित इंसुलिन (A व B श्रृंखला)'],
        ['12.2.2', 'Gene Therapy (ADA Deficiency) & Molecular Diagnosis (PCR, ELISA)', 'जीन चिकित्सा (ADA न्यूनता) एवं आण्विक निदान'],
      ]),
      T('12.3', 'Transgenic Animals & Ethical Issues', 'पारजीवी जंतु एवं नैतिक मुद्दे', [
        ['12.3.1', 'Rosie Cow (α-lactalbumin), GEAC, Biopiracy & Basmati Patent', 'रोजी गाय, GEAC, बायोपाइरेसी एवं बासमती पेटेंट'],
      ]),
    ],
    13: [
      T('13.1', 'Organism and Its Environment', 'जीव और उसका पर्यावरण', [
        ['13.1.1', 'Abiotic Factors: Temperature, Water, Light & Soil', 'अजैविक कारक: तापमान, जल, प्रकाश एवं मृदा'],
        ['13.1.2', 'Responses (Regulate, Conform, Migrate, Suspend) & Adaptations', 'अनुक्रियाएँ एवं अनुकूलन (ऐलन नियम, CAM पादप)'],
      ]),
      T('13.2', 'Populations & Growth Models', 'समष्टियाँ एवं वृद्धि मॉडल', [
        ['13.2.1', 'Age Pyramids, Natality, Mortality, Immigration & Emigration', 'आयु पिरामिड, जन्मदर, मृत्युदर एवं समष्टि घनत्व'],
        ['13.2.2', 'Exponential (J-shaped) vs Verhulst-Pearl Logistic Growth (S-shaped)', 'चरघातांकी (J) एवं लॉजिस्टिक वृद्धि (S वक्र)'],
      ]),
      T('13.3', 'Population Interactions', 'समष्टि पारस्परिक क्रियाएँ', [
        ['13.3.1', 'Mutualism, Competition (Gause Principle), Predation, Parasitism & Commensalism', 'सहोपकारिता, स्पर्धा (गाउस नियम), परभक्षण, परजीविता एवं सहभोजिता'],
      ]),
    ],
    14: [
      T('14.1', 'Ecosystem Structure, Productivity & Decomposition', 'परितंत्र संरचना, उत्पादकता एवं अपघटन', [
        ['14.1.1', 'GPP, NPP (GPP − R = NPP) & Secondary Productivity', 'सकल व शुद्ध प्राथमिक उत्पादकता (GPP − R = NPP)'],
        ['14.1.2', 'Steps of Decomposition: Fragmentation, Leaching, Catabolism, Humification, Mineralisation', 'अपघटन के चरण: खंडन, निक्षालन, अपचयन, ह्यूमीभवन, खनिजीभवन'],
      ]),
      T('14.2', 'Energy Flow & Ecological Pyramids', 'ऊर्जा प्रवाह एवं पारिस्थितिक पिरामिड', [
        ['14.2.1', 'PAR, Grazing & Detritus Food Chain, 10% Law (Lindeman)', 'PAR, चारण व अपरद खाद्य श्रृंखला, लिंडेमान का 10% नियम'],
        ['14.2.2', 'Pyramids of Number, Biomass (Inverted in Sea) & Energy (Always Upright)', 'संख्या, जैवभार एवं ऊर्जा के पिरामिड'],
      ]),
      T('14.3', 'Ecological Succession & Nutrient Cycling', 'पारिस्थितिक अनुक्रमण एवं पोषक चक्रण', [
        ['14.3.1', 'Hydrarch vs Xerarch Succession, Carbon & Phosphorus Cycles', 'जलारंभी व शुष्कारंभी अनुक्रमण, कार्बन व फॉस्फोरस चक्र'],
      ]),
    ],
    15: [
      T('15.1', 'Biodiversity Levels & Patterns', 'जैव विविधता के स्तर एवं प्रतिरूप', [
        ['15.1.1', 'Genetic, Species & Ecological Diversity; Latitudinal Gradients', 'आनुवंशिक, जातीय व पारिस्थितिक विविधता; अक्षांशीय प्रवणता'],
        ['15.1.2', 'Species-Area Relationship (log S = log C + Z log A) & Rivet Popper Hypothesis', 'जाति-क्षेत्र संबंध एवं रिवेट पॉपर परिकल्पना'],
      ]),
      T('15.2', 'Loss of Biodiversity (The Evil Quartet)', 'जैव विविधता की क्षति (दुष्ट चतुष्टय)', [
        ['15.2.1', 'Habitat Loss, Over-exploitation, Alien Species & Co-extinctions', 'आवासीय क्षति, अतिदोहन, विदेशी जाति आक्रमण एवं सहविलुप्तता'],
      ]),
      T('15.3', 'Biodiversity Conservation', 'जैव विविधता संरक्षण', [
        ['15.3.1', 'In-situ Conservation: Hotspots, National Parks, Biosphere Reserves & Sacred Groves', 'स्वस्थाने संरक्षण: तप्तस्थल, राष्ट्रीय उद्यान, पवित्र उपवन'],
        ['15.3.2', 'Ex-situ Conservation: Cryopreservation, Seed Banks & Earth Summit', 'बाह्यस्थाने संरक्षण: निम्नताप परिरक्षण, बीज बैंक एवं पृथ्वी सम्मेलन'],
      ]),
    ],
    16: [
      T('16.1', 'Air & Noise Pollution and Control', 'वायु एवं ध्वनि प्रदूषण तथा नियंत्रण', [
        ['16.1.1', 'Electrostatic Precipitator, Scrubber, Catalytic Converter & CNG', 'स्थिरवैद्युत अवक्षेपित्रा, मार्जक, उत्प्रेरक परिवर्तक एवं CNG'],
      ]),
      T('16.2', 'Water Pollution & Solid Wastes', 'जल प्रदूषण एवं ठोस अपशिष्ट', [
        ['16.2.1', 'BOD, Algal Bloom, Biomagnification (DDT) & Eutrophication', 'BOD, शैवाल प्रस्फुटन, जैव आवर्धन (DDT) एवं सुपोषण'],
        ['16.2.2', 'E-waste, Polyblend & Radioactive Waste Management', 'ई-कचरा, पॉलीब्लेंड एवं रेडियोसक्रिय अपशिष्ट प्रबंधन'],
      ]),
      T('16.3', 'Greenhouse Effect, Ozone Depletion & Deforestation', 'ग्रीनहाउस प्रभाव, ओजोन अवक्षय एवं वनोन्मूलन', [
        ['16.3.1', 'Global Warming Gases (CO₂, CH₄, CFCs, N₂O) & Kyoto Protocol', 'वैश्विक उष्णता गैसें एवं क्योटो प्रोटोकॉल'],
        ['16.3.2', 'Dobson Units, CFC Ozone Hole, Montreal Protocol & Chipko Movement', 'डॉबसन इकाई, ओजोन छिद्र, मॉन्ट्रियल प्रोटोकॉल एवं चिपको आंदोलन'],
      ]),
    ],
  },

  physics: {
    1: [
      T('1.1', 'Electric Charges & Properties', 'विद्युत आवेश एवं मूल गुण', [
        ['1.1.1', 'Quantisation (q = ±ne), Conservation & Charging by Induction', 'आवेश का क्वांटीकरण (q = ±ne), संरक्षण एवं प्रेरण'],
      ]),
      T('1.2', "Coulomb's Law & Superposition Principle", 'कूलॉम का नियम एवं अध्यारोपण सिद्धांत', [
        ['1.2.1', 'Scalar & Vector Form, Permittivity (ε₀) & Relative Permittivity', 'सदिश रूप, निर्वात की विद्युतशीलता (ε₀) एवं परावैद्युतांक'],
      ]),
      T('1.3', 'Electric Field, Field Lines & Electric Dipole', 'विद्युत क्षेत्र, क्षेत्र रेखाएँ एवं विद्युत द्विध्रुव', [
        ['1.3.1', 'Electric Field on Axial & Equatorial Lines of a Dipole', 'द्विध्रुव की अक्षीय एवं निरक्षीय स्थिति में विद्युत क्षेत्र'],
        ['1.3.2', 'Torque on Dipole in Uniform Electric Field (τ = pE sinθ)', 'समान विद्युत क्षेत्र में द्विध्रुव पर बल-आघूर्ण (τ = p×E)'],
      ]),
      T('1.4', "Electric Flux & Gauss's Law Applications", 'विद्युत फ्लक्स एवं गॉस प्रमेय के अनुप्रयोग', [
        ['1.4.1', "Gauss's Theorem (Φ = q/ε₀) & Infinite Line Charge", 'गॉस प्रमेय एवं अनंत रेखीय आवेश के कारण क्षेत्र'],
        ['1.4.2', 'Infinite Plane Sheet & Uniformly Charged Spherical Shell', 'अनंत समतल चादर एवं आवेशित गोलीय खोल के कारण क्षेत्र'],
      ]),
    ],
    2: [
      T('2.1', 'Electrostatic Potential & Equipotential Surfaces', 'स्थिरवैद्युत विभव एवं समविभव पृष्ठ', [
        ['2.1.1', 'Potential due to Point Charge & Electric Dipole (Axial/Equatorial)', 'बिंदु आवेश एवं द्विध्रुव के कारण विभव'],
        ['2.1.2', 'Relation E = −dV/dr & Equipotential Surface Properties', 'संबंध E = −dV/dr एवं समविभव पृष्ठ के गुण'],
      ]),
      T('2.2', 'Electrostatic Potential Energy & Dielectrics', 'स्थिरवैद्युत स्थितिज ऊर्जा एवं परावैद्युत', [
        ['2.2.1', 'Potential Energy of Dipole & System of Charges', 'आवेश निकाय एवं द्विध्रुव की स्थितिज ऊर्जा'],
        ['2.2.2', 'Electrostatics of Conductors & Polar/Non-polar Dielectrics', 'चालक स्थिरवैद्युतिकी एवं परावैद्युत ध्रुवण'],
      ]),
      T('2.3', 'Capacitors, Capacitance & Energy Stored', 'संधारित्र, धारिता एवं संचित ऊर्जा', [
        ['2.3.1', 'Parallel Plate Capacitor (With & Without Dielectric Slab)', 'समानांतर पट्टिका संधारित्र (परावैद्युत सहित व रहित)'],
        ['2.3.2', 'Series-Parallel Grouping, Energy (U = ½CV²) & Van de Graaff Generator', 'श्रेणी-समानांतर संयोजन, संचित ऊर्जा एवं वान डी ग्राफ जनित्र'],
      ]),
    ],
    3: [
      T('3.1', "Electric Current, Drift Velocity & Ohm's Law", 'विद्युत धारा, अनुगमन वेग एवं ओम का नियम', [
        ['3.1.1', 'Drift Velocity (v_d), Current Density (J = σE) & Mobility', 'अनुगमन वेग, धारा घनत्व एवं गतिशीलता'],
        ['3.1.2', 'Temperature Dependence of Resistivity & Colour Code', 'प्रतिरोधकता की ताप निर्भरता एवं वर्ण कोड'],
      ]),
      T('3.2', 'Cells, EMF, Internal Resistance & Grouping', 'सेल, विद्युत वाहक बल (EMF), आंतरिक प्रतिरोध एवं संयोजन', [
        ['3.2.1', 'Relation V = E − Ir, Series & Parallel Combination of Cells', 'संबंध V = E − Ir, सेलों का श्रेणी व समानांतर संयोजन'],
      ]),
      T('3.3', "Kirchhoff's Laws, Wheatstone Bridge & Potentiometer", 'किरचॉफ के नियम, व्हीटस्टोन सेतु एवं विभवमापी', [
        ['3.3.1', "Kirchhoff's Junction (KCL) & Loop (KVL) Rules", 'किरचॉफ का संधि नियम व पाश नियम'],
        ['3.3.2', 'Balanced Wheatstone Bridge (P/Q = R/S) & Meter Bridge', 'व्हीटस्टोन सेतु संतुलन एवं मीटर सेतु'],
        ['3.3.3', 'Potentiometer: Comparing EMFs & Internal Resistance of a Cell', 'विभवमापी द्वारा EMF तुलना एवं आंतरिक प्रतिरोध ज्ञात करना'],
      ]),
    ],
    4: [
      T('4.1', 'Magnetic Force & Motion in Magnetic Field', 'चुंबकीय बल एवं चुंबकीय क्षेत्र में आवेश की गति', [
        ['4.1.1', 'Lorentz Force (F = q(E + v×B)), Helical Path & Cyclotron', 'लॉरेंट्ज बल, वृत्तीय/कुंडलिनी पथ एवं साइक्लोट्रॉन'],
      ]),
      T('4.2', "Biot-Savart Law & Ampere's Circuital Law", 'बायो-सावर्त नियम एवं एम्पीयर का परिपथीय नियम', [
        ['4.2.1', 'Magnetic Field on Axis of Circular Current Loop', 'वृत्ताकार धारावाही लूप की अक्ष पर चुंबकीय क्षेत्र'],
        ['4.2.2', 'Solenoid & Toroid Magnetic Field (B = μ₀nI)', 'परिनालिका एवं टोरॉइड के भीतर चुंबकीय क्षेत्र'],
      ]),
      T('4.3', 'Force Between Parallel Currents & Moving Coil Galvanometer', 'समानांतर धारावाही तारों के बीच बल एवं चल कुंडली गैल्वेनोमीटर', [
        ['4.3.1', 'Definition of 1 Ampere & Torque on Current Loop (τ = NIAB sinθ)', '1 एम्पीयर की परिभाषा एवं धारा लूप पर बल-आघूर्ण'],
        ['4.3.2', 'Moving Coil Galvanometer: Conversion into Ammeter & Voltmeter', 'चल कुंडली गैल्वेनोमीटर का एमीटर व वोल्टमीटर में रूपांतरण'],
      ]),
    ],
    5: [
      T('5.1', 'Bar Magnet, Magnetic Dipole & Gauss Law', 'छड़ चुंबक, चुंबकीय द्विध्रुव एवं गॉस नियम', [
        ['5.1.1', 'Axial/Equatorial Field of Bar Magnet & Magnetism Gauss Law', 'छड़ चुंबक का अक्षीय/निरक्षीय क्षेत्र एवं चुंबकत्व का गॉस नियम'],
      ]),
      T('5.2', "Earth's Magnetism", 'भू-चुंबकत्व', [
        ['5.2.1', 'Declination (θ), Dip/Inclination (δ) & Horizontal Component (B_H)', 'दिक्पात कोण, नमन कोण एवं क्षैतिज घटक (tan δ = B_V/B_H)'],
      ]),
      T('5.3', 'Magnetic Properties of Materials & Hysteresis', 'पदार्थों के चुंबकीय गुण एवं शैथिल्य', [
        ['5.3.1', 'Diamagnetic, Paramagnetic & Ferromagnetic Materials (Curie Law)', 'प्रतिचुंबकीय, अनुचुंबकीय एवं लौहचुंबकीय पदार्थ (क्यूरी नियम)'],
        ['5.3.2', 'Hysteresis Loop, Retentivity, Coercivity & Electromagnets', 'शैथिल्य वक्र, धारणशीलता, निग्राहिता एवं विद्युतचुंबक'],
      ]),
    ],
    6: [
      T('6.1', "Magnetic Flux, Faraday's & Lenz's Laws", 'चुंबकीय फ्लक्स, फैराडे एवं लेंज़ के नियम', [
        ['6.1.1', "Faraday's Laws (e = −dΦ/dt) & Lenz's Law (Energy Conservation)", 'फैराडे के नियम एवं लेंज़ नियम (ऊर्जा संरक्षण)'],
      ]),
      T('6.2', 'Motional EMF & Eddy Currents', 'गतिक विद्युत वाहक बल एवं भँवर धाराएँ', [
        ['6.2.1', 'Motional EMF (ε = Blv) & Eddy Current Applications', 'गतिक EMF (ε = Blv) एवं भँवर धाराओं के अनुप्रयोग'],
      ]),
      T('6.3', 'Self Inductance, Mutual Inductance & AC Generator', 'स्वप्रेरण, अन्योन्य प्रेरण एवं AC जनित्र', [
        ['6.3.1', 'Self Inductance of Solenoid (L = μ₀n²Al) & Energy (½LI²)', 'परिनालिका का स्वप्रेरकत्व एवं संचित चुंबकीय ऊर्जा'],
        ['6.3.2', 'Mutual Inductance of Coaxial Solenoids & AC Dynamo Principle', 'अन्योन्य प्रेरकत्व एवं प्रत्यावर्ती धारा जनित्र का सिद्धांत'],
      ]),
    ],
    7: [
      T('7.1', 'AC Voltage, RMS Value & Pure Circuits (R, L, C)', 'प्रत्यावर्ती वोल्टता, RMS मान एवं शुद्ध परिपथ', [
        ['7.1.1', 'Mean & RMS Value (I_rms = I₀/√2), Reactance X_L & X_C', 'माध्य एवं वर्ग-माध्य-मूल मान, प्रेरकीय व धारितीय प्रतिघात'],
      ]),
      T('7.2', 'Series LCR Circuit, Resonance & Power Factor', 'श्रेणी LCR परिपथ, अनुनाद एवं शक्ति गुणांक', [
        ['7.2.1', 'Impedance Z, Phase Angle, Resonance Frequency & Q-Factor', 'प्रतिबाधा Z, अनुनाद आवृत्ति (1/2π√LC) एवं Q-गुणांक'],
        ['7.2.2', 'Average Power (P = V_rms I_rms cosφ), Wattless Current & Choke Coil', 'औसत शक्ति, शक्ति गुणांक (cosφ) एवं वाटहीन धारा'],
      ]),
      T('7.3', 'Transformer & LC Oscillations', 'ट्रांसफॉर्मर एवं LC दोलन', [
        ['7.3.1', 'Step-up/Step-down Transformer Principle, Ratio & Energy Losses', 'उच्चायी/अपचायी ट्रांसफॉर्मर सिद्धांत, परिणमन अनुपात एवं ऊर्जा हानियाँ'],
      ]),
    ],
    8: [
      T('8.1', "Displacement Current & Maxwell's Equations", 'विस्थापन धारा एवं मैक्सवेल के समीकरण', [
        ['8.1.1', 'Ampere-Maxwell Law (I_d = ε₀ dΦ_E/dt) & Transverse Nature', 'एम्पीयर-मैक्सवेल नियम एवं अनुप्रस्थ प्रकृति (c = 1/√μ₀ε₀)'],
      ]),
      T('8.2', 'Electromagnetic Spectrum', 'विद्युतचुंबकीय स्पेक्ट्रम', [
        ['8.2.1', 'Radio, Microwave, IR, Visible, UV, X-rays & Gamma Rays Uses', 'रेडियो, सूक्ष्म, अवरक्त, दृश्य, पराबैंगनी, X-किरणें एवं गामा किरणें'],
      ]),
    ],
    9: [
      T('9.1', 'Reflection, Refraction & Total Internal Reflection', 'परावर्तन, अपवर्तन एवं पूर्ण आंतरिक परावर्तन', [
        ['9.1.1', 'Mirror Formula, Snell Law & Apparent Depth', 'दर्पण सूत्र, स्नेल का नियम एवं आभासी गहराई'],
        ['9.1.2', 'Critical Angle, TIR, Optical Fibres & Mirage', 'क्रांतिक कोण, पूर्ण आंतरिक परावर्तन एवं प्रकाशिक तंतु'],
      ]),
      T('9.2', "Spherical Refracting Surface & Lens Maker's Formula", 'गोलीय पृष्ठ पर अपवर्तन एवं लेंस निर्माता सूत्र', [
        ['9.2.1', "Refraction at Spherical Surface & Lens Maker's Formula Derivation", 'गोलीय अपवर्तन सूत्र एवं लेंस निर्माता सूत्र (1/f = (μ−1)(1/R₁−1/R₂))'],
        ['9.2.2', 'Power of Lens (Dioptre) & Combination of Thin Lenses', 'लेंस की क्षमता एवं पतले लेंसों का संयोजन'],
      ]),
      T('9.3', 'Prism Refraction & Optical Instruments', 'प्रिज्म द्वारा अपवर्तन एवं प्रकाशिक यंत्र', [
        ['9.3.1', 'Prism Formula μ = sin[(A+δ_m)/2] / sin(A/2) & Dispersion', 'प्रिज्म सूत्र एवं वर्ण-विक्षेपण'],
        ['9.3.2', 'Compound Microscope & Astronomical Telescope Magnifying Power', 'संयुक्त सूक्ष्मदर्शी एवं खगोलीय दूरदर्शी की आवर्धन क्षमता'],
      ]),
    ],
    10: [
      T('10.1', "Huygens' Principle & Wavefront", 'हाइगेंस का सिद्धांत एवं तरंगाग्र', [
        ['10.1.1', "Proof of Reflection & Refraction Laws Using Huygens' Principle", 'हाइगेंस सिद्धांत से परावर्तन एवं अपवर्तन नियमों की उत्पत्ति'],
      ]),
      T('10.2', 'Coherent Sources & Interference (YDSE)', 'कला-संबद्ध स्रोत एवं व्यतिकरण (यंग का द्वि-स्लिट प्रयोग)', [
        ['10.2.1', 'Constructive/Destructive Conditions & Fringe Width (β = λD/d)', 'संपोषी व विनाशी व्यतिकरण तथा फ्रिंज चौड़ाई (β = λD/d)'],
      ]),
      T('10.3', 'Diffraction & Polarisation of Light', 'प्रकाश का विवर्तन एवं ध्रुवण', [
        ['10.3.1', 'Single Slit Diffraction Central Maximum Width', 'एकल झिरी विवर्तन एवं केंद्रीय उच्चिष्ठ की चौड़ाई'],
        ['10.3.2', "Brewster's Law (μ = tan i_p), Malus's Law & Polaroids", 'ब्रूस्टर का नियम, मैलस का नियम एवं पोलेरॉइड'],
      ]),
    ],
    11: [
      T('11.1', 'Photoelectric Effect & Einstein Equation', 'प्रकाश-विद्युत प्रभाव एवं आइंस्टीन समीकरण', [
        ['11.1.1', 'Work Function, Threshold Frequency & Stopping Potential', 'कार्य-फलन, देहली आवृत्ति एवं निरोधी विभव'],
        ['11.1.2', "Einstein's Photoelectric Equation (K_max = hν − φ₀)", 'आइंस्टीन का प्रकाश-विद्युत समीकरण एवं ग्राफ'],
      ]),
      T('11.2', 'Wave Nature of Matter (de Broglie)', 'द्रव्य की तरंग प्रकृति (डी-ब्रॉगली)', [
        ['11.2.1', 'de Broglie Wavelength (λ = h/p = 12.27/√V Å) & Davisson-Germer', 'डी-ब्रॉगली तरंगदैर्ध्य सूत्र एवं डेविसन-जर्मर प्रयोग'],
      ]),
    ],
    12: [
      T('12.1', 'Alpha-Particle Scattering & Rutherford Model', 'अल्फा-कण प्रकीर्णन एवं रदरफोर्ड मॉडल', [
        ['12.1.1', 'Distance of Closest Approach & Impact Parameter', 'निकटतम पहुँच की दूरी एवं संघट्ट प्राचल'],
      ]),
      T('12.2', "Bohr's Model of Hydrogen Atom & Line Spectra", 'हाइड्रोजन परमाणु का बोर मॉडल एवं रेखीय स्पेक्ट्रम', [
        ['12.2.1', "Bohr's Postulates, Radius (r_n ∝ n²) & Energy (E_n = −13.6/n² eV)", 'बोर के अभिगृहीत, कक्षा त्रिज्या एवं ऊर्जा स्तर'],
        ['12.2.2', 'Lyman, Balmer, Paschen, Brackett & Pfund Spectral Series', 'लाइमन, बामर, पाश्चन, ब्रैकेट एवं फुंड श्रेणियाँ'],
      ]),
    ],
    13: [
      T('13.1', 'Nuclear Size, Mass Defect & Binding Energy', 'नाभिक का आकार, द्रव्यमान क्षति एवं बंधन ऊर्जा', [
        ['13.1.1', 'Nuclear Radius (R = R₀A^(1/3)), Density & Binding Energy Curve', 'नाभिकीय त्रिज्या, घनत्व एवं बंधन ऊर्जा वक्र'],
      ]),
      T('13.2', 'Radioactivity, Decay Law & Nuclear Energy', 'रेडियोधर्मिता, क्षय नियम एवं नाभिकीय ऊर्जा', [
        ['13.2.1', 'Alpha, Beta, Gamma Decay, Half-Life (T_½ = 0.693/λ) & Mean Life', 'अल्फा-बीटा-गामा क्षय, अर्ध-आयु एवं औसत आयु'],
        ['13.2.2', 'Nuclear Fission (Reactor) & Nuclear Fusion (Sun)', 'नाभिकीय विखंडन (रिएक्टर) एवं नाभिकीय संलयन'],
      ]),
    ],
    14: [
      T('14.1', 'Energy Bands & Semiconductors', 'ऊर्जा बैंड एवं अर्धचालक', [
        ['14.1.1', 'Intrinsic vs Extrinsic (p-type & n-type) Semiconductors', 'नैज एवं बाह्य (p-प्रकार व n-प्रकार) अर्धचालक'],
      ]),
      T('14.2', 'p-n Junction Diode & Applications', 'p-n संधि डायोड एवं अनुप्रयोग', [
        ['14.2.1', 'Forward & Reverse Bias I-V Characteristics, Depletion Layer', 'अग्र एवं पश्च अभिनति अभिलाक्षणिक वक्र'],
        ['14.2.2', 'Half-Wave & Full-Wave Rectifier, Zener Diode, LED & Solar Cell', 'अर्ध-तरंग व पूर्ण-तरंग दिष्टकारी, जेनर डायोड, LED एवं सौर सेल'],
      ]),
      T('14.3', 'Digital Electronics & Logic Gates', 'डिजिटल इलेक्ट्रॉनिकी एवं लॉजिक गेट्स', [
        ['14.3.1', 'OR, AND, NOT, NAND & NOR Gates (Symbols & Truth Tables)', 'OR, AND, NOT, NAND एवं NOR गेट (प्रतीक व सत्यता सारणी)'],
      ]),
    ],
    15: [
      T('15.1', 'Elements of Communication System & Bandwidth', 'संचार व्यवस्था के तत्व एवं बैंडचौड़ाई', [
        ['15.1.1', 'Transmitter, Channel, Receiver, Transducer & Signal Bandwidth', 'प्रेषी, चैनल, अभिग्राही एवं सिग्नल बैंडचौड़ाई'],
      ]),
      T('15.2', 'Propagation of EM Waves & Antenna Range', 'विद्युतचुंबकीय तरंगों का संचरण एवं एंटीना परास', [
        ['15.2.1', 'Ground Wave, Sky Wave & Space Wave (d = √(2Rh))', 'भू-तरंग, व्योम तरंग एवं आकाश तरंग (d = √(2Rh))'],
      ]),
      T('15.3', 'Modulation & Amplitude Modulation (AM)', 'मॉडुलन एवं आयाम मॉडुलन (AM)', [
        ['15.3.1', 'Need for Modulation, AM Modulation Index (μ = A_m/A_c) & Sidebands', 'मॉडुलन की आवश्यकता, मॉडुलन सूचकांक एवं साइडबैंड'],
      ]),
    ],
  },

  chemistry: {
    1: [
      T('1.1', 'Crystalline vs Amorphous Solids & Classification', 'क्रिस्टलीय व अक्रिस्टलीय ठोस एवं वर्गीकरण', [
        ['1.1.1', 'Anisotropy, Molecular, Ionic, Metallic & Covalent Solids', 'विषमदैशिकता एवं क्रिस्टलीय ठोसों के चार प्रकार'],
      ]),
      T('1.2', 'Unit Cells, Packing Efficiency & Density', 'एकक कोष्ठिका, संकुलन क्षमता एवं घनत्व', [
        ['1.2.1', 'SCC (52.4%), BCC (68%), FCC/CCP (74%) & Coordination Number', 'SCC, BCC, FCC संकुलन दक्षता एवं समन्वय संख्या'],
        ['1.2.2', 'Density Formula (d = ZM / a³N_A) & Tetrahedral/Octahedral Voids', 'घनत्व सूत्र एवं चतुष्फलकीय/अष्टफलकीय रिक्तियाँ'],
      ]),
      T('1.3', 'Imperfections in Solids & Magnetic Properties', 'ठोसों में अपूर्णताएँ (दोष) एवं चुंबकीय गुण', [
        ['1.3.1', 'Schottky Defect vs Frenkel Defect & F-Centres', 'शॉट्की दोष, फ्रेंकेल दोष एवं F-केंद्र'],
        ['1.3.2', 'n-type/p-type Semiconductors, Ferromagnetism & Ferrimagnetism', 'अर्धचालक डोपिंग एवं चुंबकीय गुण'],
      ]),
    ],
    2: [
      T('2.1', "Concentration Terms & Henry's Law", 'सांद्रता पद एवं हेनरी का नियम', [
        ['2.1.1', 'Molarity (M), Molality (m), Mole Fraction (x) & Normality', 'मोलरता, मोललता, मोल-अंश एवं नॉर्मलता'],
        ['2.1.2', "Henry's Law (p = K_H x) & Applications (Scuba Divers, Anoxia)", 'हेनरी का नियम एवं अनुप्रयोग'],
      ]),
      T('2.2', "Raoult's Law, Ideal & Non-Ideal Solutions", 'राउल्ट का नियम, आदर्श एवं अनादर्श विलयन', [
        ['2.2.1', 'Positive & Negative Deviations & Azeotropes', 'धनात्मक व ऋणात्मक विचलन एवं स्थिरक्वाथी मिश्रण'],
      ]),
      T('2.3', "Colligative Properties & van't Hoff Factor", 'अणुसंख्य गुणधर्म एवं वांट-हॉफ गुणांक', [
        ['2.3.1', 'RLVP, Elevation in Boiling Point (ΔT_b) & Depression in Freezing Point (ΔT_f)', 'वाष्पदाब अवनमन, क्वथनांक उन्नयन एवं हिमांक अवनमन'],
        ['2.3.2', "Osmotic Pressure (π = CRT), Reverse Osmosis & van't Hoff Factor (i)", 'परासरण दाब, प्रतिलोम परासरण एवं वांट-हॉफ गुणांक (i)'],
      ]),
    ],
    3: [
      T('3.1', 'Galvanic Cells & Nernst Equation', 'गैल्वैनी सेल एवं नेर्न्स्ट समीकरण', [
        ['3.1.1', 'Daniell Cell, SHE, Electrode Potential & Cell EMF', 'डेनियल सेल, मानक हाइड्रोजन इलेक्ट्रोड (SHE) एवं EMF'],
        ['3.1.2', 'Nernst Equation, Equilibrium Constant (K_c) & ΔG° = −nFE°', 'नेर्न्स्ट समीकरण, साम्य स्थिरांक एवं गिब्स ऊर्जा'],
      ]),
      T('3.2', "Conductance & Kohlrausch's Law", 'चालकता एवं कोलराउश का नियम', [
        ['3.2.1', 'Molar Conductivity (Λ_m), Dilution Effect & Kohlrausch Law', 'मोलर चालकता, तनुता का प्रभाव एवं कोलराउश नियम'],
      ]),
      T('3.3', "Electrolysis, Faraday's Laws, Batteries & Corrosion", 'वैद्युत अपघटन, फैराडे के नियम, बैटरियाँ एवं संक्षारण', [
        ['3.3.1', "Faraday's First & Second Laws of Electrolysis (W = ZIt)", 'फैराडे के वैद्युत अपघटन के प्रथम व द्वितीय नियम'],
        ['3.3.2', 'Lead Storage Battery, H₂-O₂ Fuel Cell & Rusting Mechanism', 'सीसा संचायक बैटरी, ईंधन सेल एवं संक्षारण'],
      ]),
    ],
    4: [
      T('4.1', 'Rate of Reaction, Order & Molecularity', 'अभिक्रिया का वेग, कोटि एवं आण्विकता', [
        ['4.1.1', 'Rate Law, Units of Rate Constant k & Order vs Molecularity', 'वेग नियम, k के मात्रक एवं कोटि बनाम आण्विकता'],
      ]),
      T('4.2', 'Integrated Rate Equations & Half-Life', 'समाकलित वेग समीकरण एवं अर्ध-आयु', [
        ['4.2.1', 'Zero Order (t_½ = [R]₀/2k) & First Order (t_½ = 0.693/k)', 'शून्य कोटि एवं प्रथम कोटि अभिक्रिया व्युत्पत्ति व अर्ध-आयु'],
        ['4.2.2', 'Pseudo First Order Reactions (Hydrolysis of Ester/Cane Sugar)', 'छद्म प्रथम कोटि अभिक्रियाएँ'],
      ]),
      T('4.3', 'Arrhenius Equation & Collision Theory', 'आर्हीनियस समीकरण एवं संघट्ट सिद्धांत', [
        ['4.3.1', 'Activation Energy (E_a), Catalyst Effect & Temperature Coefficient', 'सक्रियण ऊर्जा, उत्प्रेरक प्रभाव एवं ताप गुणांक'],
      ]),
    ],
    5: [
      T('5.1', 'Adsorption & Catalysis', 'अधिशोषण एवं उत्प्रेरण', [
        ['5.1.1', 'Physisorption vs Chemisorption & Freundlich Isotherm', 'भौतिक बनाम रासायनिक अधिशोषण एवं फ्रॉयंडलिक समतापी'],
        ['5.1.2', 'Homogeneous, Heterogeneous, Zeolite & Enzyme Catalysis', 'समांगी, विषमांगी एवं एंजाइम उत्प्रेरण'],
      ]),
      T('5.2', 'Colloids & Emulsions', 'कोलॉइड एवं पायस', [
        ['5.2.1', 'Lyophilic vs Lyophobic, Micelles (CMC) & Peptisation', 'द्रवरागी बनाम द्रवविरागी, मिसेल एवं पेप्टीकरण'],
        ['5.2.2', 'Tyndall Effect, Brownian Motion, Electrophoresis & Hardy-Schulze Rule', 'टिंडल प्रभाव, ब्राउनी गति, वैद्युत कण संचलन एवं हार्डी-शुल्जे नियम'],
      ]),
    ],
    6: [
      T('6.1', 'Occurrence of Metals & Concentration of Ores', 'धातुओं की उपलब्धता एवं अयस्कों का सांद्रण', [
        ['6.1.1', 'Important Ores (Haematite, Bauxite, Copper Pyrites, Calamine)', 'प्रमुख अयस्क (हेमेटाइट, बॉक्साइट, कॉपर पाइराइट्स, कैलेमाइन)'],
        ['6.1.2', 'Froth Floatation, Magnetic Separation & Leaching (Bayer Process)', 'फेन प्लवन, चुंबकीय पृथक्करण एवं निक्षालन'],
      ]),
      T('6.2', 'Extraction, Ellingham Diagram & Refining', 'धातु निष्कर्षण, एलिंघम आरेख एवं शोधन', [
        ['6.2.1', 'Calcination vs Roasting, Blast Furnace (Fe) & Hall-Heroult (Al)', 'निस्तापन बनाम भर्जन, वात्या भट्टी (लोहा) एवं हॉल-हेरॉल्ट (एल्युमिनियम)'],
        ['6.2.2', 'Zone Refining, Mond Process (Ni), van Arkel & Electrolytic Refining', 'मंडल परिष्करण, मॉन्ड प्रक्रम, वान आर्केल एवं वैद्युत शोधन'],
      ]),
    ],
    7: [
      T('7.1', 'Group 15 Elements (Nitrogen Family)', 'वर्ग 15 के तत्व (नाइट्रोजन परिवार)', [
        ['7.1.1', 'Haber Process (NH₃), Ostwald Process (HNO₃) & Oxoacids of P', 'हैबर प्रक्रम (NH₃), ओस्टवाल्ड प्रक्रम (HNO₃) एवं फॉस्फोरस के ऑक्सोअम्ल'],
      ]),
      T('7.2', 'Group 16 Elements (Oxygen Family)', 'वर्ग 16 के तत्व (ऑक्सीजन परिवार)', [
        ['7.2.1', 'Ozone, Contact Process (H₂SO₄) & Oxoacids of Sulphur', 'ओजोन, संपर्क प्रक्रम (H₂SO₄) एवं सल्फर के ऑक्सोअम्ल'],
      ]),
      T('7.3', 'Group 17 (Halogens) & Group 18 (Noble Gases)', 'वर्ग 17 (हैलोजन) एवं वर्ग 18 (उत्कृष्ट गैसें)', [
        ['7.3.1', 'Interhalogen Compounds, Cl₂ Preparation & Bleaching Action', 'अंतरहैलोजन यौगिक, क्लोरीन एवं विरंजन गुण'],
        ['7.3.2', 'Xenon Fluorides (XeF₂, XeF₄, XeF₆) Structures & Hybridisation', 'जीनॉन फ्लोराइड की संरचना एवं संकरण'],
      ]),
    ],
    8: [
      T('8.1', 'Transition Elements (d-Block Properties)', 'संक्रमण तत्व (d-ब्लॉक के गुण)', [
        ['8.1.1', 'Variable Oxidation States, Colour, Magnetic Moment (√n(n+2) BM) & Alloys', 'परिवर्ती ऑक्सीकरण अवस्था, रंग, चुंबकीय आघूर्ण एवं उत्प्रेरक गुण'],
        ['8.1.2', 'Preparation & Oxidising Action of K₂Cr₂O₇ and KMnO₄', 'K₂Cr₂O₇ एवं KMnO₄ का विरचन तथा ऑक्सीकारक गुण'],
      ]),
      T('8.2', 'Inner Transition Elements (f-Block)', 'अंतःसंक्रमण तत्व (f-ब्लॉक)', [
        ['8.2.1', 'Lanthanoid Contraction: Cause & Consequences vs Actinoids', 'लैंथेनॉयड आकुंचन के कारण व परिणाम तथा ऐक्टिनॉयड से तुलना'],
      ]),
    ],
    9: [
      T('9.1', "Werner's Theory, Ligands & IUPAC Nomenclature", 'वर्नर सिद्धांत, लिगैंड एवं IUPAC नामकरण', [
        ['9.1.1', 'Double Salt vs Complex, Denticity, Chelate & Ambidentate Ligands', 'द्विक लवण बनाम संकुल, किलेट व उभयदंती लिगैंड'],
        ['9.1.2', 'IUPAC Naming & Oxidation State Calculation of Complexes', 'उपसहसंयोजन यौगिकों का IUPAC नामकरण'],
      ]),
      T('9.2', 'Isomerism & Bonding Theories (VBT & CFT)', 'समावयवता एवं आबंधन सिद्धांत (VBT व CFT)', [
        ['9.2.1', 'Geometrical, Optical, Linkage & Ionisation Isomerism', 'ज्यामितीय, प्रकाशिक, बंधनी एवं आयनन समावयवता'],
        ['9.2.2', 'Valence Bond Theory (d²sp³ vs sp³d²) & Crystal Field Splitting (Δ_o)', 'संयोजकता आबंध सिद्धांत (VBT) एवं क्रिस्टल क्षेत्र सिद्धांत (CFT)'],
      ]),
    ],
    10: [
      T('10.1', 'Classification, Nomenclature & Preparation', 'वर्गीकरण, नामकरण एवं विरचन विधियाँ', [
        ['10.1.1', 'Finkelstein, Swarts, Sandmeyer & Free Radical Halogenation', 'फिंकेल्स्टाइन, स्वार्ट्स एवं सैंडमेयर अभिक्रियाएँ'],
      ]),
      T('10.2', 'Nucleophilic Substitution (SN1 vs SN2) & Elimination', 'नाभिकरागी प्रतिस्थापन (SN1 बनाम SN2) एवं विलोपन', [
        ['10.2.1', 'SN1 vs SN2 Mechanism, Chirality, Optical Activity & Racemisation', 'SN1 बनाम SN2 क्रियाविधि, किरैलता एवं रेसिमीकरण'],
        ['10.2.2', 'Wurtz, Wurtz-Fittig, Fittig & Friedel-Crafts Reactions', 'वुर्ट्ज़, वुर्ट्ज़-फिटिग, फिटिग एवं फ्रीडल-क्राफ्ट्स अभिक्रियाएँ'],
      ]),
      T('10.3', 'Polyhalogen Compounds', 'पॉलीहैलोजन यौगिक', [
        ['10.3.1', 'Chloroform (Phosgene), Iodoform, Freons & DDT', 'क्लोरोफॉर्म, आयोडोफॉर्म, फ्रीऑन एवं DDT'],
      ]),
    ],
    11: [
      T('11.1', 'Alcohols: Preparation, Lucas Test & Reactions', 'ऐल्कोहॉल: विरचन, ल्यूकास परीक्षण एवं अभिक्रियाएँ', [
        ['11.1.1', 'Hydroboration-Oxidation, Grignard Reagent & 1°/2°/3° Lucas Test', 'ग्रिग्नार्ड अभिकर्मक एवं 1°/2°/3° ल्यूकास व विक्टर मेयर परीक्षण'],
        ['11.1.2', 'Dehydration of Alcohols to Alkenes/Ethers & Esterification', 'निर्जलीकरण एवं एस्टरीकरण क्रियाविधि'],
      ]),
      T('11.2', 'Phenols & Named Reactions', 'फीनॉल एवं प्रमुख नाम अभिक्रियाएँ', [
        ['11.2.1', 'Acidity of Phenol, Cumene Process & Electrophilic Substitution', 'फीनॉल की अम्लीयता, क्यूमीन प्रक्रम एवं इलेक्ट्रॉनरागी प्रतिस्थापन'],
        ['11.2.2', "Kolbe's Reaction & Reimer-Tiemann Reaction", 'कोल्बे अभिक्रिया एवं राइमर-टीमान अभिक्रिया'],
      ]),
      T('11.3', 'Ethers', 'ईथर', [
        ['11.3.1', 'Williamson Synthesis & Reaction with HI (Zeisel Cleavage)', 'विलियमसन संश्लेषण एवं HI के साथ अभिक्रिया'],
      ]),
    ],
    12: [
      T('12.1', 'Aldehydes & Ketones: Preparation & Distinction Tests', 'ऐल्डिहाइड व कीटोन: विरचन एवं विभेद परीक्षण', [
        ['12.1.1', 'Rosenmund, Stephen, Etard & Gattermann-Koch Reactions', 'रोज़ेनमुंड, स्टीफन, इटार्ड एवं गाटरमान-कॉख अभिक्रियाएँ'],
        ['12.1.2', "Tollens' Reagent, Fehling's Solution & Haloform/Iodoform Test", 'टॉलेन अभिकर्मक, फेलिंग विलयन एवं आयोडोफॉर्म परीक्षण'],
      ]),
      T('12.2', 'Named Condensation & Reduction Reactions', 'संघनन एवं अपचयन नाम अभिक्रियाएँ', [
        ['12.2.1', 'Aldol Condensation, Cross-Aldol & Cannizzaro Reaction', 'ऐल्डॉल संघनन एवं कैनिज़ारो अभिक्रिया'],
        ['12.2.2', 'Clemmensen & Wolff-Kishner Reductions', 'क्लेमेंसन एवं वोल्फ-किश्नर अपचयन'],
      ]),
      T('12.3', 'Carboxylic Acids', 'कार्बोक्सिलिक अम्ल', [
        ['12.3.1', 'Acidic Strength (Substituent Effect) & Hell-Volhard-Zelinsky (HVZ)', 'अम्लीय प्रबलता एवं हेल-वोल्हार्ड-ज़ेलिंस्की (HVZ) अभिक्रिया'],
      ]),
    ],
    13: [
      T('13.1', 'Amines: Preparation & Basicity', 'ऐमीन: विरचन एवं क्षारकता', [
        ['13.1.1', 'Gabriel Phthalimide Synthesis & Hoffmann Bromamide Degradation', 'गैब्रियल थैलिमाइड एवं हॉफमान ब्रोमामाइड निम्नीकरण'],
        ['13.1.2', 'Basicity Order of 1°/2°/3° Amines in Gas & Aqueous Phase', 'गैसीय एवं जलीय अवस्था में 1°/2°/3° ऐमीन की क्षारकता क्रम'],
      ]),
      T('13.2', 'Identification Tests & Diazonium Salts', 'पहचान परीक्षण एवं डाइऐज़ोनियम लवण', [
        ['13.2.1', 'Carbylamine Reaction & Hinsberg Reagent (1°/2°/3° Distinction)', 'कार्बिलऐमीन अभिक्रिया एवं हिन्सबर्ग परीक्षण'],
        ['13.2.2', 'Diazotisation, Sandmeyer, Gattermann & Azo Dye Coupling', 'डाइऐज़ोटीकरण, सैंडमेयर एवं युग्मन अभिक्रिया'],
      ]),
    ],
    14: [
      T('14.1', 'Carbohydrates', 'कार्बोहाइड्रेट', [
        ['14.1.1', 'Glucose Open & Haworth Structures, Reducing vs Non-Reducing Sugars', 'ग्लूकोज़ संरचना, अपचायी व अनपचायी शर्कराएँ'],
        ['14.1.2', 'Sucrose (Invert Sugar), Maltose, Lactose, Starch & Cellulose', 'सुक्रोज़, माल्टोज़, लैक्टोज़, स्टार्च एवं सेल्युलोज़'],
      ]),
      T('14.2', 'Proteins, Enzymes & Vitamins', 'प्रोटीन, एंजाइम एवं विटामिन', [
        ['14.2.1', 'Zwitterion, Peptide Bond, Fibrous vs Globular & Denaturation', 'ज्विटरआयन, पेप्टाइड आबंध एवं प्रोटीन का विकृतीकरण'],
        ['14.2.2', 'Water-Soluble (B, C) & Fat-Soluble (A, D, E, K) Vitamins & Deficiencies', 'विटामिन (A, B, C, D, E, K) के स्रोत एवं कमी के रोग'],
      ]),
      T('14.3', 'Nucleic Acids (DNA & RNA)', 'न्यूक्लिक अम्ल (DNA एवं RNA)', [
        ['14.3.1', 'Nucleosides, Nucleotides, Nitrogenous Bases & DNA vs RNA', 'न्यूक्लियोसाइड, न्यूक्लियोटाइड एवं DNA बनाम RNA'],
      ]),
    ],
    15: [
      T('15.1', 'Classification & Types of Polymerisation', 'बहुलकों का वर्गीकरण एवं बहुलकन के प्रकार', [
        ['15.1.1', 'Addition vs Condensation, Thermoplastics vs Thermosetting', 'योगात्मक बनाम संघनन एवं तापसुघट्य बनाम तापदृढ़ बहुलक'],
      ]),
      T('15.2', 'Important Commercial & Biodegradable Polymers', 'प्रमुख व्यावसायिक एवं जैवनिम्नीकरणीय बहुलक', [
        ['15.2.1', 'Nylon-6,6, Nylon-6, Terylene (Dacron), Bakelite, Teflon & PVC', 'नायलॉन-6,6, नायलॉन-6, टेरीलीन, बैकेलाइट, टेफ्लॉन एवं PVC'],
        ['15.2.2', 'Natural Rubber (Vulcanisation), Buna-S, Buna-N, Neoprene & PHBV', 'प्राकृतिक रबड़ का वल्कनीकरण, ब्यूना-S, निओप्रीन एवं PHBV'],
      ]),
    ],
    16: [
      T('16.1', 'Drugs & Therapeutic Action', 'औषधियाँ एवं चिकित्सीय प्रभाव', [
        ['16.1.1', 'Antacids, Antihistamines, Tranquilizers & Analgesics (Aspirin, Paracetamol)', 'प्रतिअम्ल, प्रशांतक एवं पीड़ाहारी (एस्पिरिन, पैरासिटामोल)'],
        ['16.1.2', 'Antimicrobials, Antibiotics (Broad/Narrow), Antiseptics (Dettol) & Disinfectants', 'प्रतिजैविक, पूतिरोधी (डेटॉल) एवं विसंक्रामी'],
      ]),
      T('16.2', 'Chemicals in Food & Cleansing Agents', 'भोजन में रसायन एवं शोधन अभिकर्मक', [
        ['16.2.1', 'Artificial Sweeteners (Saccharin, Aspartame, Sucralose) & Preservatives', 'कृत्रिम मधुरक (सैकरीन, एस्पार्टेम) एवं खाद्य परिरक्षक'],
        ['16.2.2', 'Soaps vs Synthetic Detergents (Anionic, Cationic, Non-ionic)', 'साबुन बनाम संश्लेषित अपमार्जक'],
      ]),
    ],
  },

  mathematics: {
    1: [
      T('1.1', 'Types of Relations', 'संबंधों के प्रकार', [
        ['1.1.1', 'Reflexive, Symmetric, Transitive & Equivalence Relations', 'स्वतुल्य, सममित, संक्रामक एवं तुल्यता संबंध'],
      ]),
      T('1.2', 'Types of Functions, Composition & Invertibility', 'फलनों के प्रकार, संयोजन एवं व्युत्क्रमणीयता', [
        ['1.2.1', 'One-One (Injective), Onto (Surjective) & Bijective Proofs', 'एकैकी, आच्छादक एवं एकैकी-आच्छादी सिद्ध करना'],
        ['1.2.2', 'Composition (f∘g, g∘f), Inverse Function & Binary Operations', 'फलनों का संयोजन, व्युत्क्रम फलन एवं द्विआधारी संक्रियाएँ'],
      ]),
    ],
    2: [
      T('2.1', 'Basic Concepts & Principal Value Branches', 'आधारभूत संकल्पनाएँ एवं मुख्य मान शाखाएँ', [
        ['2.1.1', 'Domain, Range & Principal Values of sin⁻¹, cos⁻¹, tan⁻¹', 'प्रांत, परिसर एवं मुख्य मान ज्ञात करना'],
      ]),
      T('2.2', 'Properties of Inverse Trigonometric Functions', 'प्रतिलोम त्रिकोणमितीय फलनों के गुणधर्म', [
        ['2.2.1', 'tan⁻¹x + tan⁻¹y, 2tan⁻¹x Identities & Simplification Proofs', 'tan⁻¹x + tan⁻¹y, 2tan⁻¹x सर्वसमिकाएँ एवं सरलीकरण'],
      ]),
    ],
    3: [
      T('3.1', 'Matrix Types & Operations', 'आव्यूह के प्रकार एवं संक्रियाएँ', [
        ['3.1.1', 'Order, Addition, Scalar & Matrix Multiplication (AB ≠ BA)', 'कोटि, योग एवं आव्यूह गुणन'],
      ]),
      T('3.2', 'Transpose, Symmetric, Skew-Symmetric & Inverse', 'परिवर्त, सममित, विषम-सममित एवं व्युत्क्रम आव्यूह', [
        ['3.2.1', 'Expressing Matrix as Sum of Symmetric & Skew-Symmetric', 'सममित व विषम-सममित आव्यूह के योग के रूप में निरूपण'],
        ['3.2.2', 'Elementary Row Operations & Invertible Matrices', 'प्रारंभिक पंक्ति रूपांतरण द्वारा A⁻¹ ज्ञात करना'],
      ]),
    ],
    4: [
      T('4.1', 'Determinants, Properties & Area of Triangle', 'सारणिक, गुणधर्म एवं त्रिभुज का क्षेत्रफल', [
        ['4.1.1', '2×2 and 3×3 Expansion, Row/Column Properties & Collinearity', 'सारणिक विस्तार, गुणधर्म एवं संरेखता शर्त'],
      ]),
      T('4.2', 'Minors, Cofactors, Adjoint & Matrix Method', 'उपसारणिक, सहखंड, सहखंडज एवं आव्यूह विधि', [
        ['4.2.1', 'A(adj A) = |A|I, Inverse Formula A⁻¹ = adj(A)/|A|', 'सहखंडज एवं व्युत्क्रम सूत्र (A⁻¹ = adj A / |A|)'],
        ['4.2.2', 'Solving System of Linear Equations (AX = B) (5M Guaranteed)', 'रैखिक समीकरण निकाय (AX = B) का आव्यूह विधि से हल'],
      ]),
    ],
    5: [
      T('5.1', 'Continuity & Differentiability', 'सांतत्य एवं अवकलनीयता', [
        ['5.1.1', 'LHL = RHL = f(a) Continuity & Finding Unknown k', 'सांतत्य जाँच एवं अज्ञात k का मान ज्ञात करना'],
      ]),
      T('5.2', 'Chain Rule, Implicit, Inverse Trig & Logarithmic Differentiation', 'श्रृंखला नियम, अस्पष्ट एवं लघुगणकीय अवकलन', [
        ['5.2.1', 'Implicit Functions, Parametric Forms & Logarithmic (u^v)', 'अस्पष्ट, प्राचलिक एवं लघुगणकीय अवकलन'],
        ['5.2.2', 'Second Order Derivatives & Rolle’s / Mean Value Theorem', 'द्वितीय कोटि अवकलज, रोले व माध्यमान प्रमेय'],
      ]),
    ],
    6: [
      T('6.1', 'Rate of Change & Increasing/Decreasing Functions', 'राशियों के परिवर्तन की दर एवं वर्धमान/ह्रासमान फलन', [
        ['6.1.1', 'Rate of Change Word Problems & Intervals of Monotonicity', 'परिवर्तन दर एवं वर्धमान/ह्रासमान अंतराल'],
      ]),
      T('6.2', 'Tangents, Normals & Maxima-Minima', 'स्पर्श रेखा, अभिलंब एवं उच्चतम-निम्नतम', [
        ['6.2.1', 'Equations of Tangent & Normal, Approximations', 'स्पर्श रेखा व अभिलंब के समीकरण एवं सन्निकटन'],
        ['6.2.2', 'First & Second Derivative Tests, Local & Absolute Maxima/Minima', 'द्वितीय अवकलज परीक्षण एवं अनुप्रयोग समस्याएँ'],
      ]),
    ],
    7: [
      T('7.1', 'Indefinite Integrals & Methods of Integration', 'अनिश्चित समाकलन एवं समाकलन की विधियाँ', [
        ['7.1.1', 'Standard Formulas, Substitution & Trigonometric Identities', 'मानक सूत्र एवं प्रतिस्थापन द्वारा समाकलन'],
        ['7.1.2', 'Partial Fractions, Integration by Parts (ILATE) & Special Forms', 'आंशिक भिन्न एवं खंडशः समाकलन (ILATE)'],
      ]),
      T('7.2', 'Definite Integrals & Properties (P₀–P₇)', 'निश्चित समाकलन एवं गुणधर्म (P₀–P₇)', [
        ['7.2.1', 'Fundamental Theorem, King Property ∫f(a−x)dx & Even/Odd Rules', 'निश्चित समाकलन के गुणधर्म (सम/विषम फलन, 0 से π/2)'],
      ]),
    ],
    8: [
      T('8.1', 'Area Under Simple Curves', 'साधारण वक्रों के अंतर्गत क्षेत्रफल', [
        ['8.1.1', 'Area of Circle, Ellipse (πab), Parabola & Line', 'वृत्त, दीर्घवृत्त (πab) एवं परवलय से घिरा क्षेत्रफल'],
      ]),
      T('8.2', 'Area Between Two Curves', 'दो वक्रों के मध्यवर्ती क्षेत्र का क्षेत्रफल', [
        ['8.2.1', 'Intersection Points & Area Bounded by Two Parabolas / Lines', 'दो परवलयों या वक्र-रेखा के बीच का क्षेत्रफल'],
      ]),
    ],
    9: [
      T('9.1', 'Order, Degree & Formation of Differential Equations', 'अवकल समीकरण की कोटि, घात एवं निर्माण', [
        ['9.1.1', 'Finding Order & Degree (BSEB Guaranteed MCQ)', 'कोटि एवं घात ज्ञात करना'],
      ]),
      T('9.2', 'Methods of Solving First Order DE', 'प्रथम कोटि अवकल समीकरण हल करने की विधियाँ', [
        ['9.2.1', 'Variable Separable & Homogeneous Differential Equations', 'चर पृथक्करणीय एवं समघातीय अवकल समीकरण'],
        ['9.2.2', 'Linear Differential Equation (dy/dx + Py = Q) & Integrating Factor', 'रैखिक अवकल समीकरण एवं समाकलन गुणांक (I.F. = e^∫Pdx)'],
      ]),
    ],
    10: [
      T('10.1', 'Types of Vectors, Direction Cosines & Section Formula', 'सदिशों के प्रकार, दिक-कोसाइन एवं विभाजन सूत्र', [
        ['10.1.1', 'Unit Vector, Direction Ratios/Cosines (l²+m²+n²=1) & Collinearity', 'मात्रक सदिश एवं दिक-कोसाइन'],
      ]),
      T('10.2', 'Dot Product & Cross Product', 'अदिश गुणनफल एवं सदिश गुणनफल', [
        ['10.2.1', 'Scalar Product (a·b = |a||b|cosθ), Projection & Perpendicularity', 'अदिश गुणन, प्रक्षेप एवं लंबवत शर्त'],
        ['10.2.2', 'Vector Product (a×b), Area of Parallelogram & Triangle', 'सदिश गुणन, समानांतर चतुर्भुज एवं त्रिभुज का क्षेत्रफल'],
      ]),
    ],
    11: [
      T('11.1', 'Direction Cosines & Equation of a Line in Space', 'दिक-कोसाइन एवं अंतरिक्ष में रेखा का समीकरण', [
        ['11.1.1', 'Vector & Cartesian Equations of a Line, Angle Between Two Lines', 'रेखा का सदिश व कार्तीय समीकरण एवं दो रेखाओं के बीच कोण'],
        ['11.1.2', 'Shortest Distance Between Two Skew & Parallel Lines (5M VVI)', 'दो विषमतलीय रेखाओं के बीच न्यूनतम दूरी'],
      ]),
      T('11.2', 'Equation of a Plane & Distance Formula', 'समतल का समीकरण एवं दूरी सूत्र', [
        ['11.2.1', 'Normal Form, Intercept Form, Coplanarity & Point-to-Plane Distance', 'अभिलंब रूप, अंतःखंड रूप एवं बिंदु से समतल की दूरी'],
      ]),
    ],
    12: [
      T('12.1', 'Linear Programming Problem (LPP) Formulation', 'रैखिक प्रोग्रामन समस्या का सूत्रीकरण', [
        ['12.1.1', 'Objective Function (Z = ax + by), Constraints & Non-negativity', 'उद्देश्य फलन, व्यवरोध एवं ऋणेतर शर्तें'],
      ]),
      T('12.2', 'Graphical Solution (Corner Point Method)', 'आलेखीय हल (कोणीय बिंदु विधि)', [
        ['12.2.1', 'Feasible Region (Bounded/Unbounded) & Maximise/Minimise Z (5M)', 'सुसंगत क्षेत्र एवं कोणीय बिंदुओं पर अधिकतम/न्यूनतम मान'],
      ]),
    ],
    13: [
      T('13.1', 'Conditional Probability & Independent Events', 'सप्रतिबंध प्रायिकता एवं स्वतंत्र घटनाएँ', [
        ['13.1.1', 'P(E|F) = P(E∩F)/P(F), Multiplication Theorem & Independence', 'सप्रतिबंध प्रायिकता, गुणन नियम एवं स्वतंत्र घटनाएँ'],
      ]),
      T('13.2', "Total Probability, Bayes' Theorem & Random Variables", 'संपूर्ण प्रायिकता, बेज़ प्रमेय एवं यादृच्छिक चर', [
        ['13.2.1', "Bayes' Theorem Word Problems (5M Guaranteed)", 'बेज़ प्रमेय के अनुप्रयोग (5M VVI)'],
        ['13.2.2', 'Probability Distribution, Mean, Variance & Binomial Distribution', 'प्रायिकता बंटन, माध्य, प्रसरण एवं द्विपद बंटन'],
      ]),
    ],
  },

  hindi: {
    1: [
      T('1.1', 'Baatcheet (Balkrishna Bhatt) & Usne Kaha Tha (Guleri)', 'बातचीत (बालकृष्ण भट्ट) एवं उसने कहा था (गुलेरी)', [
        ['1.1.1', 'Baatcheet — Art of Conversation & Essay Summary', 'बातचीत — वाक्शक्ति एवं निबंध सारांश'],
        ['1.1.2', 'Usne Kaha Tha — Lahna Singh Character & War Story', 'उसने कहा था — लहना सिंह चरित्र-चित्रण एवं कथावस्तु'],
      ]),
      T('1.2', 'Sampoorna Kranti (JP) & Ardhanarishwar (Dinkar)', 'संपूर्ण क्रांति (जयप्रकाश नारायण) एवं अर्धनारीश्वर (दिनकर)', [
        ['1.2.1', 'Sampoorna Kranti — 5 June 1974 Patna Speech', 'संपूर्ण क्रांति — 5 जून 1974 गांधी मैदान भाषण'],
        ['1.2.2', 'Ardhanarishwar — Gender Equality & Concept', 'अर्धनारीश्वर — नर-नारी समानता एवं विचार'],
      ]),
      T('1.3', 'Roz (Agyeya) & Ek Lekh Aur Ek Patra (Bhagat Singh)', 'रोज़ (अज्ञेय) एवं एक लेख और एक पत्र (भगत सिंह)', [
        ['1.3.1', 'Roz — Malti, Gangrene & Monotonous Life', 'रोज़ — मालती, गैंग्रीन एवं कहानी का मर्म'],
        ['1.3.2', 'Ek Lekh Aur Ek Patra — Students & Politics, Letter to Sukhdev', 'एक लेख और एक पत्र — विद्यार्थी व राजनीति, सुखदेव को पत्र'],
      ]),
    ],
    2: [
      T('2.1', 'O Sadanira (Jagdish Chandra Mathur) & Sipahi Ki Maa (Mohan Rakesh)', 'ओ सदानीरा (जगदीशचंद्र माथुर) एवं सिपाही की माँ (मोहन राकेश)', [
        ['2.1.1', 'O Sadanira — Gandak River, Champaran & Gandhi', 'ओ सदानीरा — गंडक नदी, चंपारण एवं गांधीजी'],
        ['2.1.2', 'Sipahi Ki Maa — Bisni, Manak & Ekanki', 'सिपाही की माँ — बिसनी, मानक एवं एकांकी सारांश'],
      ]),
      T('2.2', 'Prageet Aur Samaj, Joothan & Hanste Hue Mera Akelapan', 'प्रगीत और समाज, जूठन एवं हँसते हुए मेरा अकेलापन', [
        ['2.2.1', 'Prageet Aur Samaj (Namvar Singh) & Joothan (Omprakash Valmiki)', 'प्रगीत और समाज एवं जूठन आत्मकथा'],
        ['2.2.2', 'Hanste Hue Mera Akelapan (Malyaj) Diary Literature', 'हँसते हुए मेरा अकेलापन (मलयज) डायरी साहित्य'],
      ]),
      T('2.3', 'Tirichh (Uday Prakash) & Shiksha (J. Krishnamurti)', 'तिरिछ (उदय प्रकाश) एवं शिक्षा (जे. कृष्णमूर्ति)', [
        ['2.3.1', 'Tirichh — Symbolism & Father Character', 'तिरिछ — प्रतीकात्मक कथा एवं पिताजी'],
        ['2.3.2', 'Shiksha — True Purpose of Fearless Education', 'शिक्षा — भयमुक्त शिक्षा का वास्तविक उद्देश्य'],
      ]),
    ],
    3: [
      T('3.1', 'Kadbak (Malik Muhammad Jayasi) & Surdas Ke Pad', 'कड़बक (मलिक मुहम्मद जायसी) एवं सूरदास के पद', [
        ['3.1.1', 'Kadbak — Padmavat Love Philosophy & Qualities over Looks', 'कड़बक — गुण की महत्ता एवं पद्मावत संदेश'],
        ['3.1.2', 'Surdas Ke Pad — Vatsalya Ras & Krishna Awakening', 'सूरदास के पद — वात्सल्य रस एवं बाल-कृष्ण वर्णन'],
      ]),
      T('3.2', 'Tulsidas Ke Pad & Chhappay (Nabhadas)', 'तुलसीदास के पद एवं छप्पय (नाभादास)', [
        ['3.2.1', 'Tulsidas — Vinay Patrika Devotion', 'तुलसीदास के पद — विनय पत्रिका भक्ति भावना'],
        ['3.2.2', 'Chhappay — Kabir & Surdas Praise', 'छप्पय — कबीर एवं सूरदास की प्रशंसा'],
      ]),
      T('3.3', 'Kavitt (Bhushan)', 'कवित्त (भूषण)', [
        ['3.3.1', 'Veer Ras — Shivaji & Chhatrasal Valour', 'वीर रस — शिवाजी एवं छत्रसाल की वीरता'],
      ]),
    ],
    4: [
      T('4.1', 'Tumul Kolahal Kalah Mein, Putra Viyog & Usha', 'तुमुल कोलाहल कलह में, पुत्र वियोग एवं उषा', [
        ['4.1.1', 'Jaishankar Prasad (Kamayani) & Subhadra Kumari Chauhan', 'जयशंकर प्रसाद एवं सुभद्रा कुमारी चौहान (शोकगीत)'],
        ['4.1.2', 'Usha (Shamsher Bahadur Singh) — Dawn Imagery', 'उषा (शमशेर बहादुर सिंह) — प्रातःकालीन बिंब'],
      ]),
      T('4.2', 'Jan-Jan Ka Chehra Ek, Adhinayak & Pyare Nanhe Bete Ko', 'जन-जन का चेहरा एक, अधिनायक एवं प्यारे नन्हे बेटे को', [
        ['4.2.1', 'Muktibodh, Raghuvir Sahay (Harcharan) & Vinod Kumar Shukla', 'मुक्तिबोध, रघुवीर सहाय (हरचरना) एवं विनोद कुमार शुक्ल'],
      ]),
      T('4.3', 'Haar-Jeet (Ashok Vajpeyi) & Gaon Ka Ghar (Gyanendrapati)', 'हार-जीत (अशोक वाजपेयी) एवं गाँव का घर (ज्ञानेंद्रपति)', [
        ['4.3.1', 'Haar-Jeet Prose Poem & Gaon Ka Ghar Rural Nostalgia', 'हार-जीत गद्यकविता एवं गाँव का घर सांस्कृतिक परिवर्तन'],
      ]),
    ],
    5: [
      T('5.1', 'Pratipoorti Stories (BSEB Supplementary)', 'प्रतिपूर्ति कहानियाँ (संपूरक पाठ)', [
        ['5.1.1', 'Rassi Ka Tukda (Guy de Maupassant) — Hochecorne', 'रस्सी का टुकड़ा (गाइ डी मोपासाँ) — होशकोर्न'],
        ['5.1.2', 'Clerk Ki Maut (Anton Chekhov) — Ivan Chervyakov', 'क्लर्क की मौत (अंतोन चेखव) — इवान चेर्व्याकोव'],
        ['5.1.3', 'Peshgi (Henry Lopes) — Carmen & Colonial Reality', 'पेशगी (हेनरी लोपेज़) — कारमेन की कथा'],
      ]),
    ],
    6: [
      T('6.1', 'Hindi Vyakaran (Core Grammar)', 'हिंदी व्याकरण (मुख्य नियम)', [
        ['6.1.1', 'Sandhi, Samas, Upsarg-Pratyay & Karak', 'संधि, समास, उपसर्ग-प्रत्यय एवं कारक'],
        ['6.1.2', 'Sangya, Sarvanam, Visheshan, Ling, Vachan & Kaal', 'संज्ञा, सर्वनाम, विशेषण, लिंग, वचन एवं काल'],
        ['6.1.3', 'Vilom, Paryayvachi, Muhavare & Anek Shabdon Ke Ek Shabd', 'विलोम, पर्यायवाची, मुहावरे एवं अनेक शब्दों के लिए एक शब्द'],
      ]),
      T('6.2', 'Rachnatmak Lekhan (Writing Section)', 'रचनात्मक लेखन (निबंध, पत्र एवं संक्षेपण)', [
        ['6.2.1', 'Aavedan Patra, Aupcharik/Anaupcharik Patra & Sankshepan (1/3 Rule)', 'आवेदन-पत्र, औपचारिक/अनौपचारिक पत्र एवं संक्षेपण (1/3 नियम)'],
        ['6.2.2', 'VVI Board Essays (8 Marks) & Savyaakhya Prasaang', 'VVI बोर्ड निबंध (8 अंक) एवं सप्रसंग व्याख्या'],
      ]),
    ],
  },

  english: {
    1: [
      T('1.1', 'Indian Civilization and Culture (Mahatma Gandhi)', 'Indian Civilization and Culture (महात्मा गांधी)', [
        ['1.1.1', 'Western Materialism vs Indian Moral Civilization', 'भारतीय नैतिक सभ्यता बनाम पाश्चात्य भौतिकवाद'],
      ]),
      T('1.2', 'Bharat is My Home (Dr. Zakir Husain)', 'Bharat is My Home (डॉ. ज़ाकिर हुसैन)', [
        ['1.2.1', '1967 Presidential Oath, Education & Work on One’s Self', '1967 राष्ट्रपति शपथ भाषण एवं शिक्षा का महत्व'],
      ]),
      T('1.3', 'A Pinch of Snuff & I Have a Dream', 'A Pinch of Snuff एवं I Have a Dream', [
        ['1.3.1', 'Nanukaka’s Wit & Humour (Manohar Malgonkar)', 'नानूकाका की हास्य-कथा (मनोहर मालगांवकर)'],
        ['1.3.2', 'Martin Luther King Jr. Civil Rights Speech (1963)', 'मार्टिन लूथर किंग जूनियर का ऐतिहासिक भाषण'],
      ]),
    ],
    2: [
      T('2.1', 'Ideas That Have Helped Mankind & The Artist', 'Ideas That Have Helped Mankind एवं The Artist', [
        ['2.1.1', 'Bertrand Russell — Fire, Agriculture, Language & Writing', 'बर्ट्रेंड रसेल — मानव सभ्यता के सहायक विचार'],
        ['2.1.2', 'Shiga Naoya — Seibei and His Gourds', 'शिगा नाओया — सेइबेई और लौकी की कला'],
      ]),
      T('2.2', 'A Child is Born & How Free is the Press', 'A Child is Born एवं How Free is the Press', [
        ['2.2.1', 'Germaine Greer — Traditional vs Modern Childbirth', 'जर्मेन ग्रीयर — पारंपरिक बनाम आधुनिक प्रसव संस्कृति'],
        ['2.2.2', 'Dorothy L. Sayers — Press Freedom, Advertisers & Owners', 'डोरोथी एल. सेयर्स — प्रेस की स्वतंत्रता की सीमाएँ'],
      ]),
    ],
    3: [
      T('3.1', 'The Earth (H.E. Bates)', 'The Earth (एच.ई. बेट्स)', [
        ['3.1.1', 'Johnson, Benjy, Florence & Poultry Business', 'जॉनसन, बेंजी और फ्लोरेंस की कहानी'],
      ]),
      T('3.2', 'India Through a Traveller’s Eyes & A Marriage Proposal', 'India Through a Traveller’s Eyes एवं A Marriage Proposal', [
        ['3.2.1', 'Pearl S. Buck — Indian Peasants & Spirituality', 'पर्ल एस. बक — भारतीय ग्राम जीवन व आध्यात्मिकता'],
        ['3.2.2', 'Anton Chekhov — Lomov, Natalia & Chubukov Comedy', 'अंतोन चेखव — लोमोव, नतालिया एवं चुबुकोव नाटक'],
      ]),
    ],
    4: [
      T('4.1', 'Sweetest Love, I Do Not Goe & Song of Myself', 'Sweetest Love, I Do Not Goe एवं Song of Myself', [
        ['4.1.1', 'John Donne — Metaphysical Love Poem', 'जॉन डन — आध्यात्मिक प्रेम कविता'],
        ['4.1.2', 'Walt Whitman — Universal Brotherhood & Nature', 'वॉल्ट व्हिटमैन — विश्व बंधुत्व एवं प्रकृति'],
      ]),
      T('4.2', 'Now the Leaves are Falling Fast, Ode to Autumn & An Epitaph', 'Now the Leaves are Falling Fast, Ode to Autumn एवं An Epitaph', [
        ['4.2.1', 'W.H. Auden — Human Frustration & Mortality', 'डब्ल्यू.एच. ऑडेन — मानवीय निराशा'],
        ['4.2.2', 'John Keats (Season of Mists) & Walter de la Mare (Beauty Fades)', 'जॉन कीट्स (शरद ऋतु) एवं वॉल्टर डी ला मेयर'],
      ]),
    ],
    5: [
      T('5.1', 'The Soldier (Rupert Brooke) & Macavity (T.S. Eliot)', 'The Soldier एवं Macavity: The Mystery Cat', [
        ['5.1.1', 'War Sonnet — Patriotism for England', 'रूपर्ट ब्रुक — देशभक्ति सॉनेट'],
        ['5.1.2', 'T.S. Eliot — Hidden Paw & Humorous Mystery', 'टी.एस. इलियट — रहस्यमयी बिल्ली मैकैविटी'],
      ]),
      T('5.2', 'Fire-Hymn, Snake & My Grandmother’s House', 'Fire-Hymn, Snake एवं My Grandmother’s House', [
        ['5.2.1', 'Keki N. Daruwalla (Burning Ghat) & D.H. Lawrence (Sicilian Snake)', 'केकी एन. दारूवाला एवं डी.एच. लॉरेंस'],
        ['5.2.2', 'Kamala Das — Nostalgia & Unconditional Love', 'कमला दास — दादी के घर की स्मृतियाँ'],
      ]),
    ],
    6: [
      T('6.1', 'Story of English (BSEB Textbook)', 'Story of English (अंग्रेजी का इतिहास)', [
        ['6.1.1', 'Old, Middle & Modern English; Future of English in India', 'प्राचीन, मध्य व आधुनिक अंग्रेजी; भारत में अंग्रेजी का भविष्य'],
        ['6.1.2', 'English Drama, Novel & Major Indian English Writers', 'अंग्रेजी नाटक, उपन्यास एवं प्रमुख भारतीय लेखक'],
      ]),
      T('6.2', 'Complete Board Grammar & Composition', 'संपूर्ण बोर्ड व्याकरण एवं लेखन', [
        ['6.2.1', 'Tense, Time & Verb, Active-Passive Voice & Direct-Indirect Narration', 'काल, वाच्य (Voice) एवं कथन (Narration)'],
        ['6.2.2', 'Prepositions, Articles, Modals, Synthesis & Correct Spelling', 'प्रीपोज़िशन, आर्टिकल्स, मॉडल्स एवं वाक्य संयोजन'],
        ['6.2.3', 'Essays (8M), Letter/Application (5M), Precis & Translation', 'निबंध (8M), पत्र/आवेदन (5M), संक्षेपण एवं अनुवाद'],
      ]),
    ],
  },

  urdu: {
    1: [
      T('1.1', 'Nazir Ahmad ki Kahani (Farhatullah Baig)', 'نذیر احمد کی کہانی (فرحت اللہ بیگ)', [
        ['1.1.1', 'Khaka Nigari & Deputy Nazir Ahmad Character', 'خاکہ نگاری اور ڈپٹی نذیر احمد کی شخصیت'],
      ]),
      T('1.2', 'Mitti ka Tel & Baaz Purane Lafzon ki Nayi Tahqeeq', 'مٹی کا تیل اور بعض پرانے لفظوں کی نئی تحقیق', [
        ['1.2.1', 'Khawaja Hasan Nizami — Mitti ka Tel Essay', 'خواجہ حسن نظامی — مٹی کا تیل مضمون کا خلاصہ'],
        ['1.2.2', 'Syed Sulaiman Nadvi — Etymology (Qorma, Nahari, Qaliyah)', 'سید سلیمان ندوی — الفاظ کی نئی تحقیق'],
      ]),
    ],
    2: [
      T('2.1', 'Inshaiya Kya Hai (Wazir Agha) & Hijrat (Ahmad Jamal Pasha)', 'انشائیہ کیا ہے (وزیر آغا) اور ہجرت (احمد جمال پاشا)', [
        ['2.1.1', 'Characteristics of Inshaiya & Migratory Birds Satire', 'انشائیہ کی خصوصیات اور ہجرت کا طنز و مزاح'],
      ]),
      T('2.2', 'Bagh-o-Bahar (Mir Amman Dehlavi)', 'باغ و بہار (میر امن دہلوی)', [
        ['2.2.1', 'Dastan Tradition & Fort William College Prose', 'داستان گوئی اور فورٹ ولیم کالج کی نثر'],
      ]),
    ],
    3: [
      T('3.1', 'Toba Tek Singh (Manto) & Promise (Jilani Bano)', 'ٹوبہ ٹیک سنگھ (منٹو) اور پرومس (جیلانی بانو)', [
        ['3.1.1', 'Bishan Singh & Partition Tragedy; Ammu’s Promise', 'بشن سنگھ اور تقسیمِ ہند کا المیہ؛ امو کا پرومس'],
      ]),
      T('3.2', 'Bhoole Bisre Geet (Shafi Javed) & Ibrahim Saqqa (Salam Bin Razzaq)', 'بھولے بسرے گیت اور ابراہیم سقا', [
        ['3.2.1', 'Syed Aziz Ahmad & Ibrahim Saqqa Rural Story', 'سید عزیز احمد اور ابراہیم سقا کی کہانی'],
      ]),
    ],
    4: [
      T('4.1', 'Guftagu, Mera Safar (Ali Sardar Jafri) & Kheti (Ameeq Hanfi)', 'گفتگو، میرا سفر (علی سردار جعفری) اور کھیتی (عمیق حنفی)', [
        ['4.1.1', 'Indo-Pak Peace Dialogue, Optimism & Time Allegory', 'امن کا پیغام، زندگی کا سفر اور وقت کی کھیتی'],
      ]),
      T('4.2', 'Barq-e-Kaleesa (Akbar Allahabadi) & Mutashair (Zafar Kamali)', 'برقِ کلیسا (اکبر الہ آبادی) اور متشاعر (ظفر کمالی)', [
        ['4.2.1', 'Zareefana Nazm & Satire on Fake Poets', 'ظریفانہ نظم اور متشاعر پر طنز'],
      ]),
    ],
    5: [
      T('5.1', 'Classical & Modern Ghazals (Ghalib, Yagana, Azmi)', 'غزلیات — مرزا غالب، یگانہ چنگیزی، خلیل الرحمٰن اعظمی', [
        ['5.1.1', 'Mirza Ghalib & Yagana Changezi Couplets (Tashreeh)', 'غالب اور یگانہ چنگیزی کے اشعار کی تشریح'],
        ['5.1.2', 'Khalil-ur-Rahman Azmi & Marsiya (Gham-e-Arshad by Ata Kakwi)', 'خلیل الرحمٰن اعظمی اور مرثیہ غمِ ارشد (عطا کاکوی)'],
      ]),
    ],
    6: [
      T('6.1', 'Urdu Qawaid (Grammar)', 'اردو قواعد (گرامر)', [
        ['6.1.1', 'Ism, Zameer, Sifat, Fail & Zamane (Mazi, Haal, Mustaqbil)', 'اسم، ضمیر، صفت، فعل اور زمانے'],
        ['6.1.2', 'Wahid-Jama, Tazkeer-o-Tanees, Azdad, Mutaradif & Muhaware', 'واحد جمع، تذکیر و تانیث، اضداد اور محاورے'],
      ]),
      T('6.2', 'Insha Pardazi (Composition)', 'انشاء پردازی (مضمون، درخواست اور خطوط)', [
        ['6.2.1', 'Mazmoon (8M Essays), Darkhwast (Applications) & Khutoot', 'مضمون نگاری، درخواست اور خطوط نویسی'],
        ['6.2.2', 'Talkhees Nigari (Precis) & Ashar ki Tashreeh', 'تلخیص نگاری اور اشعار کی تشریح'],
      ]),
    ],
  },
};

const masterTaxonomy = {};
let updatedChapters = 0;
let totalTopics = 0;
let totalSubTopics = 0;

for (const [subjectId, chaptersMap] of Object.entries(TAXONOMY)) {
  masterTaxonomy[subjectId] = {};
  const subDir = path.join(NOTES_DIR, subjectId);
  if (!fs.existsSync(subDir)) {
    console.warn(`Missing dir: ${subDir}`);
    continue;
  }
  const files = fs.readdirSync(subDir).filter((f) => f.endsWith('.json'));
  for (const fname of files) {
    const fullPath = path.join(subDir, fname);
    const ch = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const chNum = Number(ch.id);
    const rawTopics = chaptersMap[chNum];
    if (!rawTopics || !rawTopics.length) {
      console.warn(`No taxonomy defined for ${subjectId} ch${chNum}`);
      continue;
    }
    const enrichedTopics = rawTopics.map((t, ti) => {
      const topicId = `${subjectId}-${chNum}-t${ti + 1}`;
      totalTopics++;
      const subs = (t.subTopics || []).map((st, si) => {
        totalSubTopics++;
        return {
          id: `${topicId}-s${si + 1}`,
          code: st.code,
          titleEn: st.titleEn,
          titleHi: st.titleHi,
        };
      });
      return {
        id: topicId,
        code: t.code,
        titleEn: t.titleEn,
        titleHi: t.titleHi,
        subTopics: subs,
      };
    });
    ch.ncertTopics = enrichedTopics;
    fs.writeFileSync(fullPath, JSON.stringify(ch, null, 2) + '\n', 'utf8');
    masterTaxonomy[subjectId][String(chNum)] = enrichedTopics;
    updatedChapters++;
  }
}

const taxonomyPath = path.join(NOTES_DIR, 'topic_taxonomy.json');
fs.writeFileSync(taxonomyPath, JSON.stringify(masterTaxonomy, null, 2) + '\n', 'utf8');

console.log(
  `[populate-ncert-topics] Updated ${updatedChapters} chapters | ${totalTopics} numbered NCERT topics | ${totalSubTopics} granular sub-topics | wrote topic_taxonomy.json`
);
