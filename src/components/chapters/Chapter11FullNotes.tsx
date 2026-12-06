import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter11FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. परिचय, सिद्धांत एवं प्रथम पुनर्योगज DNA */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जैव प्रौद्योगिकी परिचय, सिद्धांत एवं प्रथम पुनर्योगज DNA (Principles of Biotechnology)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ जैव प्रौद्योगिकी (Biotechnology) क्या है? — EFB परिभाषा
            </span>
            • <b>सरल परिभाषा:</b> जीवों, सजीव तंत्रों या कोशिकीय अवयवों (जैसे एंजाइम) से जुड़ी तकनीकों का उपयोग करके <b>मानव के लिए उपयोगी उत्पाद व सेवाएँ</b> तैयार करना <b>जैव प्रौद्योगिकी</b> कहलाता है।
            <br />
            • <b>प्राचीन बनाम आधुनिक जैव प्रौद्योगिकी:</b> पहले दही, सिरका, ब्रेड और शराब (सूक्ष्मजीवों के किण्वन से) बनाना <b>प्राचीन जैव प्रौद्योगिकी</b> था; आज <b>पुनर्योगज DNA तकनीक (rDNA Technology)</b>, टेस्ट-ट्यूब बेबी (IVF), जीन संश्लेषण, DNA वैक्सीन व त्रुटिपूर्ण जीन सुधार <b>नवीन जैव प्रौद्योगिकी</b> है।
            <br />
            • <b>EFB (European Federation of Biotechnology) परिभाषा:</b> &ldquo;नए उत्पादों व सेवाओं के लिए प्राकृतिक विज्ञान तथा जीवों, कोशिकाओं, इनके अंगों व आण्विक अनुरूपों का समायोजन।&rdquo;
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            आधुनिक जैव प्रौद्योगिकी के दो मुख्य सिद्धांत (2 Core Principles — VVI)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(i) आनुवंशिक अभियांत्रिकी (Genetic Engineering):</b> इसके जनक <b>पॉल बर्ग (Paul Berg)</b> हैं। इसमें किसी जीव के आनुवंशिक पदार्थ (DNA या RNA) के रसायन में परिवर्तन कर (वांछित जीन जोड़कर, हटाकर या सुधारकर) उसे परपोषी जीव में प्रवेश कराया जाता है ताकि जीव का <b>लक्षण प्रारूप (Phenotype)</b> बदल सके।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(ii) रासायनिक / जैवप्रक्रम अभियांत्रिकी (Chemical / Bioprocess Engineering):</b> इसमें <b>रोगाणुरहित (Sterile — सूक्ष्मजीव संदूषण मुक्त)</b> वातावरण बनाकर केवल वांछित सूक्ष्मजीवों या सुकेंद्रकी कोशिकाओं की वृद्धि कराई जाती है, जिससे बड़े पैमाने पर <b>प्रतिजैविक (Antibiotics), टीके (Vaccines) व एंजाइम</b> बनाए जाते हैं।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 प्रथम पुनर्योगज DNA (First rDNA) का निर्माण — कोहन एवं बॉयर (1972)
            </span>
            • <b>वैज्ञानिक एवं वर्ष:</b> <b>स्टेनले कोहन (Stanley Cohen)</b> एवं <b>हर्बर्ट बॉयर (Herbert Boyer)</b> ने सन् <b>1972</b> में पहला पुनर्योगज DNA बनाया।
            <br />
            • <b>प्रक्रिया:</b> उन्होंने <b><i>साल्मोनेला टाइफीम्यूरियम (Salmonella typhimurium)</i></b> जीवाणु के मूल <b>प्लाज्मिड (Plasmid)</b> से <b>प्रतिजैविक प्रतिरोधी जीन (Antibiotic resistance gene)</b> को <b>आण्विक कैंची (Restriction Enzyme)</b> से काटकर अलग किया और <b>DNA लाइगेज</b> की मदद से एक संवाहक प्लाज्मिड से जोड़कर <b>rDNA</b> बनाया।
            <br />
            • इस rDNA को <b><i>ई. कोलाई (E. coli)</i></b> जीवाणु में प्रवेश कराया गया, जहाँ <i>E. coli</i> के <b>DNA पॉलीमरेज</b> ने उसकी अनेक प्रतियाँ बना लीं — इसे ही <b>जीन क्लोनिंग (Gene Cloning)</b> कहते हैं।
          </div>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 किसी जीव के आनुवंशिक रूपांतरण के 3 मूलभूत चरण (3 Basic Steps)</span>
            <div className="flow-chain">
              <span className="flow-node">1. वांछित जीन युक्त DNA की पहचान</span>
              <span className="flow-arrow">➔</span>
              <span className="flow-node">2. चिह्नित DNA का परपोषी में रूपांतरण</span>
              <span className="flow-arrow">➔</span>
              <span className="flow-node">3. परपोषी में सुरक्षित रखना व संतति में स्थानांतरण</span>
            </div>
          </div>
        </section>
     )}

      {/* 2. पुनर्योगज DNA तकनीक के प्रमुख उपकरण (Tools of rDNA Technology) */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. पुनर्योगज DNA तकनीक के उपकरण: प्रतिबंधन एंजाइम, पॉलीमरेज व लाइगेज (Tools of rDNA)
          </h2>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (i) प्रतिबंधन एंजाइम (Restriction Enzymes — आण्विक कैंचियाँ / रासायनिक चाकू)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              ये एंजाइम केवल <b>द्विसूत्री DNA (dsDNA)</b> को विशिष्ट पहचान स्थलों से काटते हैं। ये <b>न्यूक्लिएज (Nuclease)</b> वर्ग के बड़े समूह में आते हैं। अब तक जीवाणुओं के <b>230 से अधिक प्रभेदों</b> से <b>900 से अधिक प्रतिबंधन एंजाइम</b> पृथक्कृत किए जा चुके हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रथम खोजा गया प्रतिबंधन एंडोन्यूक्लिएज:</b> <b>Hind II</b> — यह हमेशा DNA को एक विशेष <b>6 क्षार युग्म (6 base pairs)</b> वाले विशिष्ट अनुक्रम (पहचान अनुक्रम) पर काटता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>न्यूक्लिएज के दो प्रकार:</b>
              <br />
              • <b>(A) एक्सोन्यूक्लिएज (Exonuclease):</b> यह DNA के <b>बाहरी सिरों (Ends)</b> से एक-एक करके न्यूक्लियोटाइड अलग करता है।
              <br />
              • <b>(B) एंडोन्यूक्लिएज (Endonuclease):</b> यह DNA के <b>भीतर विशिष्ट पहचान स्थलों (Palindromic sites)</b> पर कट लगाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पेलिन्ड्रोमिक न्यूक्लियोटाइड अनुक्रम (Palindrome — VVI 2 Marks):</b> जैसे हिंदी/अंग्रेजी के शब्द <b>&ldquo;कनक&rdquo;, &ldquo;नमन&rdquo;, &ldquo;MALAYALAM&rdquo;</b> आगे और पीछे दोनों ओर से एक जैसे पढ़े जाते हैं, वैसे ही DNA के दोनों रज्जुकों में <b>समान अभिविन्यास (5&prime; ➔ 3&prime;)</b> में आगे व पीछे से एक समान पढ़ा जाने वाला क्षार क्रम <b>पेलिन्ड्रोम</b> कहलाता है।
              <br />
              <b>EcoRI का पेलिन्ड्रोम:</b> <b>5&prime;-G↓AATTC-3&prime;</b> तथा पूरक रज्जुक <b>3&prime;-CTTAA↑G-5&prime;</b> — यह केंद्र से थोड़ा हटकर <b>G व A के बीच</b> काटता है, जिससे एकल रज्जुकी लटकते हुए <b>चिपचिपे सिरे (Sticky Ends)</b> बनते हैं जो H-बंध द्वारा आसानी से जुड़ जाते हैं!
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
                सारणी 11.1: प्रतिबंधन एंजाइम का नामकरण नियम (उदाहरण: EcoRI)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>अक्षर / भाग</th>
                      <th>अर्थ (Meaning)</th>
                      <th>EcoRI में उदाहरण</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">पहला अक्षर (E)</td>
                      <td>जीवाणु का <b>वंश (Genus)</b> — हमेशा Capital</td>
                      <td><i><b>E</b>scherichia</i></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">दूसरा व तीसरा अक्षर (co)</td>
                      <td>जीवाणु की <b>जाति (Species)</b> — Small letters</td>
                      <td><i><b>co</b>li</i></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">चौथा अक्षर (R)</td>
                      <td>जीवाणु का <b>प्रभेद (Strain)</b></td>
                      <td><b>RY13</b> प्रभेद</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">रोमन अंक (I)</td>
                      <td>जीवाणु के उस प्रभेद से एंजाइम <b>पृथक्करण का क्रम</b></td>
                      <td>प्रथम (1st) पृथक्कृत एंजाइम</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ (ii) पॉलीमरेज एवं लाइगेज एंजाइम (Polymerase &amp; Ligase)
            </span>
            • <b>DNA पॉलीमरेज (DNA Polymerase):</b> यह टेम्पलेट DNA पर पूरक न्यूक्लियोटाइड जोड़कर (बहुलीकरण) पुनर्योगज DNA की अनेक प्रतियाँ बनाता है। <i>(नोट: यदि mRNA से पूरक DNA यानी <b>cDNA</b> बनाना हो, तो <b>रिवर्स ट्रांसक्रिप्टेज़</b> एंजाइम प्रयुक्त होता है।)</i>
            <br />
            • <b>DNA लाइगेज (DNA Ligase — आण्विक गोंद / Molecular Glue):</b> एक ही प्रतिबंधन एंजाइम (जैसे EcoRI) से कटे वाहक DNA व विजातीय DNA के चिपचिपे सिरों के बीच <b>फॉस्फोडाइएस्टर बंध</b> बनाकर उन्हें जोड़कर <b>पुनर्योगज DNA (rDNA)</b> तैयार करता है।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-11-diagram-1"
              caption="चित्र 11.1: EcoRI द्वारा पेलिन्ड्रोम कटाव (Sticky Ends) एवं DNA लाइगेज द्वारा पुनर्योगज DNA निर्माण"
            >
              <svg viewBox="0 0 680 205" className="w-full h-auto" role="img" aria-label="EcoRI Sticky Ends and rDNA Formation">
                <rect x="6" y="6" width="668" height="193" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">EcoRI प्रतिबंधन एंजाइम की क्रियाविधि एवं पुनर्योगज DNA (rDNA) निर्माण</text>

                {/* Vector DNA */}
                <rect x="20" y="38" width="215" height="62" rx="7" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="127" y="54" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e3a8a">संवाहक DNA (Vector / Plasmid)</text>
                <text x="127" y="72" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">5&prime;— G ↓ A A T T C —3&prime;</text>
                <text x="127" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">3&prime;— C T T A A ↑ G —5&prime;</text>

                {/* Foreign DNA */}
                <rect x="20" y="114" width="215" height="62" rx="7" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="127" y="130" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#854d0e">विजातीय DNA (Foreign DNA)</text>
                <text x="127" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">5&prime;— G ↓ A A T T C —3&prime;</text>
                <text x="127" y="164" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">3&prime;— C T T A A ↑ G —5&prime;</text>

                {/* Arrow EcoRI */}
                <line x1="238" y1="69" x2="294" y2="95" stroke="#dc2626" strokeWidth="2" />
                <line x1="238" y1="145" x2="294" y2="115" stroke="#dc2626" strokeWidth="2" />
                <rect x="242" y="92" width="60" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.2" />
                <text x="272" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">EcoRI कट</text>

                {/* Sticky ends */}
                <rect x="308" y="46" width="150" height="122" rx="7" fill="#f8fafc" stroke="#64748b" strokeWidth="1.3" />
                <text x="383" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#0f172a">चिपचिपे सिरे (Sticky Ends)</text>
                <text x="383" y="84" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1d4ed8">5&prime;— G</text>
                <text x="383" y="98" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1d4ed8">3&prime;— C T T A A</text>
                <text x="383" y="114" textAnchor="middle" fontSize="8.2" fill="#dc2626">+ (पूरक H-बंध)</text>
                <text x="383" y="132" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b45309">A A T T C —3&prime;</text>
                <text x="383" y="146" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b45309">G —5&prime;</text>
                <text x="383" y="161" textAnchor="middle" fontSize="7.8" fill="#475569">समान एंजाइम = समान सिरे</text>

                {/* Arrow Ligase */}
                <line x1="460" y1="107" x2="510" y2="107" stroke="#16a34a" strokeWidth="2.2" />
                <polygon points="510,103 518,107 510,111" fill="#16a34a" />
                <text x="486" y="97" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#166534">DNA</text>
                <text x="486" y="122" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#166534">लाइगेज</text>

                {/* rDNA Result */}
                <rect x="520" y="54" width="142" height="106" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.6" />
                <text x="591" y="74" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">पुनर्योगज DNA</text>
                <text x="591" y="88" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#15803d">(Recombinant DNA)</text>
                <text x="591" y="112" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">5&prime;—G<tspan fill="#b45309">AATTC</tspan>—3&prime;</text>
                <text x="591" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">3&prime;—CTTAA<tspan fill="#b45309">G</tspan>—5&prime;</text>
                <text x="591" y="148" textAnchor="middle" fontSize="8" fill="#166534">➔ E. coli में जीन क्लोनिंग</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. क्लोनिंग वाहक (pBR322) एवं सक्षम परपोषी में DNA प्रवेश */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. क्लोनिंग वाहक (Cloning Vectors — pBR322) एवं सक्षम परपोषी (Competent Host)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ क्लोनिंग वाहक (Cloning Vectors) — प्लाज्मिड एवं जीवाणुभोजी (Bacteriophage)
            </span>
            • <b>प्लाज्मिड (Plasmid):</b> जीवाणुओं में पाया जाने वाला <b>गुणसूत्रबाह्य (Extrachromosomal), गोलाकार, द्विसूत्री व स्वतः प्रतिकृति</b> करने वाला DNA। कुछ प्लाज्मिड की प्रति कोशिका केवल 1–2 प्रतियाँ होती हैं, जबकि कुछ की <b>15–100 प्रतियाँ</b> तक हो सकती हैं। जीवाणुभोजी की प्रतिरूप संख्या और भी अधिक होती है।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            एक आदर्श क्लोनिंग वाहक के 4 आवश्यक लक्षण (VVI 2/5 Marks)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. प्रतिकृतियन का उद्भव (Origin of Replication — ori):</b> यह वह DNA अनुक्रम है जहाँ से प्रतिकृति (Replication) शुरू होती है। इससे जुड़ा कोई भी विजातीय DNA परपोषी में प्रतिकृति कर सकता है। यह जोड़े गए DNA की <b>प्रतिरूप संख्या (Copy number)</b> को भी नियंत्रित करता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. वरण योग्य चिह्नक (Selectable Marker):</b> यह <b>रूपांतरित (Transformants)</b> व <b>अरूपांतरित (Non-transformants)</b> कोशिकाओं की पहचान कर अरूपांतरित को हटाने में मदद करता है। <i>E. coli</i> हेतु मुख्य चिह्नक जीन: <b>एम्पिसिलिन (amp<sup>R</sup>), क्लोरैम्फेनिकॉल, टेट्रासाइक्लिन (tet<sup>R</sup>) तथा कैनामाइसिन</b> प्रतिरोधी जीन।
              <br />
              • <b>निवेशन निष्क्रियता (Insertional Inactivation):</b> यदि विजातीय DNA को <b>β-गैलेक्टोसाइडेज</b> एंजाइम के कूटलेखन अनुक्रम में जोड़ा जाए, तो वह एंजाइम निष्क्रिय हो जाता है — वर्णजनक पदार्थ की उपस्थिति में <b>पुनर्योगज कॉलोनी रंगहीन (सफेद)</b> तथा <b>अपुनर्योगज कॉलोनी नीली</b> दिखती है!
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. क्लोनिंग स्थल (Cloning Sites):</b> विजातीय DNA जोड़ने हेतु वाहक में किसी एक प्रतिबंधन एंजाइम के लिए <b>एकल पहचान स्थल</b> होना चाहिए (अनेक स्थल होने पर वाहक के कई टुकड़े हो जाएँगे)। उदाहरण: <b>pBR322</b> प्लाज्मिड — इसमें <b>amp<sup>R</sup></b> क्षेत्र में <b>Pst I, Pvu I</b>; <b>tet<sup>R</sup></b> क्षेत्र में <b>BamH I, Sal I</b>; तथा अन्य स्थल <b>EcoR I, Cla I, Hind III, ori, rop</b> (प्रतिकृति में भाग लेने वाले प्रोटीन का कूटलेखन) व <b>Pvu II</b> होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>4. पादपों व जंतुओं में क्लोनिंग वाहक:</b>
              <br />
              • <b>द्विबीजपत्री पादप हेतु:</b> जीवाणु <b><i>एग्रोबैक्टीरियम ट्यूमीफेशियंस (Agrobacterium tumefaciens)</i></b> प्रकृति में अपने <b>Ti प्लाज्मिड (T-DNA)</b> से पादपों में अर्बुद (ट्यूमर) बनाता है। वैज्ञानिकों ने इसके रोगजनक भाग को <b>अहानिकारक (Disarmed)</b> बनाकर इसे पादपों में वांछित जीन पहुँचाने का सर्वश्रेष्ठ वाहक बना दिया है!
              <br />
              • <b>जंतुओं हेतु:</b> रोगजनक <b>रेट्रोवायरस (Retrovirus)</b> को अहानिकारक बनाकर जंतु कोशिकाओं में उपयोगी जीन स्थानांतरित करने का संवाहक बनाया गया है।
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
                सारणी 11.2: सक्षम परपोषी (Competent Host) में विजातीय DNA प्रवेश की प्रमुख विधियाँ (VVI)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>विधि का नाम</th>
                      <th>लक्षित कोशिका</th>
                      <th>कार्यविधि (सरल भाषा में)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">1. द्विसंयोजी धनायन (Ca<sup>2+</sup>) + ताप आघात (Heat Shock)</td>
                      <td><b>जीवाणु कोशिका</b> (जैसे <i>E. coli</i>)</td>
                      <td>DNA जलरागी (Hydrophilic) है, झिल्ली पार नहीं कर सकता। जीवाणु को <b>Ca<sup>2+</sup></b> से उपचारित कर <b>बर्फ ➔ 42°C ताप आघात ➔ पुनः बर्फ</b> पर रखने से झिल्ली के छिद्रों से rDNA अंदर चला जाता है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">2. सूक्ष्म अंतःक्षेपण (Micro-injection)</td>
                      <td><b>जंतु कोशिका</b></td>
                      <td>अत्यंत सूक्ष्म सुई द्वारा पुनर्योगज DNA को सीधे <b>जंतु कोशिका के केंद्रक (Nucleus)</b> में डाल दिया जाता है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">3. जीन गन / बायोलिस्टिक्स (Gene Gun / Biolistics)</td>
                      <td><b>पादप कोशिका</b></td>
                      <td>DNA से आवृत <b>सोने (Gold) या टंगस्टन (Tungsten)</b> के अतिसूक्ष्म कणों की उच्च वेग से पादप कोशिकाओं पर बमबारी (दागना) की जाती है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">4. अहानिकारक रोगजनक संवाहक</td>
                      <td>पादप व जंतु</td>
                      <td>अहानिकारक <b>Ti प्लाज्मिड</b> (पादप) या <b>रेट्रोवायरस</b> (जंतु) कोशिका को संक्रमित कर rDNA भीतर पहुँचाते हैं।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-11-diagram-2"
              caption="चित्र 11.2: क्लोनिंग संवाहक pBR322 की संरचना एवं एगारोज जेल इलेक्ट्रोफोरेसिस (छोटे DNA खंड एनोड के पास)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="pBR322 Vector and Agarose Gel Electrophoresis">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Left: pBR322 */}
                <text x="170" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">(A) ई. कोलाई क्लोनिंग संवाहक: pBR322</text>
                <circle cx="170" cy="116" r="64" fill="none" stroke="#1e40af" strokeWidth="7" />
                {/* ampR arc highlight */}
                <path d="M 109 98 A 64 64 0 0 1 154 54" fill="none" stroke="#dc2626" strokeWidth="9" />
                {/* tetR arc highlight */}
                <path d="M 196 58 A 64 64 0 0 1 232 104" fill="none" stroke="#16a34a" strokeWidth="9" />
                {/* ori arc */}
                <path d="M 116 150 A 64 64 0 0 0 165 180" fill="none" stroke="#ca8a04" strokeWidth="9" />
                {/* rop arc */}
                <path d="M 195 175 A 64 64 0 0 0 227 144" fill="none" stroke="#7c3aed" strokeWidth="9" />

                <text x="170" y="114" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">pBR322</text>
                <text x="170" y="128" textAnchor="middle" fontSize="8" fill="#475569">गोलाकार प्लाज्मिड</text>

                {/* Labels around pBR322 */}
                <text x="170" y="42" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#1e3a8a">EcoR I · Cla I · Hind III</text>
                <text x="72" y="68" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#dc2626">ampᴿ</text>
                <text x="64" y="81" textAnchor="middle" fontSize="7.6" fill="#991b1b">Pvu I, Pst I</text>
                <text x="266" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#166534">tetᴿ</text>
                <text x="275" y="85" textAnchor="middle" fontSize="7.6" fill="#15803d">BamH I, Sal I</text>
                <text x="90" y="176" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#854d0e">ori (प्रतिरूप संख्या)</text>
                <text x="255" y="170" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6d28d9">rop (Pvu II)</text>

                {/* Divider */}
                <line x1="340" y1="18" x2="340" y2="196" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,3" />

                {/* Right: Gel Electrophoresis */}
                <text x="510" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">(B) एगारोज जेल इलेक्ट्रोफोरेसिस</text>
                <rect x="364" y="40" width="292" height="122" rx="7" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
                {/* Cathode & Anode */}
                <text x="380" y="56" fontSize="9.5" fontWeight="700" fill="#fca5a5">कैथोड (−)</text>
                <text x="615" y="56" fontSize="9.5" fontWeight="700" fill="#86efac">एनोड (+)</text>
                {/* Wells */}
                <rect x="378" y="66" width="12" height="16" rx="2" fill="#e2e8f0" />
                <rect x="378" y="92" width="12" height="16" rx="2" fill="#e2e8f0" />
                <rect x="378" y="118" width="12" height="16" rx="2" fill="#e2e8f0" />
                <rect x="378" y="140" width="12" height="14" rx="2" fill="#e2e8f0" />
                <text x="384" y="176" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#334155">कूप (Wells)</text>

                {/* DNA Bands (Orange glow in UV + EtBr) */}
                {/* Lane 1: uncut */}
                <rect x="424" y="68" width="16" height="12" rx="2" fill="#fb923c" />
                {/* Lane 2, 3, 4: digested bands */}
                <rect x="442" y="94" width="10" height="12" rx="1.5" fill="#fb923c" />
                <rect x="502" y="94" width="8" height="12" rx="1.5" fill="#fdba74" />
                <rect x="582" y="94" width="6" height="12" rx="1.5" fill="#fed7aa" />

                <rect x="458" y="120" width="10" height="12" rx="1.5" fill="#fb923c" />
                <rect x="530" y="120" width="7" height="12" rx="1.5" fill="#fdba74" />
                <rect x="608" y="120" width="6" height="12" rx="1.5" fill="#fed7aa" />

                <rect x="474" y="141" width="9" height="11" rx="1.5" fill="#fb923c" />
                <rect x="556" y="141" width="7" height="11" rx="1.5" fill="#fdba74" />
                <rect x="624" y="141" width="5" height="11" rx="1.5" fill="#fed7aa" />

                {/* Direction arrow */}
                <line x1="418" y1="176" x2="626" y2="176" stroke="#ea580c" strokeWidth="2" />
                <polygon points="626,172 634,176 626,180" fill="#ea580c" />
                <text x="455" y="191" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">बड़े DNA खंड (धीमे)</text>
                <text x="605" y="191" textAnchor="middle" fontSize="8" fontWeight="700" fill="#c2410c">छोटे DNA खंड (तेज ➔ दूर)</text>
                <text x="515" y="203" textAnchor="middle" fontSize="7.8" fill="#475569">EtBr अभिरंजन + UV प्रकाश = चमकीली नारंगी पट्टियाँ ➔ क्षालन (Elution)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. पुनर्योगज DNA तकनीक के प्रक्रम: विलगन, जेल इलेक्ट्रोफोरेसिस, PCR, बायोरिएक्टर व अनुप्रवाह */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram || options.includeFacts) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. पुनर्योगज DNA तकनीक के प्रक्रम: विलगन, इलेक्ट्रोफोरेसिस, PCR, बायोरिएक्टर व अनुप्रवाह
          </h2>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            चरण 1: आनुवंशिक पदार्थ (DNA) का विलगन एवं स्पूलिंग (Isolation &amp; Spooling)
          </h3>
          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 11.3: कोशिका भित्ति घोलने वाले पाचक एंजाइम (1-Mark VVI)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>कोशिका / जीव</th>
                      <th>कोशिका भित्ति तोड़ने वाला एंजाइम</th>
                      <th>अशुद्धियाँ हटाने व DNA अवक्षेपण हेतु</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">जीवाणु (Bacteria)</td>
                      <td><b>लाइसोजाइम (Lysozyme)</b></td>
                      <td rowSpan={3}>
                        • <b>RNA हटाने हेतु:</b> राइबोन्यूक्लिएज (RNase)<br />
                        • <b>प्रोटीन हटाने हेतु:</b> प्रोटिएज (Protease)<br />
                        • <b>DNA अवक्षेपण:</b> <b>शीत एथेनॉल (Chilled Ethanol)</b> ➔ पतले सफेद धागों को छड़ से घुमाकर निकालना = <b>स्पूलिंग (Spooling)</b>।
                      </td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">पादप कोशिका (Plant)</td>
                      <td><b>सेल्युलेज (Cellulase)</b></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">कवक (Fungi)</td>
                      <td><b>काइटिनेज (Chitinase)</b></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            चरण 2: DNA खंडों का पृथक्करण — एगारोज जेल इलेक्ट्रोफोरेसिस (Gel Electrophoresis)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              प्रतिबंधन एंजाइम से कटे <b>ऋणावेशित DNA खंडों</b> को विद्युत क्षेत्र में <b>एगारोज जेल</b> (समुद्री घास/शैवाल से प्राप्त प्राकृतिक बहुलक) के माध्यम से <b>एनोड (+)</b> की ओर चलाया जाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              जेल के <b>छलनी प्रभाव (Sieving effect)</b> के कारण <b>छोटे DNA टुकड़े अधिक दूरी तय करते हैं</b> और बड़े टुकड़े पीछे रह जाते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              शुद्ध DNA आँखों से नहीं दिखता — अतः इसे <b>इथीडियम ब्रोमाइड (Ethidium Bromide — EtBr)</b> से अभिरंजित कर <b>पराबैंगनी (UV) प्रकाश</b> में देखने पर <b>चमकीली नारंगी रंग की पट्टियाँ</b> दिखती हैं। जेल से इन पट्टियों को काटकर शुद्ध DNA निकालना <b>क्षालन (Elution)</b> कहलाता है।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            चरण 3: PCR (पॉलीमरेज़ शृंखला अभिक्रिया) द्वारा वांछित जीन का प्रवर्धन (VVI 5 Marks)
          </h3>
          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 PCR (Polymerase Chain Reaction) — खोज: कैरी मुलिस (Kary Mullis, 1983/1985)
            </span>
            • <b>उद्देश्य:</b> पात्रे (In vitro) विधि से किसी वांछित जीन/DNA खंड की कम समय में <b>करोड़ों से 1 अरब प्रतियाँ</b> बनाना (रोग निदान व अपराध विज्ञान में भी उपयोगी)।
            <br />
            • <b>तीन मुख्य चरण:</b>
            <br />
            &nbsp;&nbsp;1. <b>निष्क्रियकरण / विकृतीकरण (Denaturation, ~94°C):</b> उच्च ताप पर द्विसूत्री DNA के H-बंध टूटकर दोनों रज्जुक अलग हो जाते हैं।
            <br />
            &nbsp;&nbsp;2. <b>तापानुशीलन (Annealing, ~50°–60°C):</b> दो छोटे रासायनिक संश्लेषित <b>प्राइमर (Primers — ऑलिगोन्यूक्लियोटाइड)</b> दोनों रज्जुकों के 3&prime; सिरों पर जुड़ते हैं।
            <br />
            &nbsp;&nbsp;3. <b>प्रसार (Extension, ~72°C):</b> तापस्थायी <b>Taq DNA पॉलीमरेज</b> (जो गर्म झरनों के जीवाणु <b><i>थर्मस एक्वेटिकस / Thermus aquaticus</i></b> से मिलता है) डीऑक्सीन्यूक्लियोटाइड जोड़कर नई DNA शृंखला बनाता है। <b>30 चक्रों में ~1 अरब (10<sup>9</sup>) प्रतियाँ</b> बन जाती हैं!
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            चरण 4 व 5: सतत संवर्धन, बायोरिएक्टर (Bioreactor) एवं अनुप्रवाह संसाधन (Downstream Processing)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पुनर्योगज प्रोटीन (Recombinant Protein):</b> यदि कोई प्रोटीन कूटलेखन जीन किसी विषमजात परपोषी में अभिव्यक्त होता है, तो उससे बने प्रोटीन को पुनर्योगज प्रोटीन कहते हैं। <b>सतत संवर्धन तंत्र</b> में एक ओर से प्रयुक्त माध्यम निकाला जाता है और दूसरी ओर से ताजा माध्यम डाला जाता है ताकि कोशिकाएँ सक्रिय <b>लॉग / घातांकी प्रावस्था (Exponential phase)</b> में बनी रहें।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बायोरिएक्टर (Bioreactor — 100 से 1000 लीटर क्षमता):</b> यह बड़े बर्तन जैसा संयंत्र है जहाँ सूक्ष्मजीवों, पादप या जंतु कोशिकाओं से कच्चे माल को जैविक रूप से विशिष्ट उत्पादों/एंजाइमों में बदला जाता है।
              <br />
              • <b>सर्वाधिक प्रयुक्त प्रकार:</b> <b>विलोडन हौज बायोरिएक्टर (Stirred-tank Bioreactor)</b> — (A) <b>साधारण विलोडन हौज</b> व (B) <b>दंड-विलोडन हौज (Sparged Stirred-tank)</b> जिसमें रोगाणुरहित हवा के बुलबुले भेजकर <b>ऑक्सीजन स्थानांतरण का सतही क्षेत्रफल</b> बढ़ाया जाता है।
              <br />
              • <b>प्रमुख भाग:</b> घुमावदार आधार (अंतर्वस्तु मिश्रण हेतु), विलोडक/प्रक्षोभक तंत्र (Agitator), O<sub>2</sub> प्रदाय तंत्र, झाग नियंत्रण तंत्र, ताप व pH नियंत्रण तंत्र तथा <b>प्रतिचयन पट्टद्वार (Sampling Port)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अनुप्रवाह संसाधन (Downstream Processing — VVI 2 Marks):</b> जैव-संश्लेषण पूरा होने के बाद उत्पाद को बाजार में भेजने से पहले <b>पृथक्करण (Separation) एवं शुद्धिकरण (Purification)</b> के प्रक्रमों से गुजारा जाता है। इसमें उचित <b>परिरक्षक (Preservative)</b> के साथ संरूपण, औषधियों का <b>चिकित्सीय परीक्षण (Clinical trials)</b> तथा कठोर <b>गुणवत्ता नियंत्रण (Quality control)</b> शामिल होता है।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-11-diagram-3"
              caption="चित्र 11.3: PCR के 3 चरण (Taq पॉलीमरेज) एवं विलोडन हौज बायोरिएक्टर (Stirred-Tank Bioreactor)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="PCR 3 Steps and Stirred Tank Bioreactor">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Left: PCR */}
                <text x="178" y="25" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="#991b1b">(A) PCR के 3 चरण (कैरी मुलिस)</text>

                <rect x="20" y="36" width="314" height="44" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.2" />
                <text x="32" y="52" fontSize="9" fontWeight="700" fill="#991b1b">1. निष्क्रियकरण (Denaturation — ~94°C)</text>
                <text x="32" y="69" fontSize="8.2" fill="#7f1d1d">ऊष्मा से dsDNA के दोनों रज्जुक (5&prime;→3&prime; व 3&prime;→5&prime;) अलग होते हैं</text>

                <text x="177" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">↓</text>

                <rect x="20" y="97" width="314" height="44" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
                <text x="32" y="113" fontSize="9" fontWeight="700" fill="#1e3a8a">2. तापानुशीलन (Annealing — ~50–60°C)</text>
                <text x="32" y="130" fontSize="8.2" fill="#1d4ed8">दोनों एकल रज्जुकों के 3&prime; सिरों पर 2 प्राइमर (Primers) जुड़ते हैं</text>

                <text x="177" y="153" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16a34a">↓</text>

                <rect x="20" y="158" width="314" height="44" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="32" y="174" fontSize="9" fontWeight="700" fill="#166534">3. प्रसार (Extension — ~72°C · Taq पॉलीमरेज)</text>
                <text x="32" y="191" fontSize="8.2" fill="#14532d">Thermus aquaticus एंजाइम ➔ 30 चक्रों में ~1 अरब DNA प्रतियाँ!</text>

                {/* Divider */}
                <line x1="350" y1="18" x2="350" y2="198" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,3" />

                {/* Right: Bioreactor */}
                <text x="515" y="25" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="#1e3a8a">(B) साधारण विलोडन हौज बायोरिएक्टर</text>

                {/* Motor */}
                <rect x="488" y="35" width="44" height="18" rx="3" fill="#334155" />
                <text x="510" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill="#ffffff">मोटर</text>

                {/* Tank body with curved bottom */}
                <path d="M 454 62 L 566 62 L 566 158 Q 566 184 510 184 Q 454 184 454 158 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
                {/* Culture broth */}
                <path d="M 456 96 L 564 96 L 564 157 Q 564 182 510 182 Q 456 182 456 157 Z" fill="#bae6fd" />

                {/* Central shaft & flat impellers */}
                <line x1="510" y1="53" x2="510" y2="164" stroke="#1e293b" strokeWidth="3" />
                {/* Foam breaker */}
                <rect x="486" y="76" width="48" height="6" rx="2" fill="#64748b" />
                {/* Impeller blades */}
                <rect x="476" y="120" width="68" height="7" rx="2" fill="#0f172a" />
                <rect x="476" y="150" width="68" height="7" rx="2" fill="#0f172a" />

                {/* Sterile air pipe */}
                <path d="M 426 168 L 498 168" stroke="#16a34a" strokeWidth="2.5" />
                <circle cx="502" cy="164" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1" />
                <circle cx="520" cy="144" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1" />
                <circle cx="492" cy="134" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1" />
                <circle cx="526" cy="112" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1" />

                {/* Side labels */}
                <text x="404" y="79" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#475569">झाग विच्छेदक</text>
                <line x1="436" y1="79" x2="484" y2="79" stroke="#64748b" strokeWidth="1" />

                <text x="402" y="125" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#0f172a">चपटे फलक विलोडक</text>
                <line x1="444" y1="123" x2="474" y2="123" stroke="#0f172a" strokeWidth="1" />

                <text x="400" y="170" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#166534">रोगाणुरहित वायु</text>

                <text x="618" y="84" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#991b1b">pH व ताप नियंत्रण</text>
                <line x1="566" y1="82" x2="582" y2="82" stroke="#dc2626" strokeWidth="1" />

                <text x="618" y="114" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#1e3a8a">संवर्धन शोरबा (Broth)</text>
                <line x1="564" y1="112" x2="578" y2="112" stroke="#1e3a8a" strokeWidth="1" />

                <text x="618" y="152" textAnchor="middle" fontSize="7.8" fontWeight="700" fill="#7c3aed">प्रतिचयन द्वार</text>
                <line x1="566" y1="150" x2="585" y2="150" stroke="#7c3aed" strokeWidth="1.5" />

                <text x="510" y="200" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0369a1">क्षमता: 100–1000 लीटर | घुमावदार आधार (बेहतर मिश्रण)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeFacts && (
            <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
              <span className="box-title">⚡ वन-लाइनर बोर्ड बूस्टर (BSEB 1-Mark Sure-Shot)</span>
              • आनुवंशिक अभियांत्रिकी के जनक: <b>पॉल बर्ग</b> | प्रथम rDNA: <b>कोहन व बॉयर (1972)</b> (<i>Salmonella typhimurium</i> प्लाज्मिड + <i>E. coli</i>)।
              <br />
              • आण्विक कैंची: <b>प्रतिबंधन एंडोन्यूक्लिएज</b> (प्रथम: <b>Hind II</b>) | आण्विक गोंद: <b>DNA लाइगेज</b>।
              <br />
              • <b>EcoRI</b> पहचान स्थल: <b>5&prime;-GAATTC-3&prime;</b> | DNA अवक्षेपण: <b>शीत एथेनॉल (स्पूलिंग)</b> | जेल अभिरंजन: <b>EtBr + UV (नारंगी पट्टी)</b>।
              <br />
              • PCR खोज: <b>कैरी मुलिस</b> | एंजाइम: <b>Taq पॉलीमरेज (<i>Thermus aquaticus</i>)</b> | पादप वाहक: <b>Ti प्लाज्मिड (<i>Agrobacterium</i>)</b>।
            </div>
         )}
        </section>
     )}
    </>
 );
};
