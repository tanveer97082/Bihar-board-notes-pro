import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter6FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. न्यूक्लिक अम्ल, न्यूक्लियोटाइड संरचना, चारगाफ नियम व वाटसन-क्रिक मॉडल */}
      {(options.includeOverview || options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. न्यूक्लिक अम्ल (DNA व RNA), चारगाफ नियम एवं वाटसन-क्रिक द्विकुंडलिनी मॉडल
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ खोज एवं मूल संरचना (क्लास नोट्स)
            </span>
            • <b>फ्रेडरिक मिश्चर (Friedrich Miescher, 1869)</b> ने केंद्रक में एक अम्लीय पदार्थ खोजा और उसे <b>न्यूक्लिन (Nuclein)</b> कहा; बाद में <b>अल्टमान (Altman)</b> ने इसे <b>न्यूक्लिक अम्ल (Nucleic Acid)</b> नाम दिया।
            <br />
            • न्यूक्लिक अम्ल <b>न्यूक्लियोटाइड्स का लंबा बहुलक (Polymer)</b> है (जैसे ईंट से घर बनता है, वैसे ही न्यूक्लियोटाइड से DNA/RNA बनता है)।
            <br />
            • <b>न्यूक्लियोसाइड (Nucleoside)</b> = पेंटोज शर्करा + नाइट्रोजनी क्षारक | <b>न्यूक्लियोटाइड (Nucleotide)</b> = न्यूक्लियोसाइड + फॉस्फेट समूह (H<sub>3</sub>PO<sub>4</sub>)। फॉस्फेट के कारण DNA <b>अम्लीय व ऋणावेशित (−ve)</b> होता है।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            न्यूक्लियोटाइड के 3 घटक एवं मानव DNA की लंबाई
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. पेंटोज शर्करा (5-कार्बन):</b> DNA में <b>डीऑक्सीराइबोज (C<sub>5</sub>H<sub>10</sub>O<sub>4</sub>)</b> तथा RNA में <b>राइबोज (C<sub>5</sub>H<sub>10</sub>O<sub>5</sub>)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. नाइट्रोजनी क्षारक (Nitrogenous Bases):</b> (i) <b>प्यूरीन (Purines):</b> एडिनीन (<b>A</b>) व ग्वानीन (<b>G</b>)। (ii) <b>पिरिमिडीन (Pyrimidines):</b> DNA में साइटोसीन (<b>C</b>) व थायमीन (<b>T</b>); जबकि RNA में थायमीन के स्थान पर <b>यूरेसिल (U)</b> होता है (RNA में T अनुपस्थित, DNA में U अनुपस्थित)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. फॉस्फेट समूह (H<sub>3</sub>PO<sub>4</sub>):</b> न्यूक्लियोटाइड्स को 3′–5′ फॉस्फोडाइएस्टर बंध से जोड़ता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>DNA की लंबाई:</b> मानव अगुणित कोशिका (शुक्राणु/अंडाणु) = <b>3.3 × 10<sup>9</sup> bp</b>; मानव द्विगुणित कोशिका = <b>6.6 × 10<sup>9</sup> bp</b> → कुल लंबाई = 6.6 × 10<sup>9</sup> × 0.34 × 10<sup>−9</sup> m = <b>लगभग 2.2 मीटर</b>। <i>E. coli</i> में = <b>4.6 × 10<sup>6</sup> bp</b>।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 चारगाफ का नियम (Erwin Chargaff) एवं वाटसन-क्रिक मॉडल (1953) — 5-Mark VVI</span>
            • <b>चारगाफ का नियम:</b> द्वि-रज्जुक DNA में प्यूरीन और पिरिमिडीन की मात्रा सदैव बराबर होती है: <b>A + G = C + T</b> अर्थात् <b>(A + G) / (C + T) = 1</b> तथा <b>A = T</b> व <b>G = C</b>।
            <br />
            • <b>वाटसन (अमेरिका) एवं क्रिक (ब्रिटेन) का द्विकुंडलिनी मॉडल (1953):</b>
            <br />
            (1) DNA <b>दो पॉलीन्यूक्लियोटाइड शृंखलाओं</b> का बना होता है, जिसका बाहरी आधार (Backbone) <b>शर्करा + फॉस्फेट</b> का होता है और क्षार भीतर की ओर होते हैं।
            <br />
            (2) दोनों शृंखलाएँ <b>प्रतिसमानांतर (Antiparallel)</b> होती हैं — एक <b>5′ → 3′</b> तो दूसरी <b>3′ → 5′</b>।
            <br />
            (3) दोनों रज्जुक के क्षार आपस में <b>हाइड्रोजन बंध</b> से जुड़ते हैं: <b>A = T</b> (2 H-बंध) तथा <b>G ≡ C</b> (3 H-बंध)।
            <br />
            (4) सदैव प्यूरीन के सामने पिरिमिडीन जुड़ता है, जिससे दोनों हेलिक्स के बीच की दूरी समान (<b>20 Å या 2.0 nm</b>) रहती है।
            <br />
            (5) दोनों शृंखलाएँ <b>दक्षिणावर्ती (Right-handed)</b> कुंडलित हैं। एक पूर्ण घुमाव (Pitch) की लंबाई = <b>3.4 nm (34 Å)</b> जिसमें लगभग <b>10 क्षार युग्म</b> होते हैं; दो क्रमागत क्षार युग्मों के बीच की दूरी = <b>0.34 nm (3.4 Å)</b>। इसमें प्रमुख खाँच (Major groove) व लघु खाँच (Minor groove) पाई जाती हैं।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-6-diagram-1"
              caption="चित्र 6.1: वाटसन एवं क्रिक का DNA द्विकुंडलिनी मॉडल (3.4 nm पिच, 0.34 nm दूरी, 2.0 nm व्यास, A=T, G≡C)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="Watson Crick DNA Double Helix">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Horizontal DNA Double Helix */}
                <text x="340" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d">DNA द्विकुंडलिनी मॉडल (वाटसन एवं क्रिक, 1953)</text>
                {/* Polarity labels */}
                <text x="40" y="72" fontSize="12" fontWeight="700" fill="#1d4ed8">5′</text>
                <text x="40" y="152" fontSize="12" fontWeight="700" fill="#b91c1c">3′</text>
                <text x="628" y="72" fontSize="12" fontWeight="700" fill="#1d4ed8">3′</text>
                <text x="628" y="152" fontSize="12" fontWeight="700" fill="#b91c1c">5′</text>
                {/* Strands */}
                <path d="M 60 70 C 140 70, 170 150, 260 150 C 350 150, 380 70, 470 70 C 540 70, 575 150, 620 150" fill="none" stroke="#2563eb" strokeWidth="5" />
                <path d="M 60 150 C 140 150, 170 70, 260 70 C 350 70, 380 150, 470 150 C 540 150, 575 70, 620 70" fill="none" stroke="#dc2626" strokeWidth="5" />
                {/* Base pairs rungs */}
                <line x1="95" y1="74" x2="95" y2="146" stroke="#0f766e" strokeWidth="2.5" strokeDasharray="4,2" />
                <text x="95" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">A = T</text>
                <line x1="135" y1="84" x2="135" y2="136" stroke="#7c3aed" strokeWidth="2.5" />
                <text x="135" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">G ≡ C</text>
                <line x1="230" y1="76" x2="230" y2="144" stroke="#0f766e" strokeWidth="2.5" strokeDasharray="4,2" />
                <text x="230" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">T = A</text>
                <line x1="275" y1="72" x2="275" y2="148" stroke="#7c3aed" strokeWidth="2.5" />
                <text x="275" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">C ≡ G</text>
                <line x1="315" y1="80" x2="315" y2="140" stroke="#0f766e" strokeWidth="2.5" strokeDasharray="4,2" />
                <text x="315" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">A = T</text>
                <line x1="430" y1="76" x2="430" y2="144" stroke="#7c3aed" strokeWidth="2.5" />
                <text x="430" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">G ≡ C</text>
                <line x1="475" y1="72" x2="475" y2="148" stroke="#0f766e" strokeWidth="2.5" strokeDasharray="4,2" />
                <text x="475" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">A = T</text>
                <line x1="515" y1="82" x2="515" y2="138" stroke="#7c3aed" strokeWidth="2.5" />
                <text x="515" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">C ≡ G</text>

                {/* Dimensions */}
                <line x1="60" y1="48" x2="470" y2="48" stroke="#15803d" strokeWidth="1.5" />
                <line x1="60" y1="43" x2="60" y2="53" stroke="#15803d" strokeWidth="1.5" />
                <line x1="470" y1="43" x2="470" y2="53" stroke="#15803d" strokeWidth="1.5" />
                <text x="265" y="43" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">1 पूर्ण घुमाव (Pitch) = 3.4 nm (34 Å) ≈ 10 क्षार युग्म</text>

                <line x1="595" y1="70" x2="595" y2="150" stroke="#9333ea" strokeWidth="1.5" />
                <text x="588" y="112" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#6b21a8">व्यास 20 Å (2 nm)</text>

                {/* Legend bar */}
                <rect x="24" y="168" width="632" height="30" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
                <text x="340" y="187" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                  दो क्षार युग्मों के बीच दूरी = 0.34 nm (3.4 Å)  |  शर्करा-फॉस्फेट रीढ़  |  A=T (2 H-बंध), G≡C (3 H-बंध)  |  चारगाफ: A+G = C+T
                </text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 2. सेंट्रल डोग्मा, RNA संसार, अनुलेखन (Transcription) एवं DNA पैकेजिंग */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. सेंट्रल डोग्मा, अनुलेखन (Transcription), RNA संसार एवं DNA पैकेजिंग
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔄 सेंट्रल डोग्मा (Central Dogma — फ्रांसिस क्रिक)</span>
            आनुवंशिक सूचना का एकदिशीय बहाव:
            <br />
            <b>DNA ➔ (प्रतिकृति / Replication) DNA ➔ (अनुलेखन / Transcription) mRNA ➔ (स्थानांतरण / Translation) प्रोटीन</b>
            <br />
            • <b>विपरीत अनुलेखन (Reverse Transcription):</b> कुछ विषाणुओं (जैसे HIV / रेट्रोवायरस) में सूचना विपरीत दिशा में बहती है: <b>RNA ➔ DNA ➔ mRNA ➔ प्रोटीन</b>।
            <br />
            • <b>RNA संसार (RNA World):</b> RNA एकल रज्जुकी, राइबोज शर्करा व यूरेसिल युक्त होता है; यह आनुवंशिक पदार्थ (TMV, HIV) व उत्प्रेरक (राइबोजाइम) दोनों कार्य करता है। 3 प्रमुख प्रकार: <b>mRNA</b> (संदेशवाहक), <b>tRNA</b> (स्थानांतरण / अनुकूलक), <b>rRNA</b> (राइबोसोमल)।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            अनुलेखन (Transcription) — DNA से mRNA निर्माण की क्रियाविधि
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभाषा व स्थान:</b> DNA के एक रज्जुक से पूरक RNA (mRNA) के बनने की प्रक्रिया; यूकैरियोट्स में यह <b>केंद्रक (Nucleus)</b> में होती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>टेम्पलेट व कोडिंग रज्जुक:</b> जिसकी ध्रुवता <b>3′ → 5′</b> होती है वह <b>टेम्पलेट रज्जुक (Master strand)</b> कहलाता है (इसी को पढ़कर RNA बनता है)। दूसरी <b>5′ → 3′</b> शृंखला <b>कोडिंग (कूटलेखन) रज्जुक</b> कहलाती है जिसका क्रम नए mRNA जैसा होता है (बस T के स्थान पर U)। अनुलेखन की दिशा सदैव <b>5′ → 3′</b> होती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अनुलेखन इकाई के 3 भाग:</b> (1) <b>उन्नायक (Promoter)</b>, (2) <b>संरचनात्मक जीन (Structural Gene)</b>, (3) <b>समापक (Terminator)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रोकैरियोट्स में 3 चरण:</b> (i) <b>प्रारंभन (Initiation):</b> RNA पॉलीमरेज़ + <b>सिग्मा कारक (σ factor)</b> उन्नायक से जुड़ते हैं और DNA कुंडली खुलती है। (ii) <b>दीर्घीकरण (Elongation):</b> σ कारक अलग होकर mRNA शृंखला लंबी होती है। (iii) <b>समापन (Termination):</b> समापक पर <b>रो कारक (ρ / Rho factor)</b> जुड़ता है और नवनिर्मित mRNA व एंजाइम अलग हो जाते हैं।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            DNA कुंडली की पैकेजिंग (2.2 मीटर DNA का छोटे केंद्रक में समाना)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रोकैरियोट्स (जैसे <i>E. coli</i>):</b> स्पष्ट केंद्रक झिल्ली नहीं होती, फिर भी ऋणावेशित DNA धनावेशित नॉन-हिस्टोन प्रोटीन से जुड़कर बड़े लूप के रूप में व्यवस्थित रहता है जिसे <b>केंद्रकाभ (Nucleoid)</b> कहते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>यूकैरियोट्स (न्यूक्लियोसोम मॉडल):</b> ऋणावेशित DNA धनावेशित क्षारीय प्रोटीन <b>हिस्टोन (लाइसिन व आर्जीनिन समृद्ध)</b> पर लिपटा रहता है। हिस्टोन 5 प्रकार के हैं: <b>H<sub>1</sub>, H<sub>2</sub>A, H<sub>2</sub>B, H<sub>3</sub>, H<sub>4</sub></b>। इनमें से H<sub>2</sub>A, H<sub>2</sub>B, H<sub>3</sub>, H<sub>4</sub> के 2-2 अणु मिलकर <b>हिस्टोन अष्टक (Histone Octamer = 8 अणु)</b> बनाते हैं। इस अष्टक के चारों ओर लगभग <b>200 क्षार युग्म (bp)</b> DNA लिपटकर <b>न्यूक्लियोसोम (Nucleosome)</b> बनाता है (इलेक्ट्रॉन सूक्ष्मदर्शी में ‘धागे में मनके’ जैसा)। <b>H<sub>1</sub> हिस्टोन</b> लॉक/लिंकर का कार्य करता है। उच्च स्तर की पैकेजिंग के लिए <b>गैर-हिस्टोन गुणसूत्रीय प्रोटीन (NHC proteins)</b> चाहिए।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>यूक्रोमैटिन बनाम हेटेरोक्रोमैटिन:</b> <b>यूक्रोमैटिन (Euchromatin)</b> ढीले-ढाले बंधे, हल्के अभिरंजित व <b>अनुलेखन हेतु सक्रिय</b> होते हैं; जबकि <b>हेटेरोक्रोमैटिन (Heterochromatin)</b> सघन बंधे, गाढ़े रंग के व <b>निष्क्रिय</b> होते हैं।
            </li>
          </ul>
        </section>
     )}

      {/* 3. आनुवंशिक पदार्थ की खोज — 3 ऐतिहासिक प्रयोग */}
      {(options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. आनुवंशिक पदार्थ (DNA) की खोज — 3 ऐतिहासिक प्रयोग (BSEB VVI)
          </h2>
          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[24%]">वैज्ञानिक व वर्ष</th>
                    <th className="w-[26%]">प्रयुक्त जीव / सामग्री</th>
                    <th className="w-[50%]">प्रयोग का मुख्य परिणाम एवं निष्कर्ष</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>1. फ्रेडरिक ग्रिफिथ (1928)</b><br />रूपांतरीय सिद्धांत</td>
                    <td><i>Streptococcus pneumoniae</i> (S-उग्र व R-अनुग्र प्रभेद) व चूहे</td>
                    <td>S-स्ट्रेन → चूहा मरा; R-स्ट्रेन → जीवित; ताप-मृत S → जीवित; <b>ताप-मृत S + जीवित R → चूहा मरा</b> (जीवित S मिला)। निष्कर्ष: कोई <b>रूपांतरण कारक</b> मृत S से R में गया।</td>
                  </tr>
                  <tr>
                    <td><b>2. एवरी, मैक्लियॉड व मैकार्टी (1933–44)</b><br />जैव-रासायनिक सत्यापन</td>
                    <td>प्रोटीएज, RNase व DNase एंजाइम</td>
                    <td>प्रोटीएज व RNase से रूपांतरण नहीं रुका, परंतु <b>DNase डालने पर रूपांतरण रुक गया</b> → सिद्ध हुआ कि <b>DNA ही रूपांतरण कारक है</b>।</td>
                  </tr>
                  <tr>
                    <td><b>3. हर्शी एवं चेज (1952)</b><br />असंदिग्ध प्रमाण</td>
                    <td>जीवाणुभोजी (Bacteriophage) + <i>E. coli</i> + रेडियोधर्मी <b><sup>32</sup>P</b> (DNA) व <b><sup>35</sup>S</b> (प्रोटीन)</td>
                    <td>संक्रमण, ब्लेंडिंग व अपकेंद्रण के बाद जीवाणु कोशिका के भीतर केवल <b><sup>32</sup>P (DNA)</b> गया, जबकि <b><sup>35</sup>S (प्रोटीन)</b> बाहर रह गया → <b>असंदिग्ध सिद्ध कि DNA ही आनुवंशिक पदार्थ है</b>।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}
        </section>
     )}

      {/* 4. स्थानांतरण (Translation), आनुवंशिक कूट व DNA प्रतिकृति */}
      {(options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. आनुवंशिक कूट (Genetic Code), स्थानांतरण एवं DNA प्रतिकृति (Replication)
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ आनुवंशिक कूट (Genetic Code) — जॉर्ज गैमो, निरेनबर्ग, हरगोबिंद खुराना, मैथाई व ओकोआ
            </span>
            • <b>जॉर्ज गैमो (George Gamow)</b> ने बताया कि 20 अमीनो अम्लों को कोड करने के लिए 4 क्षारों का <b>त्रिक (Triplet)</b> संयोजन चाहिए: <b>4<sup>3</sup> = 4 × 4 × 4 = 64 प्रकूट (Codons)</b>।
            <br />
            • <b>6 प्रमुख विशेषताएँ:</b> (1) कूट त्रिक (Triplet) होता है। (2) 64 में से <b>61 कोडॉन</b> अमीनो अम्ल बनाते हैं और <b>3 समापन कूट (Stop/Nonsense codons)</b> हैं: <b>UAA, UAG, UGA</b>। (3) <b>AUG</b> दोहरा कार्य करता है — यह <b>मीथियोनीन (Methionine)</b> को कोड करता है और <b>प्रारंभन कूट (Start codon)</b> भी है। (4) <b>अपह्रासित (Degenerate):</b> एक अमीनो अम्ल के लिए एक से अधिक कोडॉन। (5) <b>असंदिग्ध व विशिष्ट</b>, <b>कॉमा-रहित (Comma-less)</b> तथा लगभग <b>सार्वभौमिक (Universal)</b>।
            <br />
            • <b>स्थानांतरण / अनुवादन (Translation):</b> कोशिकाद्रव्य में <b>राइबोसोम</b> पर mRNA (5′→3′) के क्रम के अनुसार tRNA अमीनो अम्ल लाता है जो <b>पेप्टाइड बंध</b> से जुड़कर पॉलीपेप्टाइड (प्रोटीन) बनाते हैं।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            DNA प्रतिकृति (Replication) — मेसेल्सन-स्टॉल प्रयोग (1958) एवं क्रियाविधि
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अर्धसंरक्षी प्रतिकृति (Semiconservative — वाटसन-क्रिक 1953):</b> प्रत्येक नए DNA अणु में एक पुराना पैतृक रज्जुक और एक नया पूरक रज्जुक होता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मेसेल्सन एवं स्टॉल का प्रयोग (1958):</b> <i>E. coli</i> (कोशिका चक्र <b>20 मिनट</b>) को कई पीढ़ियों तक <b>भारी समस्थानिक <sup>15</sup>N</b> युक्त माध्यम (<sup>15</sup>NH<sub>4</sub>Cl — नोट: यह भारी समस्थानिक है, रेडियोधर्मी नहीं) में उगाया, फिर सामान्य <b><sup>14</sup>NH<sub>4</sub>Cl</b> माध्यम में स्थानांतरित कर <b>CsCl घनत्व प्रवणता अपकेंद्रण</b> से जाँचा। <b>20 मिनट (पहली पीढ़ी)</b> बाद 100% संकर (<sup>15</sup>N–<sup>14</sup>N) DNA तथा <b>40 मिनट (दूसरी पीढ़ी)</b> बाद 50% संकर (<sup>15</sup>N–<sup>14</sup>N) व 50% हल्का (<sup>14</sup>N–<sup>14</sup>N) DNA मिला → <b>अर्धसंरक्षी प्रतिकृति सिद्ध!</b>
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रतिकृति के चरण व एंजाइम:</b> (1) उत्पत्ति स्थल (<b>Ori</b>) से प्रारंभन। (2) <b>DNA हेलिकेज (Helicase)</b> H-बंध तोड़कर कुंडली खोलता है व <b>टोपोआइसोमरेज</b> तनाव कम करता है → Y-आकार का <b>प्रतिकृति द्विशाख (Replication Fork)</b> बनता है। (3) <b>RNA प्राइमर</b> जुड़ता है। (4) <b>DNA पॉलीमरेज़</b> केवल <b>5′ → 3′ दिशा</b> में बहुलकीकरण करता है: अतः <b>3′ → 5′ टेम्पलेट</b> पर <b>सतत संश्लेषण (Leading strand)</b> तथा <b>5′ → 3′ टेम्पलेट</b> पर <b>असतत संश्लेषण (Lagging strand — ओकाजाकी खंड / Okazaki fragments)</b> होता है, जिन्हें <b>DNA लाइगेज (Ligase)</b> जोड़ देता है।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-6-diagram-2"
              caption="चित्र 6.2: (बाएँ) न्यूक्लियोसोम पैकेजिंग मॉडल (हिस्टोन अष्टक + H1 + 200 bp DNA) | (दाएँ) DNA प्रतिकृति द्विशाख (Leading व Okazaki खंड)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="Nucleosome and DNA Replication Fork">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: Nucleosome */}
                <rect x="16" y="16" width="308" height="183" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="170" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#854d0e">न्यूक्लियोसोम संरचना (यूकैरियोट्स)</text>
                {/* Histone octamer core */}
                <ellipse cx="165" cy="108" rx="54" ry="40" fill="#fde047" stroke="#a16207" strokeWidth="2" />
                <text x="165" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#713f12">हिस्टोन अष्टक (+ve)</text>
                <text x="165" y="116" textAnchor="middle" fontSize="9" fill="#713f12">2×(H₂A, H₂B, H₃, H₄)</text>
                {/* Wrapped DNA */}
                <path d="M 55 122 C 95 122, 108 72, 165 72 C 222 72, 232 138, 165 142 C 110 144, 118 90, 165 90 C 218 90, 235 122, 285 122" fill="none" stroke="#1d4ed8" strokeWidth="4" />
                {/* H1 Histone lock */}
                <rect x="212" y="116" width="32" height="18" rx="4" fill="#dc2626" />
                <text x="228" y="129" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">H₁</text>
                <text x="170" y="172" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">ऋणावेशित DNA (~200 bp) लिपटा हुआ</text>
                <text x="170" y="187" textAnchor="middle" fontSize="9" fill="#475569">H₁ लॉक/लिंकर | NHC प्रोटीन = उच्च पैकेजिंग</text>

                {/* Right: Replication Fork */}
                <rect x="338" y="16" width="326" height="183" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="501" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">प्रतिकृति द्विशाख (Replication Fork)</text>
                {/* Stem of Y */}
                <line x1="490" y1="48" x2="490" y2="90" stroke="#1d4ed8" strokeWidth="3.5" />
                <line x1="512" y1="48" x2="512" y2="90" stroke="#1d4ed8" strokeWidth="3.5" />
                <text x="480" y="54" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#1e3a8a">3′</text>
                <text x="522" y="54" fontSize="9.5" fontWeight="700" fill="#1e3a8a">5′</text>
                {/* Helicase */}
                <polygon points="501,84 484,104 518,104" fill="#f59e0b" stroke="#b45309" strokeWidth="1.2" />
                <text x="501" y="76" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400e">हेलिकेज</text>
                {/* Left fork arm: 3'->5' template -> Leading 5'->3' */}
                <line x1="490" y1="90" x2="392" y2="176" stroke="#1d4ed8" strokeWidth="3.5" />
                <line x1="486" y1="108" x2="412" y2="174" stroke="#16a34a" strokeWidth="3.5" />
                <text x="384" y="180" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#1e3a8a">5′</text>
                <text x="408" y="130" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#15803d">सतत (Leading)</text>
                <text x="404" y="143" textAnchor="end" fontSize="8.5" fill="#166534">5′ → 3′ (निरंतर)</text>
                {/* Right fork arm: 5'->3' template -> Lagging Okazaki */}
                <line x1="512" y1="90" x2="610" y2="176" stroke="#1d4ed8" strokeWidth="3.5" />
                <line x1="520" y1="106" x2="544" y2="128" stroke="#dc2626" strokeWidth="3.5" />
                <line x1="552" y1="135" x2="576" y2="156" stroke="#dc2626" strokeWidth="3.5" />
                <line x1="584" y1="163" x2="600" y2="176" stroke="#dc2626" strokeWidth="3.5" />
                <text x="618" y="180" fontSize="9.5" fontWeight="700" fill="#1e3a8a">3′</text>
                <text x="580" y="122" fontSize="9.5" fontWeight="700" fill="#b91c1c">असतत (Lagging)</text>
                <text x="580" y="135" fontSize="8.5" fill="#991b1b">ओकाजाकी खंड</text>
                <text x="501" y="191" textAnchor="middle" fontSize="9" fontWeight="700" fill="#14532d">DNA पॉलीमरेज़: सदैव 5′→3′ | DNA लाइगेज: ओकाजाकी खंड जोड़ता है</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 5. जीन नियमन, लैक ओपेरॉन, मानव जीनोम परियोजना (HGP) एवं DNA अंगुलिछापी */}
      {(options.includeKeyPoints || options.includeFacts || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. लैक ओपेरॉन, मानव जीनोम परियोजना (HGP) एवं DNA अंगुलिछापी (DNA Fingerprinting)
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जीन की 3 इकाइयाँ (सेमोर बेंजर / Seymour Benzer, 1955–62):</b> <b>सिस्ट्रॉन (Cistron)</b> = क्रियात्मक इकाई, <b>रिकॉन (Recon)</b> = पुनर्योजन इकाई, <b>म्यूटॉन (Muton)</b> = उत्परिवर्तन इकाई। मानव में ~20,000–25,000 जीन (~90% एक कोशिका में निष्क्रिय, ~10% सक्रिय)। स्थान बदलने वाले जीन = <b>जंपिंग जीन / ट्रांसपोसॉन्स (Transposons — बारबरा मैक्लिंटॉक)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>लैक ओपेरॉन (Lac Operon — फ्रांस्वा जैकब व जैक मोनोड, 1961):</b> <i>E. coli</i> में लैक्टोज के पाचन का नियंत्रण। इसमें नियामक जीन (<b>i</b>), उन्नायक (<b>P</b>), प्रचालक (<b>O</b>) व 3 संरचनात्मक जीन (<b>z, y, a</b>) होते हैं: <b>z</b> → β-गैलेक्टोसाइडेज, <b>y</b> → परमिएज, <b>a</b> → ट्रांसएसीटाइलेज। <b>लैक्टोज अनुपस्थित (OFF):</b> i से बना दमनकारी (Repressor) O से चिपककर अनुलेखन रोक देता है। <b>लैक्टोज उपस्थित (ON):</b> लैक्टोज (प्रेरक / Inducer) दमनकारी को निष्क्रिय कर देता है और तीनों एंजाइम बनने लगते हैं।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              🧬 मानव जीनोम परियोजना (HGP: 1990–2003, 13 वर्ष) — 8 मुख्य विशेषताएँ
            </span>
            US Dept. of Energy व National Institute of Health की महापरियोजना (जैवसूचना विज्ञान / Bioinformatics का जन्म):
            <br />
            (1) मानव जीनोम में कुल <b>3164.7 मिलियन (316.47 करोड़) क्षार युग्म</b> होते हैं।
            (2) एक औसत जीन में लगभग <b>3,000 क्षार</b> होते हैं।
            (3) सबसे बड़ी ज्ञात मानव जीन <b>डिस्ट्रोफिन (Dystrophin)</b> है जिसमें <b>2.4 मिलियन (24 लाख) क्षार</b> होते हैं।
            (4) सभी मनुष्यों में <b>99.9% DNA बिल्कुल समान</b> होता है (केवल <b>0.1%</b> अंतर पहचान बनाता है)।
            (5) जीनोम का <b>2% से कम</b> भाग प्रोटीन का कूटलेखन करता है।
            (6) खोजे गए 50% से अधिक जीनों के कार्य अभी अज्ञात हैं।
            (7) जीनोम के बहुत बड़े हिस्से में पुनरावृत्त अनुक्रम (Repetitive DNA) मिलते हैं।
            (8) <b>गुणसूत्र-1 (Chromosome 1) में सर्वाधिक 2968 जीन</b> तथा <b>Y-गुणसूत्र में सबसे कम 231 जीन</b> होते हैं।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            DNA अंगुलिछापी (DNA Fingerprinting — एलेक जेफ्रीज, 1985)
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            <b>आधार:</b> अनुषंगी DNA (Satellite DNA) में पाए जाने वाले <b>VNTR (Variable Number of Tandem Repeats / मिनीसैटेलाइट)</b> की लंबाई हर व्यक्ति (एकयुग्मजी जुड़वाँ को छोड़कर) में अलग होती है। <b>नमूना:</b> रक्त (WBC), बाल की जड़, त्वचा, लार, वीर्य। <b>भारत का प्रमुख केंद्र:</b> <b>CCMB, हैदराबाद</b> (भारतीय जनक: <b>डॉ. लालजी सिंह</b>)।
            <br />
            <b>6 प्रमुख चरण (Southern Blotting तकनीक):</b> (1) DNA का पृथक्करण → (2) प्रतिबंधन एंडोन्यूक्लिएज द्वारा DNA को काटना → (3) जेल इलेक्ट्रोफोरेसिस द्वारा खंडों को अलग करना → (4) नायलॉन/नाइट्रोसेलुलोज झिल्ली पर स्थानांतरण (सदर्न ब्लॉटिंग) → (5) रेडियोधर्मी VNTR प्रोब से संकरण → (6) <b>ऑटोरेडियोग्राफी (Autoradiography)</b> द्वारा बैंड की पहचान। <b>उपयोग:</b> अपराध/फॉरेंसिक जाँच, पितृत्व विवाद व दुर्घटना में शव की पहचान।
          </p>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-6-diagram-3"
              caption="चित्र 6.3: लैक ओपेरॉन (Lac Operon — जैकब व मोनोड) एवं DNA फिंगरप्रिंटिंग के 6 चरण"
            >
              <svg viewBox="0 0 680 205" className="w-full h-auto" role="img" aria-label="Lac Operon and DNA Fingerprinting">
                <rect x="6" y="6" width="668" height="193" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Top: Lac Operon */}
                <rect x="16" y="16" width="648" height="92" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="340" y="33" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">लैक ओपेरॉन (Lac Operon — लैक्टोज की उपस्थिति में ON अवस्था)</text>
                {/* Genes */}
                <rect x="34" y="44" width="54" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" />
                <text x="61" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">P</text>
                <rect x="92" y="44" width="64" height="24" rx="4" fill="#fecaca" stroke="#dc2626" />
                <text x="124" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991b1b">i (नियामक)</text>
                <rect x="160" y="44" width="56" height="24" rx="4" fill="#dbeafe" stroke="#1d4ed8" />
                <text x="188" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">P</text>
                <rect x="220" y="44" width="66" height="24" rx="4" fill="#fef08a" stroke="#ca8a04" />
                <text x="253" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#854d0e">O (प्रचालक)</text>
                <rect x="292" y="44" width="118" height="24" rx="4" fill="#bbf7d0" stroke="#16a34a" />
                <text x="351" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">z (β-गैलेक्टोसाइडेज)</text>
                <rect x="414" y="44" width="104" height="24" rx="4" fill="#bbf7d0" stroke="#16a34a" />
                <text x="466" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">y (परमिएज)</text>
                <rect x="522" y="44" width="124" height="24" rx="4" fill="#bbf7d0" stroke="#16a34a" />
                <text x="584" y="60" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">a (ट्रांसएसीटाइलेज)</text>
                <text x="340" y="94" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e293b">
                  प्रेरक (लैक्टोज) + दमनकारी प्रोटीन ➔ निष्क्रिय दमनकारी ➔ प्रचालक (O) खुला ➔ z, y, a जीन का अनुलेखन (लैक mRNA) चालू!
                </text>

                {/* Bottom: DNA Fingerprinting 6 steps */}
                <rect x="16" y="116" width="648" height="74" rx="8" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.5" />
                <text x="340" y="133" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9d174d">DNA अंगुलिछापी (एलेक जेफ्रीज — VNTR आधारित 6 चरण)</text>
                <rect x="26" y="143" width="94" height="36" rx="5" fill="#ffffff" stroke="#be185d" />
                <text x="73" y="159" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#831843">1. DNA पृथक्करण</text>
                <text x="73" y="172" textAnchor="middle" fontSize="8" fill="#475569">(रक्त/बाल/लार)</text>
                <text x="128" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be185d">→</text>
                <rect x="136" y="143" width="96" height="36" rx="5" fill="#ffffff" stroke="#be185d" />
                <text x="184" y="159" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#831843">2. एंजाइम से कटाई</text>
                <text x="184" y="172" textAnchor="middle" fontSize="8" fill="#475569">(एंडोन्यूक्लिएज)</text>
                <text x="240" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be185d">→</text>
                <rect x="248" y="143" width="94" height="36" rx="5" fill="#ffffff" stroke="#be185d" />
                <text x="295" y="159" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#831843">3. इलेक्ट्रोफोरेसिस</text>
                <text x="295" y="172" textAnchor="middle" fontSize="8" fill="#475569">(खंड पृथक्करण)</text>
                <text x="350" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be185d">→</text>
                <rect x="358" y="143" width="92" height="36" rx="5" fill="#ffffff" stroke="#be185d" />
                <text x="404" y="159" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#831843">4. सदर्न ब्लॉटिंग</text>
                <text x="404" y="172" textAnchor="middle" fontSize="8" fill="#475569">(नायलॉन झिल्ली)</text>
                <text x="458" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be185d">→</text>
                <rect x="466" y="143" width="88" height="36" rx="5" fill="#ffffff" stroke="#be185d" />
                <text x="510" y="159" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#831843">5. VNTR प्रोब</text>
                <text x="510" y="172" textAnchor="middle" fontSize="8" fill="#475569">(रेडियोधर्मी संकरण)</text>
                <text x="562" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#be185d">→</text>
                <rect x="570" y="143" width="86" height="36" rx="5" fill="#fce7f3" stroke="#be185d" />
                <text x="613" y="159" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#831843">6. ऑटोरेडियोग्राफी</text>
                <text x="613" y="172" textAnchor="middle" fontSize="8" fill="#475569">(X-रे फिल्म बैंड)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
