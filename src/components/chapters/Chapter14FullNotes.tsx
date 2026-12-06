import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface Chapter14FullNotesProps {
  options: PrintOptions;
}

export const Chapter14FullNotes: React.FC<Chapter14FullNotesProps> = ({ options }) => {
  return (
    <div className="chapter-notes-wrapper">
      {/* ==================== TOPIC 1: पारितंत्र (ECOSYSTEM) परिचय व घटक ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            1. पारितंत्र (Ecosystem) — परिभाषा एवं जैविक/अजैविक घटक
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>पारितंत्र (Ecosystem):</strong> यह जीवमंडल (Biosphere) की <strong>स्वपोषित संरचनात्मक एवं कार्यात्मक इकाई</strong> है, जहाँ सभी सजीव (जैविक घटक) आपस में तथा अपने भौतिक पर्यावरण (अजैविक घटक) के साथ निरंतर पारस्परिक क्रिया करते हैं।
                </p>
                <p className="mt-1">
                  <strong>शब्द का प्रयोग:</strong> <strong>ए. जी. टैन्सले (A. G. Tansley, 1935)</strong> ने सर्वप्रथम Ecosystem शब्द दिया।
                </p>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                पारितंत्र के 2 प्रमुख घटक (Components of Ecosystem)
              </h3>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li>
                  <strong>(A) जैविक घटक (Biotic Components):</strong>
                  <ul className="list-circle pl-4 mt-0.5 space-y-0.5">
                    <li><strong>1. उत्पादक (Producers / स्वपोषी):</strong> वे हरे पादप जो क्लोरोफिल व सूर्य के प्रकाश की उपस्थिति में प्रकाश संश्लेषण द्वारा अपना भोजन स्वयं बनाते हैं।
                      <br /><code>6CO₂ + 12H₂O ──(प्रकाश / क्लोरोफिल)──➔ C₆H₁₂O₆ + 6O₂ + 6H₂O</code>
                      <br /><em>उदाहरण:</em> हरे पेड़-पौधे, घास, शैवाल तथा जल-निमग्न पौधे जैसे <strong>पादप प्लवक (Phytoplankton), हाइड्रिला (Hydrilla), वोल्फिया (Wolffia)</strong>।
                    </li>
                    <li><strong>2. उपभोक्ता (Consumers / परपोषी):</strong> जो भोजन हेतु प्रत्यक्ष या अप्रत्यक्ष रूप से उत्पादकों पर निर्भर रहते हैं — (i) <strong>प्राथमिक उपभोक्ता (शाकाहारी):</strong> गाय, बकरी, खरगोश, हिरन, टिड्डा; (ii) <strong>द्वितीयक उपभोक्ता (मांसाहारी):</strong> मेंढक, चूहा, गिरगिट; (iii) <strong>तृतीयक / उच्चतम उपभोक्ता:</strong> साँप, चील, बाज, गिद्ध, शेर, बाघ।</li>
                    <li><strong>3. अपघटक (Decomposers — प्राकृतिक सफाईकर्मी):</strong> मुख्यतः <strong>जीवाणु (Bacteria)</strong> व <strong>कवक (Fungi)</strong> जो मृत जीवों के जटिल कार्बनिक पदार्थों को सरल अकार्बनिक पोषकों में तोड़कर प्रकृति में लौटाते हैं। <strong>अपघटन के 5 NCERT चरण:</strong> (1) खंडन (Fragmentation — केंचुआ जैसे अपरदाहारी), (2) निक्षालन (Leaching), (3) अपचयन (Catabolism), (4) ह्यूमसभवन (Humification), (5) खनिजीकरण (Mineralisation)।</li>
                  </ul>
                </li>
                <li>
                  <strong>(B) अजैविक घटक (Abiotic Components):</strong> निर्जीव भौतिक व रासायनिक कारक — <strong>मृदा (Soil), जल (H₂O), गैसें (CO₂, O₂, N₂), तथा सूर्य का प्रकाश</strong>।
                </li>
              </ul>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 2: आहार शृंखला, आहार जाल व पोषी स्तर ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            2. आहार शृंखला (Food Chain), आहार जाल (Food Web) एवं पोषी स्तर
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>आहार शृंखला (Food Chain):</strong> पारितंत्र में एक जीव दूसरे जीव को खाकर ऊर्जा प्राप्त करता है। जीवों की इस क्रमबद्ध शृंखला को आहार शृंखला कहते हैं। इसमें <strong>ऊर्जा का प्रवाह सदैव एकदिशीय (Unidirectional)</strong> होता है।
                </p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li><strong>घासस्थल आहार शृंखला:</strong> घास ➔ टिड्डा ➔ मेंढक ➔ साँप ➔ बाज / शेर।</li>
                  <li><strong>वन आहार शृंखला:</strong> घास / पेड़ ➔ हिरन ➔ बाघ / शेर।</li>
                  <li><strong>जलीय / तालाब आहार शृंखला:</strong> शैवाल (पादप प्लवक) ➔ छोटे जंतु (प्राणि प्लवक) ➔ छोटी मछली ➔ बड़ी मछली ➔ मांसाहारी पक्षी।</li>
                </ul>
              </div>

              <div className="box-flow print-avoid-break" data-pdf-block="true">
                <p><strong>आहार जाल (Food Web):</strong> प्रकृति में अनेक आहार शृंखलाएँ आपस में जुड़कर एक जाल बनाती हैं, जिसे आहार जाल कहते हैं। <strong>घास के मैदान की 5 जुड़ी शृंखलाएँ:</strong></p>
                <ol className="list-decimal pl-5 mt-1 space-y-0.5 text-[10.5px]">
                  <li>घास ➔ टिड्डा ➔ बाज</li>
                  <li>घास ➔ टिड्डा ➔ गिरगिट ➔ बाज</li>
                  <li>घास ➔ खरगोश ➔ बाज</li>
                  <li>घास ➔ चूहा ➔ सर्प ➔ बाज</li>
                  <li>घास ➔ चूहा ➔ बाज</li>
                </ol>
              </div>

              <p className="mb-2" data-pdf-block="true">
                <strong>पोषी स्तर (Trophic Levels):</strong> आहार शृंखला में भोजन व ऊर्जा का प्रत्येक चरण एक पोषी स्तर कहलाता है — <strong>T₁</strong> (उत्पादक / हरे पौधे), <strong>T₂</strong> (प्राथमिक उपभोक्ता / शाकाहारी), <strong>T₃</strong> (द्वितीयक उपभोक्ता / मांसाहारी), <strong>T₄</strong> (तृतीयक / शीर्ष उपभोक्ता)।
              </p>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-14-diagram-1"
              caption="चित्र 14.1: घासस्थल पारितंत्र का आहार जाल (5 अंतर्संबंधित आहार शृंखलाएँ) एवं पोषी स्तर (T₁–T₄)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="215" fill="#ffffff" />
                <text x="340" y="20" textAnchor="middle" fontSize="12.5" fontWeight="bold" fill="#1e293b">
                  घास के मैदान का आहार जाल (Food Web) एवं एकदिशीय ऊर्जा प्रवाह
                </text>

                {/* Producer T1 */}
                <rect x="20" y="88" width="96" height="44" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.8" />
                <text x="68" y="108" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#166534">घास (उत्पादक)</text>
                <text x="68" y="123" textAnchor="middle" fontSize="9.5" fill="#15803d">पोषी स्तर T₁</text>

                {/* Primary Consumers T2 */}
                <rect x="182" y="34" width="95" height="36" rx="7" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="229" y="56" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#854d0e">टिड्डा (T₂)</text>

                <rect x="182" y="92" width="95" height="36" rx="7" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="229" y="114" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#854d0e">खरगोश (T₂)</text>

                <rect x="182" y="150" width="95" height="36" rx="7" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="229" y="172" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#854d0e">चूहा (T₂)</text>

                {/* Secondary Consumers T3 */}
                <rect x="362" y="58" width="100" height="36" rx="7" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" />
                <text x="412" y="80" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9a3412">गिरगिट (T₃)</text>

                <rect x="362" y="132" width="100" height="36" rx="7" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" />
                <text x="412" y="154" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9a3412">सर्प / साँप (T₃)</text>

                {/* Top Consumer T4 */}
                <rect x="545" y="88" width="112" height="44" rx="8" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
                <text x="601" y="108" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#991b1b">बाज (शीर्ष)</text>
                <text x="601" y="123" textAnchor="middle" fontSize="9.5" fill="#b91c1c">पोषी स्तर T₃/T₄</text>

                {/* Arrows */}
                <defs>
                  <marker id="arr14" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                    <polygon points="0 0, 7 3.5, 0 7" fill="#475569" />
                  </marker>
                </defs>
                {/* Grass -> T2 */}
                <line x1="116" y1="98" x2="178" y2="54" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <line x1="116" y1="110" x2="178" y2="110" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <line x1="116" y1="122" x2="178" y2="165" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />

                {/* T2 -> T3 / Hawk */}
                <path d="M 277,46 Q 420,25 542,96" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr14)" />
                <line x1="277" y1="58" x2="358" y2="74" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <line x1="277" y1="110" x2="540" y2="110" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <line x1="277" y1="164" x2="358" y2="152" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <path d="M 277,174 Q 445,198 545,126" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr14)" />

                {/* T3 -> Hawk */}
                <line x1="462" y1="78" x2="541" y2="103" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
                <line x1="462" y1="146" x2="541" y2="118" stroke="#475569" strokeWidth="1.6" markerEnd="url(#arr14)" />
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 3: पारिस्थितिक पिरामिड व लिंडमान का 10% नियम ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            3. पारिस्थितिक पिरामिड (Ecological Pyramids) एवं लिंडमान का 10% नियम (VVI)
          </div>

          {options.includeTables && (
            <div className="table-wrapper-block" data-pdf-block="true" data-pdf-table="true">
              <table className="bio-table">
                <thead>
                  <tr>
                    <th style={{ width: '24%' }}>पिरामिड का प्रकार</th>
                    <th style={{ width: '24%' }}>आकार (सीधा / उल्टा)</th>
                    <th style={{ width: '52%' }}>उदाहरण एवं बोर्ड VVI विशेष तथ्य</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>1. संख्या का पिरामिड (Pyramid of Number)</strong></td>
                    <td>घासस्थल/तालाब में <strong>सीधा</strong>; एक वृक्ष पर <strong>उल्टा</strong>।</td>
                    <td>एक विशाल वृक्ष (1) ➔ अनेक पक्षी ➔ असंख्य कीड़े/परजीवी ➔ करोड़ों जीवाणु व कवक (आधार संकरा, शीर्ष चौड़ा = <strong>उल्टा</strong>)।</td>
                  </tr>
                  <tr>
                    <td><strong>2. जीवभार का पिरामिड (Pyramid of Biomass)</strong></td>
                    <td>स्थल/वन में <strong>सीधा</strong>; <strong>समुद्री पारितंत्र में उल्टा</strong>।</td>
                    <td>समुद्र में पादपप्लवकों का जीवभार (कम) मछलियों के जीवभार (अधिक) से कम होता है, इसलिए <strong>उल्टा पिरामिड</strong> बनता है।</td>
                  </tr>
                  <tr>
                    <td><strong>3. ऊर्जा का पिरामिड (Pyramid of Energy)</strong></td>
                    <td><strong>सदैव सीधा (Always Upright)</strong> — कभी उल्टा नहीं!</td>
                    <td>उत्पादक <strong>1000 J</strong> ➔ चूहा <strong>100 J</strong> ➔ साँप <strong>10 J</strong> ➔ गिद्ध <strong>1 J</strong>।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {(options.includeOverview || options.includeKeyPoints) && (
            <div className="box-vvi print-avoid-break" data-pdf-block="true">
              <p><strong>लिंडमान का 10% ऊर्जा नियम (Lindeman&apos;s 10% Law — 1942):</strong></p>
              <p className="mt-0.5">
                प्रत्येक पोषी स्तर से अगले उच्च पोषी स्तर में केवल <strong>10% ऊर्जा</strong> ही स्थानांतरित होती है; शेष <strong>90% ऊर्जा</strong> श्वसन व ऊष्मा के रूप में नष्ट हो जाती है।
                <br /><strong>उदाहरण:</strong> घास (<strong>10,000 kcal</strong>) ➔ टिड्डा (<strong>1,000 kcal</strong>) ➔ मेंढक (<strong>100 kcal</strong>) ➔ साँप (<strong>10 kcal</strong>)।
              </p>
              <p className="mt-1">
                <strong>पारितंत्र के 2 प्रमुख कार्य:</strong> (1) <strong>ऊर्जा प्रवाह (Energy Flow)</strong> तथा (2) <strong>पदार्थों का चक्रण (Nutrient Cycling)</strong> — इन दोनों से प्रकृति में <strong>पारिस्थितिक संतुलन (Ecological Balance)</strong> बना रहता है।
              </p>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-14-diagram-2"
              caption="चित्र 14.2: (A) ऊर्जा का सदैव सीधा पिरामिड (10% नियम) तथा (B) एक वृक्ष का उल्टा संख्या पिरामिड"
            >
              <svg viewBox="0 0 680 210" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="210" fill="#ffffff" />

                {/* Left: Upright Energy Pyramid */}
                <g transform="translate(20, 12)">
                  <text x="155" y="16" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#065f46">
                    (A) ऊर्जा का पिरामिड — सदैव सीधा (10% नियम)
                  </text>
                  <polygon points="122,32 188,32 204,64 106,64" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.3" />
                  <text x="155" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#7f1d1d">गिद्ध (T₄) — 1 J</text>

                  <polygon points="94,64 216,64 236,98 74,98" fill="#fdba74" stroke="#c2410c" strokeWidth="1.3" />
                  <text x="155" y="85" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#7c2d12">साँप (T₃) — 10 J</text>

                  <polygon points="62,98 248,98 270,134 40,134" fill="#fde047" stroke="#a16207" strokeWidth="1.3" />
                  <text x="155" y="120" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#713f12">चूहा (T₂) — 100 J</text>

                  <polygon points="28,134 282,134 304,172 6,172" fill="#86efac" stroke="#15803d" strokeWidth="1.3" />
                  <text x="155" y="157" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#14532d">उत्पादक / हरे पौधे (T₁) — 1000 J</text>

                  <text x="155" y="188" textAnchor="middle" fontSize="9.5" fill="#475569">प्रत्येक स्तर पर 90% ऊर्जा ऊष्मा के रूप में क्षय</text>
                </g>

                <line x1="340" y1="16" x2="340" y2="195" stroke="#cbd5e1" strokeDasharray="4,3" />

                {/* Right: Inverted Number Pyramid (Single Tree) */}
                <g transform="translate(360, 12)">
                  <text x="150" y="16" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e40af">
                    (B) एक वृक्ष का संख्या पिरामिड — उल्टा
                  </text>
                  <polygon points="18,32 282,32 260,68 40,68" fill="#c7d2fe" stroke="#4338ca" strokeWidth="1.3" />
                  <text x="150" y="54" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#312e81">असंख्य परजीवी / जीवाणु (शीर्ष चौड़ा)</text>

                  <polygon points="50,68 250,68 228,104 72,104" fill="#bae6fd" stroke="#0369a1" strokeWidth="1.3" />
                  <text x="150" y="90" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0c4a6e">बहुत से कीड़े / जूँ</text>

                  <polygon points="84,104 216,104 194,138 106,138" fill="#fde68a" stroke="#b45309" strokeWidth="1.3" />
                  <text x="150" y="125" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#78350f">अनेक पक्षी (प्रा. उपभोक्ता)</text>

                  <polygon points="118,138 182,138 168,172 132,172" fill="#86efac" stroke="#15803d" strokeWidth="1.3" />
                  <text x="150" y="159" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#14532d">1 वृक्ष</text>

                  <text x="150" y="188" textAnchor="middle" fontSize="9.5" fill="#475569">आधार संकीर्ण (1 वृक्ष) एवं ऊपर संख्या बढ़ती है</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 4: ऊष्मागतिकी के नियम एवं उत्पादकता ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            4. ऊष्मागतिकी के नियम एवं उत्पादकता (Productivity — GPP, NPP)
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p><strong>ऊष्मागतिकी के दो नियम (Laws of Thermodynamics in Ecosystem):</strong></p>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                  <li><strong>प्रथम नियम (ऊर्जा संरक्षण):</strong> ऊर्जा को न तो उत्पन्न किया जा सकता है और न ही नष्ट; इसे केवल एक रूप से दूसरे रूप में बदला जा सकता है (जैसे सूर्य की प्रकाशीय ऊर्जा ➔ रासायनिक ऊर्जा)।</li>
                  <li><strong>द्वितीय नियम:</strong> ऊर्जा के एक रूप से दूसरे रूप में रूपांतरण के दौरान कुछ न कुछ ऊर्जा सदैव <strong>ऊष्मा के रूप में नष्ट (~90%)</strong> हो जाती है — कोई भी रूपांतरण 100% दक्ष नहीं होता।</li>
                </ul>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                उत्पादकता (Productivity) के प्रकार एवं सूत्र
              </h3>
              <p className="mb-1" data-pdf-block="true">
                जैवभार उत्पादन की दर को <strong>उत्पादकता</strong> कहते हैं। इसके <strong>3 आधार</strong> होते हैं — (1) जैवभार उत्पादन दर, (2) प्रति इकाई क्षेत्रफल, (3) प्रति इकाई समय। इसका मात्रक <strong>g m⁻² yr⁻¹</strong> या <strong>kcal m⁻² yr⁻¹</strong> होता है।
              </p>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li><strong>1. प्राथमिक उत्पादकता (Primary Productivity):</strong> प्रकाश संश्लेषण के दौरान उत्पादकों (पौधों) द्वारा प्रति इकाई क्षेत्र व समय में उत्पादित कार्बनिक पदार्थ की मात्रा। इसके 2 रूप हैं:
                  <br />• <strong>सकल प्राथमिक उत्पादकता (GPP — Gross Primary Productivity):</strong> प्रकाश संश्लेषण में कार्बनिक पदार्थ के कुल उत्पादन की दर।
                  <br />• <strong>शुद्ध प्राथमिक उत्पादकता (NPP — Net Primary Productivity):</strong> GPP में से पौधों की श्वसन हानि (<strong>R</strong>) घटाने पर बचा हुआ जैवभार, जो उपभोक्ताओं के लिए उपलब्ध होता है।
                  <br /><strong>VVI सूत्र:</strong> <code>NPP = GPP − R</code>
                </li>
                <li><strong>2. द्वितीयक उत्पादकता (Secondary Productivity):</strong> <strong>उपभोक्ताओं (Consumers)</strong> के स्तर पर नए कार्बनिक पदार्थों के संचय/निर्माण की दर को द्वितीयक उत्पादकता कहते हैं।</li>
              </ul>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 5: पादप अनुक्रमण (PLANT SUCCESSION) ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            5. पारिस्थितिक / पादप अनुक्रमण (Plant Succession — Hydrarch &amp; Xerarch)
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>अनुक्रमण (Ecological Succession):</strong> किसी खाली स्थान पर समय के साथ पादप व जंतु समुदायों में होने वाला क्रमिक और पूर्वानुमेय परिवर्तन, जो अंततः एक स्थायी <strong>चरम समुदाय (Climax Community — वन)</strong> बनाता है।
                </p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li><strong>अग्रगामी / पायनियर प्रजाति (Pioneer Species):</strong> खाली क्षेत्र में सबसे पहले <strong>उपनिवेश (Colonization)</strong> करने वाली जाति (जैसे चट्टान पर <strong>लाइकेन</strong>, जल में <strong>पादप प्लवक</strong>)।</li>
                  <li><strong>2 प्रकार:</strong> (1) <strong>प्राथमिक अनुक्रमण (Primary):</strong> उस जगह जहाँ पहले कोई जीव नहीं था (नग्न चट्टान, नया तालाब) — बहुत <strong>धीमा</strong> होता है। (2) <strong>द्वितीयक अनुक्रमण (Secondary):</strong> जहाँ पहले समुदाय था पर आग/बाढ़ से नष्ट हो गया — यहाँ मृदा पहले से होती है, इसलिए <strong>तेज</strong> होता है।</li>
                  <li><strong>आवास के आधार पर 3 वर्ग:</strong> <strong>जलक्रमण (Hydrosere)</strong> — जल में, <strong>मरुक्रमण (Xerosere)</strong> — शुष्क चट्टान पर, तथा <strong>लवणमृदा क्रमण (Halosere)</strong> — लवणीय भूमि पर। दोनों (जल व मरु) अनुक्रमण अंततः <strong>समोद्भिद (Mesic — मध्यम जल)</strong> चरम वन अवस्था की ओर जाते हैं!</li>
                </ul>
              </div>

              <div className="box-flow print-avoid-break" data-pdf-block="true">
                <p><strong>1. जल में पादप अनुक्रमण (Hydrarch Succession):</strong></p>
                <p className="text-[10.5px] font-semibold text-blue-900 mt-0.5">
                  जलाशय ➔ पादप प्लवक (अग्रगामी) ➔ जल-निमग्न पादप (हाइड्रिला) ➔ प्लवी पादप (कमल, सिंघाड़ा) ➔ दलदली/उभयचर (रीड-स्वैम्प) ➔ दलदली घास (मार्श-मीडो) ➔ झाड़ी अवस्था ➔ चरम वन समुदाय (समोद्भिद)
                </p>
                <p className="mt-1.5"><strong>2. नग्न चट्टानों पर अनुक्रमण (Xerarch Succession):</strong></p>
                <p className="text-[10.5px] font-semibold text-amber-900 mt-0.5">
                  नग्न चट्टान ➔ लाइकेन (अग्रगामी — अम्ल स्राव कर चट्टान गलाते हैं) ➔ अपरदन व थोड़ी मृदा निर्माण ➔ ब्रायोफाइट्स (मॉस) ➔ घास/छोटे पौधे ➔ झाड़ी अवस्था ➔ चरम वन समुदाय (समोद्भिद)
                </p>
              </div>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 6: पोषक चक्रण एवं पारितंत्र सेवाएँ ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            6. पोषक चक्रण (C, N, P चक्र) एवं पारितंत्र सेवाएँ (Ecosystem Services)
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <ul className="list-disc pl-4 space-y-1.5 mb-2" data-pdf-block="true">
                <li>
                  <strong>1. कार्बन चक्र (Carbon Cycle — गैसीय चक्र):</strong> एक आकलन के अनुसार हरे पौधे प्रतिवर्ष प्रकाश संश्लेषण द्वारा लगभग <strong>4 × 10¹³ kg कार्बन</strong> स्थिर करते हैं। कार्बन के <strong>4 प्रमुख निर्जीव स्रोत:</strong> (i) वायुमंडल व जल में घुली CO₂, (ii) चट्टानों के कार्बोनेट, (iii) कोयला, ग्रेफाइट व पेट्रोलियम (जीवाश्म ईंधन), (iv) जंतुओं की त्वचा व कंकाल।
                </li>
                <li>
                  <strong>2. नाइट्रोजन चक्र (Nitrogen Cycle — गैसीय चक्र):</strong> वायुमंडलीय N₂ को <strong>राइजोबियम (दलहनी जड़)</strong> व <strong>तड़ित (बिजली)</strong> द्वारा नाइट्रेट में स्थिर किया जाता है ➔ पौधे ग्रहण करते हैं ➔ जंतु खाते हैं ➔ मृत्यु के बाद सूक्ष्मजीवों द्वारा <strong>अमोनीकरण (NH₃)</strong> ➔ <strong>नाइट्रीकरण (नाइट्रेट)</strong> ➔ पौधों द्वारा पुनः उपयोग या <strong>विनाइट्रीकरण</strong> द्वारा वापस वायु में N₂।
                </li>
                <li>
                  <strong>3. फॉस्फोरस चक्र (Phosphorus Cycle — अवसादी चक्र / Sedimentary):</strong> इसका मुख्य भंडार <strong>चट्टानी फॉस्फेट</strong> है (वायुमंडल से गैसीय विनिमय नगण्य)। यह जीवों में <strong>न्यूक्लिक अम्ल (DNA/RNA), फॉस्फोलिपिड (झिल्ली), ATP, ADP, दाँतों व हड्डियों</strong> का प्रमुख घटक है।
                  <br /><strong>पौधों में फॉस्फोरस के 2 प्रमुख लाभ:</strong> (i) स्वस्थ व भारी बीजों का निर्माण तथा रोग व कीटों के प्रति प्रतिरोधकता बढ़ाना; (ii) जड़ों का तीव्र एवं मजबूत विकास।
                </li>
              </ul>

              {options.includeDiagram && (
                <OfflineDiagramSlot
                  id="chapter-14-diagram-3"
                  caption="चित्र 14.3: पारितंत्र में फॉस्फोरस चक्र (अवसादी चक्र — चट्टानों से मृदा, उत्पादक, उपभोक्ता व अपरद का प्रवाह)"
                >
                  <svg viewBox="0 0 680 190" className="w-full h-auto bg-white">
                    <rect x="0" y="0" width="680" height="190" fill="#ffffff" />
                    <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                      स्थलीय पारितंत्र में फॉस्फोरस चक्र (अवसादी चक्र — मुख्य स्रोत: चट्टानी खनिज)
                    </text>

                    <defs>
                      <marker id="arrP" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                        <polygon points="0 0, 7 3.5, 0 7" fill="#0f766e" />
                      </marker>
                    </defs>

                    {/* Rock Minerals */}
                    <rect x="20" y="118" width="132" height="48" rx="8" fill="#f1f5f9" stroke="#475569" strokeWidth="1.6" />
                    <text x="86" y="139" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">चट्टानी खनिज</text>
                    <text x="86" y="154" textAnchor="middle" fontSize="9.5" fill="#475569">(फॉस्फेट भंडार)</text>

                    {/* Soil Solution */}
                    <rect x="235" y="118" width="142" height="48" rx="8" fill="#fef3c7" stroke="#b45309" strokeWidth="1.6" />
                    <text x="306" y="139" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#78350f">मृदा विलयन</text>
                    <text x="306" y="154" textAnchor="middle" fontSize="9.5" fill="#92400e">(घुलनशील फॉस्फेट)</text>

                    {/* Producers */}
                    <rect x="235" y="34" width="142" height="44" rx="8" fill="#dcfce7" stroke="#15803d" strokeWidth="1.6" />
                    <text x="306" y="54" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#166534">उत्पादक (हरे पौधे)</text>
                    <text x="306" y="68" textAnchor="middle" fontSize="9" fill="#15803d">(जड़ें मजबूत व स्वस्थ बीज)</text>

                    {/* Consumers */}
                    <rect x="490" y="34" width="160" height="44" rx="8" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
                    <text x="570" y="54" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e3a8a">उपभोक्ता (जंतु)</text>
                    <text x="570" y="68" textAnchor="middle" fontSize="9" fill="#1d4ed8">(ATP, DNA, दाँत व हड्डियाँ)</text>

                    {/* Detritus */}
                    <rect x="490" y="118" width="160" height="48" rx="8" fill="#fce7f3" stroke="#be185d" strokeWidth="1.6" />
                    <text x="570" y="139" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#831843">अपरद (मृत अवशेष)</text>
                    <text x="570" y="154" textAnchor="middle" fontSize="9" fill="#9d174d">जीवाणु द्वारा अपघटन</text>

                    {/* Arrows */}
                    <line x1="152" y1="142" x2="231" y2="142" stroke="#0f766e" strokeWidth="1.8" markerEnd="url(#arrP)" />
                    <text x="192" y="135" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f766e">अपक्षय</text>

                    <line x1="306" y1="118" x2="306" y2="82" stroke="#0f766e" strokeWidth="1.8" markerEnd="url(#arrP)" />
                    <text x="275" y="103" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f766e">अवशोषण</text>

                    <line x1="377" y1="56" x2="486" y2="56" stroke="#0f766e" strokeWidth="1.8" markerEnd="url(#arrP)" />
                    <text x="432" y="49" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f766e">भोजन द्वारा</text>

                    <line x1="570" y1="78" x2="570" y2="114" stroke="#0f766e" strokeWidth="1.8" markerEnd="url(#arrP)" />
                    <text x="615" y="100" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f766e">मृत्यु / अवशेष</text>

                    <line x1="377" y1="74" x2="486" y2="128" stroke="#0f766e" strokeWidth="1.4" strokeDasharray="3,2" markerEnd="url(#arrP)" />
                    <text x="444" y="100" textAnchor="middle" fontSize="8.8" fill="#0f766e">पत्ती गिरना</text>

                    <line x1="490" y1="142" x2="381" y2="142" stroke="#0f766e" strokeWidth="1.8" markerEnd="url(#arrP)" />
                    <text x="435" y="156" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f766e">अपघटन (वापस मृदा में)</text>
                  </svg>
                </OfflineDiagramSlot>
             )}

              <div className="box-vvi print-avoid-break" data-pdf-block="true">
                <p><strong>पारितंत्र सेवाएँ (Ecosystem Services) एवं रॉबर्ट कॉन्स्टैंजा का आकलन:</strong></p>
                <p className="mt-0.5">
                  स्वस्थ पारितंत्र से मिलने वाले <strong>6 प्रमुख लाभ:</strong> (1) सूखा व बाढ़ को रोकना, (2) पोषक चक्रण, (3) मृदा की उर्वरता बनाना, (4) वन्यजीवों को आवास देना, (5) फसलों में परागण (Pollination), (6) जैव विविधता बनाए रखना।
                </p>
                <p className="mt-1">
                  <strong>रॉबर्ट कॉन्स्टैंजा (Robert Constanza)</strong> और उनके साथियों ने प्रकृति की इन निःशुल्क सेवाओं का वार्षिक औसत मूल्य <strong>33 ट्रिलियन अमेरिकी डॉलर (33 Trillion US $)</strong> आँका है, जो कि संपूर्ण विश्व के सकल राष्ट्रीय उत्पाद (<strong>GNP = 18 ट्रिलियन अमेरिकी डॉलर</strong>) का <strong>लगभग दोगुना</strong> है।
                </p>
              </div>
            </>
         )}
        </section>
     )}
    </div>
 );
};
