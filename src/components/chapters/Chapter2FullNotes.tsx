import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter2FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. पुष्प (Flower) — आवृतबीजी पादपों का जनन अंग */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. पुष्प (Flower) — आवृतबीजी पादपों का आकर्षक जनन अंग
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पुष्प (Flower):</b> यह आवृतबीजी (Angiosperms) पादपों का विशिष्ट <b>लैंगिक जनन अंग (Sexual Reproductive Organ)</b> एवं <b>रूपान्तरित प्ररोह (Modified Shoot)</b> है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              पुष्पों की व्यावसायिक खेती को <b>फ्लोरीकल्चर (Floriculture)</b> तथा पुष्पों के वैज्ञानिक अध्ययन को <b>एन्थोलॉजी (Anthology)</b> कहते हैं{' '}
।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              एक प्रारूपी पुष्प में <b>4 चक्र (Whorls)</b> होते हैं — दो <b>सहायक चक्र</b> (बाह्यदलपुंज एवं दलपुंज) तथा दो <b>आवश्यक/जनन चक्र</b> (पुमंग एवं जायांग)। ये सभी पुष्पासन (Thalamus/Receptacle) पर लगे रहते हैं।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 overflow-x-auto">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.94em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                प्रारूपी पुष्प के चार चक्र (Four Whorls of a Typical Flower)
              </div>
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>चक्र का नाम (Whorl)</th>
                    <th>इकाई (Unit)</th>
                    <th>श्रेणी (Type)</th>
                    <th>मुख्य कार्य (Function)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-950">1. बाह्यदलपुंज (Calyx)</td>
                    <td>बाह्यदल (Sepal)</td>
                    <td>सहायक चक्र (हरा रंग)</td>
                    <td>कली अवस्था में पुष्प के आंतरिक भागों की सुरक्षा एवं प्रकाश संश्लेषण।</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">2. दलपुंज (Corolla)</td>
                    <td>दल / पंखुड़ी (Petal)</td>
                    <td>सहायक चक्र (रंगीन)</td>
                    <td>कीटों को परागण (Pollination) के लिए आकर्षित करना तथा जननांगों की सुरक्षा।</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">3. पुमंग (Androecium)</td>
                    <td>पुंकेसर (Stamen)</td>
                    <td>आवश्यक चक्र (नर जननांग)</td>
                    <td>लघुबीजाणु (Microspore) → परागकण (Pollen grain) व नर युग्मक का निर्माण।</td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">4. जायांग (Gynoecium)</td>
                    <td>स्त्रीकेसर / अण्डप (Pistil/Carpel)</td>
                    <td>आवश्यक चक्र (मादा जननांग)</td>
                    <td>गुरुबीजाणु (Megaspore) → भ्रूणकोष (Embryo sac) व अण्ड कोशिका का निर्माण; निषेचन के बाद फल व बीज निर्माण।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-2-diagram"
              caption="चित्र 2.1: एक प्रारूपी आवृतबीजी पुष्प की अनुदैर्ध्य काट (L.S. of a Typical Angiosperm Flower — NCERT Fig 2.1)"
            >
              <svg
                viewBox="0 0 640 280"
                className="w-full max-w-[640px] mx-auto block"
                role="img"
                aria-label="प्रारूपी आवृतबीजी पुष्प की अनुदैर्ध्य काट"
              >
                <rect x="0" y="0" width="640" height="280" rx="8" fill="#fafdf9" />
                <text
                  x="320"
                  y="22"
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="bold"
                  fill="#14532d"
                  fontFamily="Noto Sans Devanagari, sans-serif"
                >
                  प्रारूपी आवृतबीजी पुष्प (L.S. of Angiosperm Flower) — चारों चक्र
                </text>

                {/* Pedicel & Thalamus */}
                <path
                  d="M312 270 L312 225 C295 222 288 210 295 202 L345 202 C352 210 345 222 328 225 L328 270 Z"
                  fill="#4ade80"
                  stroke="#166534"
                  strokeWidth="1.8"
                />

                {/* Sepals (Calyx) */}
                <path
                  d="M295 206 C250 218 222 204 208 190 C235 190 270 194 298 198 Z"
                  fill="#22c55e"
                  stroke="#166534"
                  strokeWidth="1.6"
                />
                <path
                  d="M345 206 C390 218 418 204 432 190 C405 190 370 194 342 198 Z"
                  fill="#22c55e"
                  stroke="#166534"
                  strokeWidth="1.6"
                />

                {/* Petals (Corolla) */}
                <path
                  d="M296 198 C220 175 195 100 232 54 C264 52 286 120 302 186 Z"
                  fill="#fbcfe8"
                  stroke="#be185d"
                  strokeWidth="1.8"
                />
                <path
                  d="M344 198 C420 175 445 100 408 54 C376 52 354 120 338 186 Z"
                  fill="#fbcfe8"
                  stroke="#be185d"
                  strokeWidth="1.8"
                />
                <path
                  d="M300 192 C258 145 256 76 286 42 C308 42 314 115 312 184 Z"
                  fill="#fce7f3"
                  stroke="#db2777"
                  strokeWidth="1.4"
                  fillOpacity="0.85"
                />
                <path
                  d="M340 192 C382 145 384 76 354 42 C332 42 326 115 328 184 Z"
                  fill="#fce7f3"
                  stroke="#db2777"
                  strokeWidth="1.4"
                  fillOpacity="0.85"
                />

                {/* Stamens (Androecium) */}
                <path d="M298 194 Q266 135 254 90" fill="none" stroke="#b45309" strokeWidth="2.4" />
                <ellipse cx="251" cy="84" rx="10" ry="6" transform="rotate(-25 251 84)" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
                <path d="M304 192 Q284 140 278 102" fill="none" stroke="#b45309" strokeWidth="2.2" />
                <ellipse cx="276" cy="96" rx="9" ry="5.5" transform="rotate(-15 276 96)" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />

                <path d="M342 194 Q374 135 386 90" fill="none" stroke="#b45309" strokeWidth="2.4" />
                <ellipse cx="389" cy="84" rx="10" ry="6" transform="rotate(25 389 84)" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
                <path d="M336 192 Q356 140 362 102" fill="none" stroke="#b45309" strokeWidth="2.2" />
                <ellipse cx="364" cy="96" rx="9" ry="5.5" transform="rotate(15 364 96)" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />

                {/* Pistil / Carpel (Gynoecium) */}
                <path
                  d="M310 66 C306 54 334 54 330 66 L326 142 C344 152 346 190 320 198 C294 190 296 152 314 142 Z"
                  fill="#fef08a"
                  stroke="#a16207"
                  strokeWidth="2"
                />
                {/* Stigma */}
                <ellipse cx="320" cy="60" rx="13" ry="6" fill="#eab308" stroke="#854d0e" strokeWidth="1.6" />
                {/* Ovules inside Ovary */}
                <ellipse cx="320" cy="174" rx="12" ry="15" fill="#fffbeb" stroke="#ca8a04" strokeWidth="1.3" />
                <circle cx="316" cy="170" r="3.2" fill="#f97316" />
                <circle cx="324" cy="176" r="3.2" fill="#f97316" />

                {/* Left Labels */}
                <line x1="230" y1="74" x2="150" y2="62" stroke="#334155" strokeWidth="1" />
                <text x="145" y="65" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#9d174d">दलपुंज / पंखुड़ी (Petal)</text>

                <line x1="248" y1="84" x2="150" y2="96" stroke="#334155" strokeWidth="1" />
                <text x="145" y="99" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#92400e">परागकोष (Anther)</text>

                <line x1="274" y1="138" x2="150" y2="132" stroke="#334155" strokeWidth="1" />
                <text x="145" y="135" textAnchor="end" fontSize="10.5" fill="#92400e">पुतंतु (Filament) → पुंकेसर</text>

                <line x1="226" y1="198" x2="150" y2="192" stroke="#334155" strokeWidth="1" />
                <text x="145" y="195" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#166534">बाह्यदल (Sepal / Calyx)</text>

                <line x1="312" y1="246" x2="150" y2="242" stroke="#334155" strokeWidth="1" />
                <text x="145" y="245" textAnchor="end" fontSize="10.5" fill="#166534">पुष्पवृन्त (Pedicel)</text>

                {/* Right Labels */}
                <line x1="333" y1="60" x2="480" y2="58" stroke="#334155" strokeWidth="1" />
                <text x="485" y="61" fontSize="10.5" fontWeight="bold" fill="#854d0e">वर्तिकाग्र (Stigma)</text>

                <line x1="327" y1="108" x2="480" y2="104" stroke="#334155" strokeWidth="1" />
                <text x="485" y="107" fontSize="10.5" fontWeight="bold" fill="#854d0e">वर्तिका (Style)</text>

                <line x1="336" y1="168" x2="480" y2="154" stroke="#334155" strokeWidth="1" />
                <text x="485" y="157" fontSize="10.5" fontWeight="bold" fill="#854d0e">अण्डाशय (Ovary) → स्त्रीकेसर</text>

                <line x1="327" y1="176" x2="480" y2="188" stroke="#334155" strokeWidth="1" />
                <text x="485" y="191" fontSize="10.5" fill="#c2410c">बीजाण्ड (Ovule)</text>

                <line x1="340" y1="214" x2="480" y2="230" stroke="#334155" strokeWidth="1" />
                <text x="485" y="233" fontSize="10.5" fontWeight="bold" fill="#166534">पुष्पासन (Thalamus)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 2. पुमंग, लघुबीजाणुधानी की संरचना एवं लघुबीजाणुजनन */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. पुमंग (Androecium), लघुबीजाणुधानी की संरचना एवं लघुबीजाणुजनन
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>आवृतबीजी पादपों में लैंगिक जनन के 3 चरण:</b> (1) <b>निषेचन पूर्व संरचनाएँ एवं घटनाएँ</b> (युग्मकजनन व परागण), (2) <b>द्विनिषेचन (Double Fertilization)</b>, तथा (3) <b>निषेचन पश्च घटनाएँ</b> (भ्रूणपोष, भ्रूण, बीज व फल निर्माण)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पुंकेसर (Stamen):</b> इसके दो भाग होते हैं — लंबा व पतला डंठलनुमा <b>पुतंतु (Filament)</b> (जिसका समीपस्थ सिरा पुष्पासन या दल से जुड़ा होता है) तथा शीर्षस्थ द्विपालित <b>परागकोष (Anther)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              एक प्रारूपी आवृतबीजी परागकोष <b>द्विपालित (Bilobed)</b> तथा प्रत्येक पालि में दो कोष्ठ होने के कारण <b>द्विकोष्ठी (Dithecous)</b> होता है। अतः अनुप्रस्थ काट (T.S.) में यह <b>चतुष्कोणीय (Tetragonal)</b> दिखता है और इसके चारों कोनों पर <b>4 लघुबीजाणुधानियाँ (Microsporangia)</b> होती हैं जो विकसित होकर <b>परागपुटी (Pollen sacs)</b> बनती हैं।
            </li>
          </ul>

          <div className="box-vvi mt-2">
            <div
              data-pdf-block
              data-pdf-keep-with-next="true"
              data-pdf-gap="1.2"
              className="box-title"
            >
              🔥 VVI बोर्ड प्रश्न (2/5 अंक): लघुबीजाणुधानी की 4 भित्ति परतें एवं टेपीटम के कार्य
            </div>
            {options.includeDefinitionsAndTable && (
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>परत (बाहर से अंदर)</th>
                      <th>संरचना एवं विशेषता</th>
                      <th>प्रमुख कार्य (BSEB VVI)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">1. बाह्यत्वचा (Epidermis)</td>
                      <td>सबसे बाहरी, एकस्तरीय, चपटी कोशिकाएँ।</td>
                      <td>परागकोष को सुरक्षा (Protection) प्रदान करना।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">2. अंतःस्थीसियम (Endothecium)</td>
                      <td>बाह्यत्वचा के नीचे, एकस्तरीय, कोशिकाओं में α-सेलुलोज के <b>रेशेदार स्थूलन (Fibrous thickenings)</b>।</td>
                      <td>आर्द्रताग्राही स्वभाव के कारण <b>परागकोष के स्फुटन (Dehiscence)</b> में सहायक।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">3. मध्य परतें (Middle Layers)</td>
                      <td><b>1 से 3 स्तरीय</b> पतली भित्ति वाली कोशिकाएँ।</td>
                      <td>अल्पकालिक सुरक्षा व परागकोष स्फुटन में सहयोग; परिपक्वता पर नष्ट हो जाती हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">4. टेपीटम (Tapetum) ★ VVI</td>
                      <td>सबसे आंतरिक परत; कोशिकाएँ <b>सघन जीवद्रव्य युक्त एवं बहुकेंद्रकीय (Multinucleate)</b>।</td>
                      <td>
                        (i) विकासशील परागकणों को <b>पोषण (Nutrition)</b> देना; (ii) <b>स्पोरोपोलिनिन (Sporopollenin)</b> का स्राव (यह प्रोटीन नहीं, बल्कि अत्यंत प्रतिरोधी कार्बनिक/वसीय बहुलक है); (iii) <b>कैलेज (Callase) एन्जाइम</b> व <b>पॉलेन किट</b> का निर्माण।
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
           )}
          </div>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 लघुबीजाणुजनन (Microsporogenesis) प्रवाह चित्र</span>
            <div className="flow-chain">
              <span className="flow-node">बीजाणुजनन ऊतक (2n)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">पराग मातृ कोशिका / PMC (2n)</span>
              <span className="flow-arrow">→ [अर्द्धसूत्री विभाजन] →</span>
              <span className="flow-node">लघुबीजाणु चतुष्क (4 अगुणित, n)</span>
              <span className="flow-arrow">→ [कैलेज से पृथक्करण] →</span>
              <span className="flow-node">4 परागकण (Pollen Grains, n)</span>
            </div>
            <div className="mt-1 text-[0.92em]">
              <b>परागकोष स्फुटन (Dehiscence):</b> परिपक्व एवं शुष्क होने पर परागकोष की दोनों पालियों के बीच स्थित <b>स्टोमियम (Stomium)</b> से दरार पड़ती है और हजारों परागकण मुक्त हो जाते हैं। (1 PMC से अर्द्धसूत्री विभाजन द्वारा <b>4 परागकण</b> बनते हैं।)
            </div>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.2: तरुण परागकोष की अनुप्रस्थ काट (T.S.), चार भित्ति परतें (टेपीटम सहित) एवं स्टोमियम से स्फुटन">
              <svg
                viewBox="0 0 680 240"
                className="w-full max-w-[680px] mx-auto block"
                role="img"
                aria-label="परागकोष की अनुप्रस्थ काट एवं चार भित्ति परतें"
              >
                <rect x="0" y="0" width="680" height="240" rx="8" fill="#f8fafc" />

                {/* Panel 1: T.S. of Young Anther */}
                <text x="115" y="20" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e3a8a">
                  (A) तरुण परागकोष (T.S.)
                </text>
                <path
                  d="M65 55 C45 55 38 90 55 118 C38 148 45 182 65 182 C88 182 102 162 115 162 C128 162 142 182 165 182 C185 182 192 148 175 118 C192 90 185 55 165 55 C142 55 128 75 115 75 C102 75 88 55 65 55 Z"
                  fill="#fef9c3"
                  stroke="#a16207"
                  strokeWidth="2"
                />
                {/* 4 Microsporangia */}
                <circle cx="72" cy="84" r="18" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
                <circle cx="158" cy="84" r="18" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
                <circle cx="72" cy="152" r="18" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
                <circle cx="158" cy="152" r="18" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
                {/* Sporogenous tissue dots */}
                <circle cx="72" cy="84" r="9" fill="#f97316" fillOpacity="0.65" />
                <circle cx="158" cy="84" r="9" fill="#f97316" fillOpacity="0.65" />
                <circle cx="72" cy="152" r="9" fill="#f97316" fillOpacity="0.65" />
                <circle cx="158" cy="152" r="9" fill="#f97316" fillOpacity="0.65" />
                {/* Connective */}
                <circle cx="115" cy="118" r="11" fill="#bbf7d0" stroke="#166534" strokeWidth="1.3" />
                <text x="115" y="121" textAnchor="middle" fontSize="8" fill="#14532d">योजी</text>
                <text x="115" y="205" textAnchor="middle" fontSize="9.5" fill="#334155">4 लघुबीजाणुधानियाँ (चतुष्कोणीय)</text>
                <text x="115" y="220" textAnchor="middle" fontSize="9" fill="#64748b">द्विपालित एवं द्विकोष्ठी</text>

                {/* Panel 2: Enlarged 4 Wall Layers */}
                <text x="345" y="20" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#991b1b">
                  (B) लघुबीजाणुधानी की 4 भित्ति परतें (आवर्धित)
                </text>
                {/* Concentric arcs */}
                <path d="M245 190 A100 100 0 0 1 445 190" fill="#dcfce7" stroke="#166534" strokeWidth="2.5" />
                <path d="M262 190 A83 83 0 0 1 428 190" fill="#fef3c7" stroke="#d97706" strokeWidth="2" strokeDasharray="4,2" />
                <path d="M282 190 A63 63 0 0 1 408 190" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" />
                <path d="M300 190 A45 45 0 0 1 390 190" fill="#fecaca" stroke="#b91c1c" strokeWidth="2" />
                <path d="M318 190 A27 27 0 0 1 372 190" fill="#fdba74" stroke="#9a3412" strokeWidth="1.6" />
                {/* Multinucleate tapetum dots */}
                <circle cx="312" cy="166" r="2.2" fill="#991b1b" />
                <circle cx="318" cy="163" r="2.2" fill="#991b1b" />
                <circle cx="345" cy="153" r="2.2" fill="#991b1b" />
                <circle cx="352" cy="153" r="2.2" fill="#991b1b" />
                <circle cx="378" cy="166" r="2.2" fill="#991b1b" />
                {/* Labels for Panel 2 */}
                <text x="345" y="84" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#166534">1. बाह्यत्वचा (Epidermis)</text>
                <text x="345" y="102" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#b45309">2. अंतःस्थीसियम (Endothecium)</text>
                <text x="345" y="121" textAnchor="middle" fontSize="9.5" fill="#0369a1">3. मध्य परतें (1–3 स्तरीय)</text>
                <text x="345" y="141" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#991b1b">4. टेपीटम (पोषण)</text>
                <text x="345" y="182" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#7c2d12">बीजाणुजनन ऊतक</text>
                <text x="345" y="212" textAnchor="middle" fontSize="9" fill="#475569">टेपीटम → बहुकेंद्रकीय + स्पोरोपोलिनिन</text>

                {/* Panel 3: Dehisced Anther */}
                <text x="575" y="20" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#14532d">
                  (C) स्फुटित परागकोष
                </text>
                <path
                  d="M520 72 C535 55 562 66 575 84 C588 66 615 55 630 72 M520 165 C535 182 562 171 575 153 C588 171 615 182 630 165"
                  fill="none"
                  stroke="#a16207"
                  strokeWidth="2.4"
                />
                <path d="M520 72 Q545 118 520 165" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
                <path d="M630 72 Q605 118 630 165" fill="#fef3c7" stroke="#b45309" strokeWidth="1.8" />
                <line x1="575" y1="84" x2="575" y2="153" stroke="#166534" strokeWidth="3" />
                {/* Pollen releasing */}
                <circle cx="500" cy="108" r="3.5" fill="#ea580c" />
                <circle cx="492" cy="122" r="3.5" fill="#ea580c" />
                <circle cx="505" cy="132" r="3.5" fill="#ea580c" />
                <circle cx="650" cy="108" r="3.5" fill="#ea580c" />
                <circle cx="658" cy="122" r="3.5" fill="#ea580c" />
                <circle cx="645" cy="132" r="3.5" fill="#ea580c" />
                <text x="575" y="198" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#9a3412">स्टोमियम (Stomium) से स्फुटन</text>
                <text x="575" y="214" textAnchor="middle" fontSize="9" fill="#475569">मुक्त होते परागकण (Pollen)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. परागकण (Pollen Grain) — संरचना, एलर्जी, उत्पाद एवं भंडारण */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. परागकण (Pollen Grain) — संरचना, एलर्जी, उत्पाद एवं भंडारण
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परागकण (Pollen Grain):</b> यह आवृतबीजी पादपों के <b>नर युग्मकोद्भिद (Male Gametophyte, n)</b> का प्रतिनिधित्व करता है। सामान्यतः गोलाकार तथा इसका व्यास <b>25–50 माइक्रोमीटर (µm)</b> होता है{' '}
।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परागकण की दो भित्ति परतें (Two Wall Layers):</b>
              <br />
              (i) <b>बाह्यचोल (Exine):</b> कठोर बाहरी परत जो सर्वाधिक प्रतिरोधी कार्बनिक पदार्थ <b>स्पोरोपोलिनिन (Sporopollenin)</b> की बनी होती है। इस पर उच्च ताप, प्रबल अम्ल, क्षार या किसी भी एन्जाइम का प्रभाव नहीं पड़ता — इसी कारण परागकण <b>जीवाश्म (Fossils)</b> के रूप में सुरक्षित रहते हैं{' '}
