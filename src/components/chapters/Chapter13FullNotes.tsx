import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface Chapter13FullNotesProps {
  options: PrintOptions;
}

export const Chapter13FullNotes: React.FC<Chapter13FullNotesProps> = ({ options }) => {
  return (
    <div className="chapter-notes-wrapper">
      {/* ==================== TOPIC 1: पारिस्थितिकी (ECOLOGY) परिचय व शाखाएँ ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            1. पारिस्थितिकी (Ecology) — परिचय, वैज्ञानिक व शाखाएँ
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>पारिस्थितिकी (Ecology):</strong> जीव (Organism) तथा उसके पर्यावरण (Environment — जैविक एवं अजैविक कारकों) के बीच होने वाले पारस्परिक संबंधों के अध्ययन को <strong>पारिस्थितिकी (Ecology)</strong> कहते हैं।
                </p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li><strong>शब्द व परिभाषा:</strong> सर्वप्रथम <strong>अर्न्स्ट हेकल (Ernst Haeckel)</strong> ने वर्ष <strong>1869</strong> में पारिस्थितिकी शब्द दिया और इसे परिभाषित किया।</li>
                  <li><strong>शब्द का प्रयोग / प्रारंभिक जनक:</strong> <strong>एच. रेटर (H. Reiter)</strong> को भी पारिस्थितिकी शब्द के शुरुआती प्रयोगकर्ता व जनक के रूप में जाना जाता है।</li>
                  <li><strong>भारतीय पारिस्थितिकी के जनक (Father of Indian Ecology):</strong> <strong>प्रोफेसर रामदेव मिश्रा (Prof. Ramdeo Misra)</strong> — बिहार बोर्ड का सबसे फेमस 1-Mark ऑब्जेक्टिव सवाल!</li>
                </ul>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                पारिस्थितिकी की दो प्रमुख शाखाएँ (Branches of Ecology)
              </h3>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li>
                  <strong>1. स्वपारिस्थितिकी (Autecology):</strong> इसमें किसी <strong>एक जीव</strong> या <strong>एक ही जाति (Single Species)</strong> तथा उसके वातावरण के बीच के संबंध का अध्ययन किया जाता है। इसकी आधारभूत इकाई <strong>जाति (Species)</strong> होती है।
                </li>
                <li>
                  <strong>2. समुदाय पारिस्थितिकी (Synecology):</strong> इसमें किसी क्षेत्र में रहने वाले <strong>विभिन्न जातियों के समुदाय (Community)</strong> और उनके पर्यावरण के पारस्परिक संबंधों का अध्ययन किया जाता है। इसकी इकाई <strong>समुदाय (Community)</strong> होती है।
                </li>
              </ul>

              <div className="box-flow print-avoid-break" data-pdf-block="true">
                <div className="font-bold text-indigo-800 mb-1">जैव व्यवस्था के प्रमुख स्तर (Levels of Ecological Organization):</div>
                <p className="font-semibold text-center text-[11px] bg-white/80 py-1 px-2 rounded border border-indigo-200">
                  जीव (Organism) ➔ समष्टि (Population) ➔ समुदाय (Community) ➔ पारितंत्र (Ecosystem) ➔ बायोम (Biome) ➔ जैव मंडल (Biosphere)
                </p>
              </div>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 2: जीव, अजैविक कारक एवं अनुकूलन ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            2. जीव (Organism), अजैविक कारक व अनुकूलन (Adaptations)
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p><strong>जीव (Organism) के मुख्य लक्षण:</strong></p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li>जीव पारिस्थितिकी की सबसे छोटी, <strong>आधारभूत व सुस्पष्ट इकाई (Basic Unit)</strong> है।</li>
                  <li>यह <strong>एककोशिकीय (Unicellular)</strong> या <strong>बहुकोशिकीय (Multicellular)</strong> हो सकता है।</li>
                  <li>प्रत्येक जीव का एक <strong>निश्चित जीवनकाल (Definite Life Span)</strong> होता है (जन्म से प्राकृतिक मृत्यु तक)।</li>
                  <li>जीव अपने वातावरण के अनुसार अपनी <strong>कार्यिकी (Physiology)</strong> को अनुकूलित (Adapt) करता है ताकि वह जीवित रह सके और जनन कर सके।</li>
                </ul>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                प्रमुख अजैविक कारक (Abiotic Factors) एवं जीवों की प्रतिक्रियाएँ
              </h3>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li><strong>4 मुख्य अजैविक कारक:</strong> (1) <strong>तापमान (Temperature)</strong> — सबसे महत्वपूर्ण पारिस्थितिक कारक (एंजाइम की क्रियाशीलता तय करता है; पृथुतापी/Eurythermal व तनुतापी/Stenothermal), (2) <strong>जल (Water)</strong> — जीवन का आधार (पृथुलवणी/Euryhaline व तनुलवणी/Stenohaline), (3) <strong>प्रकाश (Light)</strong> — प्रकाश संश्लेषण व दीप्तिकालिता हेतु आवश्यक, (4) <strong>मृदा (Soil)</strong> — pH, खनिज व जल धारण क्षमता वनस्पति तय करते हैं।</li>
                <li><strong>अजैविक तनाव के प्रति 4 प्रतिक्रियाएँ:</strong> (i) <strong>नियमन (Regulate):</strong> शरीर का ताप/परासरण स्थिर रखना (पक्षी, स्तनधारी — समस्थैतिकता/Homeostasis), (ii) <strong>संरूपण (Conform):</strong> 99% जंतु व लगभग सभी पौधे वातावरण के अनुसार बदलते हैं, (iii) <strong>प्रवास (Migrate):</strong> अस्थायी रूप से अनुकूल स्थान पर जाना (साइबेरियाई पक्षी ➔ केवलादेव राष्ट्रीय उद्यान, भरतपुर), (iv) <strong>निलंबन (Suspend):</strong> प्रतिकूल समय में निष्क्रियता — जैसे भालू में <strong>शीत निष्क्रियता (Hibernation)</strong>, घोंघे/मछली में <strong>ग्रीष्म निष्क्रियता (Aestivation)</strong>, और प्राणिप्लवकों में <strong>उपरति (Diapause)</strong>।</li>
              </ul>

              <div className="box-vvi print-avoid-break" data-pdf-block="true">
                <p><strong>बोर्ड VVI अनुकूलन (Adaptations) — सीधे 2 Marks में आते हैं:</strong></p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li><strong>नागफनी (Opuntia — मरुद्भिद पौधा):</strong> वाष्पोत्सर्जन रोकने हेतु पत्तियाँ <strong>काँटों</strong> में बदल जाती हैं, तना चपटा व हरा (पर्णाभ स्तंभ) होकर प्रकाश संश्लेषण करता है, मोटी <strong>क्यूटिकल</strong>, धँसे रंध्र व <strong>CAM मार्ग</strong> (रात में रंध्र खुलना) मिलता है।</li>
                  <li><strong>कंगारू चूहा (Kangaroo Rat):</strong> उत्तरी अमेरिका के मरुस्थल में बिना पानी पिए रहता है — आंतरिक <strong>वसा के ऑक्सीकरण</strong> से जल प्राप्त करता है व अत्यधिक सांद्र मूत्र त्यागता है।</li>
                  <li><strong>ऐलन का नियम (Allen&apos;s Rule):</strong> ठंडे प्रदेशों के स्तनधारियों के <strong>कान और पैर छोटे</strong> होते हैं ताकि शरीर से ऊष्मा की हानि (Heat loss) कम से कम हो।</li>
                  <li><strong>तुंगता बीमारी (Altitude Sickness):</strong> 3500 m से अधिक ऊँचाई (जैसे रोहतांग दर्रा) पर कम O₂ के कारण मिचली, थकान व हृदय स्पंदन बढ़ना। शरीर <strong>RBC का उत्पादन बढ़ाकर</strong>, हीमोग्लोबिन की बंधन क्षमता घटाकर व <strong>श्वसन दर बढ़ाकर</strong> अनुकूलन करता है।</li>
                </ul>
              </div>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 3: समष्टि (POPULATION) एवं इसके गुण ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            3. समष्टि (Population) — प्रकार, गुण व आयु पिरामिड
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>समष्टि (Population):</strong> किसी निश्चित भौगोलिक स्थान एवं निश्चित समय पर पाई जाने वाली <strong>एक ही जाति के जीवों के समूह</strong> को समष्टि कहते हैं (जैसे — एक तालाब के सभी कमल के पौधे या एक जंगल के सभी सागौन के पेड़)।
                </p>
                <p className="mt-1">
                  <strong>समष्टि के 2 प्रकार:</strong> (1) <strong>एकजातीय समष्टि (Monospecific Population):</strong> केवल एक ही जाति के जीवों का समूह। (2) <strong>बहुजातीय / मिश्रित समष्टि (Polyspecific Population):</strong> एक से अधिक जातियों के जीवों का एक साथ समूह (समुदाय स्तर)।
                </p>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                समष्टि के 4 प्रमुख गुण (Attributes of Population)
              </h3>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li>
                  <strong>1. जन्मदर (Birth Rate / Natality):</strong> किसी निर्धारित समय में किसी समष्टि में नए जीवों के जन्म लेने की दर को जन्मदर कहते हैं।
                  <br /><strong>सूत्र:</strong> <code>जन्मदर = नए जन्मों की संख्या / प्रारंभिक समष्टि संख्या (प्रति इकाई समय)</code>
                  <br /><strong>NCERT तालाब कमल उदाहरण (VVI):</strong> मान लीजिए पिछले वर्ष एक तालाब में <strong>20 कमल के पौधे</strong> थे। जनन द्वारा <strong>8 नए पौधे</strong> और बन गए, जिससे कुल संख्या <strong>28</strong> हो गई। तब जन्मदर = <strong>8 / 20 = 0.4 संतति प्रति कमल प्रति वर्ष</strong>।
                </li>
                <li>
                  <strong>2. मृत्युदर (Death Rate / Mortality):</strong> किसी निर्धारित समय में किसी समष्टि में मरने वाले जीवों की दर।
                  <br /><strong>सूत्र:</strong> <code>मृत्युदर = मृतकों की संख्या / प्रारंभिक समष्टि संख्या (प्रति इकाई समय)</code> (उदा. 40 फलमक्खियों में 4 मरीं ➔ 4/40 = 0.1 प्रति फलमक्खी प्रति सप्ताह)।
                </li>
                <li>
                  <strong>3. लिंग अनुपात (Sex Ratio):</strong> किसी समष्टि में नर तथा मादा जीवों के अनुपात को लिंग अनुपात कहते हैं। एक व्यष्टि (जीव) या तो नर होगा या मादा, किंतु समष्टि का लिंग अनुपात होता है। <strong>उदाहरण:</strong> यदि किसी समष्टि में <strong>60% मादा</strong> और <strong>40% नर</strong> हैं, तो <strong>नर : मादा = 40 : 60 = 4 : 6 (या 2 : 3)</strong>।
                </li>
                <li>
                  <strong>4. आयु संरचना एवं आयु पिरामिड (Age Structure &amp; Age Pyramids):</strong> किसी समष्टि में 3 आयु वर्ग होते हैं — (i) <strong>जनन-पूर्व (Pre-reproductive — बच्चे)</strong>, (ii) <strong>जनन योग्य (Reproductive — वयस्क)</strong>, तथा (iii) <strong>जनन-पश्च (Post-reproductive — वृद्ध)</strong>। इनके प्रतिशत वितरण को आलेख पर दर्शाने से <strong>आयु पिरामिड</strong> बनता है, जो समष्टि की स्थिति (बढ़ती, स्थिर या घटती) बताता है।
                </li>
              </ul>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-13-diagram-1"
              caption="चित्र 13.1: मानव समष्टि के तीन प्रकार के आयु पिरामिड — (A) बढ़ती (त्रिभुजाकार), (B) स्थिर (घंटीनुमा), (C) घटती (कलशनुमा)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="215" fill="#ffffff" />
                <text x="340" y="20" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1e293b">
                  मानव समष्टि के आयु पिरामिड (Age Pyramids of Human Population)
                </text>

                {/* Legend */}
                <rect x="135" y="30" width="12" height="10" fill="#fbbf24" stroke="#b45309" />
                <text x="152" y="39" fontSize="10" fill="#334155">जनन-पश्च (वृद्ध)</text>
                <rect x="265" y="30" width="12" height="10" fill="#60a5fa" stroke="#1d4ed8" />
                <text x="282" y="39" fontSize="10" fill="#334155">जनन योग्य (वयस्क)</text>
                <rect x="415" y="30" width="12" height="10" fill="#34d399" stroke="#047857" />
                <text x="432" y="39" fontSize="10" fill="#334155">जनन-पूर्व (बच्चे)</text>

                {/* Pyramid 1: Expanding */}
                <g transform="translate(30, 55)">
                  <polygon points="85,12 105,12 115,48 75,48" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
                  <polygon points="62,48 128,48 145,86 45,86" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.2" />
                  <polygon points="35,86 155,86 175,126 15,126" fill="#34d399" stroke="#047857" strokeWidth="1.2" />
                  <text x="95" y="144" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">(A) बढ़ती समष्टि (Expanding)</text>
                  <text x="95" y="157" textAnchor="middle" fontSize="9.5" fill="#475569">त्रिभुजाकार (आधार चौड़ा)</text>
                </g>

                {/* Pyramid 2: Stable */}
                <g transform="translate(245, 55)">
                  <polygon points="68,12 122,12 132,48 58,48" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
                  <polygon points="48,48 142,48 146,86 44,86" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.2" />
                  <polygon points="44,86 146,86 150,126 40,126" fill="#34d399" stroke="#047857" strokeWidth="1.2" />
                  <text x="95" y="144" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e40af">(B) स्थिर समष्टि (Stable)</text>
                  <text x="95" y="157" textAnchor="middle" fontSize="9.5" fill="#475569">घंटीनुमा (जनन-पूर्व ≈ जनन योग्य)</text>
                </g>

                {/* Pyramid 3: Declining */}
                <g transform="translate(460, 55)">
                  <polygon points="66,12 124,12 138,48 52,48" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
                  <polygon points="42,48 148,48 136,86 54,86" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.2" />
                  <polygon points="58,86 132,86 118,126 72,126" fill="#34d399" stroke="#047857" strokeWidth="1.2" />
                  <text x="95" y="144" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9a3412">(C) घटती समष्टि (Declining)</text>
                  <text x="95" y="157" textAnchor="middle" fontSize="9.5" fill="#475569">कलशनुमा (आधार संकीर्ण)</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 4: समष्टि घनत्व, वृद्धि प्रक्रम व वृद्धि मॉडल ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            4. समष्टि घनत्व (N), वृद्धि के 4 प्रक्रम एवं वृद्धि मॉडल (VVI 5 Marks)
          </div>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div className="box-ncert print-avoid-break" data-pdf-block="true">
                <p>
                  <strong>समष्टि घनत्व (Population Density — N):</strong> प्रति इकाई क्षेत्रफल (या आयतन) में पाए जाने वाले एक जाति के जीवों की कुल संख्या।
                  <br /><strong>सूत्र:</strong> <code>N = जीवों की कुल संख्या / क्षेत्रफल (S)</code>
                </p>
                <p className="mt-1">
                  <strong>महत्वपूर्ण NCERT उदाहरण:</strong> यदि किसी क्षेत्र में <strong>200 गाजर घास (Parthenium hysterophorus)</strong> के पौधे हों और केवल <strong>एक विशाल बरगद का पेड़</strong> हो, तो संख्या के आधार पर बरगद का महत्व कम बताना गलत होगा। ऐसे मामलों में <strong>जैवभार (Biomass)</strong> या <strong>आच्छादित क्षेत्र (Percent Cover)</strong> अधिक सटीक माप होता है।
                </p>
              </div>

              <h3 className="sub-heading print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
                समष्टि घनत्व को प्रभावित करने वाले 4 मूलभूत प्रक्रम
              </h3>
              <ul className="list-disc pl-4 space-y-1 mb-2" data-pdf-block="true">
                <li><strong>1. जन्मदर (Natality — B):</strong> नए जन्मों की संख्या ➔ समष्टि घनत्व को <strong>बढ़ाती (+)</strong> है।</li>
                <li><strong>2. आप्रवासन (Immigration — I):</strong> उसी जाति के जीवों का बाहर से आवास में आकर बसना ➔ घनत्व को <strong>बढ़ाता (+)</strong> है।</li>
                <li><strong>3. मृत्युदर (Mortality — D):</strong> मरने वाले जीवों की संख्या ➔ घनत्व को <strong>घटाती (−)</strong> है।</li>
                <li><strong>4. उत्प्रवासन (Emigration — E):</strong> जीवों का आवास छोड़कर बाहर चले जाना ➔ घनत्व को <strong>घटाता (−)</strong> है।</li>
              </ul>

              <div className="box-flow print-avoid-break" data-pdf-block="true">
                <div className="text-center font-bold text-[12px] text-indigo-900">
                  समष्टि वृद्धि समीकरण: N<sub>t+1</sub> = N<sub>t</sub> + [ (B + I) − (D + E) ]
                </div>
                <p className="text-center text-[10px] mt-0.5 text-slate-700">
                  यदि (B + I) &gt; (D + E) तो समष्टि बढ़ेगी; अन्यथा घटेगी। सामान्य परिस्थितियों में B और D मुख्य कारक होते हैं।
                </p>
              </div>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-13-diagram-2"
              caption="चित्र 13.2: समष्टि घनत्व (N) के 4 प्रक्रम (B, I, D, E) तथा चरघातांकी (J-आकार) व संभार तंत्र (S-आकार) वृद्धि वक्र"
            >
              <svg viewBox="0 0 680 235" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="235" fill="#ffffff" />

                {/* Left: 4 processes box diagram */}
                <g transform="translate(15, 18)">
                  <text x="145" y="14" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e293b">
                    समष्टि घनत्व के 4 प्रक्रम
                  </text>
                  {/* Top: Natality */}
                  <rect x="85" y="28" width="120" height="32" rx="6" fill="#dcfce7" stroke="#15803d" strokeWidth="1.3" />
                  <text x="145" y="48" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#166534">जन्मदर (B) (+)</text>
                  <line x1="145" y1="60" x2="145" y2="85" stroke="#15803d" strokeWidth="2" />
                  <polygon points="145,90 140,82 150,82" fill="#15803d" />

                  {/* Left: Immigration */}
                  <rect x="4" y="92" width="90" height="36" rx="6" fill="#dcfce7" stroke="#15803d" strokeWidth="1.3" />
                  <text x="49" y="108" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#166534">आप्रवासन</text>
                  <text x="49" y="121" textAnchor="middle" fontSize="9.5" fill="#166534">(I) (+)</text>
                  <line x1="94" y1="110" x2="112" y2="110" stroke="#15803d" strokeWidth="2" />
                  <polygon points="117,110 109,105 109,115" fill="#15803d" />

                  {/* Center: N */}
                  <rect x="118" y="92" width="54" height="36" rx="8" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.8" />
                  <text x="145" y="108" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e3a8a">घनत्व</text>
                  <text x="145" y="122" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e3a8a">(N)</text>

                  {/* Right: Emigration */}
                  <line x1="172" y1="110" x2="192" y2="110" stroke="#dc2626" strokeWidth="2" />
                  <polygon points="197,110 189,105 189,115" fill="#dc2626" />
                  <rect x="198" y="92" width="90" height="36" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                  <text x="243" y="108" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#991b1b">उत्प्रवासन</text>
                  <text x="243" y="121" textAnchor="middle" fontSize="9.5" fill="#991b1b">(E) (−)</text>

                  {/* Bottom: Mortality */}
                  <line x1="145" y1="128" x2="145" y2="155" stroke="#dc2626" strokeWidth="2" />
                  <polygon points="145,160 140,152 150,152" fill="#dc2626" />
                  <rect x="85" y="162" width="120" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                  <text x="145" y="182" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#991b1b">मृत्युदर (D) (−)</text>
                </g>

                {/* Divider */}
                <line x1="322" y1="18" x2="322" y2="220" stroke="#cbd5e1" strokeDasharray="4,3" />

                {/* Right: Growth Curves J & S */}
                <g transform="translate(345, 18)">
                  <text x="160" y="14" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1e293b">
                    समष्टि वृद्धि वक्र (J-आकार व S-आकार)
                  </text>
                  {/* Axes */}
                  <line x1="42" y1="185" x2="305" y2="185" stroke="#0f172a" strokeWidth="1.8" />
                  <line x1="42" y1="185" x2="42" y2="30" stroke="#0f172a" strokeWidth="1.8" />
                  <text x="175" y="204" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a">समय (Time — t) ➔</text>
                  <text x="14" y="112" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a" transform="rotate(-90 14 112)">समष्टि घनत्व (N)</text>

                  {/* Carrying capacity K */}
                  <line x1="42" y1="78" x2="300" y2="78" stroke="#0f766e" strokeWidth="1.3" strokeDasharray="5,4" />
                  <text x="295" y="72" textAnchor="end" fontSize="10" fontWeight="bold" fill="#0f766e">पोषण क्षमता (K)</text>

                  {/* J-curve (Exponential) */}
                  <path d="M 45,180 Q 125,175 162,115 T 192,35" fill="none" stroke="#dc2626" strokeWidth="2.4" />
                  <text x="115" y="50" fontSize="9.8" fontWeight="bold" fill="#dc2626">a: चरघातांकी (J-वक्र)</text>
                  <text x="115" y="63" fontSize="9.5" fill="#991b1b">dN/dt = rN</text>

                  {/* S-curve (Logistic) */}
                  <path d="M 45,180 C 115,178 145,145 182,110 C 215,82 248,80 296,79" fill="none" stroke="#2563eb" strokeWidth="2.4" />
                  <text x="195" y="132" fontSize="9.8" fontWeight="bold" fill="#1d4ed8">b: संभार तंत्र (S-वक्र)</text>
                  <text x="195" y="145" fontSize="9.3" fill="#1e3a8a">dN/dt = rN[(K−N)/K]</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeTables && (
            <div className="table-wrapper-block" data-pdf-block="true" data-pdf-table="true">
              <table className="bio-table">
                <thead>
                  <tr>
                    <th style={{ width: '22%' }}>आधार</th>
                    <th style={{ width: '39%' }}>चरघातांकी / ज्यामितीय वृद्धि (Exponential)</th>
                    <th style={{ width: '39%' }}>संभार तंत्र वृद्धि (Logistic Growth)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>संसाधन (भोजन व स्थान)</strong></td>
                    <td><strong>असीमित (Unlimited)</strong> संसाधन होने पर (डार्विन का प्रेक्षण)।</td>
                    <td><strong>सीमित (Limited)</strong> संसाधन होने पर — जीवों में स्पर्धा होती है।</td>
                  </tr>
                  <tr>
                    <td><strong>वक्र का आकार</strong></td>
                    <td><strong>J-आकार का वक्र (J-shaped curve)</strong> बनता है।</td>
                    <td><strong>सिग्मॉइड / S-आकार का वक्र</strong> (लैग ➔ त्वरण ➔ मंदन ➔ अनंतस्पर्शी)।</td>
                  </tr>
                  <tr>
                    <td><strong>अवकल समीकरण</strong></td>
                    <td><strong>dN/dt = (b − d)N = rN</strong> (जहाँ r = प्राकृतिक वृद्धि की आंतरिक दर)</td>
                    <td><strong>dN/dt = rN [ (K − N) / K ]</strong> (वर्हुल्स्ट-पर्ल समीकरण; K = पोषण क्षमता)</td>
                  </tr>
                  <tr>
                    <td><strong>समाकलित रूप / प्रकृति</strong></td>
                    <td><strong>N<sub>t</sub> = N<sub>0</sub> e<sup>rt</sup></strong> (e = 2.71828); प्रकृति में अवास्तविक।</td>
                    <td>अधिक <strong>यथार्थवादी (Realistic)</strong> — प्रकृति में यही वृद्धि मिलती है।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}
        </section>
     )}

      {/* ==================== TOPIC 5: समष्टि पारस्परिक क्रियाएँ ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <div className="sec-banner print-heading" data-pdf-block="true" data-pdf-keep-with-next="true">
            5. समष्टि पारस्परिक क्रियाएँ (Population Interactions — VVI)
          </div>

          {options.includeTables && (
            <div className="table-wrapper-block" data-pdf-block="true" data-pdf-table="true">
              <table className="bio-table">
                <thead>
                  <tr>
                    <th style={{ width: '24%' }}>पारस्परिक क्रिया का नाम</th>
                    <th style={{ width: '10%' }}>जाति A</th>
                    <th style={{ width: '10%' }}>जाति B</th>
                    <th style={{ width: '56%' }}>सरल अर्थ एवं प्रमुख NCERT उदाहरण</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>सहोपकारिता (Mutualism)</strong></td>
                    <td className="text-center font-bold text-emerald-700">+</td>
                    <td className="text-center font-bold text-emerald-700">+</td>
                    <td>दोनों जातियों को लाभ — <strong>लाइकेन</strong> (शैवाल + कवक), <strong>माइकोराइजा</strong> (कवक + उच्च पादप जड़), <strong>अंजीर व बर्र (Wasp)</strong>।</td>
                  </tr>
                  <tr>
                    <td><strong>स्पर्धा (Competition)</strong></td>
                    <td className="text-center font-bold text-red-700">−</td>
                    <td className="text-center font-bold text-red-700">−</td>
                    <td>दोनों जातियों को हानि — <strong>अंतःजातीय</strong> (एक ही जाति में) व <strong>अंतरजातीय</strong> (अलग जातियों में, जैसे राजहंस व मछलियाँ)।</td>
                  </tr>
                  <tr>
                    <td><strong>परभक्षण (Predation)</strong></td>
                    <td className="text-center font-bold text-emerald-700">+</td>
                    <td className="text-center font-bold text-red-700">−</td>
                    <td>एक को लाभ (परभक्षी), दूसरे को हानि (शिकार) — शेर-हिरन, चिड़िया-बीज, नागफनी पर शलभ।</td>
                  </tr>
                  <tr>
                    <td><strong>परजीविता (Parasitism)</strong></td>
                    <td className="text-center font-bold text-emerald-700">+</td>
                    <td className="text-center font-bold text-red-700">−</td>
                    <td>परजीवी को लाभ, परपोषी को हानि — मानव में <strong>अंतःपरजीवी</strong> (यकृत कृमि, प्लाज्मोडियम) व <strong>बाह्यपरजीवी</strong> (जूँ, अमरबेल)।</td>
                  </tr>
                  <tr>
                    <td><strong>सहभोजिता (Commensalism)</strong></td>
                    <td className="text-center font-bold text-emerald-700">+</td>
                    <td className="text-center font-bold text-slate-600">0</td>
                    <td>एक को लाभ, दूसरे पर कोई प्रभाव नहीं — आम पर <strong>ऑर्किड</strong>, व्हेल पर <strong>बार्नेकल</strong>, पशुओं के साथ <strong>बगुला</strong>, समुद्री एनीमोन व <strong>क्लाउन मछली</strong>।</td>
                  </tr>
                  <tr>
                    <td><strong>असहभोजिता (Amensalism)</strong></td>
                    <td className="text-center font-bold text-red-700">−</td>
                    <td className="text-center font-bold text-slate-600">0</td>
                    <td>एक को हानि, दूसरे को न लाभ न हानि — जैसे पेनिसिलियम कवक द्वारा स्रावित पेनिसिलिन से जीवाणुओं की मृत्यु।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {(options.includeOverview || options.includeKeyPoints) && (
            <div className="box-vvi print-avoid-break" data-pdf-block="true">
              <p><strong>प्रमुख पारस्परिक क्रियाओं के महत्वपूर्ण बिंदु (Exam Special):</strong></p>
              <ul className="list-disc pl-4 mt-1 space-y-1">
                <li><strong>1. परभक्षण (Predation — +, −):</strong> परभक्षी ऊर्जा को उच्च पोषी स्तर तक पहुँचाते हैं और शिकार की आबादी नियंत्रित रखते हैं। <strong>1920 के प्रारंभ में ऑस्ट्रेलिया</strong> में लाई गई <strong>नागफनी (Prickly pear cactus)</strong> लाखों हेक्टेयर में फैल गई थी, जिसे बाद में उसके प्राकृतिक परभक्षी <strong>शलभ (Cactus-feeding moth)</strong> को लाकर नियंत्रित किया गया। ज्ञात कीटों में लगभग <strong>25% कीट पादपभक्षी (Phytophagous)</strong> होते हैं।</li>
                <li><strong>2. स्पर्धा (Competition — −, −):</strong> संसाधन (भोजन, आवास) सीमित होने पर दो प्रकार की स्पर्धा होती है — (i) <strong>अंतःजातीय (Intraspecific)</strong> एक ही जाति के बीच, (ii) <strong>अंतरजातीय (Interspecific)</strong> भिन्न जातियों के बीच। <strong>गाउसे का स्पर्धी अपवर्जन नियम (Gause&apos;s Principle):</strong> एक ही संसाधन के लिए प्रतिस्पर्धा करने वाली दो निकट संबंधी जातियाँ अनिश्चित काल तक साथ नहीं रह सकतीं; कमजोर जाति विलुप्त हो जाती है।</li>
                <li><strong>3. परजीविता (Parasitism — +, −):</strong> परजीवी परपोषी के शरीर के भीतर (<strong>अंतःपरजीवी</strong>) या बाहर (<strong>बाह्यपरजीवी</strong>) रहकर भोजन व आवास लेते हैं। <strong>अण्ड परजीविता (Brood Parasitism):</strong> कोयल अपने अंडे कौए के घोंसले में रख देती है और कौआ उन्हें सेता है।</li>
                <li><strong>4. सहभोजिता (Commensalism — +, 0):</strong> आम की शाखा पर <strong>अधिपादप ऑर्किड</strong>, व्हेल की पीठ पर <strong>बार्नेकल</strong>, चरते हुए पशुओं के साथ <strong>बगुला (Cattle egret)</strong>, तथा <strong>समुद्री एनीमोन के स्पर्शकों</strong> के बीच रहने वाली <strong>क्लाउन मछली</strong> (परभक्षियों से सुरक्षा)।</li>
                <li><strong>5. सहोपकारिता (Mutualism — +, +):</strong> <strong>लाइकेन</strong> (शैवाल भोजन बनाता है + कवक जल/खनिज व आश्रय देता है), <strong>माइकोराइजा</strong> (कवक फास्फोरस अवशोषित करता है + पादप कार्बोहाइड्रेट देता है), <strong>अंजीर व बर्र</strong> (बर्र परागण करती है + अंजीर फल में अंडे देने का स्थान मिलता है)।</li>
              </ul>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-13-diagram-3"
              caption="चित्र 13.3: समष्टि पारस्परिक क्रियाओं (+, −, 0) का त्वरित रिवीजन चार्ट एवं प्रमुख उदाहरण"
            >
              <svg viewBox="0 0 680 185" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="185" fill="#ffffff" />
                <text x="340" y="20" textAnchor="middle" fontSize="12.5" fontWeight="bold" fill="#1e293b">
                  समष्टि पारस्परिक क्रियाएँ — चिह्न (+ = लाभ, − = हानि, 0 = अप्रभावित)
                </text>

                {/* Row 1 */}
                <rect x="18" y="34" width="204" height="62" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="1.4" />
                <text x="120" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">सहोपकारिता (+ , +)</text>
                <text x="120" y="68" textAnchor="middle" fontSize="9.5" fill="#047857">लाइकेन, माइकोराइजा,</text>
                <text x="120" y="82" textAnchor="middle" fontSize="9.5" fill="#047857">अंजीर और बर्र (Wasp)</text>

                <rect x="238" y="34" width="204" height="62" rx="8" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.4" />
                <text x="340" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#991b1b">स्पर्धा (− , −)</text>
                <text x="340" y="68" textAnchor="middle" fontSize="9.5" fill="#b91c1c">अंतःजातीय व अंतरजातीय,</text>
                <text x="340" y="82" textAnchor="middle" fontSize="9.5" fill="#b91c1c">गाउसे का अपवर्जन नियम</text>

                <rect x="458" y="34" width="204" height="62" rx="8" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
                <text x="560" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400e">परभक्षण (+ , −)</text>
                <text x="560" y="68" textAnchor="middle" fontSize="9.5" fill="#b45309">ऑस्ट्रेलिया में नागफनी नियंत्रण</text>
                <text x="560" y="82" textAnchor="middle" fontSize="9.5" fill="#b45309">(1920, शलभ), शेर-हिरन</text>

                {/* Row 2 */}
                <rect x="18" y="108" width="204" height="62" rx="8" fill="#fdf4ff" stroke="#9333ea" strokeWidth="1.4" />
                <text x="120" y="126" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#6b21a8">परजीविता (+ , −)</text>
                <text x="120" y="142" textAnchor="middle" fontSize="9.5" fill="#7e22ce">अंतः/बाह्य परजीवी, अमरबेल,</text>
                <text x="120" y="156" textAnchor="middle" fontSize="9.5" fill="#7e22ce">कोयल-कौआ (अण्ड परजीविता)</text>

                <rect x="238" y="108" width="204" height="62" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.4" />
                <text x="340" y="126" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e40af">सहभोजिता (+ , 0)</text>
                <text x="340" y="142" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">ऑर्किड-आम, बार्नेकल-व्हेल,</text>
                <text x="340" y="156" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">बगुला-पशु, क्लाउन मछली-एनीमोन</text>

                <rect x="458" y="108" width="204" height="62" rx="8" fill="#f1f5f9" stroke="#475569" strokeWidth="1.4" />
                <text x="560" y="126" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#334155">असहभोजिता (− , 0)</text>
                <text x="560" y="142" textAnchor="middle" fontSize="9.5" fill="#475569">पेनिसिलियम (एंटीबायोटिक)</text>
                <text x="560" y="156" textAnchor="middle" fontSize="9.5" fill="#475569">द्वारा जीवाणुओं की मृत्यु</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </div>
 );
};
