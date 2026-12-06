import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface Chapter16FullNotesProps {
  options: PrintOptions;
}

export const Chapter16FullNotes: React.FC<Chapter16FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* ==================== TOPIC 1: प्रदूषण, प्रदूषक एवं वायु प्रदूषण ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. प्रदूषण (Pollution), प्रदूषक एवं वायु प्रदूषण (भोपाल गैस त्रासदी सहित)
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
                <span className="box-title">
                  ⭐ प्रदूषण एवं प्रदूषक के प्रकार (पर्यावरण संरक्षण अधिनियम — 1986)
                </span>
                • <b>प्रदूषण (Pollution):</b> भूमि, जल व वायुमंडल के भौतिक, रासायनिक या जैविक गुणों में होने वाला कोई भी अवांछित परिवर्तन जो मानव व अन्य जीवों के लिए हानिकारक हो। भारत सरकार ने <b>पर्यावरण (संरक्षण) अधिनियम 1986</b> पारित किया।
                <br />• <b>प्रदूषक (Pollutants) के 2 वर्ग:</b>
                <br />&nbsp;&nbsp;(1) <b>जैव निम्नीकरणीय (Biodegradable):</b> सूक्ष्मजीवों द्वारा अपघटित होने वाले — <i>वाहित मल (Sewage), कृषि अपशिष्ट, कागज, लकड़ी, पत्ती</i>।
                <br />&nbsp;&nbsp;(2) <b>जैव अनिम्नीकरणीय (Non-biodegradable):</b> जो आसानी से अपघटित नहीं होते — <i>प्लास्टिक, रसायन (DDT), भारी धातुएँ, रेडियोधर्मी पदार्थ</i>।
                <br />• <b>प्रदूषण के 5 प्रकार:</b> वायु, जल, ध्वनि (शोर), भूमि (मृदा) तथा विकिरण प्रदूषण।
              </div>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                वायु प्रदूषण (Air Pollution) — कारक, वर्ग, प्रभाव एवं नियंत्रण
              </h3>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>9 प्रमुख कारक:</b> कार्बनिक यौगिकों, नाइट्रोजन के ऑक्साइड (NOₓ) व सल्फर यौगिकों की बढ़ती सांद्रता, स्वचालित वाहनों का धुआँ/निर्वातक, औद्योगिक धुआँ, घरेलू अपमार्जक व पीड़कनाशी, एरोसॉल, क्षोभमंडलीय ओजोन (बुरा ओजोन), तथा प्राकृतिक प्रदूषक (ज्वालामुखी गैसें, परागकण, धूल कण)।
                  <br />• <i>विशेष ऐतिहासिक नोट:</i> पश्चिमी मध्य अफ्रीका के <b>कैमरून (Cameroon — लेक न्योस)</b> में <b>अगस्त 1986</b> में ज्वालामुखी गैस रिसाव से हजारों लोगों की मृत्यु हो गई थी।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>वायु प्रदूषकों के 2 वर्ग:</b> (1) <b>प्राथमिक प्रदूषक</b> (जो सीधे स्रोत से वायु में मिलते हैं — <b>SO₂, CO, NOₓ</b>); (2) <b>द्वितीयक प्रदूषक</b> (प्राथमिक प्रदूषकों की आपसी रासायनिक क्रिया से बने — <b>PAN / पेरॉक्सी एसिटिल नाइट्रेट</b>, स्मॉग)।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>प्रमुख दुष्प्रभाव:</b> फ्लोराइड व PAN पत्तीदार सब्जियों को नुकसान पहुँचाते हैं; NOₓ व फ्लोराइड फसल उत्पादकता घटाते हैं; <b>SO₂ से लाइकेन की मृत्यु</b> होती है (SO₂ सूचक) तथा मानव आँख व गले में रूखापन आता है; हाइड्रोकार्बन से <b>कैंसर</b>; PAN से आँखों में जलन व फेफड़ों को क्षति; <b>CO (कार्बन मोनोऑक्साइड)</b> से <b>हृदय-वाहिका तंत्र (Cardiovascular system)</b> को क्षति; रुई के महीन धूलकण से श्वसन व <b>दमा (Asthma)</b> रोग।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>प्रदूषित शहर व नियंत्रण उपकरण:</b> CPCB (अगस्त 2003) की सूची में अहमदाबाद प्रथम व कानपुर द्वितीय स्थान पर रहे; 1990 के वैश्विक अध्ययन में <b>दिल्ली 4थे स्थान</b> पर थी। <b>नियंत्रण उपकरण:</b> <b>स्थिर वैद्युत अवक्षेपित्र (Electrostatic Precipitator — 99% कणिकीय पदार्थ हटाता है)</b>, मार्जक (Scrubber — SO₂ हटाता है), उत्प्रेरक परिवर्तक (Pt-Pd-Rh), तथा दिल्ली में <b>CNG</b> बसें।
                </li>
              </ul>

              <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
                <span className="box-title">
                  🔥 भोपाल गैस त्रासदी (Bhopal Gas Tragedy — 1-Mark व 2-Mark VVI)
                </span>
                <b>2–3 दिसंबर 1984 की मध्यरात्रि</b> को भोपाल स्थित <b>यूनियन कार्बाइड कंपनी (Union Carbide)</b> के कीटनाशक कारखाने से अत्यंत जहरीली गैस <b>मिथाइल आइसोसाइनेट (MIC — Methyl Isocyanate)</b> <i>(व फॉस्जीन)</i> का रिसाव हुआ, जिससे हजारों लोगों की मृत्यु हो गई व लाखों लोग आँख और श्वसन रोगों से पीड़ित हुए।
              </div>
            </>
         )}
        </section>
     )}

      {/* ==================== TOPIC 2: हरितगृह प्रभाव, ग्लोबल वार्मिंग, ओजोन व अम्ल वर्षा ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. हरितगृह प्रभाव, ग्लोबल वार्मिंग, ओजोन परत क्षरण एवं अम्लीय वर्षा
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <ul className="pl-5 list-disc space-y-1.5 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>हरितगृह प्रभाव (Greenhouse Effect) एवं ग्लोबल वार्मिंग:</b> जीवाश्म ईंधन के दहन व वन कटाई से वायुमंडल में CO₂ बढ़ी है। CO₂ व अन्य हरितगृह गैसें पृथ्वी से परावर्तित <b>अवरक्त (Infrared)</b> ऊष्मीय किरणों को सोखकर बाहर जाने से रोकती हैं। <b>4 मुख्य हरितगृह गैसें:</b> <b>CO₂ (60%)</b>, <b>CH₄ (20%)</b>, <b>CFCs (14%)</b>, तथा <b>N₂O (6%)</b>।
                  <br />• <b>ग्लोबल वार्मिंग का खतरा:</b> पृथ्वी का औसत ताप बढ़ना (अनुमानित वृद्धि <b>1.5°C से 4.5°C</b>) ➔ <b>ध्रुवीय हिमटोप (Polar ice caps)</b> पिघलना ➔ समुद्र का जलस्तर बढ़ना ➔ तटीय क्षेत्र व द्वीप जलमग्न।
                  <br />• <b>4 नियंत्रण उपाय:</b> (1) जीवाश्म ईंधन का कम उपयोग, (2) अधिक से अधिक वृक्षारोपण, (3) जनसंख्या नियंत्रण, (4) ऊर्जा संरक्षण व दक्ष उपयोग।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>ओजोन परत (Ozone Layer — O₃) एवं मॉन्ट्रियल प्रोटोकॉल:</b> अधिकांश वायुमंडलीय गैसें ट्रोपोस्फियर में होती हैं, जबकि <b>अच्छा ओजोन समतापमंडल (Stratosphere) में 16 km से 50 km की ऊँचाई</b> पर पाया जाता है। यह सूर्य की घातक <b>पराबैंगनी (UV-B)</b> किरणों से रक्षा करता है (UV-B से <b>हिम-अंधता / Snow-blindness</b> व त्वचा कैंसर होता है)।
                  <br />• ओजोन की मोटाई का मात्रक = <b>डॉब्सन इकाई (Dobson Unit — DU)</b>। सर्वाधिक घातक CFC = <b>फ्रिऑन (CCl₂F₂)</b>।
                  <br />• <b>मॉन्ट्रियल प्रोटोकॉल (Montreal Protocol):</b> CFC व ओजोन क्षयकारी रसायनों के उत्सर्जन को कम करने हेतु <b>1987 में मॉन्ट्रियल (कनाडा)</b> में हस्ताक्षरित तथा <b>जनवरी 1989</b> से प्रभावी हुआ।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>अम्लीय वर्षा (Acid Rain — VVI):</b> वायुमंडल में मौजूद SO₂ व NO₂ वर्षा के जल से क्रिया कर प्रबल अम्ल बनाते हैं:
                  <br /><code>SO₂ + H₂O ➔ H₂SO₄ (सल्फ्यूरिक अम्ल)</code> &nbsp;|&nbsp; <code>NO₂ + H₂O ➔ HNO₃ (नाइट्रिक अम्ल)</code>
                  <br />• <b>प्रभाव:</b> जीव-जंतु, मकानों/ऐतिहासिक स्मारकों (ताजमहल का संगमरमर कैंसर), पुलों व सड़कों को क्षति; पत्तियों में प्रकाश संश्लेषण धीमा पड़ना। <b>लाइकेन (Lichens) अम्ल वर्षा व SO₂ प्रदूषण के सर्वोत्तम जैव संकेतक</b> हैं।
                </li>
              </ul>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-16-diagram-1"
              caption="चित्र 16.1: प्रमुख हरितगृह गैसों का सापेक्ष योगदान (CO₂ 60%, CH₄ 20%, CFC 14%, N₂O 6%) एवं अम्ल वर्षा व ओजोन परत"
            >
              <svg viewBox="0 0 680 198" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="198" fill="#ffffff" />
                <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                  हरितगृह गैसों का योगदान (%) एवं समतापमंडलीय ओजोन परत संरक्षण
                </text>

                {/* Left: Greenhouse Pie */}
                <g transform="translate(155, 110)">
                  <circle r="62" fill="#fee2e2" stroke="#b91c1c" strokeWidth="1.5" />
                  {/* 60% CO2 */}
                  <path d="M 0,0 L 0,-62 A 62,62 0 1,1 -36.4,50.2 Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.2" />
                  {/* 20% CH4 */}
                  <path d="M 0,0 L -36.4,50.2 A 62,62 0 0,1 -59,-19 Z" fill="#fde047" stroke="#a16207" strokeWidth="1.2" />
                  {/* 14% CFC */}
                  <path d="M 0,0 L -59,-19 A 62,62 0 0,1 -22.8,-57.6 Z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.2" />
                  {/* 6% N2O */}
                  <path d="M 0,0 L -22.8,-57.6 A 62,62 0 0,1 0,-62 Z" fill="#86efac" stroke="#15803d" strokeWidth="1.2" />

                  <text x="24" y="6" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7f1d1d">CO₂</text>
                  <text x="24" y="19" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#7f1d1d">60%</text>
                  <text x="-34" y="16" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#713f12">CH₄ 20%</text>
                  <text x="-34" y="-22" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1e3a8a">CFC 14%</text>
                  <text x="-8" y="-44" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#14532d">N₂O 6%</text>
                  <text x="0" y="79" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e293b">हरितगृह गैसों का योगदान</text>
                </g>

                <line x1="312" y1="30" x2="312" y2="188" stroke="#cbd5e1" strokeDasharray="4,3" />

                {/* Right: Ozone & Acid Rain summary */}
                <g transform="translate(332, 32)">
                  <rect x="0" y="2" width="330" height="72" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.4" />
                  <text x="165" y="20" textAnchor="middle" fontSize="10.8" fontWeight="bold" fill="#1e40af">
                    समतापमंडल (16–50 km): अच्छा ओजोन (O₃)
                  </text>
                  <text x="165" y="36" textAnchor="middle" fontSize="9.5" fill="#1d4ed8">
                    UV-B किरणों को रोकता है • मोटाई = डॉब्सन इकाई (DU)
                  </text>
                  <text x="165" y="51" textAnchor="middle" fontSize="9.5" fill="#991b1b">
                    क्षरण: फ्रिऑन (CCl₂F₂ / CFC) के क्लोरीन परमाणु द्वारा
                  </text>
                  <text x="165" y="65" textAnchor="middle" fontSize="9.3" fontWeight="bold" fill="#065f46">
                    मॉन्ट्रियल प्रोटोकॉल: 1987 हस्ताक्षरित, जन. 1989 प्रभावी
                  </text>

                  <rect x="0" y="84" width="330" height="68" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="1.4" />
                  <text x="165" y="102" textAnchor="middle" fontSize="10.8" fontWeight="bold" fill="#92400e">
                    अम्लीय वर्षा (Acid Rain — pH &lt; 5.6)
                  </text>
                  <text x="165" y="118" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#78350f">
                    SO₂ + H₂O ➔ H₂SO₄  |  NO₂ + H₂O ➔ HNO₃
                  </text>
                  <text x="165" y="135" textAnchor="middle" fontSize="9.4" fill="#475569">
                    स्मारक (संगमरमर कैंसर) व फसलें नष्ट • सूचक = लाइकेन
                  </text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 3: जल प्रदूषण, जैव आवर्धन, ठोस अपशिष्ट व जैविक खेती ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. जल प्रदूषण, जैव आवर्धन (Biomagnification), ठोस अपशिष्ट व जैविक खेती
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>जल प्रदूषण (Water Pollution):</b> भारत की लगभग <b>70% नदियाँ</b> प्रदूषित हो चुकी हैं। <b>8 प्रमुख कारण:</b> (1) घरेलू अपमार्जक/साबुन (झाग), (2) वाहित मल जल, (3) औद्योगिक अपशिष्ट, (4) कृषि स्रोत व रासायनिक उर्वरक, (5) पीड़कनाशी, (6) तापीय प्रदूषण (गर्म जल), (7) भारी धातुएँ (आर्सेनिक, सीसा, पारा — अत्यंत विषैली व उपचार संयंत्र को नुकसान), (8) शव प्रवाह।
                  <br />• <b>प्रमुख NCERT अवधारणाएँ:</b> वाहित मल से जल की <b>BOD (Biochemical Oxygen Demand)</b> बढ़ जाती है व घुलित O₂ घटती है; नाइट्रोजन/फॉस्फोरस बढ़ने से <b>शैवाल प्रस्फुटन (Algal Bloom)</b> व झीलों का <b>सुपोषण (Eutrophication)</b> होता है।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>नियंत्रण के 4 उपाय एवं गंगा कार्य योजना:</b> (1) रासायनिक खाद के बदले निम्नीकरणीय खाद, (2) उद्योग आबादी से दूर व उपचारित जल निकासी, (3) शव नदी में न फेंकना, (4) गर्म औद्योगिक जल को ठंडा करने वाले तालाबों से गुजारना। भारत सरकार ने <b>1985 में 250 करोड़ रुपये</b> की <b>गंगा कार्य योजना (Ganga Action Plan)</b> शुरू की।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>जैव आवर्धन (Biomagnification — VVI 2 Marks):</b> खाद्य शृंखला के <b>क्रमिक ऊपरी पोषी स्तरों में</b> अनिम्नीकरणीय विषैले पदार्थ (जैसे <b>DDT, पारा / Mercury</b>) की सांद्रता लगातार बढ़ती जाती है।
                  <br />• <i>पक्षी पर प्रभाव:</i> उच्च DDT (25 ppm) पक्षियों में कैल्शियम उपापचय बाधित करता है ➔ अंडों का कवच पतला होकर समय से पहले टूट जाता है!
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>खरपतवारनाशी (Weedicides):</b> <b>2,4-D (Dichlorophenoxy acetic acid)</b> के अधिक प्रयोग से प्राणियों में शारीरिक विकृतियाँ व चर्म रोग तथा पौधों की जड़ों में गाँठ (Tumour) बन जाती है, जिससे पोषक अवशोषण रुक जाता है।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>ठोस अपशिष्ट (Solid Waste) एवं जैविक खेती:</b> खुले कूड़े पर मक्खी, मच्छर व चूहे पनपते हैं ➔ <b>मलेरिया, फाइलेरिया, डेंगू</b> फैलता है। <b>3 वर्ग:</b> (1) जैव निम्नीकरणीय (पत्ती, सब्जी छिलका, लकड़ी), (2) जैव अनिम्नीकरणीय (प्लास्टिक), (3) पुनर्चक्रणीय (धातुएँ) — साथ ही बेंगलुरु के <b>अहमद खान का पॉलीब्लेंड</b> व <b>ई-अपशिष्ट (E-waste)</b>।
                  <br />• <b>जैविक खेती (Organic Farming):</b> पेड़-पौधों के अवशेष, गोबर/मल-मूत्र व कृषि अपशिष्ट से जैविक खाद बनाकर मृदा की उर्वरता व फसल उत्पादकता बढ़ाना (शून्य अपशिष्ट मॉडल — सोनीपत के <b>रमेश चंद्र डागर</b>)।
                </li>
              </ul>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-16-diagram-2"
              caption="चित्र 16.2: जलीय खाद्य शृंखला में DDT का जैव आवर्धन (0.003 ppb से मत्स्यभक्षी पक्षी में 25 ppm तक वृद्धि)"
            >
              <svg viewBox="0 0 680 155" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="155" fill="#ffffff" />
                <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                  जलीय खाद्य शृंखला में DDT का जैव आवर्धन (Biomagnification)
                </text>

                <defs>
                  <marker id="arrBio" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                    <polygon points="0 0, 7 3.5, 0 7" fill="#dc2626" />
                  </marker>
                </defs>

                {/* Step 1 */}
                <rect x="14" y="42" width="106" height="62" rx="7" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />
                <text x="67" y="64" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0369a1">तालाब का जल</text>
                <text x="67" y="81" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#0c4a6e">0.003 ppb</text>
                <text x="67" y="95" textAnchor="middle" fontSize="8.5" fill="#475569">(न्यूनतम DDT)</text>

                <line x1="120" y1="73" x2="144" y2="73" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arrBio)" />

                {/* Step 2 */}
                <rect x="148" y="42" width="108" height="62" rx="7" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.4" />
                <text x="202" y="64" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#15803d">प्राणिप्लवक</text>
                <text x="202" y="81" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#14532d">0.04 ppm</text>
                <text x="202" y="95" textAnchor="middle" fontSize="8.5" fill="#475569">(Zooplankton)</text>

                <line x1="256" y1="73" x2="280" y2="73" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arrBio)" />

                {/* Step 3 */}
                <rect x="284" y="42" width="108" height="62" rx="7" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.4" />
                <text x="338" y="64" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#854d0e">छोटी मछली</text>
                <text x="338" y="81" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#713f12">0.5 ppm</text>
                <text x="338" y="95" textAnchor="middle" fontSize="8.5" fill="#475569">(Small Fish)</text>

                <line x1="392" y1="73" x2="416" y2="73" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arrBio)" />

                {/* Step 4 */}
                <rect x="420" y="42" width="108" height="62" rx="7" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.4" />
                <text x="474" y="64" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#9a3412">बड़ी मछली</text>
                <text x="474" y="81" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#7c2d12">2 ppm</text>
                <text x="474" y="95" textAnchor="middle" fontSize="8.5" fill="#475569">(Large Fish)</text>

                <line x1="528" y1="73" x2="552" y2="73" stroke="#dc2626" strokeWidth="2" markerEnd="url(#arrBio)" />

                {/* Step 5 */}
                <rect x="556" y="42" width="112" height="62" rx="7" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
                <text x="612" y="62" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#991b1b">मत्स्यभक्षी पक्षी</text>
                <text x="612" y="79" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#7f1d1d">25 ppm (सर्वाधिक)</text>
                <text x="612" y="94" textAnchor="middle" fontSize="8.3" fill="#991b1b">पतला अण्डकवच ➔ टूटना</text>

                <text x="340" y="132" textAnchor="middle" fontSize="9.8" fontWeight="bold" fill="#b91c1c">
                  प्रत्येक ऊपरी पोषी स्तर पर अनिम्नीकरणीय विष (DDT / पारा) की सांद्रता कई गुना बढ़ती जाती है!
                </text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* ==================== TOPIC 4: विकिरण प्रदूषण, ध्वनि प्रदूषण एवं वनोन्मूलन ==================== */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. विकिरण प्रदूषण, ध्वनि (शोर) प्रदूषण एवं वनोन्मूलन / वन संरक्षण आंदोलन
          </h2>

          {(options.includeOverview || options.includeKeyPoints) && (
            <>
              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                (A) विकिरण प्रदूषण (Radioactive Pollution)
              </h3>
              <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>स्रोत:</b> (1) <b>प्राकृतिक स्रोत:</b> यूरेनियम-235, रेडियम-224, रेडॉन-222; (2) <b>मानव निर्मित स्रोत:</b> प्लूटोनियम/थोरियम का खनन व शुद्धिकरण, नाभिकीय शस्त्र तथा नाभिकीय रिएक्टर।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>नाभिकीय शस्त्र (ऐतिहासिक तथ्य):</b> <b>1945 में जापान में पहला परमाणु बम हिरोशिमा (6 अगस्त) तथा दूसरा नागासाकी (9 अगस्त)</b> पर गिराया गया था। नाभिकीय विखंडन में <b>U-235 व Pu-239</b> तथा संलयन में <b>लिथियम या हाइड्रोजन</b> का प्रयोग होता है।
                </li>
                <li data-pdf-block data-pdf-gap="1.1">
                  <b>नाभिकीय रिएक्टर, प्रभाव व नियंत्रण:</b> रिएक्टर के प्रशीतक व ईंधन दोनों से विकिरण निकलता है; रेडियोएक्टिव अपशिष्ट (आयोडीन व फॉस्फोरस समस्थानिक) जल/स्लाइम/मछलियों से मानव शरीर में पहुँचकर <b>रक्त कैंसर (ल्यूकेमिया)</b> व <b>उत्परिवर्तन दर में वृद्धि</b> करते हैं। <b>4 नियंत्रण:</b> रिसाव रोकथाम, नियमित विकिरण जाँच, कड़े सुरक्षा उपाय, तथा अपशिष्ट को ढालयुक्त पात्रों में पृथ्वी के <b>500 m नीचे चट्टानों</b> में सुरक्षित दफनाना।
                </li>
              </ul>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                (B) ध्वनि या शोर प्रदूषण (Noise Pollution)
              </h3>
              <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
                • भारत में <b>वायु (प्रदूषण निवारण एवं नियंत्रण) अधिनियम 1981</b> में <b>1987 में संशोधन</b> कर शोर को वायु प्रदूषक के रूप में शामिल किया गया।
                <br />• <b>मात्रक:</b> <b>डेसीबल (dB)</b>। साधारण सहनीय स्तर = <b>25–30 dB</b>; <b>80 dB</b> पर बेचैनी; <b>130–140 dB</b> पर पीड़ा व सिरदर्द; <b>जेट विमान की उड़ान = 150 dB</b> (कर्णपटह क्षति व स्थायी बहरापन)।
                <br />• <b>5 दुष्प्रभाव:</b> बहरापन, सिरदर्द/उच्च रक्तचाप/हृदय रोग, <b>एड्रिनल हार्मोन (एड्रीनैलिन)</b> के स्राव में वृद्धि, गंभीर मानसिक तनाव, तथा संवेदनशीलता व भावनाओं पर कुप्रभाव।
                <br />• <b>5 नियंत्रण उपाय:</b> कम शोर वाली मशीनें, मशीनों में नियमित ग्रीस व तेल, उद्योग आबादी से दूर, वाहनों/विमानों में कम शोर इंजन, लाउडस्पीकर पर प्रतिबंध।
              </div>

              <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
                (C) वनोन्मूलन (Deforestation) एवं वन संरक्षण में जन भागीदारी (VVI)
              </h3>
              <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
                • <b>वनोन्मूलन (Deforestation):</b> वन क्षेत्रों का वन-रहित क्षेत्रों में परिवर्तन (प्रमुख कारण: बढ़ती आबादी — कृषि भूमि, मकान, ईंधन, फर्नीचर)। इससे वायुमंडल में CO₂ बढ़ती है व जैव विविधता घटती है।
                <br />• <b>पुनर्वनीकरण (Reforestation):</b> नष्ट हुए वन के स्थान पर पुनः वन लगाना। <b>वनवर्धन (Silviculture):</b> जंगलों के विकास हेतु वृक्षों की वैज्ञानिक खेती।
                <br />• <b>अमृता देवी विश्नोई (1731, जोधपुर, राजस्थान):</b> राजा के महल निर्माण हेतु खेजड़ी वृक्ष काटने के विरोध में अमृता देवी, उनकी 3 बेटियों व सैकड़ों विश्नोई लोगों ने पेड़ों से चिपककर अपने प्राण दे दिए। इनके सम्मान में भारत सरकार ने <b>अमृता देवी विश्नोई वन्यजीव संरक्षण पुरस्कार</b> प्रारंभ किया।
                <br />• <b>चिपको आंदोलन (1974, गढ़वाल हिमालय):</b> <b>सुंदरलाल बहुगुणा</b> के नेतृत्व एवं स्थानीय महिलाओं के अदम्य साहस से ठेकेदारों से पेड़ों को चिपककर बचाया गया। (साथ ही 1980 के दशक में भारत सरकार की <b>संयुक्त वन प्रबंधन / JFM</b> पहल)।
              </div>
            </>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-16-diagram-3"
              caption="चित्र 16.3: ध्वनि तीव्रता (डेसीबल dB) पैमाना एवं भारत के प्रमुख पर्यावरण संरक्षण अधिनियम व आंदोलन"
            >
              <svg viewBox="0 0 680 182" className="w-full h-auto bg-white">
                <rect x="0" y="0" width="680" height="182" fill="#ffffff" />
                <text x="340" y="19" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e293b">
                  ध्वनि प्रदूषण तीव्रता पैमाना (dB) एवं प्रमुख पर्यावरण अधिनियम/आंदोलन
                </text>

                {/* Decibel Scale bar */}
                <rect x="24" y="36" width="150" height="36" rx="5" fill="#dcfce7" stroke="#15803d" strokeWidth="1.4" />
                <text x="99" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#166534">25–30 dB</text>
                <text x="99" y="65" textAnchor="middle" fontSize="8.8" fill="#15803d">साधारण सहनीय ध्वनि</text>

                <rect x="184" y="36" width="150" height="36" rx="5" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.4" />
                <text x="259" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#854d0e">80 dB</text>
                <text x="259" y="65" textAnchor="middle" fontSize="8.8" fill="#a16207">बेचैनी व शोर आरंभ</text>

                <rect x="344" y="36" width="150" height="36" rx="5" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.4" />
                <text x="419" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#9a3412">130–140 dB</text>
                <text x="419" y="65" textAnchor="middle" fontSize="8.8" fill="#c2410c">तीव्र पीड़ा व सिरदर्द</text>

                <rect x="504" y="36" width="152" height="36" rx="5" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.5" />
                <text x="580" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#991b1b">150 dB (जेट विमान)</text>
                <text x="580" y="65" textAnchor="middle" fontSize="8.8" fill="#b91c1c">कर्णपटह क्षति / बहरापन</text>

                {/* Timeline of Acts & Movements */}
                <rect x="24" y="88" width="632" height="80" rx="8" fill="#f8fafc" stroke="#475569" strokeWidth="1.3" />
                <text x="340" y="106" textAnchor="middle" fontSize="10.8" fontWeight="bold" fill="#0f172a">
                  बिहार बोर्ड VVI वर्ष-सारणी (एक नजर में याद करें):
                </text>
                <text x="340" y="125" textAnchor="middle" fontSize="9.6" fontWeight="bold" fill="#065f46">
                  1731: अमृता देवी विश्नोई (जोधपुर)  •  1974: चिपको आंदोलन (गढ़वाल)  •  1981: वायु अधिनियम (1987 में शोर शामिल)
                </text>
                <text x="340" y="143" textAnchor="middle" fontSize="9.6" fontWeight="bold" fill="#1e40af">
                  2–3 दिस. 1984: भोपाल गैस त्रासदी (MIC)  •  1985: गंगा कार्य योजना  •  1986: पर्यावरण संरक्षण अधिनियम
                </text>
                <text x="340" y="160" textAnchor="middle" fontSize="9.6" fontWeight="bold" fill="#9a3412">
                  1987: मॉन्ट्रियल प्रोटोकॉल (1989 प्रभावी)  •  1980s: संयुक्त वन प्रबंधन (JFM)
                </text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
