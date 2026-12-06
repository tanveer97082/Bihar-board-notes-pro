import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter1FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. जीवनकाल एवं अमरता */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जीवनकाल (Lifespan) एवं अमरता
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जीवनकाल (Lifespan):</b> किसी जीव के <b>जन्म से लेकर उसकी प्राकृतिक मृत्यु (Natural Death)</b> तक के समय को जीवनकाल कहते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              प्रत्येक जीव का जीवनकाल अलग-अलग होता है — यह कुछ दिनों से लेकर कई हजार वर्षों तक हो सकता है। उदाहरण: <b>तितली (Butterfly): 1–2 सप्ताह</b> तथा <b>सिकोइया वृक्ष (<i>Sequoia</i>): 3000–4000 वर्ष</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              जीवों का जीवनकाल उनके <b>आकार (Size) पर निर्भर नहीं करता</b>। जैसे — <b>तोता (Parrot: 140 वर्ष)</b> तथा <b>कौआ (Crow: 15 वर्ष)</b> का आकार लगभग समान है, फिर भी जीवनकाल में भारी अंतर है। इसी प्रकार <b>आम</b> के वृक्ष का जीवनकाल <b>पीपल</b> के वृक्ष की तुलना में बहुत कम होता है{' '}
।
            </li>
          </ul>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-ncert print-avoid-break"
          >
            <span className="box-title">⭐ NCERT मुख्य तथ्य: एककोशिकीय जीवों की अमरता</span>
            पृथ्वी पर प्रत्येक जीव की मृत्यु निश्चित है, परन्तु <b>एककोशिकीय जीव (Unicellular Organisms)</b> जैसे — <b>अमीबा (Amoeba)</b> को छोड़कर कोई भी जीव अमर नहीं है। एककोशिकीय जीवों की प्राकृतिक मृत्यु नहीं होती क्योंकि वे परिपक्व होकर द्विविखण्डन द्वारा दो नए पुत्री जीवों में विभाजित हो जाते हैं।
          </div>

          {options.includeDefinitionsAndTable && (
            <div className="my-2">
              <h3
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="sub-heading print-heading"
              >
                प्रमुख जीवों का जीवनकाल सारणी (PDF + NCERT Fig. 1.1)
              </h3>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>जीव का नाम</th>
                      <th>जीवनकाल</th>
                      <th>जीव का नाम</th>
                      <th>जीवनकाल</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">तितली (Butterfly)</td>
                      <td>1–2 सप्ताह</td>
                      <td className="font-bold">बिल्ली (Cat)</td>
                      <td>15–20 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">फलमक्खी (Fruit fly)</td>
                      <td>लगभग 2 सप्ताह</td>
                      <td className="font-bold">गाय (Cow)</td>
                      <td>20–25 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">धान का पौधा (Rice)</td>
                      <td>3–4 माह</td>
                      <td className="font-bold">कुत्ता (Dog)</td>
                      <td>20–30 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">गुलाब (Rose)</td>
                      <td>5–7 वर्ष</td>
                      <td className="font-bold">केला (Banana)</td>
                      <td>25 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">कौआ (Crow)</td>
                      <td>15 वर्ष</td>
                      <td className="font-bold">बन्दर (Monkey)</td>
                      <td>26 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">मगरमच्छ (Crocodile)</td>
                      <td>60 वर्ष</td>
                      <td className="font-bold">घोड़ा (Horse)</td>
                      <td>60 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">हाथी (Elephant)</td>
                      <td>60–90 वर्ष</td>
                      <td className="font-bold">कछुआ (Tortoise)</td>
                      <td>100–150 वर्ष</td>
                    </tr>
                    <tr>
                      <td className="font-bold">तोता (Parrot)</td>
                      <td>140 वर्ष</td>
                      <td className="font-bold">बरगद (Banyan)</td>
                      <td>200–300 वर्ष</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 कोशिका विभाजन के दो महत्वपूर्ण चरण</span>
            <b>1. केन्द्रक विभाजन (Karyokinesis):</b> कोशिका के केन्द्रक (Nucleus) का विभाजन।
            <br />
            <b>2. कोशिकाद्रव्य विभाजन (Cytokinesis):</b> कोशिका के कोशिकाद्रव्य (Cytoplasm) का विभाजन।
          </div>
        </section>
     )}

      {/* 2. जनन एवं इसके प्रकार */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. जनन (Reproduction) एवं इसके प्रकार
          </h2>
          <p data-pdf-block data-pdf-gap="1.2">
            <b>परिभाषा:</b> वह जैविक प्रक्रम जिसमें कोई जीव अपने ही समान नए जीव (संतति/संतान) को जन्म देता है, <b>जनन</b> कहलाता है। जनन पृथ्वी पर पीढ़ी-दर-पीढ़ी <b>प्रजाति की निरंतरता (Continuity of Species)</b> बनाए रखता है।
          </p>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔄 जीवन चक्र का क्रम</span>
            <div className="flow-chain">
              <span className="flow-node">जन्म (Birth)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">वृद्धि (Growth)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">परिपक्वता (Maturity)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">जनन (Reproduction)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">मृत्यु (Death)</span>
            </div>
          </div>

          {options.includeDefinitionsAndTable && (
            <div className="box-vvi my-2">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="box-title"
              >
                🔥 VVI बोर्ड प्रश्न (2/5 अंक): अलैंगिक एवं लैंगिक जनन में अंतर स्पष्ट करें
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>क्र.</th>
                      <th>अलैंगिक जनन (Asexual Reproduction)</th>
                      <th>लैंगिक जनन (Sexual Reproduction)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">1</td>
                      <td>केवल <b>एकल जनक (Single parent)</b> भाग लेता है।</td>
                      <td>दो विपरीत लिंगी जनक (नर एवं मादा) भाग लेते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">2</td>
                      <td>युग्मक निर्माण व निषेचन <b>नहीं</b> होता है।</td>
                      <td>अर्द्धसूत्री विभाजन से युग्मक बनते हैं व <b>निषेचन</b> होता है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">3</td>
                      <td>यह सरल तथा <b>तीव्र</b> प्रक्रिया है।</td>
                      <td>यह जटिल तथा <b>धीमी</b> प्रक्रिया है।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">4</td>
                      <td>उत्पन्न संतान आकारिकी व आनुवंशिक रूप से जनक के समान — <b>क्लोन (Clone)</b>।</td>
                      <td>संतान में आनुवंशिक <b>विभिन्नताएँ (Variations)</b> होती हैं (क्लोन नहीं)।</td>
                    </tr>
                    <tr>
                      <td className="font-bold">5</td>
                      <td>उदा.: अमीबा, यीस्ट, हाइड्रा, बैक्टीरिया, शैवाल।</td>
                      <td>उदा.: मनुष्य, पक्षी, पुष्पीय पादप, स्तनधारी।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}
        </section>
     )}

      {/* 3. अलैंगिक जनन एवं इसकी विधियाँ */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. अलैंगिक जनन (Asexual Reproduction) एवं इसकी विधियाँ
          </h2>
          <p data-pdf-block data-pdf-gap="1.2">
            <b>क्लोन (Clone):</b> अलैंगिक जनन से उत्पन्न वे संततियाँ जो <b>आकारिकी (Morphologically) एवं आनुवंशिक (Genetically)</b> रूप से अपने जनक तथा एक-दूसरे के पूर्णतः समान होती हैं, क्लोन कहलाती हैं। यह बैक्टीरिया, कवक, प्रोटोजोआ, शैवाल, निम्न पौधों व जन्तुओं में पाया जाता है।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="overflow-x-auto my-2">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>अलैंगिक जनन की विधि</th>
                    <th>संक्षिप्त प्रक्रिया</th>
                    <th>प्रमुख उदाहरण (NCERT सत्यापित)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">1. द्विविखण्डन (Binary Fission)</td>
                    <td>जनक कोशिका दो बराबर पुत्री कोशिकाओं में विभाजित हो जाती है।</td>
                    <td>अमीबा (<i>Amoeba</i>), पैरामीशियम, यूग्लीना</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2. बीजाणुजनन (Sporogenesis)</td>
                    <td>विशेष बीजाणुओं जैसे चलबीजाणु (Zoospores) या कोनिडिया द्वारा।</td>
                    <td>क्लैमाइडोमोनास (चलबीजाणु), पेनिसिलियम (कोनिडिया)</td>
                  </tr>
                  <tr>
                    <td className="font-bold">3. मुकुलन (Budding)</td>
                    <td>जनक शरीर पर छोटा उभार (मुकुल/Bud) बनता है जो अलग होकर नया जीव बनाता है।</td>
                    <td>यीस्ट (<i>Yeast</i>), हाइड्रा (<i>Hydra</i>)</td>
                  </tr>
                  <tr>
                    <td className="font-bold">4. कलिका / जेम्यूल (Gemmules)</td>
                    <td>आंतरिक कलिकाएँ (जेम्यूल) बनती हैं जो नया जीव बनाती हैं।</td>
                    <td>स्पंज (<i>Spongilla</i>)</td>
                  </tr>
                  <tr>
                    <td className="font-bold">5. खण्डीभवन (Fragmentation)</td>
                    <td>जीव का शरीर कई टुकड़ों में टूट जाता है और प्रत्येक टुकड़ा नया जीव बनाता है।</td>
                    <td>स्पाइरोगाइरा, यूलोथ्रिक्स, हाइड्रा</td>
                  </tr>
                  <tr>
                    <td className="font-bold">6. पुनरुद्भवन (Regeneration)</td>
                    <td>कटे हुए शरीर के अंग से पुनः पूर्ण जीव का निर्माण।</td>
                    <td>प्लेनेरिया (<i>Planaria</i>), स्पंज, हाइड्रा</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <h3
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1"
            className="sub-heading print-heading"
          >
            (A) अमीबा में अलैंगिक जनन
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अनुकूल परिस्थिति में (द्विविखण्डन):</b> अमीबा अनियमित आकार का एककोशिकीय जीव है जो <b>कूटपाद (Pseudopodia)</b> द्वारा भोजन ग्रहण करता है। विभाजन के समय पहले क्रोमोसोम द्विगुणित होते हैं → केन्द्रक विभाजन (Karyokinesis) → कोशिकाद्रव्य विभाजन (Cytokinesis) → 2 पुत्री अमीबा बनते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रतिकूल परिस्थिति में (पुटीभवन व बहुविखण्डन):</b> अमीबा अपने कूटपाद समेटकर चारों ओर त्रि-स्तरीय कठोर आवरण बनाता है जिसे <b>पुटीभवन (Encystation)</b> कहते हैं। अनुकूल समय आने पर बहुविखण्डन (Multiple fission / Sporulation) द्वारा अनेक सूक्ष्म अमीबा (Pseudopodiospores) मुक्त होते हैं।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-1-diagram"
              caption="चित्र 1.1: अमीबा में द्विविखण्डन (Binary Fission in Amoeba)"
            >
              <svg className="bio-svg" viewBox="0 0 640 165" xmlns="http://www.w3.org/2000/svg">
                <rect width="640" height="165" fill="#f8fafc" rx="6" />
                <text x="320" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">अमीबा में द्विविखण्डन (Binary Fission in Amoeba)</text>
                <path d="M45,75 C30,55 60,42 82,55 C105,45 120,70 105,92 C115,115 80,125 65,112 C40,122 30,95 45,75 Z" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
                <circle cx="75" cy="82" r="14" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                <text x="75" y="138" textAnchor="middle" fontSize="11" fill="#111">1. जनक अमीबा</text>
                <text x="75" y="152" textAnchor="middle" fontSize="10" fill="#475569">(कूटपाद व केन्द्रक)</text>
                <line x1="124" y1="82" x2="152" y2="82" stroke="#dc2626" strokeWidth="2.2" />
                <polygon points="152,77 162,82 152,87" fill="#dc2626" />
                <path d="M172,72 C160,52 195,42 220,56 C248,46 270,68 258,92 C265,112 232,122 212,108 C185,120 162,98 172,72 Z" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
                <ellipse cx="215" cy="82" rx="26" ry="10" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                <text x="215" y="138" textAnchor="middle" fontSize="11" fill="#111">2. केन्द्रक दीर्घीकरण</text>
                <text x="215" y="152" textAnchor="middle" fontSize="10" fill="#475569">(Karyokinesis)</text>
                <line x1="276" y1="82" x2="302" y2="82" stroke="#dc2626" strokeWidth="2.2" />
                <polygon points="302,77 312,82 302,87" fill="#dc2626" />
                <path d="M328,72 C320,50 358,45 378,68 C392,50 432,50 432,80 C436,112 396,120 378,96 C358,118 320,112 328,72 Z" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2" />
                <circle cx="352" cy="82" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                <circle cx="406" cy="82" r="11" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                <line x1="378" y1="62" x2="378" y2="102" stroke="#991b1b" strokeDasharray="3,2" strokeWidth="1.5" />
                <text x="380" y="138" textAnchor="middle" fontSize="11" fill="#111">3. कोशिकाद्रव्य संकीर्णन</text>
                <text x="380" y="152" textAnchor="middle" fontSize="10" fill="#475569">(Cytokinesis)</text>
                <line x1="446" y1="82" x2="472" y2="82" stroke="#dc2626" strokeWidth="2.2" />
                <polygon points="472,77 482,82 472,87" fill="#dc2626" />
                <path d="M498,74 C490,54 518,48 532,62 C545,76 536,104 516,104 C496,104 490,88 498,74 Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
                <circle cx="516" cy="78" r="10" fill="#ef4444" />
                <path d="M568,74 C560,54 588,48 602,62 C615,76 606,104 586,104 C566,104 560,88 568,74 Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
                <circle cx="586" cy="78" r="10" fill="#ef4444" />
                <text x="552" y="138" textAnchor="middle" fontSize="11" fill="#15803d" fontWeight="700">4. दो पुत्री अमीबा</text>
                <text x="552" y="152" textAnchor="middle" fontSize="10" fill="#475569">(क्लोन)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1"
            className="sub-heading print-heading"
          >
            (B) यीस्ट में मुकुलन (Budding in Yeast)
          </h3>
          <p data-pdf-block data-pdf-gap="1.2">
            यीस्ट (एककोशिकीय कवक) में जनक कोशिका पर एक छोटी कलिका/उभार (Bud) निकलती है। केन्द्रक विभाजित होकर एक भाग कलिका में चला जाता है। अंत में कलिका पृथक होकर नया यीस्ट बनाती है (कभी-कभी कलिकाओं की श्रृंखला बनती है)।
          </p>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.2: यीस्ट में मुकुलन (Budding in Yeast)">
              <svg className="bio-svg" viewBox="0 0 600 145" xmlns="http://www.w3.org/2000/svg">
                <rect width="600" height="145" fill="#fffbeb" rx="6" />
                <text x="300" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400e">यीस्ट में मुकुलन (Budding in Yeast)</text>
                <ellipse cx="75" cy="78" rx="30" ry="38" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <circle cx="75" cy="72" r="10" fill="#dc2626" />
                <circle cx="75" cy="96" r="8" fill="#fef3c7" stroke="#d97706" />
                <text x="75" y="132" textAnchor="middle" fontSize="11">जनक यीस्ट</text>
                <text x="125" y="82" fontSize="18" fill="#dc2626">→</text>
                <ellipse cx="190" cy="84" rx="28" ry="34" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <ellipse cx="206" cy="46" rx="12" ry="14" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <circle cx="192" cy="70" r="9" fill="#dc2626" />
                <text x="190" y="132" textAnchor="middle" fontSize="11">मुकुल (Bud) का उभार</text>
                <text x="242" y="82" fontSize="18" fill="#dc2626">→</text>
                <ellipse cx="310" cy="86" rx="28" ry="33" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <ellipse cx="324" cy="45" rx="15" ry="17" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <path d="M312,76 C318,62 320,56 324,47" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
                <text x="310" y="132" textAnchor="middle" fontSize="11">केन्द्रक विभाजन</text>
                <text x="366" y="82" fontSize="18" fill="#dc2626">→</text>
                <ellipse cx="440" cy="88" rx="26" ry="30" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <circle cx="440" cy="84" r="8" fill="#dc2626" />
                <ellipse cx="456" cy="52" rx="15" ry="17" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
                <circle cx="456" cy="52" r="6" fill="#dc2626" />
                <ellipse cx="474" cy="34" rx="10" ry="11" fill="#fcd34d" stroke="#b45309" strokeWidth="2" />
                <circle cx="474" cy="34" r="4" fill="#dc2626" />
                <text x="455" y="132" textAnchor="middle" fontSize="11">मुकुल श्रृंखला</text>
                <text x="502" y="82" fontSize="18" fill="#dc2626">→</text>
                <ellipse cx="552" cy="82" rx="20" ry="25" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
                <circle cx="552" cy="78" r="7" fill="#dc2626" />
                <text x="552" y="132" textAnchor="middle" fontSize="11" fill="#15803d" fontWeight="700">नया यीस्ट</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. कायिक प्रवर्धन */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. कायिक जनन / कायिक प्रवर्धन (Vegetative Propagation)
          </h2>
          <p data-pdf-block data-pdf-gap="1.2">
            <b>परिभाषा:</b> पादपों में पुष्प (लैंगिक भाग) को छोड़कर अन्य कायिक भागों जैसे <b>जड़, तना, पत्ती</b> से नए पौधे का निर्माण <b>कायिक जनन</b> कहलाता है। यह भी एक प्रकार का <b>अलैंगिक जनन</b> है। वे संरचनाएँ जो नया पादप बनाती हैं, <b>कायिक प्रवर्ध (Vegetative Propagules)</b> कहलाती हैं।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="overflow-x-auto my-2">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>कायिक प्रवर्ध (Vegetative Propagule)</th>
                    <th>प्रमुख उदाहरण (NCERT + PDF)</th>
                    <th>विशेष बिंदु</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">प्रकन्द (Rhizome)</td>
                    <td>अदरक (Ginger), केला (Banana), हल्दी, बाँस (Bamboo)</td>
                    <td>भूमिगत पर्वसंधियों (Nodes) से नई कलिकाएँ निकलती हैं।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">कन्द (Tuber)</td>
                    <td>आलू (Potato)</td>
                    <td>आलू पर उपस्थित <b>आँखें (Eyes)</b> अंकुरित होकर नया पौधा बनाती हैं।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">बल्ब / शल्ककन्द (Bulb)</td>
                    <td>प्याज (Onion), लहसुन (Garlic)</td>
                    <td>भोज्य पदार्थ संग्रहित करने वाली बड़ी भूमिगत कलिकाएँ।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">उपरिभूस्तारी (Runner)</td>
                    <td>दूब घास (Grass)</td>
                    <td>भूमि की सतह पर रेंगने वाला तना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">अंतःभूस्तारी (Sucker)</td>
                    <td>पुदीना (Mint), गुलदाउदी</td>
                    <td>भूमिगत शाखा से नया प्ररोह बनता है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">भूस्तारिका (Offset)</td>
                    <td>जलकुंभी (Water Hyacinth), पिस्टिया</td>
                    <td>जलीय पादपों में एक पर्व लंबा क्षैतिज तना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">पत्रप्रकलिका (Bulbil)</td>
                    <td>अगेव (<i>Agave</i>)</td>
                    <td>मांसल कलिका जो नया पौधा बनाती है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">पत्ती द्वारा अपस्थानिक कलिकाएँ</td>
                    <td>पत्थरचट्टा (<i>Bryophyllum</i>), <i>Kalanchoe verticillata</i></td>
                    <td>पत्ती के कटे किनारों (Notches) से कलिकाएँ निकलती हैं।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeFacts && (
            <>
              <div
                data-pdf-block
                data-pdf-gap="2"
                className="box-vvi print-avoid-break"
              >
                <span className="box-title">
                  🔥 VVI बोर्ड प्रश्न (2 अंक): जलकुंभी को &apos;बंगाल का आतंक (Terror of Bengal)&apos; क्यों कहते हैं?
                </span>
                <b>जलकुंभी (<i>Eichhornia crassipes</i>)</b> एक विदेशी जलीय खरपतवार है जिसे सुंदर फूलों व पत्तियों के कारण भारत लाया गया। यह <b>भूस्तारिका (Offset)</b> द्वारा अलैंगिक रूप से अत्यंत तीव्र गति से पूरे जलाशय में फैल जाती है। यह जल से <b>घुलित ऑक्सीजन (O<sub>2</sub>)</b> को खींच लेती है, जिससे <b>मछलियाँ व अन्य जलीय जीव मरने लगते हैं</b>। बंगाल में मछली प्रमुख भोजन होने के कारण इसे <b>&apos;बंगाल का आतंक&apos;</b> कहा जाता है।
              </div>

              <div
                data-pdf-block
                data-pdf-gap="2"
                className="box-ncert print-avoid-break"
              >
                <span className="box-title">⭐ विशेष तथ्य: बाँस (Bamboo)</span>
                बाँस में <b>प्रकन्द (Rhizome)</b> द्वारा कायिक जनन होता है जिससे एक बाँस के पौधे से पूरा जंगल फैल जाता है। बाँस अपने पूरे जीवनकाल (<b>50 से 100 वर्ष</b>) में <b>केवल एक बार</b> पुष्पन करता है, बड़ी संख्या में फल उत्पन्न करता है और फिर मर जाता है।
              </div>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.3: पादपों में कायिक प्रवर्ध (आलू, अदरक, पत्थरचट्टा, जलकुंभी)">
              <svg className="bio-svg" viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg">
                <rect width="640" height="160" fill="#f0fdf4" rx="6" />
                <text x="320" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#166534">प्रमुख कायिक प्रवर्ध (Vegetative Propagules — NCERT Fig. 1.4)</text>
                <ellipse cx="80" cy="86" rx="46" ry="30" fill="#d97706" fillOpacity="0.35" stroke="#92400e" strokeWidth="2" />
                <circle cx="62" cy="76" r="3" fill="#78350f" />
                <path d="M62,73 Q58,56 50,52 M62,73 Q68,58 74,55" stroke="#15803d" strokeWidth="2" fill="none" />
                <circle cx="98" cy="80" r="3" fill="#78350f" />
                <path d="M98,77 Q105,60 114,56" stroke="#15803d" strokeWidth="2" fill="none" />
                <text x="80" y="135" textAnchor="middle" fontSize="11" fontWeight="700">आलू की आँखें</text>
                <text x="80" y="149" textAnchor="middle" fontSize="10">(कन्द / Tuber)</text>
                <path d="M180,95 C175,75 205,68 220,78 C235,62 265,68 268,88 C272,106 245,112 228,104 C210,114 185,110 180,95 Z" fill="#fde68a" stroke="#a16207" strokeWidth="2" />
                <line x1="205" y1="74" x2="205" y2="106" stroke="#a16207" strokeDasharray="3,2" />
                <line x1="238" y1="70" x2="238" y2="106" stroke="#a16207" strokeDasharray="3,2" />
                <path d="M220,76 L220,52 M220,60 L212,52 M220,60 L228,52" stroke="#15803d" strokeWidth="2" />
                <text x="225" y="135" textAnchor="middle" fontSize="11" fontWeight="700">अदरक (प्रकन्द)</text>
                <text x="225" y="149" textAnchor="middle" fontSize="10">(पर्वसंधि व कलिका)</text>
                <path d="M350,115 C320,95 322,55 365,42 C408,55 410,95 380,115 Z" fill="#4ade80" stroke="#166534" strokeWidth="2" />
                <line x1="365" y1="42" x2="365" y2="115" stroke="#166534" strokeWidth="1.5" />
                <circle cx="332" cy="68" r="5" fill="#fef08a" stroke="#15803d" />
                <circle cx="328" cy="92" r="5" fill="#fef08a" stroke="#15803d" />
                <circle cx="398" cy="68" r="5" fill="#fef08a" stroke="#15803d" />
                <circle cx="402" cy="92" r="5" fill="#fef08a" stroke="#15803d" />
                <text x="365" y="135" textAnchor="middle" fontSize="11" fontWeight="700">पत्थरचट्टा (पत्ती)</text>
                <text x="365" y="149" textAnchor="middle" fontSize="10">(अपस्थानिक कलिकाएँ)</text>
                <line x1="470" y1="95" x2="615" y2="95" stroke="#0284c7" strokeWidth="2" strokeDasharray="4,2" />
                <line x1="505" y1="92" x2="578" y2="92" stroke="#15803d" strokeWidth="3.5" />
                <ellipse cx="495" cy="72" rx="14" ry="20" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                <ellipse cx="514" cy="74" rx="12" ry="18" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                <ellipse cx="578" cy="74" rx="13" ry="18" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                <path d="M502,94 L495,115 M505,94 L508,116 M578,94 L574,114 M580,94 L586,114" stroke="#78350f" strokeWidth="1.5" />
                <text x="542" y="84" textAnchor="middle" fontSize="9.5" fill="#991b1b" fontWeight="700">भूस्तारिका</text>
                <text x="542" y="135" textAnchor="middle" fontSize="11" fontWeight="700">जलकुंभी (Offset)</text>
                <text x="542" y="149" textAnchor="middle" fontSize="10">(बंगाल का आतंक)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 5. लैंगिक जनन एवं जीवन प्रावस्थाएँ */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. लैंगिक जनन (Sexual Reproduction) एवं जीवन प्रावस्थाएँ
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जीवन की 3 प्रावस्थाएँ:</b> (1) <b>किशोरावस्था / कायिक अवस्था (Juvenile / Vegetative Phase)</b> — जन्म से जनन योग्य होने तक की वृद्धि; (2) <b>जनन प्रावस्था (Reproductive Phase)</b> — संतान उत्पन्न करने व पुष्पन का काल; (3) <b>जीर्णता / वृद्धावस्था (Senescent Phase)</b> — जनन क्षमता समाप्त, उपापचय धीमा व अंततः मृत्यु।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पादपों में पुष्पन:</b> वार्षिक (धान, गेहूँ), द्विवार्षिक (गाजर, मूली), बहुवर्षीय; मौसमी फल (आम, जामुन, लीची, सेब); जीवन में केवल एक बार पुष्पन: अगेव (<i>Agave</i>), बाँस (50–100 वर्ष)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>एकलिंगी जीव (Unisexual):</b> मानव, कुत्ता, बन्दर, तिलचट्टा (Cockroach), पपीता, खजूर। <b>द्विलिंगी / उभयलिंगी जीव (Bisexual / Hermaphrodite):</b> केंचुआ, जोंक, स्पंज, फीताकृमि।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>पुष्प के 4 अंग:</b> सहायक अंग = बाह्यदलपुंज (Calyx) व दलपुंज (Corolla); प्राथमिक/आवश्यक जनन अंग = <b>पुमंग (Androecium → पुंकेसर/Stamen)</b> नर भाग तथा <b>जायांग (Gynoecium → स्त्रीकेसर/Pistil)</b> मादा भाग।
            </li>
          </ul>

          {options.includeFacts && (
            <div
              data-pdf-block
              data-pdf-gap="2"
              className="box-ncert print-avoid-break"
            >
              <span className="box-title">⭐ VVI NCERT तथ्य: नीलाकुरेंजी (<i>Strobilanthes kunthiana</i>)</span>
              यह पादप <b>12 वर्षों में केवल एक बार</b> पुष्पन करता है। इसमें <b>सितम्बर–अक्टूबर 2006</b> तथा पुनः <b>2018</b> में पुष्प खिले थे, जिससे केरल, कर्नाटक व तमिलनाडु की पहाड़ियाँ नीली चादर में बदल गई थीं।
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.4: द्विलिंगी पुष्प के सहायक व प्राथमिक जनन अंग (L.S. of Bisexual Flower)">
              <svg className="bio-svg" viewBox="0 0 540 190" xmlns="http://www.w3.org/2000/svg">
                <rect width="540" height="190" fill="#fff" rx="6" />
                <text x="270" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#991b1b">द्विलिंगी पुष्प की अनुदैर्ध्य काट (L.S. of Bisexual Flower)</text>
                <rect x="264" y="152" width="12" height="30" fill="#16a34a" />
                <ellipse cx="270" cy="148" rx="28" ry="12" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
                <path d="M245,148 Q205,158 190,136 Q220,138 245,140 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
                <path d="M295,148 Q335,158 350,136 Q320,138 295,140 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
                <path d="M250,140 Q180,105 188,48 Q228,60 258,128 Z" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.8" />
                <path d="M290,140 Q360,105 352,48 Q312,60 282,128 Z" fill="#fbcfe8" stroke="#be185d" strokeWidth="1.8" />
                <path d="M252,138 Q226,95 224,62" stroke="#ca8a04" strokeWidth="2.5" fill="none" />
                <ellipse cx="224" cy="56" rx="9" ry="5" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
                <path d="M288,138 Q314,95 316,62" stroke="#ca8a04" strokeWidth="2.5" fill="none" />
                <ellipse cx="316" cy="56" rx="9" ry="5" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
                <ellipse cx="270" cy="126" rx="18" ry="22" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
                <circle cx="270" cy="126" r="8" fill="#fef08a" stroke="#15803d" />
                <rect x="265" y="54" width="10" height="54" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
                <ellipse cx="270" cy="50" rx="14" ry="7" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
                <line x1="224" y1="56" x2="138" y2="48" stroke="#334155" /><text x="134" y="51" textAnchor="end" fontSize="11" fontWeight="700">परागकोष (Anther)</text>
                <line x1="232" y1="88" x2="138" y2="82" stroke="#334155" /><text x="134" y="85" textAnchor="end" fontSize="11">पुतंतु (Filament) [पुमंग]</text>
                <line x1="196" y1="108" x2="138" y2="115" stroke="#334155" /><text x="134" y="118" textAnchor="end" fontSize="11" fill="#be185d">दलपुंज (Corolla)</text>
                <line x1="205" y1="145" x2="138" y2="148" stroke="#334155" /><text x="134" y="151" textAnchor="end" fontSize="11" fill="#15803d">बाह्यदलपुंज (Calyx)</text>
                <line x1="284" y1="50" x2="392" y2="45" stroke="#334155" /><text x="396" y="48" fontSize="11" fontWeight="700" fill="#15803d">वर्तिकाग्र (Stigma)</text>
                <line x1="275" y1="80" x2="392" y2="78" stroke="#334155" /><text x="396" y="81" fontSize="11" fill="#15803d">वर्तिका (Style)</text>
                <line x1="288" y1="126" x2="392" y2="118" stroke="#334155" /><text x="396" y="121" fontSize="11" fill="#15803d">अण्डाशय व बीजाण्ड [जायांग]</text>
                <line x1="296" y1="150" x2="392" y2="152" stroke="#334155" /><text x="396" y="155" fontSize="11">पुष्पासन (Thalamus)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 6. लैंगिक जनन की घटनाएँ */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            6. लैंगिक जनन की घटनाएँ (Events in Sexual Reproduction)
          </h2>

          <div
            data-pdf-block
            data-pdf-gap="2"
            className="box-flow print-avoid-break"
          >
            <span className="box-title">🔹 लैंगिक जनन के 3 प्रमुख चरण</span>
            <div className="flow-chain">
              <span className="flow-node">1. निषेचन पूर्व (युग्मकजनन + युग्मक स्थानांतरण)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">2. निषेचन (Syngamy)</span>
              <span className="flow-arrow">→</span>
              <span className="flow-node">3. निषेचन पश्च (युग्मनज + भ्रूणोद्भव)</span>
            </div>
          </div>

          <h3
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1"
            className="sub-heading print-heading"
          >
            (1) निषेचन पूर्व घटनाएँ (Pre-fertilisation Events)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(A) युग्मकजनन (Gametogenesis):</b> नर व मादा युग्मकों (अगुणित, n) का निर्माण — <b>शुक्रजनन (Spermatogenesis → 4 शुक्राणु, n=23)</b> तथा <b>अण्डजनन (Oogenesis → अण्डाणु, n=23)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>युग्मकों के प्रकार:</b> (1) <b>समयुग्मक (Isogametes):</b> आकार समान — क्लैमाइडोमोनास, यूलोथ्रिक्स, क्लैडोफोरा; (2) <b>असमयुग्मक (Anisogametes):</b> आकार भिन्न पर दोनों गतिशील; (3) <b>विषमयुग्मक (Heterogametes):</b> बड़ा व <b>अगतिशील (Non-motile)</b> मादा युग्मक + छोटा व गतिशील नर युग्मक — कारा (<i>Chara</i>), फ्यूकस (<i>Fucus</i>), मानव।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.5: समयुग्मक, असमयुग्मक एवं विषमयुग्मक (Types of Gametes — NCERT Fig. 1.5)">
              <svg className="bio-svg" viewBox="0 0 600 135" xmlns="http://www.w3.org/2000/svg">
                <rect width="600" height="135" fill="#eff6ff" rx="6" />
                <text x="300" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">युग्मकों के प्रकार (Types of Gametes — NCERT Fig. 1.5)</text>
                <ellipse cx="82" cy="74" rx="12" ry="18" fill="#60a5fa" stroke="#1e40af" strokeWidth="1.8" />
                <path d="M78,56 Q68,36 62,38 M86,56 Q96,36 102,38" stroke="#1e40af" strokeWidth="1.5" fill="none" />
                <ellipse cx="128" cy="74" rx="12" ry="18" fill="#60a5fa" stroke="#1e40af" strokeWidth="1.8" />
                <path d="M124,56 Q114,36 108,38 M132,56 Q142,36 148,38" stroke="#1e40af" strokeWidth="1.5" fill="none" />
                <text x="105" y="112" textAnchor="middle" fontSize="11" fontWeight="700">1. समयुग्मक (Isogametes)</text>
                <text x="105" y="126" textAnchor="middle" fontSize="10">(क्लैडोफोरा / क्लैमाइडोमोनास)</text>
                <ellipse cx="275" cy="76" rx="10" ry="14" fill="#a78bfa" stroke="#5b21b6" strokeWidth="1.8" />
                <path d="M272,62 Q265,45 258,47 M278,62 Q285,45 292,47" stroke="#5b21b6" strokeWidth="1.5" fill="none" />
                <ellipse cx="325" cy="72" rx="16" ry="22" fill="#a78bfa" stroke="#5b21b6" strokeWidth="1.8" />
                <path d="M320,50 Q310,34 302,36 M330,50 Q340,34 348,36" stroke="#5b21b6" strokeWidth="1.5" fill="none" />
                <text x="300" y="112" textAnchor="middle" fontSize="11" fontWeight="700">2. असमयुग्मक (Anisogametes)</text>
                <text x="300" y="126" textAnchor="middle" fontSize="10">(असमान आकार, दोनों गतिशील)</text>
                <circle cx="475" cy="72" r="24" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2" />
                <circle cx="475" cy="72" r="8" fill="#991b1b" />
                <text x="475" y="42" textAnchor="middle" fontSize="9.5" fill="#991b1b">मादा (अगतिशील)</text>
                <ellipse cx="528" cy="65" rx="6" ry="9" fill="#2563eb" />
                <path d="M528,74 Q538,85 526,95 Q518,102 532,108" stroke="#2563eb" strokeWidth="2" fill="none" />
                <text x="546" y="55" fontSize="9.5" fill="#1d4ed8">नर (गतिशील)</text>
                <text x="505" y="112" textAnchor="middle" fontSize="11" fontWeight="700">3. विषमयुग्मक (Heterogametes)</text>
                <text x="505" y="126" textAnchor="middle" fontSize="10">(फ्यूकस, कारा, मानव)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeDefinitionsAndTable && (
            <div className="my-2">
              <h3
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="sub-heading print-heading"
              >
                जीवों में गुणसूत्र संख्या सारणी (NCERT Table 1.1 — VVI Objective!)
              </h3>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>जीव का नाम</th>
                      <th>अर्द्धसूत्री कोशिका (2n)</th>
                      <th>युग्मक (n)</th>
                      <th>जीव का नाम</th>
                      <th>अर्द्धसूत्री कोशिका (2n)</th>
                      <th>युग्मक (n)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">मनुष्य (Human)</td>
                      <td>46</td>
                      <td>23</td>
                      <td className="font-bold">धान (Rice)</td>
                      <td>24</td>
                      <td>12</td>
                    </tr>
                    <tr>
                      <td className="font-bold">कुत्ता (Dog)</td>
                      <td>78</td>
                      <td>39</td>
                      <td className="font-bold">मक्का (Maize)</td>
                      <td>20</td>
                      <td>10</td>
                    </tr>
                    <tr>
                      <td className="font-bold">बिल्ली (Cat)</td>
                      <td>38</td>
                      <td>19</td>
                      <td className="font-bold">प्याज (Onion)</td>
                      <td>16</td>
                      <td>8</td>
                    </tr>
                    <tr>
                      <td className="font-bold">चूहा (Rat)</td>
                      <td>42</td>
                      <td>21</td>
                      <td className="font-bold">आलू (Potato)</td>
                      <td>48</td>
                      <td>24</td>
                    </tr>
                    <tr>
                      <td className="font-bold">फलमक्खी (Fruit fly)</td>
                      <td>8</td>
                      <td>4</td>
                      <td className="font-bold">सेब (Apple)</td>
                      <td>34</td>
                      <td>17</td>
                    </tr>
                    <tr>
                      <td className="font-bold">घरेलू मक्खी (House fly)</td>
                      <td>12</td>
                      <td>6</td>
                      <td className="font-bold">तितली (Butterfly)</td>
                      <td>380</td>
                      <td>190</td>
                    </tr>
                    <tr>
                      <td className="font-bold" colSpan={3}>ओफियोग्लॉसम (एक फर्न) — सर्वाधिक गुणसूत्र</td>
                      <td className="font-bold" colSpan={3}>2n = 1260, n = 630</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(B) युग्मक स्थानांतरण व परागण:</b> शैवाल, ब्रायोफाइट्स व टेरिडोफाइट्स में जल माध्यम आवश्यक। पुष्पी पादपों में <b>स्व-परागण</b> (मटर) व <b>पर-परागण</b> — माध्यम: कीट = <b>एण्टोमोफिली (Entomophily)</b>, पक्षी = <b>ऑर्निथोफिली (Ornithophily)</b>, वायु = <b>एनिमोफिली (Anemophily)</b>, जल = <b>हाइड्रोफिली (Hydrophily)</b>, जन्तु = <b>जूफिली (Zoophily)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>विश्व का सबसे बड़ा पुष्प:</b> <i>रैफ्लीसिया (Rafflesia)</i> (मुख्यतः कीट/मक्खी द्वारा परागित, जन्तु परागण को जूफिली कहते हैं)। <b>सबसे छोटा पुष्प:</b> <i>वुल्फिया (Wolffia)</i>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.6: स्व-परागण (Self Pollination) एवं पर-परागण (Cross Pollination)">
              <svg className="bio-svg" viewBox="0 0 580 140" xmlns="http://www.w3.org/2000/svg">
                <rect width="580" height="140" fill="#fefce8" rx="6" />
                <text x="290" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#854d0e">स्व-परागण (Self Pollination) बनाम पर-परागण (Cross Pollination)</text>
                <rect x="20" y="30" width="240" height="98" fill="#fff" stroke="#eab308" rx="5" />
                <line x1="140" y1="115" x2="140" y2="75" stroke="#16a34a" strokeWidth="3" />
                <circle cx="140" cy="65" r="22" fill="#fce7f3" stroke="#db2777" strokeWidth="1.8" />
                <circle cx="128" cy="62" r="4" fill="#eab308" />
                <circle cx="140" cy="68" r="5" fill="#16a34a" />
                <path d="M128,56 Q134,42 140,61" stroke="#dc2626" strokeWidth="2" fill="none" strokeDasharray="3,2" />
                <text x="140" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#854d0e">स्व-परागण (एक ही पुष्प — मटर)</text>
                <rect x="285" y="30" width="275" height="98" fill="#fff" stroke="#2563eb" rx="5" />
                <line x1="355" y1="115" x2="355" y2="78" stroke="#16a34a" strokeWidth="3" />
                <circle cx="355" cy="66" r="20" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                <circle cx="348" cy="64" r="4" fill="#eab308" />
                <line x1="490" y1="115" x2="490" y2="78" stroke="#16a34a" strokeWidth="3" />
                <circle cx="490" cy="66" r="20" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.8" />
                <circle cx="490" cy="66" r="5" fill="#15803d" />
                <path d="M352,58 Q422,26 486,60" stroke="#dc2626" strokeWidth="2.2" fill="none" />
                <polygon points="484,54 491,62 481,62" fill="#dc2626" />
                <text x="422" y="42" textAnchor="middle" fontSize="10" fill="#dc2626" fontWeight="700">वायु / जल / कीट / पक्षी</text>
                <text x="422" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">पर-परागण (दो भिन्न पादपों के पुष्प)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1"
            className="sub-heading print-heading"
          >
            (2) निषेचन (Fertilisation / Syngamy) एवं अनिषेक जनन
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            नर युग्मक (n) तथा मादा युग्मक (n) का संलयन होकर द्विगुणित <b>युग्मनज (Zygote, 2n)</b> बनना <b>निषेचन</b> कहलाता है।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="overflow-x-auto my-2">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>बाह्य निषेचन (External Fertilisation)</th>
                    <th>अन्तः निषेचन (Internal Fertilisation)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>मादा शरीर के बाहर (जल माध्यम में) होता है।</td>
                    <td>मादा शरीर के भीतर होता है।</td>
                  </tr>
                  <tr>
                    <td>युग्मक बड़ी संख्या में बनते हैं; संतान परभक्षियों से असुरक्षित।</td>
                    <td>कम अण्डाणु बनते हैं; भ्रूण सुरक्षित रहता है।</td>
                  </tr>
                  <tr>
                    <td>उदा.: मेंढक (उभयचर), अधिकांश शैवाल, अस्थिल मछलियाँ।</td>
                    <td>उदा.: मनुष्य, पक्षी, सरीसृप, स्तनधारी, उच्च पादप।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeFacts && (
            <div
              data-pdf-block
              data-pdf-gap="2"
              className="box-vvi print-avoid-break"
            >
              <span className="box-title">🔥 VVI बोर्ड प्रश्न (2 अंक): अनिषेक जनन (Parthenogenesis) क्या है?</span>
              जब मादा युग्मक <b>बिना निषेचन</b> के ही विकसित होकर नए जीव का निर्माण करता है, तो इसे <b>अनिषेक जनन (Parthenogenesis)</b> कहते हैं।
              <br />
              <b>उदाहरण:</b> मधुमक्खी (नर ड्रोन), रोटीफर्स (Rotifers), कुछ छिपकलियाँ, टर्की पक्षी (Turkey bird) तथा पौधों में <i>Actinidia alpina</i>।
            </div>
         )}

          <h3
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1"
            className="sub-heading print-heading"
          >
            (3) निषेचन पश्च घटनाएँ (Post-fertilisation Events)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>युग्मनज (Zygote, 2n):</b> एकल द्विगुणित कोशिका जो एक पीढ़ी से दूसरी पीढ़ी के बीच की महत्वपूर्ण कड़ी है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>भ्रूणोद्भव (Embryogenesis):</b> (1) <b>कोशिका विभाजन / विदलन (Mitotic Cleavage)</b> — 1 → 2 → 4 → 8 → 16 → ... → 1024; (2) <b>कोशिका विभेदीकरण (Cell Differentiation)</b> — विशेष ऊतक व अंग निर्माण।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 1.7: भ्रूण विदलन (Cleavage) एवं कैल्सियम कार्बोनेट (CaCO₃) कवच युक्त अण्डा">
              <svg className="bio-svg" viewBox="0 0 620 155" xmlns="http://www.w3.org/2000/svg">
                <rect width="620" height="155" fill="#f8fafc" rx="6" />
                <text x="310" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e3a8a">युग्मनज विदलन (Cleavage) एवं अण्डप्रजक अण्डे (CaCO₃ कवच) की संरचना</text>
                <circle cx="48" cy="78" r="18" fill="#fca5a5" stroke="#991b1b" strokeWidth="2" />
                <text x="48" y="82" textAnchor="middle" fontSize="10" fontWeight="700">2n (1)</text>
                <text x="76" y="82" fontSize="15" fill="#dc2626">→</text>
                <circle cx="112" cy="78" r="18" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
                <line x1="112" y1="60" x2="112" y2="96" stroke="#9a3412" strokeWidth="1.5" />
                <text x="112" y="112" textAnchor="middle" fontSize="10">2-कोशिका</text>
                <text x="140" y="82" fontSize="15" fill="#dc2626">→</text>
                <circle cx="176" cy="78" r="18" fill="#fde68a" stroke="#854d0e" strokeWidth="2" />
                <line x1="176" y1="60" x2="176" y2="96" stroke="#854d0e" strokeWidth="1.5" />
                <line x1="158" y1="78" x2="194" y2="78" stroke="#854d0e" strokeWidth="1.5" />
                <text x="176" y="112" textAnchor="middle" fontSize="10">4-कोशिका</text>
                <text x="204" y="82" fontSize="15" fill="#dc2626">→</text>
                <circle cx="242" cy="78" r="20" fill="#bbf7d0" stroke="#166534" strokeWidth="2" />
                <circle cx="235" cy="72" r="5" fill="#4ade80" stroke="#166534" />
                <circle cx="249" cy="72" r="5" fill="#4ade80" stroke="#166534" />
                <circle cx="235" cy="84" r="5" fill="#4ade80" stroke="#166534" />
                <circle cx="249" cy="84" r="5" fill="#4ade80" stroke="#166534" />
                <text x="242" y="112" textAnchor="middle" fontSize="10">भ्रूण (8→16→1024)</text>
                <text x="145" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">समसूत्री विदलन (Cleavage)</text>
                <line x1="305" y1="30" x2="305" y2="145" stroke="#cbd5e1" strokeDasharray="4,3" />
                <ellipse cx="425" cy="86" rx="68" ry="44" fill="#fffbeb" stroke="#78350f" strokeWidth="2.5" />
                <path d="M366,68 Q380,86 366,104" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
                <circle cx="430" cy="86" r="22" fill="#facc15" stroke="#ca8a04" strokeWidth="1.8" />
                <circle cx="422" cy="78" r="4" fill="#dc2626" />
                <line x1="470" y1="54" x2="518" y2="42" stroke="#334155" /><text x="522" y="45" fontSize="10.5" fontWeight="700">CaCO₃ कवच</text>
                <line x1="468" y1="74" x2="518" y2="70" stroke="#334155" /><text x="522" y="73" fontSize="10.5">एल्ब्यूमिन (जल+प्रोटीन)</text>
                <line x1="448" y1="90" x2="518" y2="96" stroke="#334155" /><text x="522" y="99" fontSize="10.5">योक / पीतक (Yolk)</text>
                <line x1="368" y1="86" x2="332" y2="118" stroke="#334155" /><text x="315" y="132" fontSize="10">वायुकोष (Air cell)</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeDefinitionsAndTable && (
            <>
              <div className="box-vvi my-2">
                <div
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1"
                  className="box-title"
                >
                  🔥 VVI बोर्ड अंतर (2/5 अंक): अण्डप्रजक (Oviparous) बनाम सजीव प्रजक (Viviparous)
                </div>
                <div className="overflow-x-auto">
                  <table className="bio-table" data-pdf-table="true">
                    <thead>
                      <tr>
                        <th>अण्डप्रजक जन्तु (Oviparous)</th>
                        <th>सजीव प्रजक जन्तु (Viviparous)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>निषेचित या अनिषेचित <b>अण्डे</b> देते हैं (मादा शरीर के बाहर विकास)।</td>
                        <td>मादा शरीर के भीतर भ्रूण विकसित होकर <b>प्रसव (Parturition)</b> से शिशु जन्म।</td>
                      </tr>
                      <tr>
                        <td>अण्डों पर <b>CaCO<sub>3</sub></b> का कवच होता है; <b>उष्मायन अवधि</b> के बाद स्फुटन (Hatching)।</td>
                        <td>उचित देखभाल व संरक्षण के कारण जीवित रहने की संभावना <b>अधिक</b>।</td>
                      </tr>
                      <tr>
                        <td>उदा.: सरीसृप (छिपकली, साँप), पक्षी, मुर्गी।</td>
                        <td>उदा.: मनुष्य, कुत्ता, गाय, अधिकांश स्तनधारी।</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="box-vvi my-2">
                <div
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1"
                  className="box-title"
                >
                  🔥 VVI बोर्ड अंतर (2 अंक): मासिक चक्र (Menstrual Cycle) बनाम मदचक्र (Oestrus Cycle)
                </div>
                <div className="overflow-x-auto">
                  <table className="bio-table" data-pdf-table="true">
                    <thead>
                      <tr>
                        <th>मासिक / ऋतुस्राव चक्र (Menstrual Cycle)</th>
                        <th>मदचक्र (Oestrus Cycle)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><b>प्राइमेट्स स्तनधारियों</b> (मानव, बन्दर, एप) में पाया जाता है।</td>
                        <td><b>नॉन-प्राइमेट्स स्तनधारियों</b> (गाय, भेड़, चूहा, हिरण, कुत्ता, बाघ) में।</td>
                      </tr>
                      <tr>
                        <td>चक्र के अंत में रक्तस्राव होता है (मानव में ~28 दिन)।</td>
                        <td>रक्तस्राव नहीं होता; निश्चित ऋतु में जनन (गाय में ~21 दिन)।</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="box-ncert my-2">
                <div
                  data-pdf-block
                  data-pdf-keep-with-next="true"
                  data-pdf-gap="1"
                  className="box-title"
                >
                  ⭐ पुष्पीय पादपों में निषेचन पश्च परिवर्तन (VVI Objective Table)
                </div>
                <div className="overflow-x-auto">
                  <table className="bio-table" data-pdf-table="true">
                    <thead>
                      <tr>
                        <th>निषेचन पूर्व संरचना</th>
                        <th>निषेचन पश्च रूपांतरित संरचना</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="font-bold">युग्मनज (Zygote, 2n)</td>
                        <td><b>भ्रूण (Embryo)</b></td>
                      </tr>
                      <tr>
                        <td className="font-bold">बीजाण्ड (Ovule)</td>
                        <td><b>बीज (Seed)</b></td>
                      </tr>
                      <tr>
                        <td className="font-bold">अण्डाशय (Ovary)</td>
                        <td><b>फल (Fruit)</b></td>
                      </tr>
                      <tr>
                        <td className="font-bold">अण्डाशय भित्ति (Ovary Wall)</td>
                        <td><b>फलभित्ति (Pericarp)</b> — बीज की रक्षा करती है</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
         )}
        </section>
     )}
    </>
 );
};
