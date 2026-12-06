import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter12FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. परिचय, उपयोग क्षेत्र व कृषि में जैव प्रौद्योगिकी (GMO, Bt कपास, RNAi) */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जैव प्रौद्योगिकी के उपयोग क्षेत्र एवं कृषि में अनुप्रयोग (GMO, Bt कपास व RNAi)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ जैव प्रौद्योगिकी के उपयोग क्षेत्र एवं 3 विवेचनात्मक अनुसंधान क्षेत्र
            </span>
            • <b>प्रमुख उपयोग क्षेत्र:</b> चिकित्सा (रोग निदान व औषधि), कृषि (आनुवंशिकतः रूपांतरित फसलें), संसाधित खाद्य, जैव सुधार (Bioremediation), अपशिष्ट प्रतिपादन (Waste treatment) एवं ऊर्जा उत्पादन।
            <br />
            • <b>3 विवेचनात्मक अनुसंधान क्षेत्र (3 Critical Research Areas):</b>
            <br />
            &nbsp;&nbsp;(1) उन्नत जीव (सूक्ष्मजीव या शुद्ध एंजाइम) के रूप में <b>सर्वोत्तम उत्प्रेरक</b> प्रदान करना।
            <br />
            &nbsp;&nbsp;(2) उत्प्रेरक के कार्य करने हेतु अभियांत्रिकी द्वारा <b>सर्वोत्तम परिस्थितियाँ</b> बनाना।
            <br />
            &nbsp;&nbsp;(3) <b>अनुप्रवाह प्रक्रमण (Downstream Processing)</b> तकनीक द्वारा प्रोटीन/कार्बनिक यौगिक का शुद्धिकरण।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            खाद्य उत्पादन बढ़ाने के 3 विकल्प एवं आनुवंशिकतः रूपांतरित जीव (GMO) के लाभ
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(i) कृषि रसायन आधारित कृषि:</b> हरित क्रांति (Green Revolution) से खाद्य आपूर्ति लगभग <b>3 गुना</b> बढ़ी, फिर भी बढ़ती आबादी के लिए पर्याप्त नहीं। रासायनिक उर्वरक व पीड़कनाशी महंगे व पर्यावरण प्रदूषक होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(ii) कार्बनिक कृषि (Organic Farming):</b> इसमें जैव उर्वरक व जैव-नियंत्रण का प्रयोग होता है। <b>भारत का प्रथम 100% कार्बनिक राज्य सिक्किम</b> है <i>(प्रारंभिक जैविक खेती पहल में हरियाणा भी चर्चित रहा)</i>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(iii) आनुवंशिकतः रूपांतरित फसल आधारित कृषि (GMO):</b> ऐसे पौधे, जीवाणु, कवक या जंतु जिनके जीन हस्तकौशल द्वारा परिवर्तित किए गए हों, <b>GMO (Genetically Modified Organisms)</b> कहलाते हैं।
              <br />
              • <b>GMO फसलों के 6 प्रमुख लाभ:</b> (1) कम समय में अधिक उत्पादन, (2) <b>अजैविक प्रतिबलों</b> (ठंडा, सूखा, लवण, ताप) के प्रति अधिक सहिष्णुता, (3) रासायनिक पीड़कनाशकों पर कम निर्भरता, (4) पौधों द्वारा <b>खनिज उपयोग क्षमता में वृद्धि</b> (मृदा उर्वरता रक्षा), (5) <b>कटाई पश्चात होने वाले नुकसान में कमी</b>, (6) खाद्य पदार्थों के <b>पोषण स्तर में वृद्धि</b> — उदा. <b>विटामिन A (β-कैरोटीन) समृद्ध गोल्डन राइस (Golden Rice)</b>।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 Bt कपास (Bt Cotton) एवं Bt जीवविष की क्रियाविधि (VVI 2/5 Marks)
            </span>
            • <b>स्रोत:</b> <b><i>बैसिलस थ्यूरिन्जिएन्सिस (Bacillus thuringiensis)</i></b> नामक मृदा जीवाणु की कुछ नस्लें कीटनाशी प्रोटीन (Bt जीवविष) बनाती हैं।
            <br />
            • <b>जीवाणु स्वयं क्यों नहीं मरता?</b> जीवाणु के अंदर यह जीवविष <b>निष्क्रिय प्राक्-जीवविष (Inactive Protoxin)</b> क्रिस्टल के रूप में रहता है।
            <br />
            • <b>कीट कैसे मरता है?</b> जैसे ही कीट Bt पौधे को खाता है, कीट की <b>मध्य आँत (Midgut) के क्षारीय pH (Alkaline pH)</b> में यह क्रिस्टल घुलकर <b>सक्रिय जीवविष</b> बन जाता है ➔ यह मध्य आँत की उपकला कोशिकाओं से जुड़कर <b>छिद्र (Pores)</b> बना देता है ➔ कोशिकाएँ फूलकर फट जाती हैं ➔ <b>कीट की मृत्यु!</b>
            <br />
            • <b>Cry जीन (1-Mark Sure-Shot):</b> <b><i>cryIAc</i> व <i>cryIIAb</i></b> प्रोटीन = <b>कपास के मुकुल कृमि (Cotton Bollworms)</b> को नियंत्रित करते हैं; <b><i>cryIAb</i></b> = <b>मक्का छेदक (Corn Borer)</b> को नियंत्रित करता है।
          </div>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 12.1: Bt जीवविष द्वारा नष्ट होने वाले 3 प्रमुख कीट वर्ग
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>कीट वर्ग (Insect Order)</th>
                      <th>प्रमुख उदाहरण (Examples)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">लेपिडॉप्टेरान (Lepidopterans)</td>
                      <td>तंबाकू की कलिका कीड़ा (Tobacco budworm), सैनिक कीड़ा (Armyworm)</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">कोलियोप्टेरान (Coleopterans)</td>
                      <td>भृंग (Beetles)</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">डिप्टेरान (Dipterans)</td>
                      <td>मक्खी (Flies), मच्छर (Mosquitoes)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">
              🔹 पीड़क-प्रतिरोधी तंबाकू पादप — RNA अंतरक्षेप (RNA Interference / RNAi — VVI)
            </span>
            • <b>रोगजनक:</b> सूत्रकृमि <b><i>मेलॉयडोगाइनी इन्कॉग्निटा (Meloidogyne incognita)</i></b> तंबाकू के पौधों की जड़ों को संक्रमित कर पैदावार घटा देता है।
            <br />
            • <b>RNAi सिद्धांत:</b> यह सभी <b>सुकेंद्रकी (Eukaryotic)</b> जीवों की कोशिकीय सुरक्षा की प्राकृतिक विधि है। इसमें एक पूरक <b>द्विसूत्री RNA (dsRNA)</b> अणु विशिष्ट <b>mRNA</b> से जुड़कर उसके अनुवादन को रोककर उसे <b>निष्क्रिय (Silencing)</b> कर देता है। <i>(dsRNA का स्रोत: RNA वायरस संक्रमण या चलायमान आनुवंशिक तत्व यानी <b>ट्रांसपोजॉन / Transposons</b>।)</i>
            <br />
            • <b>प्रक्रिया:</b> <b>एग्रोबैक्टीरियम वाहक</b> द्वारा सूत्रकृमि-विशिष्ट जीन तंबाकू में प्रवेश कराया जाता है ➔ परपोषी कोशिका में <b>अर्थ (Sense) व प्रति-अर्थ (Antisense) RNA</b> दोनों बनते हैं ➔ दोनों पूरक होकर <b>dsRNA</b> बनाते हैं ➔ <b>RNAi प्रारंभ</b> ➔ सूत्रकृमि का विशिष्ट mRNA नष्ट ➔ परजीवी तंबाकू की जड़ों में जीवित नहीं रह पाता!
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-12-diagram-1"
              caption="चित्र 12.1: Bt कपास की क्रियाविधि (क्षारीय pH) एवं तंबाकू में सूत्रकृमि नियंत्रण हेतु RNA अंतरक्षेप (RNAi)"
            >
              <svg viewBox="0 0 680 205" className="w-full h-auto" role="img" aria-label="Bt Cotton and RNAi Mechanism">
                <rect x="6" y="6" width="668" height="193" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />

                {/* Left: Bt Cotton */}
                <text x="172" y="25" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="#14532d">(A) Bt कपास — Cry जीवविष क्रियाविधि</text>
                <rect x="20" y="36" width="304" height="32" rx="6" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.2" />
                <text x="172" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#854d0e">cryIAc / cryIIAb ➔ निष्क्रिय प्राक्-जीवविष (Protoxin)</text>

                <text x="172" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ca8a04">↓ (कीट द्वारा पत्तियाँ खाने पर)</text>

                <rect x="20" y="86" width="304" height="34" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
                <text x="172" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3a8a">मध्य आँत (Midgut) का क्षारीय pH ➔ सक्रिय जीवविष</text>

                <text x="172" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">↓</text>

                <rect x="20" y="138" width="304" height="48" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="172" y="156" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#991b1b">उपकला कोशिकाओं में छिद्र (Pores)</text>
                <text x="172" y="174" textAnchor="middle" fontSize="8.3" fill="#7f1d1d">कोशिकाएँ फूलकर फटती हैं ➔ मुकुल कृमि की मृत्यु!</text>

                {/* Divider */}
                <line x1="340" y1="18" x2="340" y2="190" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,3" />

                {/* Right: RNAi */}
                <text x="508" y="25" textAnchor="middle" fontSize="10.8" fontWeight="700" fill="#1e3a8a">(B) तंबाकू में RNA अंतरक्षेप (RNAi)</text>
                <rect x="356" y="36" width="304" height="32" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.2" />
                <text x="508" y="55" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#166534">एग्रोबैक्टीरियम वाहक ➔ सूत्रकृमि जीन तंबाकू में</text>

                <text x="508" y="80" textAnchor="middle" fontSize="11" fontWeight="700" fill="#16a34a">↓</text>

                <rect x="356" y="86" width="304" height="34" rx="6" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.2" />
                <text x="508" y="106" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#3730a3">अर्थ (Sense) + प्रति-अर्थ (Antisense) RNA ➔ dsRNA</text>

                <text x="508" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4f46e5">↓ (RNAi प्रारंभ)</text>

                <rect x="356" y="138" width="304" height="48" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
                <text x="508" y="156" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#92400e">Meloidogyne incognita का mRNA निष्क्रिय (Silencing)</text>
                <text x="508" y="174" textAnchor="middle" fontSize="8.2" fill="#78350f">परजीवी जीवित नहीं रहता ➔ तंबाकू की जड़ें सुरक्षित!</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 2. चिकित्सा में जैव प्रौद्योगिकी: इंसुलिन, वैक्सीन, एंटीबॉडी, जीन चिकित्सा व आण्विक निदान */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. चिकित्सा में जैव प्रौद्योगिकी: मानव इंसुलिन, जीन चिकित्सा एवं आण्विक निदान (Medicine)
          </h2>

          <p data-pdf-block data-pdf-gap="1.2" className="leading-relaxed">
            पुनर्योगज DNA चिकित्सा सुरक्षित व अधिक प्रभावी है क्योंकि इससे अवांछित प्रतिरक्षात्मक एलर्जी नहीं होती। विश्व में लगभग <b>30 पुनर्योगज चिकित्सा औषधियाँ</b> स्वीकृत हो चुकी हैं, जिनमें से वर्तमान में <b>भारत में 12 विपणन</b> हो रही हैं।
          </p>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 (A) आनुवंशिकतः निर्मित मानव इंसुलिन (Humulin — Eli Lilly, 1983) (VVI 5 Marks)
            </span>
            • <b>सामान्य कार्य:</b> अग्नाशय के लैंगरहैंस द्वीप की <b>β-कोशिकाओं</b> से स्रावित हॉर्मोन जो रक्त शर्करा नियंत्रित कर <b>मधुमेह (Diabetes)</b> से बचाता है। पहले जानवरों (सूअर/गाय) के अग्नाशय से निकाले इंसुलिन से रोगियों में <b>एलर्जी</b> होती थी।
            <br />
            • <b>इंसुलिन की संरचना:</b> इसमें दो छोटी पॉलीपेप्टाइड शृंखलाएँ होती हैं — <b>शृंखला A (21 अमीनो अम्ल)</b> और <b>शृंखला B (30 अमीनो अम्ल)</b> — जो आपस में <b>डाइसल्फाइड बंधों (Disulphide bridges)</b> से जुड़ी होती हैं।
            <br />
            • <b>प्राक्-इंसुलिन बनाम परिपक्व इंसुलिन:</b> स्तनधारियों में इंसुलिन <b>प्राक्-हॉर्मोन (Pro-insulin)</b> के रूप में बनता है जिसमें एक अतिरिक्त <b>C-पेप्टाइड</b> होता है। परिपक्व इंसुलिन बनते समय यह <b>C-पेप्टाइड हट जाता है</b> (परिपक्व इंसुलिन में C-पेप्टाइड नहीं होता!)।
            <br />
            • <b>एली लिली कंपनी (Eli Lilly, अमेरिका — 5 जुलाई 1983):</b> इन्होंने मानव इंसुलिन की A और B शृंखलाओं के अनुरूप <b>दो अलग DNA अनुक्रम</b> तैयार कर उन्हें <b><i>E. coli</i> के प्लाज्मिड</b> में डालकर दोनों शृंखलाओं का अलग-अलग उत्पादन किया और बाहर निकालकर <b>डाइसल्फाइड बंध</b> से जोड़कर क्रियाशील <b>मानव इंसुलिन (Humulin)</b> तैयार किया!
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-12-diagram-2"
              caption="चित्र 12.2: प्राक्-इंसुलिन (Pro-insulin) से C-पेप्टाइड का निष्कासन एवं परिपक्व मानव इंसुलिन (A + B शृंखला)"
            >
              <svg viewBox="0 0 680 185" className="w-full h-auto" role="img" aria-label="Pro-insulin to Mature Insulin Maturation">
                <rect x="6" y="6" width="668" height="173" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#1e3a8a">प्राक्-इंसुलिन का परिपक्वन एवं एली लिली (1983) द्वारा मानव इंसुलिन निर्माण</text>

                {/* Pro-insulin */}
                <rect x="20" y="38" width="215" height="126" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="127" y="55" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#854d0e">प्राक्-इंसुलिन (Pro-insulin)</text>
                {/* Chain A */}
                <rect x="44" y="72" width="120" height="18" rx="9" fill="#2563eb" />
                <text x="104" y="84" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">A-पेप्टाइड (21 AA)</text>
                {/* Disulfide bridges */}
                <line x1="74" y1="90" x2="74" y2="114" stroke="#dc2626" strokeWidth="2" />
                <line x1="134" y1="90" x2="134" y2="114" stroke="#dc2626" strokeWidth="2" />
                <text x="104" y="106" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#dc2626">S–S बंध</text>
                {/* Chain B */}
                <rect x="44" y="114" width="120" height="18" rx="9" fill="#16a34a" />
                <text x="104" y="126" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">B-पेप्टाइड (30 AA)</text>
                {/* C-peptide loop */}
                <path d="M 164 81 C 216 81 216 123 164 123" fill="none" stroke="#9333ea" strokeWidth="7" strokeDasharray="5,3" />
                <text x="206" y="106" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#7e22ce">C</text>
                <text x="127" y="152" textAnchor="middle" fontSize="8" fill="#713f12">अतिरिक्त C-पेप्टाइड उपस्थित (निष्क्रिय)</text>

                {/* Arrow */}
                <line x1="240" y1="101" x2="294" y2="101" stroke="#dc2626" strokeWidth="2.2" />
                <polygon points="294,97 302,101 294,105" fill="#dc2626" />
                <text x="270" y="92" textAnchor="middle" fontSize="8" fontWeight="700" fill="#991b1b">परिपक्वन</text>
                <text x="270" y="116" textAnchor="middle" fontSize="7.8" fill="#7e22ce">− C-पेप्टाइड</text>

                {/* Mature Insulin */}
                <rect x="308" y="38" width="196" height="126" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="406" y="55" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">परिपक्व इंसुलिन (Active)</text>
                <rect x="336" y="72" width="140" height="20" rx="10" fill="#2563eb" />
                <text x="406" y="85" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">शृंखला A (21 अमीनो अम्ल)</text>
                <line x1="366" y1="92" x2="366" y2="116" stroke="#dc2626" strokeWidth="2.4" />
                <line x1="446" y1="92" x2="446" y2="116" stroke="#dc2626" strokeWidth="2.4" />
                <text x="406" y="108" textAnchor="middle" fontSize="8" fontWeight="700" fill="#dc2626">–S–S– डाइसल्फाइड बंध</text>
                <rect x="336" y="116" width="140" height="20" rx="10" fill="#16a34a" />
                <text x="406" y="129" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#ffffff">शृंखला B (30 अमीनो अम्ल)</text>
                <text x="406" y="154" textAnchor="middle" fontSize="8" fontWeight="700" fill="#166534">C-पेप्टाइड अनुपस्थित! (कुल 51 AA)</text>

                {/* Free C-peptide */}
                <rect x="518" y="48" width="144" height="106" rx="8" fill="#faf5ff" stroke="#9333ea" strokeWidth="1.3" />
                <text x="590" y="68" textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b21a8">अलग हुआ C-पेप्टाइड</text>
                <path d="M 550 86 Q 590 74 630 86 Q 590 100 550 86" fill="none" stroke="#9333ea" strokeWidth="4" strokeDasharray="4,2" />
                <line x1="530" y1="108" x2="650" y2="108" stroke="#d8b4fe" strokeWidth="1" />
                <text x="590" y="124" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#1e3a8a">एली लिली (5 जुलाई 1983)</text>
                <text x="590" y="139" textAnchor="middle" fontSize="7.8" fill="#334155">E. coli प्लाज्मिड में A व B अलग</text>
                <text x="590" y="150" textAnchor="middle" fontSize="7.8" fill="#334155">बनाकर S–S बंध से जोड़ा गया</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (B) अन्य चिकित्सा उपयोग: वृद्धि हॉर्मोन, वैक्सीन, मोनोक्लोनल एंटीबॉडी व एंटीबायोटिक्स
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मानव वृद्धि हॉर्मोन (Human Growth Hormone):</b> बच्चों में <b>बौनापन</b> दूर करने हेतु <i>E. coli</i> में मानव वृद्धि हॉर्मोन जीन की क्लोनिंग कर कृत्रिम हॉर्मोन बनाया जाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>वैक्सीन निर्माण (Vaccines):</b> <b>हेपेटाइटिस-B, मलेरिया, इन्फ्लुएंजा, HIV, हर्पीज तथा छोटी माता</b> जैसे रोगों से बचाव के लिए सुरक्षित पुनर्योगज टीके तैयार किए जाते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मोनोक्लोनल एंटीबॉडीज (Monoclonal Antibodies):</b> <b>हाइब्रिडोमा तकनीक (Hybridoma technology)</b> से विशिष्ट एंटीजन के विरुद्ध तैयार — इनका उपयोग एलर्जी, वायरस, कैंसर तथा पादप रोगों की पहचान में होता है।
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
                सारणी 12.2: प्रमुख एंटीबायोटिक्स एवं उनके सूक्ष्मजीवी स्रोत
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>प्रतिजैविक (Antibiotic)</th>
                      <th>सूक्ष्मजीवी स्रोत (Microbial Source)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">पेनिसिलिन (Penicillin)</td>
                      <td><i>पेनिसिलियम क्राइसोजेनम (Penicillium chrysogenum)</i> / <i>P. notatum</i></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">इरिथ्रोमाइसिन (Erythromycin)</td>
                      <td><i>स्ट्रेप्टोमाइसीज इरिथ्रियस (Streptomyces erythreus)</i></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">निओमाइसिन (Neomycin)</td>
                      <td><i>स्ट्रेप्टोमाइसीज फ्रेडी (Streptomyces fradiae)</i></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (C) जीन चिकित्सा (Gene Therapy — ADA की कमी) एवं (D) आण्विक निदान (Molecular Diagnosis)
          </h3>
          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 जीन चिकित्सा (Gene Therapy — 1990)
            </span>
            • <b>परिभाषा:</b> किसी बच्चे या भ्रूण में पहचाने गए <b>जीन दोष (Gene defect)</b> का सुधार करने की तकनीक, जिसमें सामान्य कार्यशील जीन को कोशिका/ऊतक में प्रवेश कराकर त्रुटिपूर्ण जीन की क्षतिपूर्ति की जाती है।
            <br />
            • <b>प्रथम सफल प्रयोग (1990):</b> <b>4 वर्षीय लड़की</b> में <b>एडीनोसीन डीएमीनेज (ADA)</b> एंजाइम की कमी (जिससे प्रतिरक्षा तंत्र कार्य नहीं करता — SCID) को दूर करने हेतु किया गया।
            <br />
            • <b>विधि:</b> रोगी के रक्त से <b>T-लसीकाणु (Lymphocytes)</b> निकालकर संवर्धन किया गया ➔ <b>रेट्रोवायरस वाहक</b> द्वारा उनमें सामान्य <b>ADA cDNA</b> डाला गया ➔ इन्हें पुनः रोगी के शरीर में डाला गया। चूँकि ये कोशिकाएँ अमर नहीं होतीं, अतः बार-बार आधान आवश्यक होता है। <i>(अन्य अस्थायी उपाय: अस्थि मज्जा प्रत्यारोपण व एंजाइम प्रतिस्थापन चिकित्सा।)</i>
            <br />
            • <b>स्थायी उपचार (Permanent Cure):</b> यदि प्रारंभिक <b>भ्रूणीय अवस्था (Embryonic stage)</b> में ही अस्थि मज्जा कोशिकाओं में ADA उत्पादक जीन डाल दिया जाए, तो यह स्थायी उपचार हो सकता है!
          </div>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>आण्विक निदान (Molecular Diagnosis):</b> परंपरागत सीरम व मूत्र जाँच से रोग का प्रारंभिक अवस्था में पता नहीं चलता। प्रारंभिक निदान हेतु 3 आधुनिक तकनीकें:
              <br />
              • <b>(1) rDNA प्रौद्योगिकी (प्रोब + ऑटोरेडियोग्राफी):</b> रेडियोधर्मी एकल रज्जुक DNA/RNA <b>प्रोब</b> पूरक DNA से संकरित होता है; उत्परिवर्तित जीन फोटोग्राफिक फिल्म पर नहीं दिखता क्योंकि प्रोब उससे जुड़ नहीं पाता।
              <br />
              • <b>(2) PCR (Polymerase Chain Reaction):</b> रोगाणुओं की अत्यंत कम संख्या होने पर भी उनके DNA का प्रवर्धन कर <b>संदिग्ध AIDS (HIV)</b> तथा <b>कैंसर रोगियों में जीन उत्परिवर्तन</b> की प्रारंभिक पहचान।
              <br />
              • <b>(3) ELISA (Enzyme Linked Immunosorbent Assay):</b> यह <b>प्रतिजन–प्रतिरक्षी पारस्परिक क्रिया (Antigen–Antibody Interaction)</b> के सिद्धांत पर कार्य करता है — <b>AIDS (HIV), हेपेटाइटिस व रूबेला</b> के निदान में उपयोगी।
            </li>
          </ul>
        </section>
     )}

      {/* 3. पारजीवी जंतु (Transgenic Animals), नैतिक मुद्दे, GEAC, जैव-पेटेंट व बायोपाइरेसी */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram || options.includeFacts) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. पारजीवी (ट्रांसजेनिक) जंतु, नैतिक मुद्दे, GEAC, बासमती विवाद एवं बायोपाइरेसी
          </h2>

          <p data-pdf-block data-pdf-gap="1.2" className="leading-relaxed">
            <b>पारजीवी जंतु (Transgenic Animals):</b> ऐसे जंतु जिनके DNA में हस्तकौशल द्वारा एक अतिरिक्त बाहरी जीन प्रवेश कराया गया हो (उदा. चूहे, खरगोश, सूअर, भेड़, गाय, मछली)। कुल पारजीवी जंतुओं में <b>95% से अधिक चूहे (Mice)</b> हैं!
          </p>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 12.3: पारजीवी (ट्रांसजेनिक) जंतुओं के 5 प्रमुख लाभ (VVI 2/5 Marks)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>उपयोग क्षेत्र</th>
                      <th>विवरण एवं NCERT के प्रमुख उदाहरण</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">1. सामान्य शरीर क्रिया व विकास</td>
                      <td>जीन नियमन व विकास का अध्ययन (जैसे अन्य जाति से <b>इंसुलिन-समान वृद्धि कारक</b> जीन प्रवेश कराकर जैविक प्रभाव देखना)।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">2. रोगों का अध्ययन</td>
                      <td>मानव रोगों के मॉडल तैयार कर नए उपचार खोजना — <b>कैंसर, सिस्टिक फाइब्रोसिस (रेशामयता), रूमेटॉइड आर्थराइटिस व अल्जाइमर</b>।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">3. जैविक उत्पाद (Biological Products)</td>
                      <td>
                        • मानव प्रोटीन <b>α-1-एंटीट्रिप्सिन (α-1-antitrypsin):</b> फेफड़ों के रोग <b>इंफासीमा / वातास्फीति (Emphysema)</b> का उपचार।<br />
                        • <b>प्रथम पारजीवी गाय — रोजी (Rosie, 1997)</b>: इसके दूध में <b>2.4 ग्राम/लीटर</b> मानव प्रोटीन <b>α-लैक्टएल्ब्यूमिन</b> था जो मानव शिशुओं हेतु अधिक संतुलित पोषक था।
                      </td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">4. टीका सुरक्षा परीक्षण</td>
                      <td>मानव पर प्रयोग से पहले टीकों की सुरक्षा जाँच — जैसे पारजीवी चूहों पर <b>पोलियो टीका (Polio Vaccine)</b> की सुरक्षा जाँच।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">5. रासायनिक सुरक्षा / विषाक्तता परीक्षण</td>
                      <td>पारजीवी जंतुओं में विषैले पदार्थों के प्रति <b>अतिसंवेदनशील जीन</b> डालकर कम समय में रसायनों की विषाक्तता जाँचना।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-12-diagram-3"
              caption="चित्र 12.3: ADA जीन चिकित्सा (1990), आण्विक निदान (PCR/ELISA) एवं पारजीवी जंतुओं के प्रमुख उत्पाद"
            >
              <svg viewBox="0 0 680 190" className="w-full h-auto" role="img" aria-label="Gene Therapy Molecular Diagnosis and Transgenic Animals">
                <rect x="6" y="6" width="668" height="178" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">चिकित्सा व पारजीवी जंतु — त्वरित बोर्ड रिवीजन मानचित्र</text>

                {/* Box 1: ADA Gene Therapy */}
                <rect x="18" y="38" width="206" height="134" rx="7" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="121" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#991b1b">ADA जीन चिकित्सा (1990)</text>
                <text x="121" y="74" textAnchor="middle" fontSize="8.2" fill="#7f1d1d">4 वर्षीय लड़की (ADA एंजाइम कमी)</text>
                <text x="121" y="92" textAnchor="middle" fontSize="8.2" fill="#7f1d1d">↓ रक्त से T-लसीकाणु संवर्धन</text>
                <text x="121" y="110" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#991b1b">रेट्रोवायरस ➔ ADA cDNA प्रवेश</text>
                <text x="121" y="128" textAnchor="middle" fontSize="8.2" fill="#7f1d1d">↓ रोगी में पुनः आधान</text>
                <text x="121" y="148" textAnchor="middle" fontSize="8" fontWeight="700" fill="#b91c1c">स्थायी उपाय: भ्रूणीय अवस्था</text>
                <text x="121" y="161" textAnchor="middle" fontSize="7.8" fill="#7f1d1d">में जीन प्रवेश [NCERT]</text>

                {/* Box 2: Molecular Diagnosis */}
                <rect x="236" y="38" width="208" height="134" rx="7" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="340" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#1e3a8a">आण्विक निदान (प्रारंभिक पहचान)</text>
                <text x="340" y="76" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#1d4ed8">1. PCR तकनीक</text>
                <text x="340" y="90" textAnchor="middle" fontSize="7.9" fill="#1e40af">अति सूक्ष्म HIV व कैंसर उत्परिवर्तन</text>
                <line x1="252" y1="99" x2="428" y2="99" stroke="#bfdbfe" strokeWidth="1" />
                <text x="340" y="114" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#1d4ed8">2. ELISA परीक्षण</text>
                <text x="340" y="128" textAnchor="middle" fontSize="7.9" fill="#1e40af">प्रतिजन–प्रतिरक्षी सिद्धांत (AIDS)</text>
                <line x1="252" y1="137" x2="428" y2="137" stroke="#bfdbfe" strokeWidth="1" />
                <text x="340" y="152" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#1d4ed8">3. रेडियोधर्मी प्रोब</text>
                <text x="340" y="165" textAnchor="middle" fontSize="7.9" fill="#1e40af">ऑटोरेडियोग्राफी द्वारा जीन जाँच</text>

                {/* Box 3: Transgenic Animals */}
                <rect x="456" y="38" width="206" height="134" rx="7" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="559" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#166534">पारजीवी जंतु (95%+ चूहे)</text>
                <text x="559" y="76" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#14532d">गाय &ldquo;रोजी&rdquo; (Rosie, 1997)</text>
                <text x="559" y="91" textAnchor="middle" fontSize="8" fill="#166534">2.4 g/L मानव α-लैक्टएल्ब्यूमिन दूध</text>
                <line x1="472" y1="101" x2="646" y2="101" stroke="#bbf7d0" strokeWidth="1" />
                <text x="559" y="116" textAnchor="middle" fontSize="8.3" fontWeight="700" fill="#14532d">α-1-एंटीट्रिप्सिन प्रोटीन</text>
                <text x="559" y="130" textAnchor="middle" fontSize="8" fill="#166534">इंफासीमा (Emphysema) उपचार</text>
                <line x1="472" y1="139" x2="646" y2="139" stroke="#bbf7d0" strokeWidth="1" />
                <text x="559" y="154" textAnchor="middle" fontSize="8.1" fontWeight="700" fill="#14532d">पोलियो टीका व विष परीक्षण</text>
                <text x="559" y="166" textAnchor="middle" fontSize="7.8" fill="#166534">GEAC द्वारा नैतिक सुरक्षा जाँच</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">
              🔥 नैतिक मुद्दे, GEAC, बासमती जैव-पेटेंट विवाद एवं बायोपाइरेसी (VVI 2/5 Marks)
            </span>
            • <b>GEAC (Genetic Engineering Approval Committee):</b> भारत सरकार द्वारा गठित समिति जो GM अनुसंधान की वैधानिकता तथा जन-सेवाओं हेतु GM जीवों के प्रयोग की सुरक्षा का निर्णय लेती है।
            <br />
            • <b>जैव-पेटेंट व बासमती धान विवाद:</b> भारत में धान की लगभग <b>2 लाख किस्में</b> तथा <b>बासमती की 27 प्रलेखित किस्में</b> हैं। सन् <b>1997</b> में एक <b>अमेरिकी कंपनी</b> ने भारतीय बासमती को अर्ध-बौनी किस्म से संकरित कर यू.एस. पेटेंट कार्यालय से एकस्व अधिकार (Patent) ले लिया, जिसे भारत सरकार ने चुनौती देकर रद्द करवाया। (हल्दी व नीम पर भी ऐसे विवाद हुए।)
            <br />
            • <b>बायोपाइरेसी (Biopiracy — जैव दस्युता):</b> बहुराष्ट्रीय कंपनियों या अन्य संगठनों द्वारा किसी राष्ट्र या संबंधित लोगों से <b>बिना व्यवस्थित अनुमोदन व क्षतिपूरक भुगतान</b> के जैव संसाधनों का उपयोग करना <b>बायोपाइरेसी</b> कहलाता है।
            <br />
            • <b>बायोपाइरेसी का उदाहरण:</b> <b>मेडागास्कर</b> के <b>सदाबहार (Rosy Periwinkle)</b> पौधे से <b>एली लिली</b> कंपनी ने कैंसर रोधी औषधियाँ <b>विनक्रिस्टिन व विनब्लास्टिन</b> बनाकर पेटेंट कराया, पर मेडागास्कर को कोई आर्थिक लाभ नहीं दिया।
            <br />
            • <b>वैश्विक असमानता:</b> <b>विकासशील एवं अल्पविकसित राष्ट्र जैव विविधता व पारंपरिक ज्ञान में समृद्ध</b> होते हैं, जबकि विकसित (औद्योगिक) राष्ट्र आर्थिक रूप से समृद्ध पर जैव विविधता में कम होते हैं। इसकी रक्षा हेतु भारतीय संसद ने <b>जैव विविधता अधिनियम</b> व <b>भारतीय पेटेंट बिल द्वितीय संशोधन</b> पारित किया है।
          </div>

          {options.includeFacts && (
            <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
              <span className="box-title">⚡ वन-लाइनर बोर्ड बूस्टर (BSEB 1-Mark Sure-Shot)</span>
              • कपास मुकुल कृमि: <b><i>cryIAc</i> व <i>cryIIAb</i></b> | मक्का छेदक: <b><i>cryIAb</i></b> | गोल्डन राइस: <b>विटामिन A समृद्ध</b>।
              <br />
              • तंबाकू जड़ सूत्रकृमि: <b><i>Meloidogyne incognita</i></b> (नियंत्रण: <b>RNAi</b>) | प्रथम कार्बनिक राज्य: <b>सिक्किम</b>।
              <br />
              • मानव इंसुलिन (<b>एली लिली, 1983</b>): <b>A (21 AA) + B (30 AA)</b>, <b>C-पेप्टाइड अनुपस्थित</b> | प्रथम जीन चिकित्सा (<b>1990</b>): <b>ADA कमी</b>।
              <br />
              • प्रथम पारजीवी गाय: <b>रोजी (1997 — 2.4 g/L α-लैक्टएल्ब्यूमिन)</b> | इंफासीमा: <b>α-1-एंटीट्रिप्सिन</b> | ELISA सिद्धांत: <b>प्रतिजन–प्रतिरक्षी</b>।
            </div>
         )}
        </section>
     )}
    </>
 );
};