। जिन स्थानों पर स्पोरोपोलिनिन अनुपस्थित होता है, वहाँ <b>जनन छिद्र (Germ Pore)</b> होते हैं जिनसे परागनलिका बाहर निकलती है।
              <br />
              (ii) <b>अन्तःचोल (Intine):</b> पतली एवं सतत आंतरिक परत जो <b>सेलुलोज एवं पेक्टिन (Cellulose &amp; Pectin)</b> की बनी होती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परागकण की दो कोशिकाएँ:</b>
              <br />
              (i) <b>कायिक कोशिका (Vegetative Cell):</b> आकार में बड़ी, प्रचुर खाद्य भंडार युक्त एवं अनियमित आकार का बड़ा केंद्रक।
              <br />
              (ii) <b>जनन कोशिका (Generative Cell):</b> छोटी, <b>तर्कुरूपी (Spindle-shaped)</b> जो कायिक कोशिका के जीवद्रव्य में तैरती रहती है; यह समसूत्री विभाजन द्वारा <b>2 नर युग्मक (2 Male Gametes)</b> बनाती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>60% से अधिक</b> आवृतबीजी पादपों में परागकण <b>2-कोशिकीय अवस्था</b> में झड़ते हैं, जबकि शेष (~40%) में जनन कोशिका पहले ही विभाजित होकर <b>3-कोशिकीय अवस्था</b> में झड़ती है{' '}
