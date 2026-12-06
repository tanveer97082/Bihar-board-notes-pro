import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter3FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. मानव जनन का परिचय एवं यौवनारंभ */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. मानव जनन (Human Reproduction) एवं यौवनारंभ (Puberty)
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जनन (Reproduction):</b> कोई भी जीव अपने ही समान नए संतान उत्पन्न करके अपनी संख्या बढ़ाता है और धरती पर अपनी जाति का अस्तित्व बनाए रखता है — यही प्रक्रिया जनन कहलाती है। जनन मुख्यतः तीन प्रकार का होता है: <b>अलैंगिक, लैंगिक एवं कायिक जनन</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मानव जनन की मुख्य विशेषताएँ:</b> मानव <b>एकलिंगी (Unisexual)</b> होता है, इसमें <b>लैंगिक जनन (Sexual Reproduction)</b> होता है, यह <b>सजीवप्रजक / जरायुज (Viviparous)</b> है (सीधे शिशु को जन्म देता है) तथा इसमें स्पष्ट <b>लैंगिक द्विरूपता (Sexual Dimorphism)</b> यानी नर और मादा में बाहरी शारीरिक अंतर दिखाई देता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>यौवनारंभ (Puberty):</b> बचपन और वयस्कता के बीच की वह अवस्था जब शरीर में जनन अंग पूरी तरह विकसित होने लगते हैं और संतान उत्पन्न करने की क्षमता आ जाती है, <b>यौवनारंभ</b> कहलाती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>यौवनारंभ की आयु:</b> लड़कियों में लगभग <b>10–13 वर्ष</b> तथा लड़कों में लगभग <b>12–14 वर्ष</b>{' '}
।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>यौवनारंभ में होने वाले प्रमुख बदलाव:</b> (1) जनन अंगों का विकास, (2) युग्मकजनन (शुक्राणु व अंडाणु बनना) की शुरुआत, (3) निजी अंगों व बगल में बालों का उगना, (4) लड़कियों में स्तन विकास व मासिक चक्र प्रारंभ होना, (5) लड़कों में दाढ़ी-मूँछ, आवाज का भारी होना और शरीर के आकार-रूप में बदलाव।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 मानव जनन की प्रमुख घटनाओं का क्रम (NCERT Flow)</span>
            <div className="flow-chain">
              <span className="flow-node">युग्मकजनन (Gametogenesis)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">वीर्यसेचन (Insemination)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">निषेचन (Fertilization)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">अंतर्रोपण (Implantation)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">गर्भावधि (Gestation)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">प्रसव (Parturition)</span>
            </div>
          </div>
        </section>
     )}

      {/* 2. नर जनन तंत्र */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. नर जनन तंत्र (Male Reproductive System)
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            मानव का नर जनन तंत्र श्रोणि क्षेत्र (Pelvis region) में स्थित होता है। इसमें <b>एक जोड़ी वृषण (प्राथमिक लैंगिक अंग)</b>, <b>सहायक नलिकाएँ</b>, <b>सहायक ग्रंथियाँ</b> और <b>बाह्य जननेंद्रिया (शिश्न)</b> शामिल होते हैं।
          </p>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (क) वृषण (Testis) एवं वृषणकोष (Scrotum)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>स्थिति व तापमान:</b> 1 जोड़ी अंडाकार वृषण (लंबाई 4–5 cm, चौड़ाई 2–3 cm) उदरगुहा के बाहर जाँघों के बीच थैलीनुमा <b>वृषणकोष (Scrotum)</b> में स्थित होते हैं। वृषणकोष वृषण का तापमान शरीर के सामान्य तापमान (37°C) से <b>2–2.5°C कम</b> बनाए रखता है, जो शुक्राणुजनन के लिए अनिवार्य है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>आंतरिक संरचना:</b> वृषण सघन आवरण <b>ट्यूनिका अल्बुजीनिया (Tunica albuginea)</b> से घिरा होता है। प्रत्येक वृषण में लगभग <b>250 कक्ष</b> होते हैं जिन्हें <b>वृषण पालिकाएँ (Testicular lobules)</b> कहते हैं। प्रत्येक पालिका में <b>1 से 3</b> अत्यधिक कुंडलित <b>शुक्रजनक नलिकाएँ (Seminiferous tubules)</b> होती हैं, जहाँ शुक्राणु बनते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>शुक्रजनक नलिका की दो प्रकार की कोशिकाएँ:</b> (i) <b>नर जर्म कोशिकाएँ / शुक्राणुजन (Spermatogonia)</b> — अर्द्धसूत्री विभाजन करके शुक्राणु बनाती हैं; (ii) <b>सर्टोली कोशिकाएँ (Sertoli cells)</b> — विकासशील शुक्राणुओं को पोषण देती हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंतराली अवकाश एवं लीडिग कोशिकाएँ (Leydig Cells):</b> शुक्रजनक नलिकाओं के बाहर के खाली स्थान में छोटी रुधिर वाहिनियाँ और <b>अंतराली / लीडिग कोशिकाएँ</b> पाई जाती हैं। ये नर हार्मोन <b>एंड्रोजन (मुख्यतः टेस्टोस्टेरोन)</b> स्रावित करती हैं जो शुक्रजनन और नर के द्वितीयक लैंगिक लक्षणों को नियंत्रित करता है।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 नर सहायक नलिकाओं में शुक्राणु के परिवहन का सही मार्ग (100% VVI)</span>
            <div className="flow-chain">
              <span className="flow-node">शुक्रजनक नलिकाएँ</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">वृषण जालिका (Rete testis)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">शुक्र अपवाहिकाएँ (Vasa efferentia, 10–20)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">अधिवृषण (Epididymis, ~6m कुंडलित)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">शुक्रवाहक (Vas deferens, मूत्राशय पर लूप)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">स्खलन नलिका (Ejaculatory duct)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">मूत्रमार्ग (Urethra)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">मूत्रमार्ग मुख</span>
            </div>
          </div>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अधिवृषण (Epididymis):</b> लगभग 6 मीटर लंबी कुंडलित नली जहाँ शुक्राणु अस्थायी रूप से संचित व परिपक्व होकर गतिशीलता प्राप्त करते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>शुक्रवाहक (Vas deferens):</b> लगभग 25–45 cm लंबी नलिका जो उदर की ओर ऊपर जाकर मूत्राशय के ऊपर लूप बनाती है और शुक्राशय की वाहिनी से मिलकर <b>स्खलन नलिका</b> बनाती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>शिश्न (Penis):</b> यह नर का बाह्य मैथुन अंग है जो विशेष उत्थानशील ऊतकों का बना होता है। इसका आगे का उभरा भाग <b>शिश्न मुंड (Glans penis)</b> तथा उस पर ढीली त्वचा की परत <b>अग्रच्छद (Prepuce / Foreskin)</b> कहलाती है। <b>मूत्रमार्ग (Urethra)</b> मूत्र और वीर्य दोनों का उभयनिष्ठ मार्ग है।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                नर सहायक जनन ग्रंथियाँ (Male Accessory Glands) — सारणी
              </h3>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>ग्रंथि का नाम</th>
                      <th>संख्या</th>
                      <th>स्रावित पदार्थ व मुख्य कार्य</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">1. शुक्राशय (Seminal vesicles)</td>
                      <td>1 जोड़ी (2)</td>
                      <td>क्षारीय द्रव (वीर्य प्लाज्मा का ~60%); इसमें <b>फ्रक्टोज</b> (शुक्राणु को ऊर्जा), साइट्रेट व प्रोस्टाग्लैंडिंस होते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">2. प्रोस्टेट ग्रंथि (Prostate gland)</td>
                      <td>1 (एकल)</td>
                      <td>मूत्राशय के आधार पर स्थित; सफेद पतला प्रोस्टेटिक द्रव जिसमें <b>कैल्शियम व एंजाइम</b> होते हैं — शुक्राणु को सक्रिय करता है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">3. बल्बोयूरेथ्रल / काउपर्स ग्रंथि (Bulbourethral)</td>
                      <td>1 जोड़ी (2)</td>
                      <td>प्रोस्टेट के ठीक नीचे स्थित; क्षारीय श्लेष्मा द्रव स्रावित करती है जो मूत्रमार्ग की अम्लीयता खत्म कर <b>शिश्न का स्नेहन (Lubrication)</b> करता है।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">⭐ NCERT मुख्य तथ्य: वीर्य (Semen)</span>
            <b>वीर्य = शुक्राणु (Sperm) + शुक्रिय प्लाज्मा (Seminal Plasma)</b>। इसका pH लगभग <b>7.2–8.0 (क्षारीय)</b> होता है। शुक्रिय प्लाज्मा में प्रचुर मात्रा में <b>फ्रक्टोज, कैल्शियम तथा कुछ एंजाइम</b> पाए जाते हैं।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-3-diagram"
              caption="चित्र 3.1: मानव नर जनन तंत्र एवं वृषण के भीतर शुक्राणु मार्ग (NCERT Fig. 3.1)"
            >
              <svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="नर जनन तंत्र आरेख">
                <rect x="0" y="0" width="680" height="285" fill="#ffffff" />
                <text x="340" y="20" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1e3a8a" fontFamily="Noto Sans Devanagari, sans-serif">
                  मानव नर जनन तंत्र (Male Reproductive System) एवं वृषण काट
                </text>

                {/* Left: Male Reproductive System Schematic */}
                <g transform="translate(20, 30)">
                  <rect x="0" y="0" width="355" height="240" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="177" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f766e">श्रोणि क्षेत्र का पार्श्व आरेख</text>

                  {/* Urinary Bladder */}
                  <ellipse cx="145" cy="70" rx="34" ry="26" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
                  <text x="145" y="73" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#78350f">मूत्राशय</text>

                  {/* Ureter */}
                  <path d="M128 28 L134 46" stroke="#b45309" strokeWidth="2.5" fill="none" />
                  <text x="95" y="34" fontSize="9.5" fill="#334155">मूत्रवाहिनी</text>

                  {/* Seminal Vesicle */}
                  <ellipse cx="205" cy="75" rx="18" ry="11" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
                  <line x1="223" y1="73" x2="262" y2="62" stroke="#1d4ed8" strokeWidth="1" />
                  <text x="266" y="65" fontSize="9.5" fontWeight="700" fill="#1e3a8a">शुक्राशय (1 जोड़ी)</text>

                  {/* Prostate */}
                  <ellipse cx="164" cy="112" rx="22" ry="15" fill="#e0e7ff" stroke="#4338ca" strokeWidth="1.6" />
                  <line x1="186" y1="112" x2="260" y2="105" stroke="#4338ca" strokeWidth="1" />
                  <text x="264" y="108" fontSize="9.5" fontWeight="700" fill="#3730a3">प्रोस्टेट ग्रंथि (1)</text>

                  {/* Bulbourethral Gland */}
                  <circle cx="176" cy="136" r="6" fill="#fce7f3" stroke="#be185d" strokeWidth="1.5" />
                  <line x1="182" y1="136" x2="255" y2="138" stroke="#be185d" strokeWidth="1" />
                  <text x="258" y="141" fontSize="9.5" fontWeight="700" fill="#9d174d">बल्बोयूरेथ्रल ग्रंथि</text>

                  {/* Vas deferens loop */}
                  <path d="M108 175 C90 120, 95 45, 148 40 C186 38, 198 62, 188 86 L166 108" fill="none" stroke="#15803d" strokeWidth="3" />
                  <line x1="98" y1="88" x2="54" y2="80" stroke="#15803d" strokeWidth="1" />
                  <text x="10" y="83" fontSize="9.5" fontWeight="700" fill="#14532d">शुक्रवाहक</text>

                  {/* Urethra + Penis */}
                  <path d="M156 98 L156 146 C156 168, 142 184, 128 214" fill="none" stroke="#991b1b" strokeWidth="4" />
                  <path d="M144 146 C140 168, 125 186, 114 212 C110 222, 124 230, 136 220 C148 206, 166 180, 170 150" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" opacity="0.65" />
                  <text x="180" y="198" fontSize="9.5" fontWeight="700" fill="#991b1b">शिश्न (Penis)</text>
                  <text x="180" y="212" fontSize="9" fill="#475569">मूत्रमार्ग (Urethra)</text>
                  <text x="180" y="226" fontSize="9" fill="#475569">शिश्न मुंड व अग्रच्छद</text>
                  <line x1="145" y1="196" x2="177" y2="196" stroke="#b91c1c" strokeWidth="1" />

                  {/* Scrotum & Testis */}
                  <ellipse cx="94" cy="196" rx="30" ry="34" fill="#ecfdf5" stroke="#0f766e" strokeWidth="1.6" strokeDasharray="3 2" />
                  <ellipse cx="94" cy="196" rx="18" ry="24" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                  <path d="M108 174 C122 182, 122 212, 106 218" fill="none" stroke="#0d9488" strokeWidth="3.2" />
                  <text x="10" y="182" fontSize="9.5" fontWeight="700" fill="#14532d">वृषण (Testis)</text>
                  <text x="8" y="215" fontSize="9" fill="#0f766e">वृषणकोष</text>
                  <text x="8" y="227" fontSize="8.5" fill="#0f766e">(-2 से 2.5°C)</text>
                  <line x1="65" y1="184" x2="78" y2="190" stroke="#15803d" strokeWidth="1" />
                </g>

                {/* Right: Testis Longitudinal Section */}
                <g transform="translate(390, 30)">
                  <rect x="0" y="0" width="270" height="240" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="135" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">वृषण की आंतरिक काट (Testis L.S.)</text>

                  {/* Outer Testis Oval */}
                  <ellipse cx="105" cy="135" rx="68" ry="86" fill="#fefce8" stroke="#ca8a04" strokeWidth="2.2" />
                  {/* Testicular Lobules */}
                  <path d="M40 108 L108 122 M38 140 L108 136 M45 174 L108 152 M65 198 L112 166" stroke="#d97706" strokeWidth="1.2" />
                  {/* Coiled Seminiferous Tubules */}
                  <path d="M55 96 C68 90, 74 106, 86 98 C94 94, 98 108, 106 106" fill="none" stroke="#dc2626" strokeWidth="1.6" />
                  <path d="M52 126 C64 118, 72 134, 84 126 C92 122, 98 134, 106 130" fill="none" stroke="#dc2626" strokeWidth="1.6" />
                  <path d="M56 156 C68 148, 76 164, 88 156 C96 152, 100 162, 108 154" fill="none" stroke="#dc2626" strokeWidth="1.6" />

                  {/* Rete testis */}
                  <rect x="112" y="102" width="16" height="62" rx="6" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" />
                  {/* Vasa efferentia */}
                  <path d="M128 112 L162 86 M128 124 L166 102 M128 136 L166 122" stroke="#2563eb" strokeWidth="2" />
                  {/* Epididymis */}
                  <path d="M164 76 C188 92, 190 175, 166 204 L182 214 L182 48" fill="none" stroke="#0f766e" strokeWidth="4.5" strokeLinecap="round" />

                  {/* Labels */}
                  <text x="195" y="52" fontSize="9.5" fontWeight="700" fill="#14532d">शुक्रवाहक</text>
                  <text x="194" y="88" fontSize="9.5" fontWeight="700" fill="#1d4ed8">शुक्र अपवाहिका</text>
                  <text x="194" y="128" fontSize="9.5" fontWeight="700" fill="#0f766e">अधिवृषण</text>
                  <text x="194" y="140" fontSize="8.5" fill="#475569">(Epididymis)</text>
                  <text x="135" y="232" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">
                    ~250 वृषण पालिका → 1–3 शुक्रजनक नलिकाएँ + लीडिग/सर्टोली कोशिकाएँ
                  </text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. मादा जनन तंत्र एवं स्तन ग्रंथियाँ */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. मादा जनन तंत्र (Female Reproductive System) एवं स्तन ग्रंथियाँ
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            मादा जनन तंत्र श्रोणि क्षेत्र में स्थित होता है। इसमें <b>1 जोड़ी अंडाशय (प्राथमिक लैंगिक अंग)</b>, <b>1 जोड़ी अंडवाहिनी (फैलोपियन नलिका)</b>, <b>1 गर्भाशय</b>, <b>ग्रीवा</b>, <b>योनि</b>, <b>बाह्य जननेंद्रिया</b> तथा <b>1 जोड़ी स्तन ग्रंथियाँ</b> शामिल हैं।
          </p>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंडाशय (Ovary — 1 जोड़ी):</b> उदर के निचले भाग के दोनों ओर श्रोणि भित्ति व गर्भाशय से स्नायुओं (Ligaments) द्वारा जुड़ी रहती है। माप: लंबाई <b>2–4 cm (लगभग 3.0 cm)</b>, चौड़ाई ~1.5 cm, मोटाई ~1.0 cm। कार्य: अंडाणु (मादा युग्मक) तथा स्टेरॉइड हार्मोन (<b>एस्ट्रोजन व प्रोजेस्टेरोन</b>) बनाना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंडाशय की आंतरिक संरचना:</b> बाहर पतली उपकला (जनन एपिथीलियम) + ट्यूनिका अल्बुजीनिया, भीतर <b>पीठिका (Stroma)</b> जो दो भागों — बाहरी <b>वल्कुट (Cortex)</b> और भीतरी <b>मध्यांश (Medulla)</b> में बँटी होती है। पुटकों का विकास क्रम: <code>प्राथमिक पुटक → द्वितीयक/तृतीयक पुटक → ग्राफियन पुटक → अंडोत्सर्ग → कॉर्पस ल्यूटियम</code>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंडवाहिनी / फैलोपियन नलिका (Fallopian Tube — 1 जोड़ी):</b> प्रत्येक लगभग <b>10–12 cm लंबी</b> पक्ष्माभी (Ciliated) नलिका है जिसके 3 भाग होते हैं: (1) <b>कीपक (Infundibulum)</b> — कीप जैसा सिरा जिस पर अँगुली जैसे <b>झालर (Fimbriae)</b> होते हैं जो अंडोत्सर्ग के समय अंडाणु को पकड़ते हैं; (2) <b>तुंबिका (Ampulla)</b> — चौड़ा मध्य भाग (यहीं <b>तुंबिका-संकीर्णपथ संधि</b> पर निषेचन होता है); (3) <b>संकीर्णपथ (Isthmus)</b> — सँकरा भाग जो गर्भाशय से जुड़ता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>गर्भाशय (Uterus / Womb — 1 एकल):</b> उल्टी रखी नाशपाती के आकार की संरचना (~7.5 × 5 × 3.5 cm)। इसकी भित्ति 3 परतों से बनी होती है:
              <br />• <b>परिगर्भाशय (Perimetrium):</b> सबसे बाहरी पतली झिल्लीमय परत।
              <br />• <b>गर्भाशय पेशीस्तर (Myometrium):</b> मध्य मोटी चिकनी पेशी परत — <b>प्रसव के समय तीव्र संकुचन</b> कराती है।
              <br />• <b>गर्भाशय अंतःस्तर (Endometrium):</b> सबसे भीतरी ग्रंथिल परत — <b>आर्तव चक्र में चक्रीय परिवर्तन</b> व <b>भ्रूण अंतर्रोपण</b> यहीं होता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>गर्भाशय ग्रीवा (Cervix) एवं योनि (Vagina):</b> गर्भाशय पतली ग्रीवा द्वारा 7–10 cm लंबी योनि में खुलता है। <b>ग्रीवा नाल + योनि</b> मिलकर <b>जन्म नाल (Birth Canal)</b> बनाते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मादा बाह्य जननेंद्रिया (Vulva):</b> इसमें <b>जघन शैल (Mons pubis)</b>, <b>वृहद भगोष्ठ (Labia majora)</b>, <b>लघु भगोष्ठ (Labia minora)</b>, <b>योनिच्छद (Hymen)</b> और <b>भगशेफ (Clitoris)</b> तथा स्नेहन हेतु बार्थोलिन ग्रंथि शामिल हैं। (NCERT तथ्य: योनिच्छद का फटना कौमार्य का विश्वसनीय सूचक नहीं है क्योंकि खेलकूद, साइकिलिंग आदि से भी यह टूट सकती है।)
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 स्तन ग्रंथियाँ (Mammary Glands — 1 जोड़ी) एवं दुग्ध मार्ग</span>
            प्रत्येक स्तन में वसा तथा <b>15–20 स्तन पालियाँ (Mammary lobes)</b> होती हैं जिनमें अंगूर जैसे गुच्छे <b>कूपिका (Alveoli)</b> दुग्ध स्रावित करते हैं:
            <div className="flow-chain">
              <span className="flow-node">कूपिका (Alveoli)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">स्तन नलिका</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">स्तन वाहिनी</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">तुंबिका (Ampulla)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">दुग्धवाहिनी (Lactiferous duct)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">चूचुक (Nipple)</span>
            </div>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 3.2: मानव मादा जनन तंत्र (गर्भाशय, अंडवाहिनी, अंडाशय) — NCERT Fig. 3.3">
              <svg viewBox="0 0 680 265" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="मादा जनन तंत्र आरेख">
                <rect x="0" y="0" width="680" height="265" fill="#ffffff" />
                <text x="340" y="20" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#9d174d" fontFamily="Noto Sans Devanagari, sans-serif">
                  मानव मादा जनन तंत्र (Female Reproductive System)
                </text>

                {/* Uterus Outer Body */}
                <path d="M278 62 C295 44, 385 44, 402 62 C412 94, 384 140, 366 164 L366 196 L374 242 L306 242 L314 196 L314 164 C296 140, 268 94, 278 62 Z" fill="#fce7f3" stroke="#be185d" strokeWidth="2.2" />
                {/* Myometrium / Endometrium inner cavity */}
                <path d="M294 74 C312 62, 368 62, 386 74 C388 100, 365 138, 352 162 L352 238 L328 238 L328 162 C315 138, 292 100, 294 74 Z" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.5" />

                {/* Left & Right Fallopian Tubes */}
                <path d="M282 70 C248 64, 206 58, 174 82 C164 90, 160 105, 164 114" fill="none" stroke="#be185d" strokeWidth="8" strokeLinecap="round" />
                <path d="M282 70 C248 64, 206 58, 174 82 C164 90, 160 105, 164 114" fill="none" stroke="#fbcfe8" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M398 70 C432 64, 474 58, 506 82 C516 90, 520 105, 516 114" fill="none" stroke="#be185d" strokeWidth="8" strokeLinecap="round" />
                <path d="M398 70 C432 64, 474 58, 506 82 C516 90, 520 105, 516 114" fill="none" stroke="#fbcfe8" strokeWidth="4.5" strokeLinecap="round" />

                {/* Fimbriae */}
                <path d="M160 112 L150 124 M164 115 L159 128 M168 114 L169 127 M172 112 L178 122" stroke="#9d174d" strokeWidth="2" />
                <path d="M520 112 L530 124 M516 115 L521 128 M512 114 L511 127 M508 112 L502 122" stroke="#9d174d" strokeWidth="2" />

                {/* Left & Right Ovaries */}
                <ellipse cx="204" cy="130" rx="22" ry="15" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
                <ellipse cx="476" cy="130" rx="22" ry="15" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
                {/* Ovarian ligaments */}
                <line x1="226" y1="130" x2="290" y2="120" stroke="#a16207" strokeWidth="1.5" strokeDasharray="3 2" />
                <line x1="454" y1="130" x2="390" y2="120" stroke="#a16207" strokeWidth="1.5" strokeDasharray="3 2" />

                {/* Labels Left Side */}
                <text x="195" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1d4ed8">तुंबिका (Ampulla — निषेचन स्थल)</text>
                <line x1="205" y1="52" x2="205" y2="63" stroke="#1d4ed8" strokeWidth="1" />

                <text x="78" y="96" fontSize="10" fontWeight="700" fill="#9d174d">कीपक (Infundibulum)</text>
                <line x1="154" y1="94" x2="165" y2="96" stroke="#9d174d" strokeWidth="1" />

                <text x="64" y="132" fontSize="10" fontWeight="700" fill="#9d174d">झालर (Fimbriae)</text>
                <line x1="134" y1="128" x2="154" y2="122" stroke="#9d174d" strokeWidth="1" />

                <text x="72" y="168" fontSize="10" fontWeight="700" fill="#854d0e">अंडाशय (Ovary: 2–4 cm)</text>
                <line x1="175" y1="162" x2="195" y2="142" stroke="#854d0e" strokeWidth="1" />

                {/* Labels Right Side */}
                <text x="456" y="48" fontSize="10" fontWeight="700" fill="#14532d">संकीर्णपथ (Isthmus)</text>
                <line x1="448" y1="50" x2="420" y2="66" stroke="#14532d" strokeWidth="1" />

                <text x="515" y="156" fontSize="10" fontWeight="700" fill="#991b1b">गर्भाशय की 3 परतें:</text>
                <text x="515" y="170" fontSize="9.5" fill="#334155">1. परिगर्भाशय (बाहरी)</text>
                <text x="515" y="183" fontSize="9.5" fill="#334155">2. पेशीस्तर (प्रसव संकुचन)</text>
                <text x="515" y="196" fontSize="9.5" fill="#334155">3. अंतःस्तर (अंतर्रोपण)</text>
                <line x1="395" y1="115" x2="510" y2="158" stroke="#991b1b" strokeWidth="1" />

                {/* Center Bottom Labels */}
                <text x="340" y="96" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#881337">गर्भाशय गुहा</text>
                <text x="340" y="110" textAnchor="middle" fontSize="9" fill="#881337">(Uterine Cavity)</text>

                <text x="235" y="192" fontSize="10" fontWeight="700" fill="#1e3a8a">ग्रीवा (Cervix)</text>
                <line x1="296" y1="188" x2="318" y2="188" stroke="#1e3a8a" strokeWidth="1" />

                <text x="200" y="232" fontSize="10" fontWeight="700" fill="#1e3a8a">योनि (Vagina: 7–10 cm)</text>
                <line x1="300" y1="228" x2="316" y2="228" stroke="#1e3a8a" strokeWidth="1" />
                <text x="456" y="230" fontSize="9.5" fontWeight="700" fill="#0f766e">ग्रीवा नाल + योनि = जन्म नाल</text>
                <line x1="368" y1="226" x2="452" y2="226" stroke="#0f766e" strokeWidth="1" />
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. युग्मकजनन, शुक्राणु व अंडाणु की संरचना */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. युग्मकजनन (Gametogenesis): शुक्रजनन, अंडजनन व युग्मक संरचना
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 शुक्रजनन (Spermatogenesis) का रेखीय क्रम (यौवनारंभ से प्रारंभ)</span>
            <div className="flow-chain">
              <span className="flow-node">शुक्राणुजन / Spermatogonia (2n=46)</span>
              <span className="flow-arrow">→ [समसूत्री] →</span>
              <span className="flow-node">प्राथमिक शुक्राणुकोशिका (2n)</span>
              <span className="flow-arrow">→ [अर्द्धसूत्री-I] →</span>
              <span className="flow-node">2 द्वितीयक शुक्राणुकोशिका (n=23)</span>
              <span className="flow-arrow">→ [अर्द्धसूत्री-II] →</span>
              <span className="flow-node">4 शुक्राणुप्रसू / Spermatids (n)</span>
              <span className="flow-arrow">→ [शुक्रकायांतरण] →</span>
              <span className="flow-node">4 शुक्राणु (Spermatozoa, n)</span>
            </div>
            <div className="mt-1 text-[0.92em]">
              • <b>शुक्रकायांतरण (Spermiogenesis):</b> अचल स्पर्मेटिड का चल शुक्राणु में रूपांतरण।
              {' '}• <b>शुक्राणुमोचन (Spermiation):</b> शुक्राणुओं का सर्टोली कोशिकाओं से अलग होकर शुक्रजनक नलिका में मुक्त होना।
              {' '}• <b>हार्मोनल नियंत्रण:</b> हाइपोथैलेमस से <b>GnRH</b> → अग्र पीयूष से <b>LH</b> (लीडिग कोशिकाओं पर → एंड्रोजन) व <b>FSH</b> (सर्टोली कोशिकाओं पर → शुक्रकायांतरण)।
            </div>
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            मानव शुक्राणु (Sperm) एवं अंडाणु (Ovum) की संरचना
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>शुक्राणु (4 मुख्य भाग):</b> पूरा शुक्राणु प्लाज्मा झिल्ली से ढँका रहता है — (1) <b>शीर्ष (Head):</b> दीर्घित अगुणित केंद्रक (n=23) + आगे गॉल्जीकाय से बना टोपीनुमा <b>एक्रोसोम (Acrosome)</b> जिसमें अंडाणु की झिल्ली गलाने वाले एंजाइम (हायलूरोनिडेज / लाइसिन) भरे होते हैं; (2) <b>ग्रीवा (Neck):</b> समीपस्थ व दूरस्थ तारककेंद्र (Centrioles); (3) <b>मध्यखंड (Middle Piece):</b> अनेक सर्पिलाकार <b>माइटोकॉन्ड्रिया</b> जो पूँछ को तैरने के लिए ATP ऊर्जा देते हैं; (4) <b>पूँछ (Tail):</b> कशाभिका द्वारा गति प्रदान करती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सामान्य प्रजनन क्षमता का NCERT मानदंड:</b> एक स्वस्थ पुरुष एक स्खलन (~3–4 ml वीर्य) में लगभग <b>200–300 मिलियन शुक्राणु</b> त्यागता है, जिनमें से कम से कम <b>60%</b> सामान्य आकार के और उनमें से <b>40%</b> तीव्र गतिशील होने चाहिए।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंडजनन (Oogenesis — 3 प्रावस्थाएँ):</b> यह मादा में <b>भ्रूणीय अवस्था</b> में ही शुरू हो जाता है और जन्म के बाद नए अंडजननी (Oogonia) नहीं बनते। (1) <b>गुणन प्रावस्था</b> → (2) <b>वृद्धि प्रावस्था</b> (सबसे लंबी, प्राथमिक अंडक बनता है) → (3) <b>परिपक्वन प्रावस्था:</b> प्रथम अर्द्धसूत्री विभाजन (असमान) से 1 बड़ा <b>द्वितीयक अंडक (n)</b> + 1 छोटा <b>प्रथम ध्रुव पिंड</b> बनता है; द्वितीय अर्द्धसूत्री विभाजन <b>शुक्राणु के प्रवेश (निषेचन)</b> के समय पूरा होकर <b>1 अंडाणु (Ovum)</b> + द्वितीय ध्रुव पिंड बनाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अंडाणु की संरचना:</b> गोलाकार, अचल, अगुणित कोशिका; बाहर से अंदर 3 परतें — <b>कोरोना रेडिएटा (Corona radiata)</b>, मध्य अकोशिकीय <b>जोना पेलुसिडा (Zona pellucida)</b> तथा आंतरिक <b>पीतक झिल्ली (Vitelline / Plasma membrane)</b>।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="box-vvi my-2">
              <div data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="box-title">
                🔥 VVI बोर्ड अंतर (2/5 अंक): शुक्रजनन बनाम अंडजनन
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>आधार</th>
                      <th>शुक्रजनन (Spermatogenesis)</th>
                      <th>अंडजनन (Oogenesis)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">स्थान व समय</td>
                      <td>वृषण में; यौवनारंभ (Puberty) पर शुरू होकर जीवन भर चलता है।</td>
                      <td>अंडाशय में; भ्रूणीय अवस्था में शुरू होकर रजोनिवृत्ति (~50 वर्ष) पर समाप्त।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">उत्पाद संख्या</td>
                      <td>1 प्राथमिक शुक्राणुकोशिका से <b>4 क्रियाशील शुक्राणु</b> बनते हैं।</td>
                      <td>1 प्राथमिक अंडक से केवल <b>1 क्रियाशील अंडाणु</b> व 2–3 ध्रुव पिंड बनते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">कोशिकाद्रव्य विभाजन</td>
                      <td>समान विभाजन; कोई ध्रुव पिंड (Polar body) नहीं बनता।</td>
                      <td>असमान विभाजन; पोषण बचाने हेतु छोटे ध्रुव पिंड बनते हैं।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 3.3: मानव शुक्राणु (Sperm) एवं अंडाणु (Ovum) की नामांकित संरचना (5-अंक VVI)">
              <svg viewBox="0 0 680 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="शुक्राणु एवं अंडाणु की संरचना">
                <rect x="0" y="0" width="680" height="235" fill="#ffffff" />

                {/* Left Panel: Human Sperm */}
                <g transform="translate(15, 12)">
                  <rect x="0" y="0" width="380" height="210" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="190" y="19" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">
                    मानव शुक्राणु (Human Sperm)
                  </text>

                  {/* Head + Acrosome */}
                  <path d="M55 110 C55 88, 92 84, 118 94 C126 98, 128 104, 128 110 C128 116, 126 122, 118 126 C92 136, 55 132, 55 110 Z" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="2" />
                  {/* Acrosome cap */}
                  <path d="M55 110 C55 92, 74 87, 88 89 C76 100, 76 120, 88 131 C74 133, 55 128, 55 110 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
                  {/* Haploid Nucleus */}
                  <ellipse cx="101" cy="110" rx="18" ry="12" fill="#3b82f6" opacity="0.7" stroke="#1e3a8a" strokeWidth="1.2" />

                  {/* Neck */}
                  <rect x="128" y="102" width="16" height="16" fill="#f1f5f9" stroke="#475569" strokeWidth="1.5" />
                  <circle cx="136" cy="110" r="3" fill="#dc2626" />

                  {/* Middle Piece with Spiral Mitochondria */}
                  <rect x="144" y="100" width="70" height="20" rx="4" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.8" />
                  <path d="M150 102 Q156 110 150 118 M160 102 Q166 110 160 118 M170 102 Q176 110 170 118 M180 102 Q186 110 180 118 M190 102 Q196 110 190 118 M200 102 Q206 110 200 118" stroke="#dc2626" strokeWidth="1.6" fill="none" />

                  {/* Tail */}
                  <path d="M214 110 C248 102, 276 122, 310 108 C332 100, 348 112, 365 108" fill="none" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" />

                  {/* Bracket & Labels */}
                  <line x1="70" y1="88" x2="62" y2="54" stroke="#ca8a04" strokeWidth="1.1" />
                  <text x="16" y="48" fontSize="9.5" fontWeight="700" fill="#854d0e">एक्रोसोम (गॉल्जीकाय)</text>

                  <line x1="102" y1="98" x2="112" y2="66" stroke="#1e3a8a" strokeWidth="1.1" />
                  <text x="115" y="64" fontSize="9.5" fontWeight="700" fill="#1e3a8a">अगुणित केंद्रक (n=23)</text>

                  <line x1="136" y1="120" x2="132" y2="156" stroke="#475569" strokeWidth="1.1" />
                  <text x="112" y="168" fontSize="9.5" fontWeight="700" fill="#334155">ग्रीवा (सेंट्रीओल)</text>

                  <line x1="178" y1="100" x2="194" y2="82" stroke="#b91c1c" strokeWidth="1.1" />
                  <text x="196" y="80" fontSize="9.5" fontWeight="700" fill="#991b1b">माइटोकॉन्ड्रिया (ऊर्जा)</text>

                  <line x1="295" y1="114" x2="295" y2="146" stroke="#1e3a8a" strokeWidth="1.1" />
                  <text x="295" y="158" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">पूँछ (गतिशीलता हेतु)</text>

                  {/* Region Labels */}
                  <text x="90" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f766e">← शीर्ष →</text>
                  <text x="178" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">← मध्यखंड →</text>
                  <text x="292" y="196" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">← पूँछ (Tail) →</text>
                </g>

                {/* Right Panel: Human Ovum */}
                <g transform="translate(410, 12)">
                  <rect x="0" y="0" width="255" height="210" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="127" y="19" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9d174d">
                    मानव अंडाणु (Human Ovum)
                  </text>

                  {/* Corona Radiata */}
                  <circle cx="96" cy="112" r="64" fill="#fef3c7" stroke="#d97706" strokeWidth="2" strokeDasharray="6 3" />
                  {/* Zona Pellucida */}
                  <circle cx="96" cy="112" r="48" fill="#fce7f3" stroke="#be185d" strokeWidth="3.5" />
                  {/* Vitelline Membrane & Cytoplasm */}
                  <circle cx="96" cy="112" r="38" fill="#fff1f2" stroke="#9d174d" strokeWidth="1.6" />
                  {/* Haploid Nucleus */}
                  <circle cx="96" cy="112" r="15" fill="#e11d48" opacity="0.72" stroke="#881337" strokeWidth="1.4" />
                  <text x="96" y="115" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">n=23</text>

                  {/* Labels */}
                  <line x1="152" y1="80" x2="174" y2="62" stroke="#d97706" strokeWidth="1.1" />
                  <text x="176" y="64" fontSize="9.2" fontWeight="700" fill="#92400e">कोरोना रेडिएटा</text>

                  <line x1="142" y1="104" x2="174" y2="104" stroke="#be185d" strokeWidth="1.1" />
                  <text x="176" y="107" fontSize="9.2" fontWeight="700" fill="#9d174d">जोना पेलुसिडा</text>

                  <line x1="130" y1="128" x2="174" y2="142" stroke="#9d174d" strokeWidth="1.1" />
                  <text x="176" y="145" fontSize="9.2" fontWeight="700" fill="#881337">पीतक झिल्ली</text>

                  <line x1="108" y1="120" x2="174" y2="176" stroke="#1e3a8a" strokeWidth="1.1" />
                  <text x="176" y="179" fontSize="9.2" fontWeight="700" fill="#1e3a8a">केंद्रक व अंडद्रव्य</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 5. मासिक / आर्तव चक्र */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. आर्तव चक्र / मासिक चक्र (Menstrual Cycle — ~28/29 दिन)
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभाषा:</b> प्राइमेट्स (मनुष्य, बंदर, कपि) की मादाओं के जनन अंगों में होने वाला चक्रीय परिवर्तन <b>आर्तव चक्र</b> कहलाता है (औसत अवधि <b>28–29 दिन</b>)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>रजोदर्शन (Menarche):</b> यौवनारंभ (~12–13 वर्ष) में प्रथम बार आर्तव चक्र का प्रारंभ।
              {' '}• <b>रजोनिवृत्ति (Menopause):</b> लगभग <b>45–50 वर्ष</b> की आयु में आर्तव चक्र का स्थायी रूप से बंद हो जाना।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>प्रावस्था (Phase)</th>
                    <th>अवधि</th>
                    <th>मुख्य घटनाएँ एवं हार्मोन</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">1. आर्तव / रजोस्राव प्रावस्था</td>
                    <td>दिन 1–5</td>
                    <td>निषेचन न होने पर प्रोजेस्टेरोन घटता है; गर्भाशय का अंतःस्तर (Endometrium) व रक्त वाहिनियाँ टूटकर रक्तस्राव के रूप में बाहर आती हैं।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2. पुटकीय / प्रचुरोद्भवन प्रावस्था</td>
                    <td>दिन 6–13</td>
                    <td>पीयूष से <b>FSH व LH</b> बढ़ते हैं → प्राथमिक पुटक परिपक्व होकर <b>ग्राफी पुटक</b> बनता है → <b>एस्ट्रोजन</b> स्राव से एंडोमेट्रियम पुनः मोटा होता है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">3. अंडोत्सर्ग प्रावस्था (Ovulatory)</td>
                    <td>~14वाँ दिन</td>
                    <td><b>LH का अधिकतम स्तर (LH Surge)</b> ग्राफी पुटक को फाड़ देता है और <b>द्वितीयक अंडक (अंडाणु)</b> मुक्त होता है — यही अंडोत्सर्ग है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">4. पीतपिंड / स्रावी प्रावस्था (Luteal)</td>
                    <td>दिन 15–28</td>
                    <td>फटा ग्राफी पुटक <b>कॉर्पस ल्यूटियम (पीत पिंड)</b> बन जाता है जो भारी मात्रा में <b>प्रोजेस्टेरोन</b> स्रावित कर एंडोमेट्रियम को अंतर्रोपण हेतु बनाए रखता है।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 3.4: 28-दिवसीय आर्तव चक्र — पीयूष व अंडाशयी हार्मोन तथा गर्भाशय परिवर्तन (NCERT Fig. 3.9)">
              <svg viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="आर्तव चक्र ग्राफ">
                <rect x="0" y="0" width="680" height="230" fill="#ffffff" />
                <text x="340" y="18" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">
                  आर्तव चक्र (Menstrual Cycle) — हार्मोन एवं 4 प्रावस्थाएँ
                </text>

                {/* Phase vertical bands */}
                <rect x="75" y="28" width="95" height="172" fill="#fee2e2" opacity="0.55" />
                <rect x="170" y="28" width="160" height="172" fill="#eff6ff" opacity="0.55" />
                <rect x="330" y="28" width="42" height="172" fill="#fef08a" opacity="0.7" />
                <rect x="372" y="28" width="275" height="172" fill="#ecfdf5" opacity="0.55" />

                {/* Phase top labels */}
                <text x="122" y="41" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">रजोस्राव (1–5)</text>
                <text x="250" y="41" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1d4ed8">पुटकीय (6–13)</text>
                <text x="351" y="41" textAnchor="middle" fontSize="9" fontWeight="800" fill="#854d0e">14वाँ दिन</text>
                <text x="510" y="41" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803d">पीतपिंड / स्रावी (15–28)</text>

                {/* Row 1: Pituitary LH & FSH */}
                <line x1="75" y1="102" x2="647" y2="102" stroke="#94a3b8" strokeWidth="1" />
                <text x="12" y="75" fontSize="9.5" fontWeight="700" fill="#1e3a8a">पीयूष हार्मोन</text>
                <text x="12" y="88" fontSize="8.5" fill="#dc2626">— LH (सर्ज)</text>
                <text x="12" y="99" fontSize="8.5" fill="#2563eb">-- FSH</text>
                {/* LH curve */}
                <path d="M78 96 L310 92 Q342 86 351 48 Q360 86 392 94 L642 96" fill="none" stroke="#dc2626" strokeWidth="2.4" />
                {/* FSH curve */}
                <path d="M78 90 C160 84, 290 92, 336 86 Q351 64 366 88 L642 92" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeDasharray="4 2" />
                <text x="394" y="59" fontSize="9.5" fontWeight="700" fill="#dc2626">← LH सर्ज (अंडोत्सर्ग)</text>

                {/* Row 2: Ovarian Estrogen & Progesterone */}
                <line x1="75" y1="160" x2="647" y2="160" stroke="#94a3b8" strokeWidth="1" />
                <text x="12" y="132" fontSize="9.5" fontWeight="700" fill="#15803d">अंडाशयी हार्मोन</text>
                <text x="12" y="144" fontSize="8.5" fill="#7c3aed">— एस्ट्रोजन</text>
                <text x="12" y="155" fontSize="8.5" fill="#059669">— प्रोजेस्टेरोन</text>
                {/* Estrogen curve */}
                <path d="M78 154 C190 152, 285 138, 332 114 C355 128, 445 142, 495 132 C565 132, 610 152, 642 154" fill="none" stroke="#7c3aed" strokeWidth="2" />
                {/* Progesterone curve */}
                <path d="M78 157 L365 156 C418 152, 465 110, 515 112 C565 114, 608 150, 642 156" fill="none" stroke="#059669" strokeWidth="2.4" />
                <text x="515" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">कॉर्पस ल्यूटियम → प्रोजेस्टेरोन उच्च</text>

                {/* Row 3: Endometrium thickness */}
                <line x1="75" y1="200" x2="647" y2="200" stroke="#334155" strokeWidth="1.2" />
                <text x="12" y="185" fontSize="9.5" fontWeight="700" fill="#991b1b">गर्भाशय अंतःस्तर</text>
                <path d="M75 180 L165 196 L175 194 C260 186, 360 172, 515 168 C580 168, 620 174, 647 180 L647 200 L75 200 Z" fill="#fda4af" stroke="#be123c" strokeWidth="1.4" />

                {/* X-axis day ticks */}
                <text x="80" y="216" fontSize="9.5" fontWeight="700" fill="#334155">दिन 1</text>
                <text x="170" y="216" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">5</text>
                <text x="351" y="216" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#b91c1c">14 (अंडोत्सर्ग)</text>
                <text x="510" y="216" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">21</text>
                <text x="635" y="216" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">28/29</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 6. निषेचन, विदलन, अंतर्रोपण, अपरा, जनन स्तर, प्रसव व दुग्धस्रावण */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            6. निषेचन, अंतर्रोपण, अपरा (Placenta), जनन स्तर, प्रसव एवं दुग्धस्रावण
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>निषेचन (Fertilization):</b> फैलोपियन नलिका की <b>तुंबिका (Ampulla / तुंबिका-संकीर्णपथ संधि)</b> में नर युग्मक शुक्राणु (n=23) तथा मादा युग्मक अंडाणु (n=23) का संलयन होकर द्विगुणित <b>युग्मनज (Zygote, 2n=46)</b> बनता है। शुक्राणु के <b>एक्रोसोम</b> के एंजाइम जोना पेलुसिडा को भेदते हैं और इसके बाद झिल्ली में बदलाव आकर अतिरिक्त शुक्राणुओं का प्रवेश (Polyspermy) रुक जाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>विदलन एवं अंतर्रोपण (Cleavage & Implantation):</b> युग्मनज गर्भाशय की ओर बढ़ते हुए समसूत्री विभाजन (विदलन) से 2, 4, 8, 16 पुत्री कोशिकाएँ (<b>कोरकखंड / Blastomeres</b>) बनाता है। <b>8–16 कोरकखंड</b> वाले ठोस भ्रूण को <b>तूतक (Morula)</b> कहते हैं। यह आगे बढ़कर <b>कोरकपुटी (Blastocyst)</b> बनता है, जिसकी बाहरी परत <b>पोषकोरक (Trophoblast)</b> और भीतरी समूह <b>अंतरकोशिका समूह (Inner cell mass — इसी से भ्रूण बनता है)</b> कहलाता है। पोषकोरक गर्भाशय के <b>अंतःस्तर (Endometrium)</b> में धँस जाता है — इसे <b>अंतर्रोपण (Implantation)</b> कहते हैं और यहीं से सगर्भता (Pregnancy) शुरू होती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अपरा (Placenta) एवं नाभि रज्जु (Umbilical Cord):</b> पोषकोरक पर उभरे <b>जरायु अंकुरक (Chorionic villi)</b> तथा गर्भाशय ऊतक मिलकर भ्रूण और माँ के बीच संरचनात्मक व क्रियात्मक इकाई <b>अपरा</b> बनाते हैं। अपरा <b>नाभि रज्जु</b> द्वारा भ्रूण से जुड़ा होता है।
              <br />• <b>कार्य:</b> (1) भ्रूण को O<sub>2</sub> व पोषण देना; (2) भ्रूण से CO<sub>2</sub> व उत्सर्जी पदार्थ हटाना; (3) अंतःस्रावी ऊतक की तरह हार्मोन स्रावित करना — <b>hCG, hPL, एस्ट्रोजन, प्रोजेस्टेरोन</b> (और अंडाशय द्वारा <b>रिलैक्सिन</b> स्रावित होता है — hCG, hPL व रिलैक्सिन केवल सगर्भता में बनते हैं)।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                तीन जनन स्तर (Three Germ Layers) एवं उनसे बनने वाले अंग (PDF + NCERT)
              </h3>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>जनन स्तर (Germ Layer)</th>
                      <th>प्रमुख विकसित होने वाले अंग / ऊतक</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">1. बाह्यत्वचा (Ectoderm)</td>
                      <td>त्वचा (अधिचर्म), बाल, नाखून, नेत्र, अंतःकर्ण, दाँतों का इनेमल, लार ग्रंथि, संपूर्ण तंत्रिका तंत्र (मस्तिष्क/मेरुरज्जु), पीयूष ग्रंथि का भाग।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">2. मध्यजनस्तर (Mesoderm)</td>
                      <td>हृदय, रक्त (RBC, WBC, प्लेटलेट्स), रक्त व लसीका वाहिनियाँ, सभी मांसपेशियाँ, अस्थि व कंकाल तंत्र, वृक्क (उत्सर्जी) व जनन तंत्र के अधिकांश भाग।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">3. अंतःस्तर (Endoderm)</td>
                      <td>जीभ, आहारनाल का भीतरी अस्तर, श्वसन मार्ग अस्तर, यकृत (Liver), अग्न्याशय (Pancreas), थायरॉयड, पैराथायरॉयड, थाइमस, पीयूष का भाग।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p data-pdf-block data-pdf-gap="1" className="text-[0.92em] mt-1">
                <b>नोट (Stem Cells):</b> अंतरकोशिका समूह में विशेष <b>स्टेम कोशिकाएँ (Stem cells)</b> होती हैं जिनमें शरीर के सभी ऊतक व अंग उत्पन्न करने की अद्भुत क्षमता होती है।
              </p>
            </div>
         )}

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                सगर्भता (9 माह / ~280 दिन) में भ्रूण का मासिक परिवर्धन
              </h3>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>सगर्भता अवधि</th>
                      <th>भ्रूण में प्रमुख विकास (बोर्ड ऑब्जेक्टिव VVI)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">1 माह के अंत तक</td>
                      <td>भ्रूण का <b>हृदय (Heart)</b> निर्मित हो जाता है (स्टेथोस्कोप से धड़कन सुनाई देती है)।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">2 माह के अंत तक</td>
                      <td><b>पाद (Limbs) एवं अंगुलियाँ (Digits)</b> विकसित हो जाती हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">3 माह (12 सप्ताह / प्रथम तिमाही)</td>
                      <td>अधिकांश <b>प्रमुख अंग-तंत्र</b> (पाद व बाह्य जनन अंग सहित) अच्छी तरह बन जाते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">5वाँ माह</td>
                      <td>गर्भ की <b>पहली गतिशीलता</b> तथा <b>सिर पर बाल</b> दिखाई देने लगते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">6 माह (24 सप्ताह / द्वितीय तिमाही)</td>
                      <td>पूरे शरीर पर कोमल बाल, <b>आँखों की पलकें अलग</b> हो जाती हैं व बरौनियाँ बन जाती हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">9 माह के अंत तक</td>
                      <td>गर्भ पूर्ण रूप से विकसित होकर <b>प्रसव (Delivery) के लिए तैयार</b> हो जाता है।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 प्रसव (Parturition) एवं दुग्धस्रावण (Lactation) — 2/5 अंक VVI</span>
            • <b>प्रसव (Parturition):</b> मानव की गर्भावधि लगभग <b>9 माह (~280 दिन)</b> होती है। गर्भावधि पूर्ण होने पर गर्भाशय में तीव्र संकुचन से शिशु का जन्म होना प्रसव है। पूर्ण विकसित गर्भ व अपरा से हल्के संकुचन संकेत उत्पन्न होते हैं जिन्हें <b>गर्भ उत्क्षेपण प्रतिवर्त (Foetal Ejection Reflex)</b> कहते हैं — इससे माँ की पश्च पीयूष से <b>ऑक्सीटोसिन (Oxytocin)</b> मुक्त होता है जो गर्भाशय पेशीस्तर में तीव्र संकुचन कराकर प्रसव संपन्न कराता है।
            <br />• <b>दुग्धस्रावण एवं कोलोस्ट्रम (खीस):</b> प्रसव के प्रारंभिक दिनों में माँ के स्तनों से निकलने वाला पीला गाढ़ा दूध <b>खीस / कोलोस्ट्रम (Colostrum)</b> कहलाता है। इसमें प्रचुर मात्रा में <b>IgA प्रतिरक्षी (Antibodies)</b> होते हैं जो नवजात शिशु को निष्क्रिय प्रतिरक्षा (रोग प्रतिरोधक शक्ति) प्रदान करते हैं।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 3.5: निषेचन, विदलन (तूतक → कोरकपुटी) एवं गर्भाशय अंतःस्तर में अंतर्रोपण (NCERT Fig. 3.11)">
              <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="विदलन और अंतर्रोपण आरेख">
                <rect x="0" y="0" width="680" height="185" fill="#ffffff" />
                <text x="340" y="18" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#14532d">
                  निषेचन → विदलन (2, 4, 8, 16) → तूतक (Morula) → कोरकपुटी (Blastocyst) → अंतर्रोपण
                </text>

                {/* Step 1: Fertilization */}
                <g transform="translate(20, 38)">
                  <circle cx="38" cy="48" r="24" fill="#fce7f3" stroke="#be185d" strokeWidth="1.8" />
                  <circle cx="34" cy="48" r="7" fill="#e11d48" />
                  <circle cx="46" cy="48" r="5" fill="#2563eb" />
                  <text x="38" y="92" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">1. निषेचन</text>
                  <text x="38" y="104" textAnchor="middle" fontSize="8.5" fill="#475569">युग्मनज (2n)</text>
                </g>
                <text x="92" y="88" fontSize="16" fontWeight="700" fill="#dc2626">→</text>

                {/* Step 2: 2-4 cell */}
                <g transform="translate(115, 38)">
                  <circle cx="38" cy="48" r="24" fill="#fef3c7" stroke="#b45309" strokeWidth="1.6" />
                  <circle cx="29" cy="40" r="9" fill="#fde047" stroke="#a16207" />
                  <circle cx="47" cy="40" r="9" fill="#fde047" stroke="#a16207" />
                  <circle cx="29" cy="56" r="9" fill="#fde047" stroke="#a16207" />
                  <circle cx="47" cy="56" r="9" fill="#fde047" stroke="#a16207" />
                  <text x="38" y="92" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#854d0e">2. विदलन</text>
                  <text x="38" y="104" textAnchor="middle" fontSize="8.5" fill="#475569">2 → 4 कोरकखंड</text>
                </g>
                <text x="190" y="88" fontSize="16" fontWeight="700" fill="#dc2626">→</text>

                {/* Step 3: Morula */}
                <g transform="translate(214, 38)">
                  <circle cx="42" cy="48" r="25" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
                  <circle cx="32" cy="38" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="44" cy="36" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="53" cy="44" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="31" cy="51" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="42" cy="49" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="51" cy="57" r="6" fill="#4ade80" stroke="#166534" />
                  <circle cx="38" cy="60" r="6" fill="#4ade80" stroke="#166534" />
                  <text x="42" y="92" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">3. तूतक (Morula)</text>
                  <text x="42" y="104" textAnchor="middle" fontSize="8.5" fill="#475569">8–16 कोरकखंड</text>
                </g>
                <text x="296" y="88" fontSize="16" fontWeight="700" fill="#dc2626">→</text>

                {/* Step 4: Blastocyst */}
                <g transform="translate(320, 34)">
                  <circle cx="52" cy="52" r="30" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="3.5" strokeDasharray="5 2" />
                  <circle cx="52" cy="52" r="24" fill="#ffffff" stroke="#60a5fa" strokeWidth="1" />
                  {/* Inner cell mass */}
                  <ellipse cx="44" cy="39" rx="13" ry="8" fill="#ef4444" opacity="0.82" />
                  <text x="52" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">4. कोरकपुटी (Blastocyst)</text>
                  <text x="52" y="110" textAnchor="middle" fontSize="8.3" fill="#b91c1c">पोषकोरक + अंतरकोशिका समूह</text>
                </g>
                <text x="425" y="88" fontSize="16" fontWeight="700" fill="#dc2626">→</text>

                {/* Step 5: Implantation in Endometrium */}
                <g transform="translate(450, 32)">
                  <rect x="0" y="62" width="208" height="44" rx="6" fill="#fecdd3" stroke="#be123c" strokeWidth="1.6" />
                  <text x="104" y="97" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#881337">गर्भाशय अंतःस्तर (Endometrium)</text>
                  <circle cx="104" cy="54" r="24" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.2" />
                  <ellipse cx="104" cy="46" rx="11" ry="7" fill="#ef4444" opacity="0.85" />
                  <text x="104" y="122" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">5. अंतर्रोपण (~7वें दिन)</text>
                  <text x="104" y="134" textAnchor="middle" fontSize="8.3" fill="#475569">आगे अपरा (Placenta) व भ्रूण विकास</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeFacts && (
            <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
              <span className="box-title">⭐ क्लास नोट्स त्वरित स्मरण तथ्य (Quick One-Liners — PDF + NCERT)</span>
              • तंत्रिका तंत्र की इकाई = <b>न्यूरॉन (Neuron)</b>; वृक्क की इकाई = <b>नेफ्रॉन (Nephron)</b>।
              {' '}• दही में पाया जाने वाला अम्ल = <b>लैक्टिक अम्ल</b>; दूध की शर्करा = <b>लैक्टोज</b>।
              {' '}• मानव में लिंग निर्धारण <b>पिता के शुक्राणु (X या Y)</b> द्वारा होता है, माता (केवल X) द्वारा नहीं।
              {' '}• भारत में यौवनारंभ, अपरा हार्मोन (hCG, hPL, रिलैक्सिन), LH सर्ज (14वाँ दिन) और कोलोस्ट्रम (IgA) से हर साल बिहार बोर्ड में ऑब्जेक्टिव व 2-अंक प्रश्न पूछे जाते हैं।
            </div>
         )}
        </section>
     )}
    </>
 );
};
