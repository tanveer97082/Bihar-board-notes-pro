import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter10FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. परिचय एवं घरेलू उत्पादों में सूक्ष्मजीव */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. सूक्ष्मजीव परिचय एवं घरेलू उत्पादों में सूक्ष्मजीव (Microbes in Household Products)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ सूक्ष्मजीव (Microbes) व माइक्रोबायोलॉजी के जनक
            </span>
            • <b>परिभाषा:</b> ऐसे अति सूक्ष्म जीव जिन्हें नग्न आँखों से नहीं देखा जा सकता बल्कि केवल <b>सूक्ष्मदर्शी (Microscope)</b> से देखा जाता है — जैसे जीवाणु (Bacteria), कवक (Fungi), प्रोटोजोआ, विषाणु (Virus), वाइरॉइड व प्रिऑन।
            <br />
            • <b>जगत मोनेरा (Kingdom Monera):</b> सभी एककोशिकीय प्रोकैरियोटिक जीवाणु इसमें आते हैं। ये <b>सर्वव्यापी</b> हैं (मिट्टी, जल, वायु, 100°C गर्म झरनों, बर्फ व अम्लीय स्थानों में भी)।
            <br />
            • <b>माइक्रोबायोलॉजी (सूक्ष्मजीव विज्ञान) के जनक:</b> <b>लुई पाश्चर (Louis Pasteur)</b>।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            घरेलू खाद्य उत्पादों में सूक्ष्मजीवों की भूमिका (VVI)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(i) दूध से दही (Curd):</b> <b><i>लैक्टोबैसिलस (Lactobacillus)</i></b> व अन्य <b>LAB (लैक्टिक एसिड बैक्टीरिया)</b>। हल्के गरम दूध (<b>30°–40°C</b>) में थोड़ा <b>निवेश द्रव्य / जामन (Inoculum — लाखों LAB)</b> डालने पर LAB लैक्टिक अम्ल बनाकर दूध के केसिन प्रोटीन को स्कंदित कर दही बनाते हैं। <b>लाभ:</b> दही में <b>विटामिन B<sub>12</sub></b> की मात्रा बढ़ जाती है तथा यह हमारे आमाशय में हानिकारक रोगजनक जीवाणुओं की वृद्धि रोकता है!
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(ii) डोसा व इडली (Dosa &amp; Idli):</b> चावल व दाल के पिसे हुए आटे (ढोला/बैटेर) का जीवाणु (<b><i>स्ट्रेप्टोकोकस फिकैलिस / ल्यूकोनॉस्टॉक</i></b>) द्वारा <b>अवायवीय किण्वन (Anaerobic Fermentation)</b> होता है। इसमें उत्पन्न <b>CO<sub>2</sub> गैस</b> से आटा फूलकर मुलायम व छिद्रयुक्त हो जाता है। <i>(नोट: वर्तमान में झटपट फुलाने हेतु <b>ENO</b> भी CO<sub>2</sub> उत्पन्न कर कोमल बनाता है।)</i>
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(iii) ब्रेड (Bread):</b> गेहूँ के आटे में <b>बेकर्स यीस्ट (Baker&apos;s Yeast — <i>सैकेरोमाइसीज सेरेविसी / Saccharomyces cerevisiae</i> कवक)</b> मिलाया जाता है। इसके <b>एमाइलेज, माल्टेज व जाइमेज</b> एंजाइम स्टार्च → माल्टोज → ग्लूकोज → <b>CO<sub>2</sub></b> बनाते हैं, जिससे ब्रेड फूली व स्पंजी बनती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(iv) ताड़ी (Toddy):</b> दक्षिण भारत के कुछ भागों का पारंपरिक पेय, जो <b>ताड़ (Palm) वृक्ष के तने के रस (Sap)</b> के सूक्ष्मजीवी किण्वन से तैयार होता है।
            </li>
          </ul>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 10.1: (v) विभिन्न प्रकार के पनीर (Cheese) एवं उनके सूक्ष्मजीव
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>पनीर का प्रकार</th>
                      <th>बनावट</th>
                      <th>प्रयुक्त सूक्ष्मजीव</th>
                      <th>मुख्य विशेषता</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">स्विस पनीर (Swiss Cheese)</td>
                      <td>कठोर (Hard)</td>
                      <td><i>प्रोपियोनिबैक्टीरियम शरमैनाई (Propionibacterium shermanii)</i> — जीवाणु</td>
                      <td>अत्यधिक <b>CO<sub>2</sub> गैस</b> निकलने से <b>बड़े-बड़े छिद्र</b> बनते हैं</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">रॉक्यूफोर्ट पनीर (Roquefort)</td>
                      <td>अर्धठोस (Semi-solid)</td>
                      <td><i>पेनिसिलियम रॉक्यूफोर्टी (Penicillium roqueforti)</i> — कवक</td>
                      <td>विशेष सुगंध व स्वाद के लिए कवक से परिपक्वन</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">कैमम्बर्ट पनीर (Camembert)</td>
                      <td>मुलायम (Soft)</td>
                      <td><i>पेनिसिलियम कैमम्बर्टी (Penicillium camemberti)</i> — कवक</td>
                      <td>कोमल व क्रीमी बनावट वाला पनीर</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}
        </section>
     )}

      {/* 2. औद्योगिक उत्पादों में सूक्ष्मजीव: पेय, प्रतिजैविक, अम्ल, एंजाइम व जैव-सक्रिय अणु */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. औद्योगिक उत्पाद: किण्वित पेय, प्रतिजैविक (Antibiotics), रसायन व जैव-सक्रिय अणु
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>किण्वित पेय (Fermented Beverages):</b> उद्योगों में बड़े बर्तनों <b>फरमेंटर / किण्वक (Fermentors)</b> में <b>ब्रुअर्स यीस्ट (<i>Saccharomyces cerevisiae</i>)</b> माल्ट अनाज व फलों के रस से एथेनॉल बनाता है:
              <br />
              <b>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> (ग्लूकोज) ➔ 2 C<sub>2</sub>H<sub>5</sub>OH (एथेनॉल) + 2 CO<sub>2</sub> ↑</b>
              <br />
              • <b>बिना आसवन (Without Distillation):</b> <b>वाइन (12–15% एल्कोहल)</b> व <b>बियर (4–6% एल्कोहल)</b>।
              <br />
              • <b>आसवन द्वारा (With Distillation):</b> <b>व्हिस्की (40–60%), रम (40–55%) तथा ब्रांडी</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रतिजैविक (Antibiotics — VVI):</b> शब्द <b>वाक्समैन (Waksman, 1942)</b> ने दिया। <b>प्रथम प्रतिजैविक = पेनिसिलिन (Penicillin)</b>।
              <br />
              • <b>खोज:</b> <b>अलेक्जेंडर फ्लेमिंग (1928)</b> ने <b><i>Staphylococcus</i></b> जीवाणु पर कार्य करते समय बिना धुली प्लेट पर उगी फफूंद <b><i>पेनिसिलियम नोटेटम (Penicillium notatum)</i></b> (व्यावसायिक स्रोत <i>P. chrysogenum</i>) से संयोगवश खोजा।
              <br />
              • <b>पुष्टि व नोबेल पुरस्कार:</b> <b>अर्नेस्ट चेन व हावर्ड फ्लोरे</b> ने इसके शक्तिशाली प्रभाव की पुष्टि की। <b>द्वितीय विश्व युद्ध (1939–1945)</b> में घायल अमेरिकी सैनिकों के उपचार में व्यापक उपयोग हुआ → तीनों वैज्ञानिकों (फ्लेमिंग, चेन व फ्लोरे) को <b>1945 में नोबेल पुरस्कार</b> मिला!
              <br />
              • <b>उपयोगी रोग:</b> <b>काली खाँसी (Whooping Cough), प्लेग (काली मौत), कुष्ठ रोग (गलित कुष्ठ) व डिप्थीरिया (गलघोंटू)</b>।
            </li>
          </ul>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 10.2: कार्बनिक अम्ल, एंजाइम तथा जैव-सक्रिय अणु (BSEB हर साल VVI!)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>उत्पाद / वर्ग</th>
                      <th>स्रोत सूक्ष्मजीव</th>
                      <th>प्रमुख उपयोग / कार्य</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">सिट्रिक अम्ल (Citric Acid)</td>
                      <td><i>एस्परजिलस नाइगर (Aspergillus niger)</i> — कवक</td>
                      <td>खाद्य परिरक्षक व पेय पदार्थों में</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">एसिटिक अम्ल (Acetic Acid)</td>
                      <td><i>एसिटोबैक्टर एसिटी (Acetobacter aceti)</i> — जीवाणु</td>
                      <td>सिरका (Vinegar) व रसायन उद्योग</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">ब्यूट्रिक अम्ल (Butyric Acid)</td>
                      <td><i>क्लॉस्ट्रीडियम ब्यूटाइलिकम (Clostridium butylicum)</i> — जीवाणु</td>
                      <td>औद्योगिक रसायन व सुगंध एस्टर</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">लैक्टिक अम्ल (Lactic Acid)</td>
                      <td><i>लैक्टोबैसिलस (Lactobacillus)</i> — जीवाणु</td>
                      <td>डेयरी व खाद्य उद्योग</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">एथेनॉल (Ethanol)</td>
                      <td><i>सैकेरोमाइसीज सेरेविसी</i> — यीस्ट</td>
                      <td>ईंधन, पेय व विलायक</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">लाइपेज (Lipase) एंजाइम</td>
                      <td>सूक्ष्मजीव (कवक/जीवाणु)</td>
                      <td>डिटर्जेंट में — कपड़ों से <b>तेल के धब्बे हटाने</b> हेतु</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">पेक्टिनेजेज व प्रोटिएजेज</td>
                      <td>सूक्ष्मजीव</td>
                      <td><b>बोतलबंद फलों के रस</b> को साफ/पारदर्शी बनाने हेतु</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">स्ट्रेप्टोकाइनेज (Streptokinase)</td>
                      <td><i>स्ट्रेप्टोकोकस (Streptococcus)</i> — जीवाणु</td>
                      <td><b>थक्का स्फोटक (Clot Buster):</b> हृदयाघात रोगियों की रक्त वाहिका से थक्का हटाना</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">साइक्लोस्पोरिन-A (Cyclosporin-A)</td>
                      <td><i>ट्राइकोडर्मा पॉलीस्पोरम (Trichoderma polysporum)</i> — कवक</td>
                      <td><b>अंग प्रत्यारोपण (Organ Transplant)</b> में <b>प्रतिरक्षा निरोधक (Immunosuppressive)</b></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">स्टैटिन (Statins)</td>
                      <td><i>मोनास्कस परप्यूरियस (Monascus purpureus)</i> — यीस्ट</td>
                      <td><b>रक्त कोलेस्ट्रॉल कम करने वाला</b> कारक (कोलेस्ट्रॉल एंजाइम का प्रतिस्पर्धी निरोधक)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-10-diagram-1"
              caption="चित्र 10.1: मानव कल्याण में उपयोगी सूक्ष्मजीवों का त्वरित रिवीजन मानचित्र (घरेलू, अम्ल, एंजाइम व औषधि)"
            >
              <svg viewBox="0 0 680 190" className="w-full h-auto" role="img" aria-label="Microbes Quick Revision Map">
                <rect x="6" y="6" width="668" height="178" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">सूक्ष्मजीव उत्पाद — वन-शॉट रिवीजन मानचित्र (1-Mark VVI)</text>
                <rect x="18" y="38" width="154" height="134" rx="7" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="95" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#854d0e">घरेलू उत्पाद</text>
                <text x="95" y="74" textAnchor="middle" fontSize="8.2" fill="#713f12">• दही: LAB (Vit B₁₂ ↑)</text>
                <text x="95" y="92" textAnchor="middle" fontSize="8.2" fill="#713f12">• ब्रेड: बेकर्स यीस्ट (CO₂)</text>
                <text x="95" y="110" textAnchor="middle" fontSize="8.2" fill="#713f12">• स्विस पनीर: P. shermanii</text>
                <text x="95" y="128" textAnchor="middle" fontSize="8.2" fill="#713f12">• रॉक्यूफोर्ट: P. roqueforti</text>
                <text x="95" y="146" textAnchor="middle" fontSize="8.2" fill="#713f12">• ताड़ी: ताड़ रस किण्वन</text>

                <rect x="182" y="38" width="154" height="134" rx="7" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="259" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#166534">कार्बनिक अम्ल</text>
                <text x="259" y="76" textAnchor="middle" fontSize="8.2" fill="#14532d">• सिट्रिक: A. niger</text>
                <text x="259" y="96" textAnchor="middle" fontSize="8.2" fill="#14532d">• एसिटिक: A. aceti</text>
                <text x="259" y="116" textAnchor="middle" fontSize="8.2" fill="#14532d">• ब्यूट्रिक: C. butylicum</text>
                <text x="259" y="136" textAnchor="middle" fontSize="8.2" fill="#14532d">• लैक्टिक: Lactobacillus</text>
                <text x="259" y="156" textAnchor="middle" fontSize="8.2" fill="#14532d">• एथेनॉल: S. cerevisiae</text>

                <rect x="346" y="38" width="154" height="134" rx="7" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="423" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#1e3a8a">एंजाइम व पेनिसिलिन</text>
                <text x="423" y="76" textAnchor="middle" fontSize="8.2" fill="#1d4ed8">• लाइपेज: तेल धब्बे साफ</text>
                <text x="423" y="96" textAnchor="middle" fontSize="8.2" fill="#1d4ed8">• पेक्टिनेज: बोतल रस साफ</text>
                <text x="423" y="116" textAnchor="middle" fontSize="8.2" fill="#1d4ed8">• स्ट्रेप्टोकाइनेज: क्लॉट बस्टर</text>
                <text x="423" y="136" textAnchor="middle" fontSize="8.2" fill="#1d4ed8">• पेनिसिलिन (1928):</text>
                <text x="423" y="152" textAnchor="middle" fontSize="8" fill="#1e40af">फ्लेमिंग, चेन, फ्लोरे (1945)</text>

                <rect x="510" y="38" width="152" height="134" rx="7" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="586" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#991b1b">जैव-सक्रिय अणु (VVI)</text>
                <text x="586" y="78" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#7f1d1d">साइक्लोस्पोरिन-A</text>
                <text x="586" y="92" textAnchor="middle" fontSize="8" fill="#991b1b">T. polysporum (कवक)</text>
                <text x="586" y="105" textAnchor="middle" fontSize="7.8" fill="#7f1d1d">अंग प्रत्यारोपण में उपयोगी</text>
                <line x1="525" y1="115" x2="647" y2="115" stroke="#fca5a5" strokeWidth="1" />
                <text x="586" y="132" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#7f1d1d">स्टैटिन (Statins)</text>
                <text x="586" y="146" textAnchor="middle" fontSize="8" fill="#991b1b">Monascus purpureus</text>
                <text x="586" y="159" textAnchor="middle" fontSize="7.8" fill="#7f1d1d">रक्त कोलेस्ट्रॉल घटाता है</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. वाहितमल उपचार (STP) एवं BOD */}
      {(options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. वाहितमल उपचार (Sewage Treatment Plant — STP) एवं BOD — 5-Mark VVI
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 वाहितमल उपचार के 2 चरण एवं BOD की परिभाषा</span>
            शहरों के नालों से निकले व्यर्थ जल (जिसमें मानव मल, कार्बनिक पदार्थ व रोगाणु होते हैं) को नदियों में छोड़ने से पहले <b>वाहितमल उपचार संयंत्र (STP)</b> में 2 चरणों में शुद्ध किया जाता है:
            <br />
            • <b>चरण 1 — प्राथमिक उपचार (भौतिक विधि / Physical Treatment):</b>
            (a) <b>अनुक्रमिक निस्यंदन (Filtration):</b> तैरते हुए प्लास्टिक/कूड़े को छानकर अलग करना।
            (b) <b>अवसादन (Sedimentation):</b> मिट्टी व छोटे कंकड़ (<b>ग्रिट / Grit</b>) टैंक की तली में बैठ जाते हैं।
            नीचे बैठा ठोस = <b>प्राथमिक आपंक (Primary Sludge)</b> तथा ऊपर का द्रव = <b>प्राथमिक बहिःस्राव (Primary Effluent)</b> (जिसे द्वितीयक उपचार हेतु भेजा जाता है)।
            <br />
            • <b>चरण 2 — द्वितीयक उपचार (जैविक विधि / Biological Treatment):</b>
            1. प्राथमिक बहिःस्राव को बड़े <b>वायवीय टैंक (Aeration Tank)</b> में यांत्रिक आलोड़न व वायु पंप किया जाता है।
            2. लाभदायक वायवीय जीवाणु व कवक तंतु मिलकर जाली जैसी रचना <b>ऊर्णक (Flocs)</b> बनाते हैं जो कार्बनिक पदार्थ खाकर जल का <b>BOD</b> बहुत कम कर देते हैं।
            3. फिर इसे <b>निसादन टैंक (Settling Tank)</b> में भेजते हैं जहाँ ऊर्णक नीचे बैठकर <b>सक्रियित आपंक (Activated Sludge)</b> बनाते हैं। इसका थोड़ा भाग वापस वायवीय टैंक में <b>निवेश द्रव्य (Inoculum)</b> के रूप में डाला जाता है तथा शेष को <b>अवायवीय आपंक संपाचित्र (Anaerobic Sludge Digester)</b> में भेजा जाता है।
            4. यहाँ अवायवीय जीवाणु <b>CH<sub>4</sub>, H<sub>2</sub>S व CO<sub>2</sub> (बायोगैस)</b> बनाते हैं और स्वच्छ बहिःस्राव नदियों में छोड़ दिया जाता है। <i>(गंगा व यमुना कार्य योजना — पर्यावरण एवं वन मंत्रालय)</i>।
            <br />
            • <b>BOD (Biochemical / Biological Oxygen Demand — 2-Mark VVI):</b> ऑक्सीजन की वह मात्रा जो <b>1 लीटर जल</b> में उपस्थित सभी कार्बनिक पदार्थों को जीवाणुओं द्वारा ऑक्सीकृत करने में खपत होती है। <b>BOD अधिक = जल अधिक प्रदूषित; BOD कम = जल स्वच्छ!</b>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-10-diagram-2"
              caption="चित्र 10.2: वाहितमल उपचार संयंत्र (STP) — प्राथमिक (भौतिक) व द्वितीयक (जैविक) उपचार एवं BOD संबंध"
            >
              <svg viewBox="0 0 680 190" className="w-full h-auto" role="img" aria-label="Sewage Treatment Plant Flow Diagram">
                <rect x="6" y="6" width="668" height="178" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">वाहितमल उपचार संयंत्र (STP) — प्राथमिक एवं द्वितीयक चरण</text>

                <rect x="18" y="42" width="124" height="62" rx="6" fill="#f1f5f9" stroke="#475569" strokeWidth="1.3" />
                <text x="80" y="59" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0f172a">1. प्राथमिक उपचार</text>
                <text x="80" y="73" textAnchor="middle" fontSize="8" fill="#334155">निस्यंदन + अवसादन</text>
                <text x="80" y="86" textAnchor="middle" fontSize="7.8" fill="#475569">(ग्रिट व प्राथमिक आपंक</text>
                <text x="80" y="98" textAnchor="middle" fontSize="7.8" fill="#475569">नीचे बैठते हैं)</text>
                <line x1="142" y1="73" x2="160" y2="73" stroke="#2563eb" strokeWidth="2.2" />

                <rect x="162" y="42" width="140" height="62" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="232" y="59" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3a8a">2. वायवीय टैंक</text>
                <text x="232" y="73" textAnchor="middle" fontSize="8" fill="#1d4ed8">वायु + यांत्रिक आलोड़न</text>
                <text x="232" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f766e">ऊर्णक (Flocs) निर्माण</text>
                <text x="232" y="98" textAnchor="middle" fontSize="7.8" fill="#dc2626">→ BOD तेजी से घटता है!</text>
                <line x1="302" y1="73" x2="320" y2="73" stroke="#2563eb" strokeWidth="2.2" />

                <rect x="322" y="42" width="142" height="62" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="393" y="59" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#166534">3. निसादन टैंक</text>
                <text x="393" y="73" textAnchor="middle" fontSize="8" fill="#14532d">ऊर्णक बैठते हैं →</text>
                <text x="393" y="86" textAnchor="middle" fontSize="8" fontWeight="700" fill="#14532d">सक्रियित आपंक</text>
                <text x="393" y="98" textAnchor="middle" fontSize="7.8" fill="#15803d">(स्वच्छ जल → नदी में)</text>
                <line x1="464" y1="73" x2="482" y2="73" stroke="#dc2626" strokeWidth="2.2" />

                <rect x="484" y="42" width="178" height="62" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
                <text x="573" y="59" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#92400e">4. अवायवीय आपंक संपाचित्र</text>
                <text x="573" y="73" textAnchor="middle" fontSize="8" fill="#78350f">अवायवीय जीवाणु पाचन</text>
                <text x="573" y="88" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#b45309">CH₄ + H₂S + CO₂ (बायोगैस)</text>

                {/* Inoculum feedback arrow */}
                <path d="M 393 104 L 393 124 L 232 124 L 232 106" fill="none" stroke="#16a34a" strokeWidth="1.8" strokeDasharray="4,3" />
                <polygon points="228,110 232,102 236,110" fill="#16a34a" />
                <text x="312" y="138" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#166534">थोड़ा सक्रियित आपंक वापस वायवीय टैंक में (निवेश द्रव्य / Inoculum)</text>

                {/* BOD Box */}
                <rect x="18" y="148" width="644" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.1" />
                <text x="340" y="165" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#991b1b">याद रखें (BOD सूत्र): अधिक BOD = अधिक कार्बनिक प्रदूषण | कम BOD = स्वच्छ जल (नदी में छोड़ने योग्य)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. बायोगैस (गोबर गैस) संयंत्र, जैव नियंत्रक कारक एवं जैव-उर्वरक */}
      {(options.includeKeyPoints || options.includeFacts || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. बायोगैस (गोबर गैस) उत्पादन, जैव नियंत्रक कारक एवं जैव-उर्वरक (Biofertilizers)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 बायोगैस / गोबर गैस संयंत्र (IARI एवं KVIC द्वारा विकसित)</span>
            • <b>घटक:</b> मुख्यतः <b>मीथेन (CH<sub>4</sub> — 50–70%)</b>, CO<sub>2</sub>, H<sub>2</sub> तथा H<sub>2</sub>S।
            <br />
            • <b>जीवाणु:</b> <b>मीथेनोजेन (<i>Methanobacterium</i>)</b> — पशुओं (गाय/भैंस) के आमाशय के <b>रूमेन (Rumen)</b> व गोबर में पाया जाता है और सेलुलोस का अवायवीय पाचन करता है: <b>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> ➔ 3 CH<sub>4</sub> + 3 CO<sub>2</sub></b>।
            <br />
            • <b>संयंत्र के 4 मुख्य भाग:</b> (1) <b>स्लरी / मिक्सिंग टैंक</b> (गोबर + जल मिलाकर घोल बनाना), (2) <b>डाइजेस्टर / संपाचित्र टैंक</b> (10–15 फीट गहरा पक्का वायुरोधी टैंक जहाँ मीथेनोजेन गैस बनाते हैं), (3) <b>गैस होल्डर</b> (उल्टा तैरता ढक्कन जो गैस बनने पर ऊपर उठता है + निकास पाइप), (4) <b>स्लज / आउटलेट टैंक</b> (उपयोग के बाद बचा गोबर उच्च गुणवत्ता की <b>जैविक खाद</b> के रूप में खेतों में जाता है)।
            <br />
            • <b>लाभ:</b> गोबर की सहज उपलब्धता, खाना पकाने व रोशनी हेतु सस्ती स्वच्छ ऊर्जा, उत्तम जैविक खाद, प्रदूषण से मुक्ति।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-10-diagram-3"
              caption="चित्र 10.3: एक प्रारूपी बायोगैस (गोबर गैस) संयंत्र का स्वच्छ नामांकित चित्र (5-Mark VVI)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="Biogas Plant Labelled Diagram">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">बायोगैस (गोबर गैस) संयंत्र — IARI एवं KVIC मॉडल</text>
                {/* Ground line */}
                <line x1="28" y1="112" x2="652" y2="112" stroke="#78350f" strokeWidth="2" />
                <text x="64" y="106" fontSize="8.2" fontWeight="700" fill="#78350f">जमीन स्तर</text>

                {/* Mixing Tank (Left) */}
                <rect x="75" y="62" width="108" height="50" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
                <text x="129" y="83" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#78350f">मिक्सिंग टैंक</text>
                <text x="129" y="97" textAnchor="middle" fontSize="8" fill="#92400e">(गोबर + जल स्लरी)</text>
                {/* Inlet pipe */}
                <path d="M 142 112 L 222 162" fill="none" stroke="#92400e" strokeWidth="10" />
                <path d="M 142 112 L 222 162" fill="none" stroke="#fde68a" strokeWidth="6" />

                {/* Digester Tank (Center underground) */}
                <rect x="218" y="100" width="236" height="96" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
                <rect x="222" y="132" width="228" height="60" fill="#d97706" opacity="0.28" />
                <text x="336" y="156" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78350f">डाइजेस्टर / संपाचित्र टैंक (10–15 फीट गहरा)</text>
                <text x="336" y="172" textAnchor="middle" fontSize="8.2" fill="#475569">अवायवीय पाचन: Methanobacterium → CH₄ + CO₂</text>

                {/* Floating Gas Holder */}
                <rect x="234" y="54" width="204" height="56" rx="4" fill="#dcfce7" stroke="#15803d" strokeWidth="2.2" />
                <text x="336" y="77" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">गैस होल्डर (तैरता ढक्कन)</text>
                <text x="336" y="92" textAnchor="middle" fontSize="8.3" fill="#166534">बायोगैस (CH₄ 50–70%, CO₂, H₂, H₂S)</text>
                {/* Gas Outlet Pipe */}
                <path d="M 336 54 L 336 38 L 472 38" fill="none" stroke="#dc2626" strokeWidth="3" />
                <text x="536" y="42" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#dc2626">गैस निकास (रसोई/रोशनी)</text>

                {/* Outlet Pipe & Sludge Tank (Right) */}
                <path d="M 450 162 L 530 112" fill="none" stroke="#92400e" strokeWidth="10" />
                <path d="M 450 162 L 530 112" fill="none" stroke="#fed7aa" strokeWidth="6" />
                <rect x="505" y="72" width="128" height="40" fill="#f0fdf4" stroke="#16a34a" strokeWidth="2" />
                <text x="569" y="89" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#166534">स्लज / आउटलेट टैंक</text>
                <text x="569" y="102" textAnchor="middle" fontSize="8" fill="#14532d">(उत्तम जैविक खाद)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            जैव नियंत्रक कारक (Biocontrol Agents) एवं जैव-उर्वरक (Biofertilizers) — VVI
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>रासायनिक कीटनाशकों की 2 मुख्य हानियाँ:</b> (1) शत्रु कीटों के साथ लाभकारी कीटों (मधुमक्खी आदि) का भी विनाश; (2) मिट्टी, जल व खाद्य शृंखला में विषैला जमाव व पारितंत्र असंतुलन। अतः जैव नियंत्रण सर्वश्रेष्ठ है:
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रमुख जैव नियंत्रक कारक:</b>
              <br />
              • <b>लेडीबर्ड भृंग (काली-लाल धारी वाला भृंग):</b> <b>एफिड्स (Aphids)</b> से छुटकारा तथा <b>ड्रैगनफ्लाई (व्याध पतंग):</b> <b>मच्छरों (Mosquitoes)</b> का नियंत्रण।
              <br />
              • <b><i>बैसिलस थुरिंजिएंसिस (Bacillus thuringiensis — Bt):</i></b> इसका <b>Cry प्रोटीन विष</b> बटरफ्लाई के <b>कैटरपिलर लार्वा</b> की आँत में सक्रिय होकर उन्हें नष्ट कर देता है (आजकल Bt-जीन से <b>Bt-कपास</b> भी बनाई गई है)।
              <br />
              • <b><i>ट्राइकोडर्मा (Trichoderma):</i></b> पादप जड़ों के पारिस्थितिक तंत्र में रहने वाला मुक्तजीवी कवक जो अनेक पादप रोगजनकों का जैव नियंत्रण करता है।
              <br />
              • <b>बैकुलोवायरस (<i>Nucleopolyhedrovirus</i> वंश):</b> कीटों व आर्थ्रोपोड्स पर हमला करने वाले <b>जाति-विशिष्ट, संकीर्ण स्पेक्ट्रम</b> विषाणु — अन्य जीवों/पादपों को कोई हानि नहीं, अतः <b>समेकित पीड़क प्रबंधन (IPM)</b> हेतु सर्वोत्तम।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जैव-उर्वरक (Biofertilizers — 3 प्रमुख वर्ग):</b>
              <br />
              • <b>(i) राइजोबियम (<i>Rhizobium</i> जीवाणु):</b> लैग्यूमिनेसी (दलहनी) फसलों की जड़ ग्रंथिकाओं में <b>सहजीवी नाइट्रोजन स्थिरीकरण</b> करता है। <i>(मुक्तजीवी N<sub>2</sub> स्थिरीकरण जीवाणु: <b>एजोटोबैक्टर व एजोस्पाइरिलम</b>।)</i>
              <br />
              • <b>(ii) माइकोराइजा (Mycorrhiza / कवकमूल):</b> जिम्नोस्पर्म व उच्च पादपों की जड़ों के साथ कवक (मुख्य वंश <b><i>ग्लोमस / Glomus</i></b>) का सहजीवी संबंध — यह मिट्टी से <b>फॉस्फोरस अवशोषण</b> बढ़ाता है तथा मूलजनित रोगजनकों, लवणता व सूखे से सुरक्षा देता है। यह 2 प्रकार का होता है: <b>बाह्य माइकोराइजा</b> (जड़ के अधिचर्म के बाहर) व <b>अन्तः माइकोराइजा</b> (जड़ के वल्कुट तक अंदर, अंतश्चर्म के बाहर)।
              <br />
              • <b>(iii) साइनोबैक्टीरिया / नील-हरित शैवाल (BGA):</b> <b><i>एनाबीना (Anabaena), नॉस्टॉक (Nostoc)</i></b> तथा <i>ऑसिलेटोरिया</i> — वायुमंडलीय N<sub>2</sub> का स्थिरीकरण करते हैं; <b>धान के खेतों (Paddy Fields)</b> के लिए सर्वश्रेष्ठ जैव-उर्वरक!
            </li>
          </ul>
        </section>
     )}
    </>
 );
};