।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.3: परिपक्व द्वि-कोशिकीय परागकण की संरचना (Mature 2-Celled Pollen Grain — Exine, Intine, Germ Pore)">
              <svg
                viewBox="0 0 600 220"
                className="w-full max-w-[600px] mx-auto block"
                role="img"
                aria-label="परिपक्व परागकण की संरचना"
              >
                <rect x="0" y="0" width="600" height="220" rx="8" fill="#fffdf5" />
                <text x="300" y="22" textAnchor="middle" fontSize="12.5" fontWeight="bold" fill="#92400e">
                  परिपक्व परागकण (Mature 2-Celled Pollen Grain : 25–50 µm)
                </text>

                {/* Exine with spiny pattern & 3 germ pores */}
                <circle
                  cx="290"
                  cy="122"
                  r="74"
                  fill="#fde68a"
                  stroke="#b45309"
                  strokeWidth="6"
                  strokeDasharray="16,4,16,4,16,14"
                />
                {/* Intine */}
                <circle cx="290" cy="122" r="64" fill="#fefce8" stroke="#15803d" strokeWidth="2.2" />
                {/* Germ pore markers */}
                <circle cx="218" cy="122" r="6" fill="#fffdf5" stroke="#dc2626" strokeWidth="1.5" />
                <circle cx="362" cy="122" r="6" fill="#fffdf5" stroke="#dc2626" strokeWidth="1.5" />

                {/* Large Vegetative Nucleus (irregular) */}
                <path
                  d="M266 96 C255 82 288 76 298 92 C310 100 302 124 282 122 C264 126 254 108 266 96 Z"
                  fill="#93c5fd"
                  stroke="#1d4ed8"
                  strokeWidth="1.8"
                />
                <circle cx="282" cy="102" r="4" fill="#1e3a8a" />

                {/* Vacuole */}
                <ellipse cx="322" cy="98" rx="14" ry="11" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.2" strokeDasharray="3,2" />

                {/* Spindle-shaped Generative Cell */}
                <path
                  d="M254 152 Q294 130 334 152 Q294 174 254 152 Z"
                  fill="#fecaca"
                  stroke="#b91c1c"
                  strokeWidth="1.8"
                />
                <ellipse cx="294" cy="152" rx="11" ry="6" fill="#dc2626" />

                {/* Left Labels */}
                <line x1="226" y1="84" x2="150" y2="66" stroke="#334155" strokeWidth="1" />
                <text x="145" y="69" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#92400e">बाह्यचोल (Exine — स्पोरोपोलिनिन)</text>

                <line x1="212" y1="122" x2="150" y2="122" stroke="#334155" strokeWidth="1" />
                <text x="145" y="125" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#dc2626">जनन छिद्र (Germ Pore)</text>

                <line x1="234" y1="156" x2="150" y2="168" stroke="#334155" strokeWidth="1" />
                <text x="145" y="171" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#15803d">अन्तःचोल (Intine — सेलुलोज+पेक्टिन)</text>

                {/* Right Labels */}
                <line x1="302" y1="96" x2="420" y2="72" stroke="#334155" strokeWidth="1" />
                <text x="425" y="75" fontSize="10.5" fontWeight="bold" fill="#1d4ed8">कायिक केंद्रक (Vegetative Nucleus)</text>

                <line x1="336" y1="100" x2="420" y2="108" stroke="#334155" strokeWidth="1" />
                <text x="425" y="111" fontSize="10.5" fill="#0369a1">रिक्तिका (Vacuole) एवं खाद्य भंडार</text>

                <line x1="330" y1="152" x2="420" y2="152" stroke="#334155" strokeWidth="1" />
                <text x="425" y="155" fontSize="10.5" fontWeight="bold" fill="#b91c1c">जनन कोशिका (Generative Cell)</text>
                <text x="425" y="170" fontSize="9.5" fill="#7f1d1d">(तर्कुरूपी → 2 नर युग्मक बनाती है)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeFacts && (
            <div
              data-pdf-block
              data-pdf-gap="2"
              className="box-ncert print-avoid-break"
            >
              <span className="box-title">
                ⭐ NCERT मुख्य तथ्य: पराग एलर्जी, पराग उत्पाद, जीवनक्षमता एवं पराग बैंक{' '}

              </span>
              <ul className="pl-5 list-disc space-y-0.5 marker:text-amber-700">
                <li>
                  <b>पराग एलर्जी (Pollen Allergy):</b> अनेक पादपों के परागकण मनुष्यों में गंभीर एलर्जी एवं श्वसनी विकार — <b>दमा (Asthma)</b> व <b>श्वसनी शोथ (Bronchitis)</b> उत्पन्न करते हैं। उदाहरण: <b>पार्थेनियम या गाजर घास (<i>Parthenium</i> / Carrot Grass)</b> — जो भारत में <b>आयातित गेहूँ</b> के साथ आई, इसके अतिरिक्त दूबघास (<i>Cynodon</i>) व <i>Dichanthium annulatum</i>।
                </li>
                <li>
                  <b>पराग उत्पाद (Pollen Products):</b> परागकण पोषक तत्वों से भरपूर होते हैं; पश्चिमी देशों में इनकी <b>गोलियाँ (Tablets) व सिरप</b> उपलब्ध हैं, जिनका उपयोग <b>खिलाड़ियों (Athletes) एवं धावक घोड़ों (Race horses)</b> की कार्यक्षमता बढ़ाने में किया जाता है।
                </li>
                <li>
                  <b>पराग जीवनक्षमता (Pollen Viability):</b> अनाजों जैसे <b>धान (Rice) व गेहूँ (Wheat)</b> में परागकण केवल <b>30 मिनट</b> तक जीवित रहते हैं, जबकि <b>रोसेसी (Rosaceae), लेग्युमिनेसी (Leguminosae) व सोलेनेसी (Solanaceae)</b> कुल के सदस्यों में ये <b>कई महीनों</b> तक जीवनक्षम रहते हैं।
                </li>
                <li>
                  <b>पराग बैंक (Pollen Bank / Cryopreservation):</b> फसल प्रजनन कार्यक्रमों हेतु परागकणों को <b>द्रव नाइट्रोजन (Liquid Nitrogen) में -196°C</b> तापमान पर वर्षों तक संग्रहीत किया जाता है।
                </li>
              </ul>
            </div>
         )}
        </section>
     )}

      {/* 4. स्त्रीकेसर, गुरुबीजाणुधानी (बीजाण्ड), गुरुबीजाणुजनन एवं भ्रूणकोष */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. स्त्रीकेसर, गुरुबीजाणुधानी (बीजाण्ड), गुरुबीजाणुजनन एवं भ्रूणकोष
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>स्त्रीकेसर (Pistil/Carpel) के 3 भाग:</b> (1) <b>वर्तिकाग्र (Stigma)</b> — परागकण ग्रहण करने का मंच, (2) <b>वर्तिका (Style)</b> — लंबा पतला नलिकाकार भाग, (3) <b>अण्डाशय (Ovary)</b> — आधारीय फूला हुआ भाग जिसके अंदर अण्डाशयी गुहा (कोष्ठक) व अपरा (Placenta) से <b>बीजाण्ड (Ovule)</b> लगे होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अण्डप संख्या के आधार पर जायांग:</b> <b>एकांडपी (Monocarpellary)</b> (एक स्त्रीकेसर) या <b>बहुअंडपी (Multicarpellary)</b>। बहुअंडपी दो प्रकार का होता है:
              <br />
              • <b>युक्तांडपी (Syncarpous):</b> जब सभी स्त्रीकेसर आपस में जुड़े हों — उदाहरण: <b>पैपेवर / पॉपी (<i>Papaver</i>), गुड़हल (<i>Hibiscus</i>), सरसों, टमाटर</b>।
              <br />
              • <b>वियुक्तांडपी (Apocarpous):</b> जब स्त्रीकेसर स्वतंत्र हों — उदाहरण: <b>चम्पा (<i>Michelia</i>), मैग्नोलिया, गुलाब, कमल</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अण्डाशय में बीजाण्ड संख्या:</b> <b>एक बीजाण्ड</b> — गेहूँ, धान, आम; <b>अनेक बीजाण्ड</b> — पपीता, तरबूज, आर्किड।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रतीप बीजाण्ड (Anatropous Ovule) की संरचना:</b> अधिकांश (~80%) आवृतबीजियों में उल्टा/प्रतीप बीजाण्ड पाया जाता है। इसके भाग: <b>बीजाण्डवृन्त (Funicle)</b>, <b>नाभिका (Hilum)</b> — जहाँ बीजाण्डवृन्त बीजाण्डकाय से जुड़ता है, 1 या 2 सुरक्षात्मक <b>अध्यावरण (Integuments)</b>, शीर्ष का छोटा छिद्र <b>बीजाण्डद्वार (Micropyle)</b>, आधार भाग <b>निभाग (Chalaza)</b>, पोषक ऊतक <b>बीजाण्डकाय (Nucellus, 2n)</b> तथा इसके केंद्र में <b>भ्रूणकोष (Embryo Sac / मादा युग्मकोद्भिद, n)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अध्यावरण के आधार पर बीजाण्ड के 3 प्रकार:</b> (i) <b>एकअध्यावरणी (Unitegmic)</b> — गेंदा (Compositae कुल), (ii) <b>द्विअध्यावरणी (Bitegmic)</b> — नीम व अधिकांश आवृतबीजी, (iii) <b>अध्यावरणहीन (Ategmic)</b> — लोरेन्थस (<i>Loranthus</i>), चन्दन (<i>Santalum</i>)।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.4: (A) युक्तांडपी जायांग (Papaver), (B) वियुक्तांडपी जायांग (Michelia), एवं (C) प्रतीप बीजाण्ड की अनुदैर्ध्य काट (L.S. Anatropous Ovule)">
              <svg
                viewBox="0 0 680 260"
                className="w-full max-w-[680px] mx-auto block"
                role="img"
                aria-label="युक्तांडपी वियुक्तांडपी जायांग तथा प्रतीप बीजाण्ड की संरचना"
              >
                <rect x="0" y="0" width="680" height="260" rx="8" fill="#fafdf9" />

                {/* (A) Syncarpous - Papaver */}
                <text x="95" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#166534">(A) युक्तांडपी (Papaver)</text>
                <ellipse cx="95" cy="70" rx="34" ry="12" fill="#facc15" stroke="#854d0e" strokeWidth="1.6" />
                <line x1="72" y1="68" x2="118" y2="68" stroke="#854d0e" strokeWidth="1" />
                <line x1="95" y1="58" x2="95" y2="82" stroke="#854d0e" strokeWidth="1" />
                <path d="M68 78 C58 128 66 172 95 182 C124 172 132 128 122 78 Z" fill="#bef264" stroke="#3f6212" strokeWidth="1.8" />
                <line x1="82" y1="82" x2="86" y2="178" stroke="#4d7c0f" strokeWidth="1" strokeDasharray="3,2" />
                <line x1="95" y1="82" x2="95" y2="181" stroke="#4d7c0f" strokeWidth="1" strokeDasharray="3,2" />
                <line x1="108" y1="82" x2="104" y2="178" stroke="#4d7c0f" strokeWidth="1" strokeDasharray="3,2" />
                <rect x="89" y="182" width="12" height="32" fill="#4ade80" stroke="#166534" strokeWidth="1.4" />
                <text x="95" y="234" textAnchor="middle" fontSize="9.5" fill="#334155">आपस में जुड़े अण्डप</text>

                {/* (B) Apocarpous - Michelia */}
                <text x="245" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#166534">(B) वियुक्तांडपी (Michelia)</text>
                <rect x="239" y="60" width="12" height="150" rx="5" fill="#86efac" stroke="#166534" strokeWidth="1.5" />
                {[78, 102, 126, 150, 174].map((cy, idx) => (
                  <g key={idx}>
                    <path d={`M239 ${cy} C220 ${cy - 8} 206 ${cy - 2} 202 ${cy - 12} C216 ${cy - 14} 230 ${cy - 6} 239 ${cy + 6} Z`} fill="#fde047" stroke="#a16207" strokeWidth="1.3" />
                    <path d={`M251 ${cy + 8} C270 ${cy} 284 ${cy + 6} 288 ${cy - 4} C274 ${cy - 6} 260 ${cy + 2} 251 ${cy + 14} Z`} fill="#fde047" stroke="#a16207" strokeWidth="1.3" />
                  </g>
               ))}
                <text x="245" y="234" textAnchor="middle" fontSize="9.5" fill="#334155">स्वतंत्र अण्डप (चम्पा)</text>

                {/* (C) Anatropous Ovule */}
                <text x="500" y="20" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e3a8a">(C) प्रतीप बीजाण्ड (Anatropous Ovule)</text>
                {/* Funicle */}
                <path d="M402 225 L402 108 C402 62 442 46 474 46" fill="none" stroke="#15803d" strokeWidth="12" strokeLinecap="round" />
                <path d="M402 225 L402 108 C402 62 442 46 474 46" fill="none" stroke="#bbf7d0" strokeWidth="6" strokeLinecap="round" />

                {/* Outer & Inner Integuments */}
                <path
                  d="M440 202 C416 175 412 102 436 68 C456 42 508 42 528 72 C550 105 546 176 516 202"
                  fill="#fde68a"
                  stroke="#b45309"
                  strokeWidth="2"
                />
                <path
                  d="M454 202 C434 176 432 108 450 80 C464 58 500 58 514 82 C532 110 528 176 502 202"
                  fill="#fef9c3"
                  stroke="#d97706"
                  strokeWidth="1.8"
                />
                {/* Nucellus */}
                <ellipse cx="481" cy="134" rx="28" ry="52" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.5" />
                {/* Embryo Sac */}
                <ellipse cx="481" cy="136" rx="15" ry="34" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.6" />
                {/* Antipodals (top/chalazal), Polar nuclei (center), Egg apparatus (bottom/micropylar) */}
                <circle cx="475" cy="110" r="3" fill="#dc2626" />
                <circle cx="481" cy="108" r="3" fill="#dc2626" />
                <circle cx="487" cy="110" r="3" fill="#dc2626" />
                <circle cx="478" cy="136" r="3.2" fill="#7c3aed" />
                <circle cx="484" cy="136" r="3.2" fill="#7c3aed" />
                <circle cx="475" cy="160" r="3" fill="#16a34a" />
                <circle cx="487" cy="160" r="3" fill="#16a34a" />
                <circle cx="481" cy="155" r="3.8" fill="#15803d" />

                {/* Labels for Ovule */}
                <line x1="482" y1="52" x2="564" y2="44" stroke="#334155" strokeWidth="1" />
                <text x="568" y="47" fontSize="10" fontWeight="bold" fill="#92400e">निभाग (Chalaza)</text>

                <line x1="538" y1="95" x2="564" y2="85" stroke="#334155" strokeWidth="1" />
                <text x="568" y="88" fontSize="10" fill="#b45309">बाह्य व अन्तः अध्यावरण</text>

                <line x1="506" y1="126" x2="564" y2="122" stroke="#334155" strokeWidth="1" />
                <text x="568" y="125" fontSize="10" fontWeight="bold" fill="#0369a1">बीजाण्डकाय (Nucellus)</text>

                <line x1="494" y1="150" x2="564" y2="158" stroke="#334155" strokeWidth="1" />
                <text x="568" y="161" fontSize="10" fontWeight="bold" fill="#b91c1c">भ्रूणकोष (Embryo Sac)</text>

                <line x1="478" y1="205" x2="564" y2="205" stroke="#334155" strokeWidth="1" />
                <text x="568" y="208" fontSize="10" fontWeight="bold" fill="#1e3a8a">बीजाण्डद्वार (Micropyle)</text>

                <line x1="408" y1="168" x2="365" y2="168" stroke="#334155" strokeWidth="1" />
                <text x="362" y="165" textAnchor="end" fontSize="10" fontWeight="bold" fill="#166534">नाभिका</text>
                <text x="362" y="177" textAnchor="end" fontSize="9" fill="#166534">(Hilum)</text>

                <line x1="402" y1="215" x2="365" y2="215" stroke="#334155" strokeWidth="1" />
                <text x="362" y="218" textAnchor="end" fontSize="10" fontWeight="bold" fill="#166534">बीजाण्डवृन्त (Funicle)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 गुरुबीजाणुजनन (Megasporogenesis) एवं एकबीजाणुक भ्रूणकोष विकास</span>
            <div className="flow-chain">
              <span className="flow-node">अधस्त्वचीय कोशिका</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">प्रप्रसूतक प्रारंभिक कोशिका</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">गुरुबीजाणु मातृ कोशिका / MMC (2n)</span>
              <span className="flow-arrow">→ [अर्द्धसूत्री] →</span>
              <span className="flow-node">4 अगुणित गुरुबीजाणु (रैखिक चतुष्क)</span>
              <span className="flow-arrow">→ [3 नष्ट, 1 क्रियाशील] →</span>
              <span className="flow-node">3 मुक्त केंद्रकीय समसूत्री विभाजन</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">7-कोशिकीय, 8-केंद्रकीय भ्रूणकोष</span>
            </div>
            <div className="mt-1 text-[0.92em]">
              एक अकेले क्रियाशील गुरुबीजाणु से भ्रूणकोष बनने की विधि को <b>एकबीजाणुक विकास (Monosporic Development)</b> कहते हैं।
            </div>
          </div>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-vvi print-avoid-break"
          >
            <span className="box-title">
              🔥 VVI 5-अंक प्रश्न: परिपक्व भ्रूणकोष की संरचना (7-कोशिकीय, 8-केंद्रकीय / Polygonum Type)
            </span>
            <ul className="pl-5 list-disc space-y-0.5 marker:text-red-700">
              <li>
                <b>1. अण्ड समुच्चय (Egg Apparatus — बीजाण्डद्वारी छोर पर 3 कोशिकाएँ):</b> इसमें मध्य में <b>1 अण्ड कोशिका (Egg Cell, n)</b> तथा उसके दोनों ओर <b>2 सहायक कोशिकाएँ (Synergids, n)</b> होती हैं। सहायक कोशिकाओं के आधारीय भाग में उंगली समान विशेष स्थूलन — <b>तंतुरूप समुच्चय (Filiform Apparatus)</b> पाया जाता है जो परागनलिका का मार्गदर्शन करता है।
              </li>
              <li>
                <b>2. केंद्रीय कोशिका (Central Cell — मध्य में 1 सबसे बड़ी कोशिका):</b> इसमें <b>2 अगुणित ध्रुवीय केंद्रक (2 Polar Nuclei, n + n)</b> होते हैं जो निषेचन से ठीक पहले मिलकर <b>द्वितीयक केंद्रक (2n)</b> बनाते हैं।
              </li>
              <li>
                <b>3. प्रतिमुख / प्रतिव्यासांत कोशिकाएँ (Antipodal Cells — निभागी छोर पर 3 कोशिकाएँ):</b> ये तीनों अगुणित (n) होती हैं तथा पोषण में सहायता कर बाद में नष्ट हो जाती हैं।
              </li>
              <li>
                <b>निष्कर्ष:</b> कुल कोशिकाएँ = <code>3 + 1 + 3 = 7</code> तथा कुल केंद्रक = <code>3 + 2 + 3 = 8</code>। अतः परिपक्व आवृतबीजी भ्रूणकोष <b>7-कोशिकीय एवं 8-केंद्रकीय</b> होता है!
              </li>
            </ul>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.5: परिपक्व आवृतबीजी भ्रूणकोष (7-कोशिकीय, 8-केंद्रकीय संरचना — BSEB 5-Mark VVI Diagram)">
              <svg
                viewBox="0 0 600 245"
                className="w-full max-w-[600px] mx-auto block"
                role="img"
                aria-label="परिपक्व 7-कोशिकीय 8-केंद्रकीय भ्रूणकोष"
              >
                <rect x="0" y="0" width="600" height="245" rx="8" fill="#fffafa" />
                <text x="300" y="20" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#991b1b">
                  परिपक्व भ्रूणकोष (Mature Embryo Sac : 7-Celled, 8-Nucleated)
                </text>
                <text x="295" y="37" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748b">
                  ↑ निभागी छोर (Chalazal End)
                </text>

                {/* Embryo Sac Body */}
                <ellipse cx="295" cy="128" rx="68" ry="82" fill="#fefce8" stroke="#b91c1c" strokeWidth="2.4" />

                {/* 3 Antipodals at top */}
                <path d="M254 68 Q272 52 282 78 Q266 86 254 68 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="1.4" />
                <path d="M280 62 Q295 46 310 62 Q295 82 280 62 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="1.4" />
                <path d="M308 78 Q318 52 336 68 Q324 86 308 78 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="1.4" />
                <circle cx="268" cy="70" r="3.5" fill="#7f1d1d" />
                <circle cx="295" cy="63" r="3.5" fill="#7f1d1d" />
                <circle cx="322" cy="70" r="3.5" fill="#7f1d1d" />

                {/* Central Cell + 2 Polar Nuclei */}
                <circle cx="286" cy="124" r="7" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="1.6" />
                <circle cx="304" cy="124" r="7" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="1.6" />
                <circle cx="286" cy="124" r="2.2" fill="#4c1d95" />
                <circle cx="304" cy="124" r="2.2" fill="#4c1d95" />

                {/* Egg Cell (center bottom) */}
                <ellipse cx="295" cy="168" rx="16" ry="20" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                <circle cx="295" cy="165" r="5" fill="#14532d" />

                {/* 2 Synergids */}
                <path d="M256 172 C252 152 276 154 282 178 C284 198 262 204 256 172 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.6" />
                <path d="M334 172 C338 152 314 154 308 178 C306 198 328 204 334 172 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.6" />
                <circle cx="269" cy="174" r="3.5" fill="#075985" />
                <circle cx="321" cy="174" r="3.5" fill="#075985" />

                {/* Filiform Apparatus (finger-like lines at base of synergids) */}
                <path d="M262 195 L268 186 M268 197 L273 187 M274 196 L278 188" stroke="#0c4a6e" strokeWidth="1.5" />
                <path d="M328 195 L322 186 M322 197 L317 187 M316 196 L312 188" stroke="#0c4a6e" strokeWidth="1.5" />

                <text x="295" y="228" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748b">
                  ↓ बीजाण्डद्वारी छोर (Micropylar End)
                </text>

                {/* Right Labels */}
                <line x1="335" y1="68" x2="420" y2="62" stroke="#334155" strokeWidth="1" />
                <text x="425" y="65" fontSize="10.5" fontWeight="bold" fill="#991b1b">3 प्रतिमुख कोशिकाएँ (Antipodals)</text>

                <line x1="312" y1="124" x2="420" y2="112" stroke="#334155" strokeWidth="1" />
                <text x="425" y="115" fontSize="10.5" fontWeight="bold" fill="#5b21b6">2 ध्रुवीय केंद्रक (Polar Nuclei)</text>

                <line x1="358" y1="138" x2="420" y2="142" stroke="#334155" strokeWidth="1" />
                <text x="425" y="145" fontSize="10.5" fill="#334155">केंद्रीय कोशिका (Central Cell)</text>

                <line x1="310" y1="168" x2="420" y2="176" stroke="#334155" strokeWidth="1" />
                <text x="425" y="179" fontSize="10.5" fontWeight="bold" fill="#15803d">अण्ड कोशिका (Egg Cell, n)</text>

                <line x1="326" y1="194" x2="420" y2="210" stroke="#334155" strokeWidth="1" />
                <text x="425" y="213" fontSize="10.5" fontWeight="bold" fill="#0369a1">तंतुरूप समुच्चय (Filiform Apparatus)</text>

                {/* Left Labels */}
                <line x1="256" y1="176" x2="175" y2="176" stroke="#334155" strokeWidth="1" />
                <text x="170" y="174" textAnchor="end" fontSize="10.5" fontWeight="bold" fill="#0369a1">2 सहायक कोशिकाएँ</text>
                <text x="170" y="187" textAnchor="end" fontSize="9.5" fill="#0369a1">(Synergids)</text>

                <rect x="24" y="96" width="142" height="46" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.2" />
                <text x="95" y="114" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400e">कुल = 7 कोशिकाएँ</text>
                <text x="95" y="131" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400e">तथा 8 केंद्रक (VVI)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 5. परागण, प्रकार, कारक एवं कृत्रिम संकरण */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. परागण (Pollination), प्रकार, अभिकर्मक एवं कृत्रिम संकरण
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परागण (Pollination):</b> परागकोष से परागकणों का निकलकर स्त्रीकेसर के <b>वर्तिकाग्र (Stigma)</b> तक स्थानांतरित होने की क्रिया को परागण कहते हैं।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 overflow-x-auto">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.94em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                परागण के तीन प्रकार (Types of Pollination — BSEB VVI)
              </div>
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>प्रकार (Type)</th>
                    <th>परिभाषा एवं विशेषता</th>
                    <th>प्रमुख अनुकूलन एवं उदाहरण</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-950">1. स्वयुग्मन (Autogamy)</td>
                    <td>उसी पुष्प के परागकोष से परागकणों का <b>उसी पुष्प के वर्तिकाग्र</b> पर पहुँचना (सच्चा स्वपरागण)।</td>
                    <td>
                      उभयलिंगता, समकालपक्वता (Homogamy)। कुछ पादप — <b>वायोला (<i>Viola</i> / Common Pansy), ऑक्जैलिस (<i>Oxalis</i>), कॉमेलाइना (<i>Commelina</i>)</b> में दो प्रकार के पुष्प होते हैं: <b>उन्मील्य परागणी (Chasmogamous — खुले)</b> एवं <b>अनुन्मील्य परागणी (Cleistogamous — कभी न खुलने वाले, 100% स्वपरागण)</b>।
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">2. सजातपुष्पी परागण (Geitonogamy) ★ VVI</td>
                    <td>एक ही पादप के एक पुष्प के परागकणों का <b>उसी पादप के दूसरे पुष्प</b> के वर्तिकाग्र पर पहुँचना।</td>
                    <td>
                      यह <b>क्रियात्मक रूप से पर-परागण</b> (परागण कारक आवश्यक) है, परन्तु <b>आनुवंशिक रूप से स्वपरागण</b> के समान है! उदाहरण: <b>मक्का, कुकुरबिटा (कद्दू/लौकी)</b>।
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">3. पर-निषेचन (Xenogamy / Allogamy)</td>
                    <td>एक पादप के पुष्प के परागकणों का <b>उसी जाति के दूसरे पादप</b> के पुष्प के वर्तिकाग्र पर पहुँचना।</td>
                    <td>केवल इसी से <b>आनुवंशिक भिन्नता (Genetic Variation)</b> उत्पन्न होती है। उदाहरण: पपीता, खजूर, सेब, सरसों।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>स्वपरागण के लाभ एवं हानियाँ:</b> <i>लाभ</i> — परागण निश्चित (कम परागकण व्यर्थ), पैतृक शुद्धता बनी रहती है, रंग/मकरंद की आवश्यकता नहीं। <i>हानि</i> — लगातार स्वपरागण से <b>अंतःप्रजनन अवनमन (Inbreeding Depression)</b>, नई किस्मों का विकास नहीं, कमजोर संतति।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पर-परागण के अभिकर्मक (Agents of Pollination):</b>
              <br />
              (1) <b>अजैविक कारक (Abiotic):</b>
              <br />
              • <b>वायु परागण (Anemophily):</b> सर्वाधिक सामान्य अजैविक परागण। परागकण <b>हल्के व चिपचिपाहट रहित</b>, पुंकेसर अनावृत, वर्तिकाग्र बड़ा व <b>पिच्छकी (Feathery)</b>, पुष्प <b>रंगहीन, गंधहीन व मकरंद रहित</b>। उदाहरण: <b>घास (Grasses), मक्का (भूट्टे के रेशे = वर्तिका एवं वर्तिकाग्र), गेहूँ, धान, गन्ना</b>।
              <br />
              • <b>जल परागण (Hydrophily):</b> केवल लगभग <b>30 वंशों</b> (अधिकांश एकबीजपत्री) में सीमित। उदाहरण: अलवणजल में <b>वैलिसनेरिया (<i>Vallisneria</i> — जल की सतह पर परागण)</b> व <b>हाइड्रिला (<i>Hydrilla</i>)</b> तथा समुद्री जल में <b>समुद्री घास (<i>Zostera</i> — जल के अंदर परागण, परागकण फीते जैसे लंबे)</b>। (नोट: <i>जलकुम्भी</i> व <i>जल लिली/कमल</i> जलीय पादप होकर भी <b>कीट या वायु</b> द्वारा परागित होते हैं!)
              <br />
              (2) <b>जैविक कारक (Biotic):</b> <b>कीट परागण (Entomophily — मधुमक्खी प्रमुख; रंगीन, सुगंधित, मकरंदयुक्त व चिपचिपे परागकण)</b>, <b>पक्षी परागण (Ornithophily — सेमल, बोतल ब्रश)</b>, <b>चमगादड़ परागण (Chiropterophily — कदम, कचनार)</b>, <b>घोंघा परागण (Malacophily)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पर-परागण के लाभ एवं हानियाँ:</b> <i>लाभ</i> — नई व रोगरोधी किस्मों का विकास, स्वस्थ बीज व आनुवंशिक विविधता। <i>हानि</i> — कारकों पर निर्भरता के कारण अनिश्चित, अत्यधिक परागकण व्यर्थ।
            </li>
          </ul>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-vvi print-avoid-break"
          >
            <span className="box-title">
              🔥 VVI 2-अंक प्रश्न: कृत्रिम संकरण (Artificial Hybridization) — विपुंसन एवं थैलीकरण
            </span>
            फसल सुधार कार्यक्रम में वांछित परागकणों से परागण कराने हेतु दो तकनीकें प्रयुक्त होती हैं:
            <ul className="pl-5 list-disc space-y-0.5 mt-1 marker:text-red-700">
              <li>
                <b>1. विपुंसन (Emasculation):</b> द्विलिंगी पुष्प की कली अवस्था में परागकोष के स्फुटन से पहले ही चिमटी (Forceps) की सहायता से <b>परागकोष को हटाना</b>। (यदि मादा जनक <b>एकलिंगी पुष्प</b> उत्पन्न करती है तो विपुंसन की आवश्यकता <b>नहीं</b> होती।)
              </li>
              <li>
                <b>2. थैलीकरण / बैगिंग (Bagging):</b> विपुंसित पुष्प को अवांछित परागकणों के संदूषण से बचाने हेतु बटर पेपर (Butter paper) की थैली से ढकना। वर्तिकाग्र के ग्राह्य होने पर वांछित परागकण छिड़ककर पुनः थैली लगा देते हैं (<b>Rebagging</b>)।
              </li>
            </ul>
          </div>
        </section>
     )}

      {/* 6. पराग-स्त्रीकेसर संकर्षण, परागनलिका का प्रवेश एवं द्विनिषेचन */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            6. पराग-स्त्रीकेसर संकर्षण, परागनलिका प्रवेश एवं द्विनिषेचन (Double Fertilization)
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पराग-स्त्रीकेसर संकर्षण (Pollen-Pistil Interaction):</b> परागकण के वर्तिकाग्र पर गिरने से लेकर परागनलिका के बीजाण्ड में प्रवेश करने तक की सभी घटनाएँ। स्त्रीकेसर में सही (योग्य/Compatible) एवं गलत (अयोग्य/Incompatible) परागकण को पहचानने की क्षमता होती है, जो परागकण व स्त्रीकेसर के बीच निरंतर <b>रासायनिक संवाद (Chemical Dialogue)</b> से नियंत्रित होती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बीजाण्ड में परागनलिका के प्रवेश के 3 मार्ग:</b>
              <br />
              (i) <b>अण्डद्वारी प्रवेश (Porogamy):</b> बीजाण्डद्वार से प्रवेश — अधिकांश आवृतबीजी पादपों में (सर्वाधिक सामान्य)।
              <br />
              (ii) <b>निभागी प्रवेश (Chalazogamy):</b> निभाग (Chalaza) से प्रवेश — उदाहरण: <b>कैजुराइना (<i>Casuarina</i>)</b>।
              <br />
              (iii) <b>मध्यावरणी प्रवेश (Mesogamy):</b> अध्यावरण (Integument) को भेदकर प्रवेश — उदाहरण: <b>कुकुरबिटा (<i>Cucurbita</i>)</b>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.6: बीजाण्ड में परागनलिका के प्रवेश के तीन मार्ग — (A) अण्डद्वारी (Porogamy), (B) निभागी (Chalazogamy), (C) मध्यावरणी (Mesogamy)">
              <svg
                viewBox="0 0 660 205"
                className="w-full max-w-[660px] mx-auto block"
                role="img"
                aria-label="बीजाण्ड में परागनलिका के प्रवेश के तीन मार्ग"
              >
                <rect x="0" y="0" width="660" height="205" rx="8" fill="#f8fafc" />

                {/* (A) Porogamy */}
                <text x="110" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#15803d">(A) अण्डद्वारी (Porogamy)</text>
                <ellipse cx="110" cy="105" rx="42" ry="54" fill="#fef9c3" stroke="#b45309" strokeWidth="2" />
                <ellipse cx="110" cy="105" rx="20" ry="32" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.5" />
                <rect x="102" y="152" width="16" height="12" fill="#f8fafc" />
                {/* Pollen tube entering from bottom micropyle */}
                <path d="M110 184 L110 132" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="110,126 105,135 115,135" fill="#16a34a" />
                <text x="110" y="196" textAnchor="middle" fontSize="9.5" fill="#334155">बीजाण्डद्वार से (अधिकांश पादप)</text>

                {/* (B) Chalazogamy */}
                <text x="330" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1d4ed8">(B) निभागी (Chalazogamy)</text>
                <ellipse cx="330" cy="105" rx="42" ry="54" fill="#fef9c3" stroke="#b45309" strokeWidth="2" />
                <ellipse cx="330" cy="105" rx="20" ry="32" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.5" />
                <rect x="322" y="152" width="16" height="12" fill="#f8fafc" />
                {/* Pollen tube entering from top chalaza */}
                <path d="M330 30 L330 78" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="330,84 325,75 335,75" fill="#2563eb" />
                <text x="330" y="196" textAnchor="middle" fontSize="9.5" fill="#334155">निभाग से (Casuarina)</text>

                {/* (C) Mesogamy */}
                <text x="550" y="20" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9333ea">(C) मध्यावरणी (Mesogamy)</text>
                <ellipse cx="550" cy="105" rx="42" ry="54" fill="#fef9c3" stroke="#b45309" strokeWidth="2" />
                <ellipse cx="550" cy="105" rx="20" ry="32" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.5" />
                <rect x="542" y="152" width="16" height="12" fill="#f8fafc" />
                {/* Pollen tube piercing side integument */}
                <path d="M482 105 L532 105" fill="none" stroke="#9333ea" strokeWidth="3.5" strokeLinecap="round" />
                <polygon points="538,105 529,100 529,110" fill="#9333ea" />
                <text x="550" y="196" textAnchor="middle" fontSize="9.5" fill="#334155">अध्यावरण से (Cucurbita)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-vvi print-avoid-break"
          >
            <span className="box-title">
              🔥 VVI 5-अंक प्रश्न: द्विनिषेचन (Double Fertilization) एवं इसका महत्व
            </span>
            <ul className="pl-5 list-disc space-y-0.5 marker:text-red-700">
              <li>
                <b>खोज:</b> सन् <b>1898</b> में <b>एस. जी. नावाशिन (S. G. Nawaschin)</b> ने <b>फ्रिटिलेरिया (<i>Fritillaria</i>) एवं लिलियम (<i>Lilium</i>)</b> पादपों में की। यह केवल <b>आवृतबीजी (Angiosperms)</b> पादपों की अद्वितीय विशेषता है।
              </li>
              <li>
                <b>1. सत्य निषेचन / युग्मक संलयन (Syngamy):</b> परागनलिका से मुक्त <b>प्रथम नर युग्मक (n)</b> + <b>अण्ड कोशिका (n)</b> → <b>द्विगुणित युग्मनज (Zygote, 2n)</b> → आगे विकसित होकर <b>भ्रूण (Embryo)</b> बनाता है।
              </li>
              <li>
                <b>2. त्रिसंलयन (Triple Fusion):</b> <b>द्वितीय नर युग्मक (n)</b> + <b>दो ध्रुवीय केंद्रक / द्वितीयक केंद्रक (n + n = 2n)</b> → <b>त्रिगुणित प्राथमिक भ्रूणपोष केंद्रक (PEN, 3n)</b> → केंद्रीय कोशिका अब <b>प्राथमिक भ्रूणपोष कोशिका (PEC)</b> कहलाती है जो <b>भ्रूणपोष (Endosperm, 3n)</b> बनाती है।
              </li>
              <li>
                <b>समीकरण:</b> <code>द्विनिषेचन = युग्मक संलयन (Syngamy) + त्रिसंलयन (Triple Fusion)</code>।
              </li>
              <li>
                <b>महत्व:</b> त्रिसंलयन से बना त्रिगुणित भ्रूणपोष विकासशील भ्रूण को पोषण देता है। भ्रूणपोष का विकास <b>भ्रूण के विकास से पूर्व</b> प्रारंभ होता है ताकि बढ़ते हुए भ्रूण को सुनिश्चित पोषण मिल सके।
              </li>
            </ul>
          </div>
        </section>
     )}

      {/* 7. निषेचन पश्च घटनाएँ: भ्रूणपोष, भ्रूण विकास, बहुभ्रूणता एवं असंगजनन */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            7. निषेचन पश्च घटनाएँ: भ्रूणपोष, भ्रूण विकास, बहुभ्रूणता एवं असंगजनन
          </h2>

          <div
            data-pdf-block
            data-pdf-gap="1.8"
            className="box-ncert print-avoid-break"
          >
            <span className="box-title">⭐ BSEB Objective VVI: भारतीय भ्रूणविज्ञान के जनक</span>
            <b>प्रो. पंचानन माहेश्वरी (Prof. Panchanan Maheshwari)</b> को <b>भारतीय भ्रूणविज्ञान का जनक (Father of Indian Embryology)</b> कहा जाता है।
          </div>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 overflow-x-auto">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.94em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                भ्रूणपोष (Endosperm, 3n) के तीन प्रकार — BSEB VVI
              </div>
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>भ्रूणपोष प्रकार</th>
                    <th>निर्माण की प्रक्रिया</th>
                    <th>प्रमुख उदाहरण</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold text-slate-950">1. केंद्रकीय भ्रूणपोष (Nuclear)</td>
                    <td>PEN में उत्तरोत्तर मुक्त केंद्रकीय विभाजन (भित्ति निर्माण नहीं), बाद में परिधि पर भित्ति निर्माण।</td>
                    <td>
                      <b>कच्चे नारियल का पानी (मुक्त केंद्रकीय भ्रूणपोष)</b>, कैप्सेला, मक्का, गेहूँ, चावल, कपास।
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">2. कोशिकीय भ्रूणपोष (Cellular)</td>
                    <td>PEN के प्रत्येक केंद्रकीय विभाजन के तुरंत बाद कोशिका भित्ति का निर्माण होता है।</td>
                    <td>
                      <b>नारियल की सफेद खाने योग्य गिरी (कोशिकीय भ्रूणपोष)</b>, धतूरा (<i>Datura</i>), पिटूनिया (<i>Petunia</i>)।
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold text-slate-950">3. माध्यमिक / हेलोबियल (Helobial)</td>
                    <td>केंद्रकीय व कोशिकीय के बीच की अवस्था; प्रथम विभाजन के बाद भित्ति बनती है फिर मुक्त केंद्रकीय विभाजन।</td>
                    <td>एस्फोडेलस (<i>Asphodelus</i>), इरेमुरस (<i>Eremurus</i>) — एकबीजपत्री पादप।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 भ्रूणोद्भव (Embryogeny) — द्विबीजपत्री भ्रूण विकास प्रवाह</span>
            <div className="flow-chain">
              <span className="flow-node">युग्मनज (2n)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">आधार कोशिका (निलंबक) + अन्त्यस्थ कोशिका (भ्रूण)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">T-आकार प्राक्भ्रूण / अष्टक (Octant)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">गोलाकार भ्रूण (Globular)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">हृदयाकार भ्रूण (Heart-shaped)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">परिपक्व द्विबीजपत्री भ्रूण</span>
            </div>
            <div className="mt-1 text-[0.92em]">
              • <b>द्विबीजपत्री भ्रूण के भाग:</b> 1 भ्रूणीय अक्ष + <b>2 बीजपत्र (Cotyledons)</b>; बीजपत्रों के ऊपर का अक्ष <b>बीजपत्रोपरिक (Epicotyl)</b> जो <b>प्रांकुर (Plumule)</b> पर समाप्त होता है; बीजपत्रों के नीचे <b>बीजपत्राधार (Hypocotyl)</b> जो <b>मूलांकुर (Radicle)</b> व <b>मूलगोप (Root cap)</b> पर समाप्त होता है।
              <br />
              • <b>एकबीजपत्री भ्रूण (जैसे घास/मक्का):</b> इसमें केवल एक ढालनुमा बीजपत्र होता है जिसे <b>स्कुटेलम (Scutellum)</b> कहते हैं; प्रांकुर को <b>प्रांकुरचोल (Coleoptile)</b> व मूलांकुर को <b>मूलांकुरचोल (Coleorhiza)</b> ढकता है।
            </div>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.7: द्विबीजपत्री भ्रूण विकास की अवस्थाएँ (गोलाकार → हृदयाकार) एवं परिपक्व द्विबीजपत्री भ्रूण (NCERT Fig 2.13)">
              <svg
                viewBox="0 0 660 220"
                className="w-full max-w-[660px] mx-auto block"
                role="img"
                aria-label="द्विबीजपत्री भ्रूण विकास की अवस्थाएँ एवं परिपक्व भ्रूण"
              >
                <rect x="0" y="0" width="660" height="220" rx="8" fill="#fafdf9" />

                {/* Stage 1: Zygote */}
                <text x="68" y="22" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e3a8a">1. युग्मनज (2n)</text>
                <ellipse cx="68" cy="110" rx="22" ry="30" fill="#fef08a" stroke="#a16207" strokeWidth="1.8" />
                <circle cx="68" cy="108" r="7" fill="#ca8a04" />
                <text x="114" y="114" fontSize="18" fontWeight="bold" fill="#64748b">→</text>

                {/* Stage 2: Globular Embryo */}
                <text x="182" y="22" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e3a8a">2. गोलाकार भ्रूण</text>
                <circle cx="182" cy="70" r="9" fill="#bbf7d0" stroke="#166534" strokeWidth="1.4" />
                <rect x="176" y="79" width="12" height="14" fill="#dcfce7" stroke="#166534" strokeWidth="1.3" />
                <rect x="176" y="93" width="12" height="14" fill="#dcfce7" stroke="#166534" strokeWidth="1.3" />
                <rect x="176" y="107" width="12" height="14" fill="#dcfce7" stroke="#166534" strokeWidth="1.3" />
                <circle cx="182" cy="144" r="24" fill="#fde047" stroke="#b45309" strokeWidth="1.8" />
                <text x="182" y="185" textAnchor="middle" fontSize="9" fill="#475569">निलंबक (Suspensor) + गोलाकार</text>
                <text x="234" y="114" fontSize="18" fontWeight="bold" fill="#64748b">→</text>

                {/* Stage 3: Heart-Shaped Embryo */}
                <text x="312" y="22" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e3a8a">3. हृदयाकार भ्रूण</text>
                <rect x="307" y="64" width="10" height="34" fill="#dcfce7" stroke="#166534" strokeWidth="1.3" />
                <path
                  d="M312 98 C286 102 276 138 292 158 C302 168 310 154 312 142 C314 154 322 168 332 158 C348 138 338 102 312 98 Z"
                  fill="#fdba74"
                  stroke="#c2410c"
                  strokeWidth="1.8"
                />
                <text x="312" y="185" textAnchor="middle" fontSize="9" fill="#475569">दो बीजपत्र उभरते हुए</text>
                <text x="372" y="114" fontSize="18" fontWeight="bold" fill="#64748b">→</text>

                {/* Stage 4: Mature Dicot Embryo */}
                <text x="515" y="22" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#14532d">4. परिपक्व द्विबीजपत्री भ्रूण</text>
                {/* Cotyledons */}
                <path d="M490 120 C455 112 430 74 446 48 C462 38 486 68 492 108 Z" fill="#86efac" stroke="#15803d" strokeWidth="1.8" />
                <path d="M500 120 C535 112 560 74 544 48 C528 38 504 68 498 108 Z" fill="#86efac" stroke="#15803d" strokeWidth="1.8" />
                {/* Plumule */}
                <path d="M491 108 Q495 92 499 108 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="1.2" />
                {/* Hypocotyl + Radicle + Root cap */}
                <path d="M487 118 L503 118 L500 168 L495 182 L490 168 Z" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
                <path d="M489 170 Q495 190 501 170 Z" fill="#a16207" />

                {/* Labels on Mature Dicot Embryo */}
                <line x1="542" y1="62" x2="574" y2="54" stroke="#334155" strokeWidth="1" />
                <text x="577" y="57" fontSize="9.5" fontWeight="bold" fill="#15803d">बीजपत्र (Cotyledons)</text>

                <line x1="496" y1="98" x2="574" y2="92" stroke="#334155" strokeWidth="1" />
                <text x="577" y="95" fontSize="9.5" fontWeight="bold" fill="#991b1b">प्रांकुर (Plumule)</text>

                <line x1="502" y1="138" x2="574" y2="132" stroke="#334155" strokeWidth="1" />
                <text x="577" y="135" fontSize="9.5" fill="#92400e">बीजपत्राधार (Hypocotyl)</text>

                <line x1="499" y1="164" x2="574" y2="164" stroke="#334155" strokeWidth="1" />
                <text x="577" y="167" fontSize="9.5" fontWeight="bold" fill="#92400e">मूलांकुर (Radicle)</text>

                <line x1="498" y1="184" x2="574" y2="192" stroke="#334155" strokeWidth="1" />
                <text x="577" y="195" fontSize="9.5" fill="#78350f">मूलगोप (Root Cap)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-vvi print-avoid-break"
          >
            <span className="box-title">
              🔥 VVI 2-अंक परिभाषाएँ: बहुभ्रूणता, असंगजनन, अनिषेकबीजता एवं अनिषेकफलन
            </span>
            <ul className="pl-5 list-disc space-y-1 marker:text-red-700">
              <li>
                <b>1. बहुभ्रूणता (Polyembryony):</b> एक ही बीज में <b>एक से अधिक भ्रूणों</b> की उपस्थिति को बहुभ्रूणता कहते हैं। खोज: <b>एण्टोनी वॉन ल्यूवेनहॉक (1719)</b> ने संतरे के बीज में की। प्रकार: <i>सत्य बहुभ्रूणता</i> (एक ही भ्रूणकोष से) व <i>असत्य बहुभ्रूणता</i> (एक से अधिक भ्रूणकोष से)। उदाहरण: <b>सिट्रस (नींबू, संतरा) एवं आम</b> (बीजाण्डकाय कोशिकाओं से अतिरिक्त भ्रूण)।
              </li>
              <li>
                <b>2. असंगजनन (Apomixis):</b> <b>बिना निषेचन के बीज निर्माण</b> की प्रक्रिया (यह अलैंगिक जनन का एक रूप है जो लैंगिक जनन की नकल करता है)। उदाहरण: <b>एस्टरेसी (Asteraceae) कुल एवं घास (Grasses)</b>। कृषि में महत्व: संकर बीजों के वांछित गुण अगली पीढ़ी में पृथक नहीं होते, जिससे किसान हर वर्ष महँगे संकर बीज खरीदने से बच सकते हैं।
              </li>
              <li>
                <b>3. अनिषेकबीजता (Agamospermy):</b> बिना अर्द्धसूत्री विभाजन एवं निषेचन के द्विगुणित (2n) भ्रूण व बीज का निर्माण।
              </li>
              <li>
                <b>4. अनिषेकफलन (Parthenocarpy):</b> <b>बिना निषेचन के फल निर्माण</b> की क्रिया; ऐसे फल <b>बीजरहित (Seedless)</b> होते हैं। उदाहरण: <b>केला (Banana), अनानास, संतरा, अंगूर</b>। इसे <b>ऑक्सिन (IAA, IBA) एवं जिबरेलिन</b> जैसे वृद्धि हार्मोनों के छिड़काव से कृत्रिम रूप से प्रेरित किया जा सकता है।
              </li>
            </ul>
          </div>
        </section>
     )}

      {/* 8. बीज एवं फल का निर्माण तथा प्रकार */}
      {options.includeKeyPoints && (
        <section className="mt-2">
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            8. बीज (Seed) एवं फल (Fruit) का निर्माण तथा प्रकार
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बीज (Seed):</b> निषेचन के बाद <b>बीजाण्ड (Ovule) → बीज</b> में तथा अध्यावरण कठोर <b>बीजावरण (Seed Coat)</b> — बाहरी <b>टेस्टा (Testa)</b> व भीतरी <b>टेगमेन (Tegmen)</b> में बदल जाते हैं। बीजावरण पर एक छोटा छिद्र <b>बीजाण्डद्वार (Micropyle)</b> बना रहता है जो अंकुरण के समय <b>ऑक्सीजन (O<sub>2</sub>) एवं जल</b> के प्रवेश में सहायक है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>भ्रूणपोष के आधार पर बीज:</b> (i) <b>अभ्रूणपोषी (Non-albuminous)</b> — भ्रूणपोष पूर्णतः उपभोग हो जाता है (मटर, मूँगफली, सेम); (ii) <b>भ्रूणपोषी (Albuminous)</b> — भ्रूणपोष शेष रहता है (गेहूँ, मक्का, जौ, अरंडी/Castor, नारियल)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभ्रूणपोष (Perisperm) ★ VVI:</b> कुछ बीजों में बचा हुआ अवशिष्ट स्थायी बीजाण्डकाय (Persistent Nucellus) परिभ्रूणपोष कहलाता है — उदाहरण: <b>काली मिर्च (Black Pepper) एवं चुकन्दर (Beet)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>एरिल (Aril) ★ VVI:</b> बीजाण्डवृन्त से विकसित मांसल आवरण — <b>लीची (Litchi) का खाने योग्य भाग मांसल एरिल (Fleshy Aril)</b> होता है!
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बीज प्रसुप्ति (Seed Dormancy) व दीर्घजीविता:</b> परिपक्व बीज शुष्क होकर केवल <b>10–15% जल</b> रखते हैं और निष्क्रिय अवस्था (प्रसुप्ति) में चले जाते हैं। सबसे पुराना जीवित बीज <b>आर्कटिक टुण्ड्रा से प्राप्त <i>Lupinus arcticus</i> (10,000 वर्ष बाद अंकुरित)</b> तथा <b>मृत सागर के पास किंग हेरोड के महल से प्राप्त खजूर <i>Phoenix dactylifera</i> (2,000 वर्ष पुराना)</b> है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>फल (Fruit):</b> निषेचन के बाद <b>परिपक्व अण्डाशय → फल</b> तथा अण्डाशय भित्ति → <b>फलभित्ति (Pericarp)</b> बनाती है जिसके 3 स्तर होते हैं: <b>बाह्यफलभित्ति (Epicarp), मध्यफलभित्ति (Mesocarp) एवं अंतःफलभित्ति (Endocarp)</b>।
            </li>
          </ul>

          {options.includeDefinitionsAndTable && (
            <div className="box-vvi mt-2">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1.2"
                className="box-title"
              >
                🔥 VVI अंतर (2 अंक): सत्य फल (True Fruit) बनाम असत्य / आभासी फल (False Fruit)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>आधार</th>
                      <th>सत्य फल (True Fruit)</th>
                      <th>असत्य / आभासी / कूट फल (False Fruit)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">निर्माण स्रोत</td>
                      <td>इसका विकास केवल निषेचित <b>अण्डाशय (Ovary)</b> से होता है।</td>
                      <td>अण्डाशय के साथ-साथ पुष्प के अन्य भाग जैसे <b>पुष्पासन (Thalamus)</b> भी फल निर्माण में भाग लेते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">प्रमुख उदाहरण</td>
                      <td><b>आम (Mango), अमरूद, संतरा, अंगूर, मटर, टमाटर।</b></td>
                      <td>
                        <b>सेब (Apple), नाशपाती (Pear), स्ट्रॉबेरी (Strawberry), काजू (Cashew)</b>, अनानास। (नोट: लीची का खाने योग्य भाग <b>मांसल एरिल</b> है।)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 2.8: सत्य फल (आम — बाह्य, मध्य व अंतः फलभित्ति) बनाम असत्य / आभासी फल (सेब — मांसल पुष्पासन)">
              <svg
                viewBox="0 0 640 215"
                className="w-full max-w-[640px] mx-auto block"
                role="img"
                aria-label="सत्य फल आम बनाम असत्य फल सेब की संरचना"
              >
                <rect x="0" y="0" width="640" height="215" rx="8" fill="#fffdf7" />

                {/* Left: True Fruit (Mango) */}
                <text x="160" y="22" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#b45309">
                  (A) सत्य फल : आम (True Fruit — Ovary)
                </text>
                {/* Stem */}
                <path d="M135 40 Q138 52 135 60" fill="none" stroke="#713f12" strokeWidth="3" />
                {/* Epicarp */}
                <path
                  d="M135 58 C95 62 76 105 88 152 C98 184 148 192 174 164 C195 138 184 62 135 58 Z"
                  fill="#fbbf24"
                  stroke="#d97706"
                  strokeWidth="3"
                />
                {/* Mesocarp (Fleshy) */}
                <path
                  d="M135 64 C102 68 85 106 96 148 C104 176 146 183 168 158 C186 136 176 68 135 64 Z"
                  fill="#fde047"
                  stroke="#eab308"
                  strokeWidth="1.2"
                />
                {/* Endocarp (Stony) */}
                <ellipse cx="136" cy="122" rx="22" ry="38" fill="#fef3c7" stroke="#92400e" strokeWidth="2.4" />
                {/* Seed */}
                <ellipse cx="136" cy="124" rx="13" ry="26" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.4" />

                {/* Mango Labels */}
                <line x1="184" y1="84" x2="216" y2="70" stroke="#334155" strokeWidth="1" />
                <text x="220" y="73" fontSize="9.5" fontWeight="bold" fill="#b45309">बाह्यफलभित्ति (Epicarp)</text>

                <line x1="170" y1="112" x2="216" y2="108" stroke="#334155" strokeWidth="1" />
                <text x="220" y="111" fontSize="9.5" fontWeight="bold" fill="#a16207">मध्यफलभित्ति (खाने योग्य)</text>

                <line x1="158" y1="138" x2="216" y2="144" stroke="#334155" strokeWidth="1" />
                <text x="220" y="147" fontSize="9.5" fill="#78350f">अंतःफलभित्ति (कठोर गुठली)</text>

                <line x1="145" y1="146" x2="216" y2="178" stroke="#334155" strokeWidth="1" />
                <text x="220" y="181" fontSize="9.5" fontWeight="bold" fill="#c2410c">बीज (Seed)</text>

                {/* Divider */}
                <line x1="335" y1="30" x2="335" y2="200" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,4" />

                {/* Right: False Fruit (Apple) */}
                <text x="485" y="22" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#991b1b">
                  (B) असत्य फल : सेब (False Fruit — Thalamus)
                </text>
                {/* Pedicel */}
                <path d="M445 40 L445 64" stroke="#713f12" strokeWidth="3.5" strokeLinecap="round" />
                {/* Fleshy Thalamus */}
                <path
                  d="M445 66 C418 52 384 74 388 122 C392 164 422 188 445 174 C468 188 498 164 502 122 C506 74 472 52 445 66 Z"
                  fill="#fef2f2"
                  stroke="#dc2626"
                  strokeWidth="3.5"
                />
                {/* Inner true ovary core (Endocarp / Mesocarp) */}
                <path
                  d="M445 84 C426 98 424 140 445 156 C466 140 464 98 445 84 Z"
                  fill="#fef9c3"
                  stroke="#ca8a04"
                  strokeWidth="1.5"
                />
                {/* Seeds */}
                <ellipse cx="439" cy="118" rx="4.5" ry="8" transform="rotate(-12 439 118)" fill="#78350f" />
                <ellipse cx="451" cy="118" rx="4.5" ry="8" transform="rotate(12 451 118)" fill="#78350f" />

                {/* Apple Labels */}
                <line x1="494" y1="90" x2="522" y2="78" stroke="#334155" strokeWidth="1" />
                <text x="526" y="81" fontSize="9.5" fontWeight="bold" fill="#dc2626">पुष्पासन (Thalamus)</text>
                <text x="526" y="93" fontSize="8.8" fill="#991b1b">(खाने योग्य भाग — VVI)</text>

                <line x1="460" y1="118" x2="522" y2="124" stroke="#334155" strokeWidth="1" />
                <text x="526" y="127" fontSize="9.5" fill="#92400e">वास्तविक फलभित्ति</text>

                <line x1="454" y1="124" x2="522" y2="156" stroke="#334155" strokeWidth="1" />
                <text x="526" y="159" fontSize="9.5" fontWeight="bold" fill="#78350f">बीज (Seed)</text>

                <text x="445" y="198" textAnchor="middle" fontSize="9.2" fill="#475569">
                  अन्य उदाहरण: नाशपाती, स्ट्रॉबेरी, काजू
                </text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
