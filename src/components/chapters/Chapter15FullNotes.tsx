import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface Chapter15FullNotesProps {
  options: PrintOptions;
}

export const Chapter15FullNotes: React.FC<Chapter15FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* ==================== TOPIC 1: जैव विविधता परिचय एवं 3 स्तर ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जैव विविधता (Biodiversity) — परिचय, वैज्ञानिक एवं 3 प्रकार (स्तर)
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
                <span className="box-title">
                  ⭐ जैव विविधता क्या है? (प्रमुख वैज्ञानिक — 1-Mark Sure-Shot)
                </span>
                • <b>परिभाषा:</b> पृथ्वी पर पाए जाने वाले विभिन्न जीव जातियों (पादप, जंतु एवं सूक्ष्मजीव), उनके जीनों तथा उनके पारितंत्रों की विशाल विविधता को <b>जैव विविधता (Biodiversity)</b> कहते हैं।
                <br />
                • <b>शब्द का सर्वप्रथम प्रयोग:</b> <b>वॉल्टर जी. रोजन (Walter G. Rosen, 1985)</b>।
                <br />
                • <b>जैव विविधता को लोकप्रिय बनाने वाले / जनक:</b> समाजजीवविज्ञानी <b>एडवर्ड विल्सन (Edward Wilson)</b>।
              </div>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                जैव विविधता के तीन प्रमुख प्रकार / स्तर (Levels of Biodiversity — VVI 2/5 Marks)
              </h3>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>1. आनुवंशिक विविधता (Genetic Diversity):</b> एक ही जाति (Single Species) के जीवों के जीन स्तर पर पाई जाने वाली विविधता।
                  <br />• <b>उदाहरण 1 (सर्पगंधा):</b> हिमालय की विभिन्न पर्वत शृंखलाओं में उगने वाले औषधीय पौधे <b>सर्पगंधा (<i>Rauwolfia vomitoria</i>)</b> की अलग-अलग किस्मों में सक्रिय रसायन <b>रिसर्पीन (Reserpine)</b> की सांद्रता व क्षमता भिन्न होती है (उच्च रक्तचाप की दवा में उपयोगी)।
                  <br />• <b>उदाहरण 2 (धान व आम):</b> भारत में <b>चावल (धान) की 50,000 से अधिक</b> आनुवंशिकतः भिन्न किस्में तथा <b>आम की 1,000 से अधिक</b> किस्में/जातियाँ पाई जाती हैं।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>2. जातीय विविधता (Species Diversity):</b> किसी भौगोलिक क्षेत्र में पाई जाने वाली विभिन्न जातियों की संख्या व विविधता।
                  <br />• <b>उदाहरण:</b> भारत के <b>पश्चिमी घाट (Western Ghats)</b> में उभयचरों (Amphibians) की जाति विविधता <b>पूर्वी घाट (Eastern Ghats)</b> की तुलना में बहुत अधिक है।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>3. समुदाय एवं पारिस्थितिकीय विविधता (Ecological Diversity):</b> पारितंत्र (Ecosystem) के स्तर पर पाई जाने वाली विविधता।
                  <br />• <b>उदाहरण:</b> भारत में रेगिस्तान, वर्षा वन, मैंग्रोव वन, पतझड़ वन, प्रवाल भित्ति (Coral reefs), आर्द्रभूमि व अल्पाइन घास के मैदानों की विविधता नॉर्वे जैसे देश से कहीं अधिक है।
                </li>
              </ul>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 2: पृथ्वी, भारत व अमेजन में जाति विविधता ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. पृथ्वी, भारत एवं अमेजन वर्षावन में जाति विविधता (आँकड़े व सारणियाँ)
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
                <span className="box-title">
                  📊 वैश्विक एवं भारतीय जैव विविधता के प्रमुख आँकड़े
                </span>
                • वैज्ञानिकों द्वारा प्रतिवर्ष लगभग <b>15,000 नई जातियाँ</b> खोजी जा रही हैं।
                <br />
                • <b>IUCN (2004)</b> के अनुसार पृथ्वी पर अब तक वर्णित पादप व जंतु जातियों की कुल संख्या <b>1.5 मिलियन (15 लाख) से कुछ अधिक</b> है। <b>रॉबर्ट मे (Robert May)</b> का अधिक संतुलित वैश्विक अनुमान लगभग <b>7 मिलियन (70 लाख)</b> जातियों का है।
                <br />
                • कुल आकलित जातियों में <b>70% से अधिक जंतु</b> तथा <b>22% से अधिक पादप</b> (शैवाल, कवक, ब्रायोफाइट, अनावृतबीजी, आवृतबीजी) व शेष ~8% अन्य जीव हैं। कुल जंतुओं में <b>70% से अधिक केवल कीट (Insects)</b> हैं (अर्थात् हर 10 जंतुओं में से 7 कीट हैं!)।
                <br />
                • <b>भारत में जैव विविधता:</b> भारत के पास विश्व के कुल भूमि क्षेत्र का केवल <b>2.4%</b> भाग है, किंतु इसकी वैश्विक जाति विविधता में हिस्सेदारी <b>8.1%</b> है! इसीलिए भारत विश्व के <b>12 महा-विविधता (Mega-diversity)</b> वाले देशों में शामिल है।
                <br />
                • भारत में लगभग <b>45,000 पादप</b> व <b>90,000 जंतु</b> जातियाँ ज्ञात हैं। <b>रॉबर्ट मे</b> के आकलन के अनुसार भारत में अभी <b>1,00,000 से अधिक पादप</b> तथा <b>3,00,000 से अधिक जंतु</b> जातियों की खोज होना बाकी है।
              </div>
            </>
         )}

          {options.includeTables && (
            <>
              <div className="my-2 table-wrapper-block" data-pdf-block data-pdf-table="true">
                <div className="text-[0.92em] font-bold text-[#1e3a8a] mb-1">
                  सारणी 15.1: विश्व में अब तक पहचानी गई प्रमुख जीव जातियों की अनुमानित संख्या
                </div>
                <table className="bio-table">
                  <thead>
                    <tr>
                      <th style={{ width: '27%' }}>जीव समूह</th>
                      <th style={{ width: '23%' }}>अनुमानित संख्या</th>
                      <th style={{ width: '27%' }}>जीव समूह</th>
                      <th style={{ width: '23%' }}>अनुमानित संख्या</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><b>उच्च पादप (Higher Plants)</b></td>
                      <td>2,70,000</td>
                      <td><b>कीट (Insects — सर्वाधिक)</b></td>
                      <td><b>10,25,000</b></td>
                    </tr>
                    <tr>
                      <td><b>कशेरुकी (कुल)</b> — मछलियाँ</td>
                      <td><b>53,239</b> (26,959)</td>
                      <td><b>मोलस्का (Mollusca)</b></td>
                      <td>70,000</td>
                    </tr>
                    <tr>
                      <td>पक्षी / सरीसृप</td>
                      <td>9,700 / 7,150</td>
                      <td><b>क्रस्टेशियन (Crustaceans)</b></td>
                      <td>43,000</td>
                    </tr>
                    <tr>
                      <td>उभयचर / स्तनधारी</td>
                      <td>4,780 / 4,650</td>
                      <td><b>प्रोटोजोआ / कृमि</b></td>
                      <td>40,000 / 25,000</td>
                    </tr>
                    <tr>
                      <td><b>कवक (Fungi)</b></td>
                      <td>72,000</td>
                      <td><b>शैवाल (Algae)</b></td>
                      <td>40,000</td>
                    </tr>
                    <tr>
                      <td><b>जीवाणु (नीलहरित शैवाल सहित)</b></td>
                      <td>40,000</td>
                      <td><b>विषाणु / अन्य अकशेरुकी</b></td>
                      <td>1,550 / 1,10,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="my-2 table-wrapper-block" data-pdf-block data-pdf-table="true">
                <div className="text-[0.92em] font-bold text-[#065f46] mb-1">
                  सारणी 15.2: दक्षिण अमेरिका के अमेजन उष्णकटिबंधीय वर्षावन (पृथ्वी के फेफड़े — 20% O₂) की जैव विविधता
                </div>
                <table className="bio-table">
                  <thead>
                    <tr>
                      <th>पादप</th>
                      <th>मछलियाँ</th>
                      <th>पक्षी</th>
                      <th>स्तनधारी</th>
                      <th>उभयचर</th>
                      <th>सरीसृप</th>
                      <th>अकशेरुकी</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-semibold">
                      <td>40,000+</td>
                      <td>3,000</td>
                      <td>1,300</td>
                      <td>427</td>
                      <td>427</td>
                      <td>378</td>
                      <td>1,25,000+</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-[10px] text-slate-700 mt-1">
                  <b>विशेष:</b> वैज्ञानिकों का अनुमान है कि अमेजन वर्षावन में अभी भी लगभग <b>20 लाख (2 Million) कीट जातियों</b> की खोज व नामकरण बाकी है।
                </p>
              </div>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-15-diagram-1"
              caption="चित्र 15.1: पृथ्वी पर अकशेरुकी, कशेरुकी एवं पादप जातियों का अनुपातिक वितरण (कीट व मछलियाँ सर्वाधिक)"
            >
              <svg viewBox="0 0 680 195" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="195" fill="#ffffff" />
                <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                  पृथ्वी की प्रमुख जातियों का अनुपातिक वितरण (NCERT Pie-Chart सारांश)
                </text>

                {/* Pie 1: Invertebrates */}
                <g transform="translate(115, 108)">
                  <circle r="58" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                  <path d="M 0,0 L 0,-58 A 58,58 0 1,1 -55,-18 Z" fill="#fde047" stroke="#a16207" strokeWidth="1.2" />
                  <path d="M 0,0 L -55,-18 A 58,58 0 0,1 -35,-46 Z" fill="#fdba74" stroke="#c2410c" strokeWidth="1.2" />
                  <path d="M 0,0 L -35,-46 A 58,58 0 0,1 -16,-55 Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.2" />
                  <path d="M 0,0 L -16,-55 A 58,58 0 0,1 0,-58 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />
                  <text x="16" y="14" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#713f12">कीट (&gt;70%)</text>
                  <text x="-30" y="-22" textAnchor="middle" fontSize="8.5" fill="#7c2d12">मोलस्का</text>
                  <text x="0" y="76" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">(A) अकशेरुकी</text>
                </g>

                {/* Pie 2: Vertebrates */}
                <g transform="translate(340, 108)">
                  <circle r="58" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="1.5" />
                  <path d="M 0,0 L 0,-58 A 58,58 0 0,1 0,58 Z" fill="#60a5fa" stroke="#1e40af" strokeWidth="1.2" />
                  <path d="M 0,0 L 0,58 A 58,58 0 0,1 -52,25 Z" fill="#86efac" stroke="#15803d" strokeWidth="1.2" />
                  <path d="M 0,0 L -52,25 A 58,58 0 0,1 -54,-20 Z" fill="#fcd34d" stroke="#b45309" strokeWidth="1.2" />
                  <path d="M 0,0 L -54,-20 A 58,58 0 0,1 -30,-50 Z" fill="#f9a8d4" stroke="#be185d" strokeWidth="1.2" />
                  <path d="M 0,0 L -30,-50 A 58,58 0 0,1 0,-58 Z" fill="#c4b5fd" stroke="#6d28d9" strokeWidth="1.2" />
                  <text x="28" y="4" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e3a8a">मछलियाँ</text>
                  <text x="28" y="16" textAnchor="middle" fontSize="8.8" fill="#1e3a8a">(~50%)</text>
                  <text x="-26" y="34" textAnchor="middle" fontSize="8.5" fill="#14532d">पक्षी</text>
                  <text x="-36" y="3" textAnchor="middle" fontSize="8.5" fill="#78350f">सरीसृप</text>
                  <text x="-26" y="-26" textAnchor="middle" fontSize="8" fill="#831843">उभयचर</text>
                  <text x="-10" y="-42" textAnchor="middle" fontSize="7.8" fill="#4c1d95">स्तनी</text>
                  <text x="0" y="76" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">(B) कशेरुकी</text>
                </g>

                {/* Pie 3: Plants */}
                <g transform="translate(565, 108)">
                  <circle r="58" fill="#dcfce7" stroke="#15803d" strokeWidth="1.5" />
                  <path d="M 0,0 L 0,-58 A 58,58 0 0,1 26,52 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
                  <path d="M 0,0 L 26,52 A 58,58 0 0,1 -54,22 Z" fill="#a78bfa" stroke="#5b21b6" strokeWidth="1.2" />
                  <path d="M 0,0 L -54,22 A 58,58 0 0,1 -42,-40 Z" fill="#67e8f9" stroke="#0e7490" strokeWidth="1.2" />
                  <path d="M 0,0 L -42,-40 A 58,58 0 0,1 0,-58 Z" fill="#fde68a" stroke="#b45309" strokeWidth="1.2" />
                  <text x="24" y="-4" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#14532d">आवृतबीजी</text>
                  <text x="-10" y="36" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#3b0764">कवक</text>
                  <text x="-35" y="-5" textAnchor="middle" fontSize="8.5" fill="#164e63">शैवाल</text>
                  <text x="-14" y="-36" textAnchor="middle" fontSize="8" fill="#78350f">मॉस/फर्न</text>
                  <text x="0" y="76" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1e293b">(C) पादप समूह</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 3: जैव विविधता के प्रतिरूप व पारितंत्र में महत्व ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. जैव विविधता के प्रतिरूप (Patterns) एवं पारितंत्र में महत्व
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                (A) अक्षांशीय प्रवणता (Latitudinal Gradient)
              </h3>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  भूमध्य रेखा (Equator) से ध्रुवों (Poles) की ओर जाने पर जाति विविधता <b>घटती</b> जाती है। <b>उष्णकटिबंधीय क्षेत्र (23.5° उत्तर से 23.5° दक्षिण)</b> में सर्वाधिक जाति विविधता मिलती है।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>उष्णकटिबंध (Tropics) में अधिक विविधता के 3 मुख्य कारण (VVI 2/5 Marks):</b>
                  <br />(1) <b>अधिक उत्पादकता:</b> यहाँ सूर्य का प्रकाश (सौर ऊर्जा) अधिक मिलता है ➔ प्रकाश संश्लेषण व उत्पादकता अधिक होती है।
                  <br />(2) <b>स्थिर पर्यावरण:</b> यहाँ का मौसम कम परिवर्तनशील व अधिक पूर्वानुमेय होता है ➔ जीव आसानी से अनुकूलित होते हैं व निकेत विशिष्टीकरण (Niche specialization) बढ़ता है।
                  <br />(3) <b>कोई बड़ी प्राकृतिक विपत्ति नहीं:</b> शीतोष्ण क्षेत्रों के विपरीत यहाँ अतीत में बार-बार हिम-आच्छादन (Glaciation) नहीं हुआ ➔ जाति उद्भवन (Speciation) के लिए लंबा अबाधित समय मिला।
                </li>
              </ul>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                (B) जातीय-क्षेत्र संबंध (Species-Area Relationship — अलेक्जेंडर वॉन हम्बोल्ट)
              </h3>
              <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
                • जर्मन प्रकृतिविद <b>अलेक्जेंडर वॉन हम्बोल्ट (Alexander von Humboldt)</b> ने दक्षिण अमेरिका के जंगलों में पाया कि अन्वेषण क्षेत्र बढ़ाने पर जातीय समृद्धि एक सीमा तक बढ़ती है और <b>आयताकार अतिपरवलय (Rectangular Hyperbola)</b> वक्र बनाती है।
                <br />• <b>समीकरण:</b> <b>S = C A<sup>Z</sup></b> &nbsp;|&nbsp; <b>लघुगणकीय (सीधी रेखा) रूप:</b> <b>log S = log C + Z log A</b>
                <br />(जहाँ S = जातीय समृद्धि, A = क्षेत्रफल, Z = रेखीय ढाल / Regression coefficient, C = Y-अन्तःखण्ड)
                <br />• <b>Z का मान (1-Mark VVI):</b> छोटे क्षेत्रों हेतु <b>0.1 से 0.2</b>; संपूर्ण महाद्वीप जैसे विशाल क्षेत्रों हेतु <b>0.6 से 1.2</b> (उष्णकटिबंधीय फलाहारी पक्षियों व स्तनधारियों हेतु <b>1.15</b>)।
              </div>

              {options.includeDiagram && (
                <OfflineDiagramSlot
                  id="chapter-15-diagram-2"
                  caption="चित्र 15.2: अलेक्जेंडर वॉन हम्बोल्ट का जातीय-क्षेत्र संबंध (S = CAᶻ अतिपरवलय व log S = log C + Z log A सीधी रेखा)"
                >
                  <svg viewBox="0 0 680 205" className="w-full h-auto bg-white">
                    <rect x="0" y="0" width="680" height="205" fill="#ffffff" />
                    <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                      जातीय-क्षेत्र संबंध (Species-Area Relationship) एवं रिवेट पॉपर परिकल्पना
                    </text>

                    {/* Left: Species-Area Graph */}
                    <g transform="translate(26, 28)">
                      <line x1="42" y1="145" x2="295" y2="145" stroke="#0f172a" strokeWidth="1.8" />
                      <line x1="42" y1="145" x2="42" y2="12" stroke="#0f172a" strokeWidth="1.8" />
                      <text x="168" y="164" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">क्षेत्रफल (Area — A) ➔</text>
                      <text x="14" y="80" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a" transform="rotate(-90 14 80)">जातीय समृद्धि (S)</text>

                      {/* Hyperbola S = CA^Z */}
                      <path d="M 42,145 Q 72,56 280,32" fill="none" stroke="#dc2626" strokeWidth="2.4" />
                      <text x="172" y="30" fontSize="10" fontWeight="bold" fill="#b91c1c">S = C Aᶻ (अतिपरवलय)</text>

                      {/* Log-log line */}
                      <line x1="42" y1="145" x2="265" y2="62" stroke="#2563eb" strokeWidth="2.2" strokeDasharray="5,3" />
                      <text x="135" y="120" fontSize="9.8" fontWeight="bold" fill="#1d4ed8">log S = log C + Z log A</text>
                      <text x="135" y="133" fontSize="9" fill="#334155">Z = 0.1–0.2 (छोटा), 0.6–1.2 (महाद्वीप)</text>
                    </g>

                    <line x1="348" y1="30" x2="348" y2="190" stroke="#cbd5e1" strokeDasharray="4,3" />

                    {/* Right: Rivet Popper Analogy */}
                    <g transform="translate(366, 32)">
                      <rect x="8" y="8" width="286" height="148" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="1.3" />
                      <text x="151" y="29" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
                        पॉल एहरलिच की रिवेट पॉपर परिकल्पना
                      </text>
                      <rect x="24" y="42" width="115" height="36" rx="6" fill="#dbeafe" stroke="#1d4ed8" />
                      <text x="81" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e3a8a">हवाई जहाज</text>
                      <text x="81" y="71" textAnchor="middle" fontSize="9.2" fill="#1d4ed8">= पारितंत्र (Ecosystem)</text>

                      <rect x="160" y="42" width="118" height="36" rx="6" fill="#fef3c7" stroke="#b45309" />
                      <text x="219" y="58" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#78350f">कीलक (Rivets)</text>
                      <text x="219" y="71" textAnchor="middle" fontSize="9.2" fill="#92400e">= जीव जातियाँ (Species)</text>

                      <rect x="24" y="92" width="254" height="52" rx="6" fill="#fee2e2" stroke="#dc2626" />
                      <text x="151" y="110" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#991b1b">
                        पंखों के मुख्य कीलक = मुख्य जातियाँ (Keystone Species)
                      </text>
                      <text x="151" y="125" textAnchor="middle" fontSize="9.2" fill="#7f1d1d">
                        इन्हें हटाने से जहाज (पारितंत्र) की सुरक्षा तुरंत खतरे में!
                      </text>
                      <text x="151" y="138" textAnchor="middle" fontSize="9" fill="#475569">
                        (डेविड टिलमैन: अधिक जातियाँ ➔ अधिक स्थिरता व उत्पादकता)
                      </text>
                    </g>
                  </svg>
                </OfflineDiagramSlot>
             )}

              <div data-pdf-block data-pdf-gap="1.5" className="box-ncert print-avoid-break">
                <span className="box-title">पारितंत्र में जातीय विविधता का महत्व</span>
                • <b>डेविड टिलमैन (David Tilman) के प्रयोग:</b> जिन भूखंडों में अधिक जातियाँ थीं, उनमें वर्ष-दर-वर्ष कुल जैवभार में कम परिवर्तन हुआ (अधिक <b>स्थिरता</b>) और <b>उत्पादकता</b> भी अधिक रही।
                <br />• <b>रिवेट पॉपर परिकल्पना (Rivet Popper Hypothesis — पॉल एहरलिच):</b> पारितंत्र एक <b>हवाई जहाज</b> है और जातियाँ उसे जोड़ने वाले <b>कीलक (Rivets)</b> हैं। यदि यात्री एक-एक कीलक निकालें तो शुरू में उड़ान पर असर नहीं दिखता, पर यदि <b>पंखों के कीलक (Keystone Species)</b> हट जाएँ तो पूरा पारितंत्र ध्वस्त हो सकता है!
              </div>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 4: जैव विविधता की क्षति एवं संरक्षण ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. जैव विविधता की क्षति, संरक्षण विधियाँ, रेड डाटा बुक व प्रमुख दिवस
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
                <span className="box-title">
                  ⚠️ जैव विविधता की क्षति (Biodiversity Loss) — IUCN रेड लिस्ट (2004)
                </span>
                • पिछले <b>500 वर्षों में 784 जातियाँ विलुप्त</b> हो चुकी हैं = <b>338 कशेरुकी + 359 अकशेरुकी + 87 पादप</b>।
                <br />• <b>हाल में विलुप्त प्रमुख जातियाँ:</b> <b>मॉरीशस का डोडो (Dodo)</b>, <b>ऑस्ट्रेलिया का थाइलेसिन (भेड़िया)</b>, <b>अफ्रीका का क्वैगा (जेब्रा)</b>, रूस की <b>स्टेलर समुद्री गाय</b> तथा बाघ की 3 उपजातियाँ (<b>बाली, जावन, कैस्पियन</b>)।
                <br />• पिछले <b>20 वर्षों में 27 जातियाँ</b> विलुप्त हुई हैं। वर्तमान में विश्व की <b>15,500 से अधिक जातियों</b> पर विलोपन का खतरा है — <b>32% उभयचर</b>, <b>23% स्तनधारी</b>, <b>12% पक्षी</b> तथा <b>31% अनावृतबीजी (Gymnosperms)</b>।
                <br />• <b>क्षति के 5 मुख्य कारण (दुष्ट चौकड़ी / Evil Quartet + प्रदूषण):</b> (1) <b>आवासों की क्षति एवं विखंडन</b> (सबसे मुख्य कारण — जैसे अमेजन वर्षावन की कटाई), (2) <b>अत्यधिक दोहन (Over-exploitation)</b>, (3) <b>विदेशी जातियों का आक्रमण</b> (नील पर्च मछली, गाजर घास/पार्थेनियम, जलकुंभी, अफ्रीकन कैटफिश), (4) <b>सहविलुपन (Co-extinction)</b>, (5) <b>प्रदूषण</b>।
              </div>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                जैव विविधता संरक्षण के उद्देश्य, 3 कारण एवं 2 विधियाँ (In-situ बनाम Ex-situ)
              </h3>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>संरक्षण के 4 उद्देश्य:</b> (1) संकटग्रस्त व दुर्लभ जातियों की रक्षा, (2) जैविक व अजैविक घटकों में संतुलन, (3) संपूर्ण <b>जीन पूल (Gene Pool)</b> का संरक्षण, (4) प्राकृतिक संतुलन बनाए रखना।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>हमें जैव विविधता क्यों बचानी चाहिए? (3 तर्क):</b> (1) <b>संकीर्णतः उपयोगी</b> (भोजन, लकड़ी, औषधियाँ — 25% दवाएँ पादपों से), (2) <b>व्यापक रूप से उपयोगी</b> (अमेजन द्वारा पृथ्वी की 20% O₂, परागण, सौंदर्य), (3) <b>नैतिक तर्क</b> (हर जीव का पृथ्वी पर जीने का अधिकार)।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>प्रमुख राष्ट्रीय उद्यान तथ्य (1-Mark VVI):</b> विश्व का प्रथम राष्ट्रीय उद्यान = <b>येलोस्टोन राष्ट्रीय उद्यान (Yellowstone National Park, 1872, USA)</b>। भारत का प्रथम राष्ट्रीय उद्यान = <b>जिम कॉर्बेट राष्ट्रीय उद्यान (उत्तराखंड, 1936)</b>।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>रेड डाटा पुस्तक (Red Data Book):</b> यह <b>IUCN</b> द्वारा प्रकाशित पुस्तक है जिसमें संकटग्रस्त व विलुप्तप्राय जीवों का रिकॉर्ड रहता है। भारत में <b>जूलॉजिकल सर्वे ऑफ इंडिया (ZSI)</b> जंतुओं का तथा <b>बॉटनिकल सर्वे ऑफ इंडिया (BSI)</b> पादपों का सर्वेक्षण कर संकटग्रस्त जातियों को दर्शाता है।
                  <br />• <b>अंतर्राष्ट्रीय सम्मेलन:</b> <b>पृथ्वी सम्मेलन (Earth Summit — 1992, रियो डी जनेरियो)</b> व <b>विश्व शिखर सम्मेलन (2002, जोहान्सबर्ग)</b>।
                </li>
              </ul>
            </>
         )}

          {options.includeTables && (
            <div className="my-2 table-wrapper-block" data-pdf-block data-pdf-table="true">
              <table className="bio-table">
                <thead>
                  <tr>
                    <th style={{ width: '50%' }}>स्वस्थाने संरक्षण (In-situ Conservation)</th>
                    <th style={{ width: '50%' }}>बाह्यस्थाने संरक्षण (Ex-situ Conservation)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>जीवों को उनके <b>प्राकृतिक आवास के अंदर ही</b> सुरक्षित रखना (जैसे बाघ को बचाने हेतु पूरा जंगल बचाना)।</td>
                    <td>संकटग्रस्त जीवों को प्राकृतिक आवास से निकालकर <b>मानव-निर्मित सुरक्षित स्थान</b> में संरक्षित करना।</td>
                  </tr>
                  <tr>
                    <td><b>उदाहरण:</b> <b>राष्ट्रीय उद्यान</b> (केंद्र व राज्य नियंत्रण; शिकार, चराई व निजी स्वामित्व पूर्णतः वर्जित), <b>वन्यजीव अभयारण्य</b> (राज्य नियंत्रण; केवल वन्यजीव संरक्षण, सीमित चराई/लकड़ी अनुमति), <b>34 जैव विविधता हॉटस्पॉट</b> (भारत में 3: पश्चिमी घाट-श्रीलंका, इंडो-बर्मा, हिमालय), <b>14 जैवमंडल आरक्षित क्षेत्र</b>, <b>पवित्र उपवन</b>।</td>
                    <td><b>उदाहरण:</b> <b>वनस्पति उद्यान (Botanical Gardens)</b>, <b>प्राणी उद्यान / चिड़ियाघर (Zoos)</b>, <b>वन्यजीव सफारी पार्क</b>, <b>बीज बैंक</b>, ऊतक संवर्धन तथा <b>निम्नताप परिरक्षण (Cryopreservation — −196°C द्रव नाइट्रोजन में युग्मक/बीज संरक्षण)</b>।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-15-diagram-3"
              caption="चित्र 15.3: जैव विविधता संरक्षण की विधियाँ (In-situ बनाम Ex-situ) एवं 4 महत्वपूर्ण पर्यावरण दिवस"
            >
              <svg viewBox="0 0 680 188" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="188" fill="#ffffff" />
                <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                  जैव विविधता संरक्षण रणनीतियाँ एवं प्रमुख अंतर्राष्ट्रीय दिवस
                </text>

                {/* In-situ box */}
                <rect x="18" y="32" width="312" height="82" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
                <text x="174" y="50" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">
                  स्वस्थाने (In-situ) — प्राकृतिक आवास में
                </text>
                <text x="174" y="67" textAnchor="middle" fontSize="9.5" fill="#047857">• राष्ट्रीय उद्यान (जिम कॉर्बेट 1936, येलोस्टोन 1872)</text>
                <text x="174" y="82" textAnchor="middle" fontSize="9.5" fill="#047857">• वन्यजीव अभयारण्य • 14 जैवमंडल आरक्षित क्षेत्र</text>
                <text x="174" y="97" textAnchor="middle" fontSize="9.5" fill="#047857">• 34 हॉटस्पॉट (भारत में 3) • पवित्र उपवन</text>

                {/* Ex-situ box */}
                <rect x="350" y="32" width="312" height="82" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="506" y="50" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e40af">
                  बाह्यस्थाने (Ex-situ) — कृत्रिम सुरक्षित स्थान में
                </text>
                <text x="506" y="67" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">• वनस्पति उद्यान एवं प्राणी उद्यान (चिड़ियाघर)</text>
                <text x="506" y="82" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">• बीज बैंक एवं जीन बैंक • वन्यजीव सफारी पार्क</text>
                <text x="506" y="97" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">• क्रायोप्रिजर्वेशन (−196°C द्रव नाइट्रोजन)</text>

                {/* 4 Important Days strip */}
                <rect x="18" y="126" width="644" height="50" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.4" />
                <text x="340" y="144" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#854d0e">
                  परीक्षा हेतु 4 महत्वपूर्ण दिवस (1-Mark Quick Revision):
                </text>
                <text x="340" y="164" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#713f12">
                  21 मार्च: विश्व वानिकी दिवस  |  5 जून: विश्व पर्यावरण दिवस  |  3 अक्टूबर: विश्व प्राणी दिवस  |  3 दिसंबर: विश्व संरक्षण दिवस
                </text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
