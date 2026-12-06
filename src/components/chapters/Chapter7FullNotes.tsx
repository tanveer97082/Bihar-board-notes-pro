import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter7FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. जीवन की उत्पत्ति के सिद्धांत, रेड्डी-पाश्चर प्रयोग, बिग बैंग व ओपेरिन-हाल्डेन */}
      {(options.includeOverview || options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जीवन की उत्पत्ति (Origin of Life), बिग बैंग, ओपेरिन-हाल्डेन एवं मिलर प्रयोग
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ जीवन की उत्पत्ति के ऐतिहासिक सिद्धांत
            </span>
            • <b>1. स्वतः जननवाद / अजीवात जीवोत्पत्ति (Spontaneous Generation):</b> पुरानी मान्यता कि जीव निर्जीव पदार्थों (जैसे नील नदी के कीचड़) से मछली, मेंढक व साँप के रूप में अपने आप पैदा हो गए।
            <br />
            • <b>फ्रांसिस्को रेड्डी का प्रयोग (Francesco Redi, 1668):</b> दो जार में सड़ा मांस रखा — <b>खुले जार</b> में मक्खियाँ बैठीं और अंडे/लार्वा से नए जीव बने, जबकि <b>कागज से ढके बंद जार</b> में कोई जीवन नहीं बना। निष्कर्ष: जीवन निर्जीव से नहीं बल्कि पूर्व-स्थित जीव से बनता है।
            <br />
            • <b>लुई पाश्चर का स्वान-नेक फ्लास्क प्रयोग (Louis Pasteur):</b> मृत यीस्ट के घोल वाले दो फ्लास्क लिए — <b>S-आकार की गर्दन वाले बंद जीवाणुरहित फ्लास्क</b> में कोई जीव नहीं बना, जबकि <b>गर्दन तोड़े गए खुले फ्लास्क</b> में हवा से सूक्ष्मजीव आए और नए जीव उत्पन्न हुए। इस प्रकार <b>स्वतः जननवाद पूर्णतः खारिज</b> हुआ (जीवात जीवोत्पत्ति सिद्ध)।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            ब्रह्मांड, पृथ्वी की उत्पत्ति व ओपेरिन-हाल्डेन का रासायनिक विकास सिद्धांत
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बिग बैंग सिद्धांत (Big Bang Theory — जॉर्ज लैमैत्रे / Georges Lemaître, 1927–31):</b> ब्रह्मांड लगभग <b>20 बिलियन वर्ष पूर्व (20 BYA)</b> एक महाविस्फोट से बना। मिल्की वे आकाशगंगा में पृथ्वी लगभग <b>4.5 बिलियन वर्ष पूर्व</b> बनी तथा पृथ्वी पर जीवन लगभग <b>4.0 बिलियन वर्ष पूर्व</b> प्रारंभ हुआ।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>आदिम पृथ्वी की दशा:</b> वायुमंडल अनुपस्थित, तापमान लगभग <b>800°C</b>, वातावरण <b>अपचायक (Reducing — मुक्त O<sub>2</sub> अनुपस्थित)</b>। जलवाष्प, मेथेन (CH<sub>4</sub>), अमोनिया (NH<sub>3</sub>) व CO<sub>2</sub> गैसें थीं। UV किरणों ने H<sub>2</sub>O को H<sub>2</sub> व O<sub>2</sub> में तोड़ा; हल्की H<sub>2</sub> उड़ गई और O<sub>2</sub> ने NH<sub>3</sub> व CH<sub>4</sub> से मिलकर H<sub>2</sub>O, CO<sub>2</sub> तथा बाद में <b>ओजोन परत (O<sub>3</sub>)</b> बनाई।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>ओपेरिन-हाल्डेन सिद्धांत (A. I. Oparin — रूस, पुस्तक <i>The Origin of Life</i>; J. B. S. Haldane — इंग्लैंड):</b> आदिम महासागर में CH<sub>4</sub>, NH<sub>3</sub> व जल मिलकर <b>गर्म तनु सूप (Hot Dilute Soup)</b> बने → सरल शर्करा, वसा, अमीनो अम्ल व न्यूक्लियोटाइड → लिपिड परत युक्त <b>प्रोटोबायोन्ट / इयोबायोन्ट</b> → <b>3.0 BYA</b> प्रथम अकोशिकीय रूप → <b>2.0 BYA</b> प्रथम प्रोकैरियोटिक कोशिका (<b>आद्य जीवाणु / Archaebacteria</b> — अवायवीय व रसायन-विषमपोषी) → <b>1.5 BYA</b> प्रथम यूकैरियोटिक कोशिका। वर्तमान वातावरण ऑक्सीकारक है।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 स्टैनले मिलर एवं हेरोल्ड यूरे का प्रयोग (S. L. Miller, 1953) — 5-Mark VVI</span>
            ओपेरिन-हाल्डेन के रासायनिक विकास को प्रयोगशाला में सिद्ध करने के लिए <b>स्टैनले मिलर (1953)</b> ने बंद फ्लास्क में <b>CH<sub>4</sub>, NH<sub>3</sub>, H<sub>2</sub> (2:1:2)</b> तथा उबलते जल की वाष्प को <b>800°C</b> पर टंगस्टन इलेक्ट्रोड से लगातार <b>विद्युत चिंगारी (Spark Discharge)</b> दी (ऑक्सीजन अनुपस्थित)। कंडेनसर से ठंडा होकर एकत्र द्रव के विश्लेषण में <b>अमीनो अम्ल (ग्लाइसीन, ऐलेनीन, एस्पार्टिक अम्ल)</b> प्राप्त हुए → <b>रासायनिक विकास प्रायोगिक रूप से सिद्ध!</b>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-7-diagram-1"
              caption="चित्र 7.1: स्टैनले मिलर का विद्युत विसर्जन उपकरण (1953 — 800°C पर CH₄, NH₃, H₂ व H₂O से अमीनो अम्ल का संश्लेषण)"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="Stanley Miller Spark Discharge Apparatus">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d">स्टैनले मिलर का प्रयोग (1953 — रासायनिक विकास का प्रमाण)</text>
                {/* Spark chamber */}
                <circle cx="215" cy="96" r="46" fill="#fefce8" stroke="#ca8a04" strokeWidth="2" />
                {/* Electrodes */}
                <line x1="175" y1="74" x2="202" y2="88" stroke="#1e293b" strokeWidth="3" />
                <line x1="255" y1="74" x2="228" y2="88" stroke="#1e293b" strokeWidth="3" />
                <text x="215" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626">⚡</text>
                <text x="215" y="109" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#854d0e">CH₄ + NH₃ + H₂</text>
                <text x="215" y="122" textAnchor="middle" fontSize="8.8" fill="#92400e">+ H₂O वाष्प (800°C)</text>
                <text x="115" y="66" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">टंगस्टन इलेक्ट्रोड</text>
                <text x="115" y="78" textAnchor="middle" fontSize="8.5" fill="#dc2626">(विद्युत चिंगारी)</text>

                {/* Boiling flask left */}
                <circle cx="95" cy="148" r="28" fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
                <text x="95" y="146" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">उबलता जल</text>
                <text x="95" y="158" textAnchor="middle" fontSize="8.5" fill="#1d4ed8">(भाप स्रोत)</text>
                <path d="M 95 120 L 95 96 L 169 96" fill="none" stroke="#2563eb" strokeWidth="2.5" />

                {/* Condenser right */}
                <line x1="261" y1="96" x2="388" y2="96" stroke="#0f766e" strokeWidth="3" />
                <rect x="292" y="82" width="70" height="28" rx="6" fill="#ccfbf1" stroke="#0f766e" strokeWidth="1.5" />
                <text x="327" y="100" textAnchor="middle" fontSize="9" fontWeight="700" fill="#115e59">संघनित्र (Condenser)</text>
                <text x="327" y="74" textAnchor="middle" fontSize="8.5" fill="#0f766e">ठंडा जल अंदर / बाहर</text>

                {/* U-trap & collection */}
                <path d="M 388 96 L 388 158 C 388 174, 428 174, 428 158 L 428 130" fill="none" stroke="#b91c1c" strokeWidth="3" />
                <rect x="372" y="150" width="72" height="26" rx="5" fill="#fee2e2" stroke="#dc2626" />
                <text x="408" y="167" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">कार्बनिक द्रव</text>

                {/* Result summary box */}
                <rect x="466" y="48" width="194" height="142" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="563" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">प्रयोग के मुख्य निष्कर्ष</text>
                <text x="478" y="88" fontSize="9.5" fill="#1e293b">• ताप: <tspan fontWeight="700">800°C</tspan> (O₂ अनुपस्थित)</text>
                <text x="478" y="105" fontSize="9.5" fill="#1e293b">• गैस अनुपात: <tspan fontWeight="700">CH₄:NH₃:H₂ = 2:1:2</tspan></text>
                <text x="478" y="122" fontSize="9.5" fill="#1e293b">• प्राप्त अणु: <tspan fontWeight="700" fill="#15803d">अमीनो अम्ल</tspan></text>
                <text x="478" y="138" fontSize="9" fill="#334155">  (ग्लाइसीन, ऐलेनीन, एस्पार्टिक)</text>
                <text x="478" y="156" fontSize="9.5" fontWeight="700" fill="#991b1b">➔ ओपेरिन-हाल्डेन का रासायनिक</text>
                <text x="478" y="170" fontSize="9.5" fontWeight="700" fill="#991b1b">   विकास सिद्धांत सिद्ध हुआ!</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 2. जैव विकास के 6 प्रमुख प्रमाण */}
      {(options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. जैव विकास (Organic Evolution) के 6 प्रमुख प्रमाण
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. तुलनात्मक आकारिकी एवं शरीर रचना — समजात बनाम समवृत्ति अंग (VVI):</b>
              <br />
              • <b>समजात अंग (Homologous Organs):</b> उत्पत्ति व मूल संरचना <b>समान</b>, परंतु कार्य <b>भिन्न</b> — ये <b>अपसारी विकास (Divergent Evolution)</b> व समान पूर्वज दर्शाते हैं। उदा.: <b>मानव का हाथ, चमगादड़ का पंख, व्हेल के फ्लिपर, घोड़े/चीता की अगली टाँग</b> तथा पादपों में <b>बोगेनविलिया के काँटे व कुकरबिटा के प्रतान</b>।
              <br />
              • <b>समवृत्ति / असमजात अंग (Analogous Organs):</b> उत्पत्ति व संरचना <b>भिन्न</b>, परंतु कार्य <b>समान</b> — ये <b>अभिसारी विकास (Convergent Evolution)</b> दर्शाते हैं। उदा.: <b>कीटों, पक्षियों व चमगादड़ के पंख</b> (सभी उड़ने हेतु), तथा <b>शकरकंद (जड़) व आलू (तना)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. जीवाश्म विज्ञान (Palaeontology):</b> चट्टानों में दबे प्राचीन जीवों के अवशेष (जीवाश्म) — जैसे डायनासोर, <i>आर्कियोप्टेरिक्स</i> व आदिमानव।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. अवशेषी अंग (Vestigial Organs):</b> ऐसे अंग जो पूर्वजों में क्रियाशील थे पर अब केवल अवशेष रूप में बचे हैं। उदा.: मानव का <b>कृमिरूपी परिशेषिका (Vermiform Appendix)</b> — शाकाहारी पूर्वजों में सेलुलोज पाचन का कार्य करता था।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>4. संयोजक कड़ियाँ (Connecting Links):</b> ऐसे जीव जिनमें दो वर्गों के लक्षण मिलते हैं: (i) <b>विषाणु</b> (सजीव व निर्जीव के बीच), (ii) <b>युग्लीना</b> (जंतु व पादप के बीच), (iii) <b>आर्कियोप्टेरिक्स (<i>Archaeopteryx</i>)</b> (सरीसृप व पक्षी के बीच — चोंच में दाँत, लंबी पूँछ व पंख)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>5. भ्रूण विज्ञान (Embryology):</b> मछली, उभयचर, सरीसृप, पक्षी व स्तनधारी के प्रारंभिक भ्रूण में गलफड़ा दरारें व पूँछ जैसी समानताएँ मिलती हैं (नोट: कार्ल अर्न्स्ट वॉन बेयर ने अर्न्स्ट हेकेल के सिद्धांत को अस्वीकार किया)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>6. भौगोलिक वितरण एवं अनुकूली विकिरण (Adaptive Radiation):</b> शेर व हाथी केवल भारत व अफ्रीका में मिलते हैं (अमेरिका/ऑस्ट्रेलिया में नहीं); जेब्रा, जिराफ व दरियाई घोड़ा केवल अफ्रीका में। <b>अनुकूली विकिरण:</b> एक ही पूर्वज से विभिन्न आवासों के अनुकूल कई नई जातियों का विकास — उदा. <b>गैलापागोस द्वीप की डार्विन फिंच (चोंच विविधता)</b> एवं <b>ऑस्ट्रेलियाई मार्सुपियल</b>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-7-diagram-2"
              caption="चित्र 7.2: समजात अंग (अपसारी विकास) बनाम समवृत्ति अंग (अभिसारी विकास) एवं प्रमुख संयोजक कड़ियाँ"
            >
              <svg viewBox="0 0 680 180" className="w-full h-auto" role="img" aria-label="Homologous vs Analogous Organs and Connecting Links">
                <rect x="6" y="6" width="668" height="168" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Homologous */}
                <rect x="16" y="16" width="214" height="148" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="123" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">समजात अंग (Homologous)</text>
                <rect x="65" y="44" width="116" height="22" rx="4" fill="#dbeafe" stroke="#1d4ed8" />
                <text x="123" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">समान पूर्वज व संरचना</text>
                <line x1="123" y1="66" x2="54" y2="96" stroke="#1d4ed8" strokeWidth="1.5" />
                <line x1="123" y1="66" x2="123" y2="96" stroke="#1d4ed8" strokeWidth="1.5" />
                <line x1="123" y1="66" x2="192" y2="96" stroke="#1d4ed8" strokeWidth="1.5" />
                <text x="54" y="109" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">मानव हाथ</text>
                <text x="123" y="109" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">व्हेल फ्लिपर</text>
                <text x="192" y="109" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">चमगादड़ पंख</text>
                <text x="123" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803d">➔ अपसारी विकास (Divergent)</text>
                <text x="123" y="148" textAnchor="middle" fontSize="8.5" fill="#475569">बोगेनविलिया काँटे व कुकरबिटा प्रतान</text>

                {/* Analogous */}
                <rect x="242" y="16" width="214" height="148" rx="8" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
                <text x="349" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991b1b">समवृत्ति अंग (Analogous)</text>
                <text x="284" y="57" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">कीट पंख</text>
                <text x="349" y="57" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">पक्षी पंख</text>
                <text x="414" y="57" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">चमगादड़ पंख</text>
                <line x1="284" y1="63" x2="349" y2="92" stroke="#dc2626" strokeWidth="1.5" />
                <line x1="349" y1="63" x2="349" y2="92" stroke="#dc2626" strokeWidth="1.5" />
                <line x1="414" y1="63" x2="349" y2="92" stroke="#dc2626" strokeWidth="1.5" />
                <rect x="284" y="92" width="130" height="22" rx="4" fill="#fee2e2" stroke="#dc2626" />
                <text x="349" y="107" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#991b1b">समान कार्य (उड़ना)</text>
                <text x="349" y="130" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">➔ अभिसारी विकास (Convergent)</text>
                <text x="349" y="148" textAnchor="middle" fontSize="8.5" fill="#475569">शकरकंद (जड़) व आलू (तना)</text>

                {/* Connecting links */}
                <rect x="468" y="16" width="196" height="148" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="566" y="34" textAnchor="middle" fontSize="11" fontWeight="700" fill="#854d0e">3 प्रमुख संयोजक कड़ियाँ</text>
                <rect x="480" y="46" width="172" height="30" rx="5" fill="#ffffff" stroke="#a16207" />
                <text x="566" y="59" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">1. विषाणु (Virus)</text>
                <text x="566" y="71" textAnchor="middle" fontSize="8.3" fill="#475569">सजीव ↔ निर्जीव के बीच</text>
                <rect x="480" y="84" width="172" height="30" rx="5" fill="#ffffff" stroke="#a16207" />
                <text x="566" y="97" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">2. युग्लीना (Euglena)</text>
                <text x="566" y="109" textAnchor="middle" fontSize="8.3" fill="#475569">जंतु ↔ पादप के बीच</text>
                <rect x="480" y="122" width="172" height="30" rx="5" fill="#fef08a" stroke="#a16207" />
                <text x="566" y="135" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">3. आर्कियोप्टेरिक्स (VVI)</text>
                <text x="566" y="147" textAnchor="middle" fontSize="8.3" fill="#713f12">सरीसृप ↔ पक्षी के बीच</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. जैव विकास के सिद्धांत: लैमार्कवाद, डार्विनवाद, उत्परिवर्तनवाद व हार्डी-वीनबर्ग */}
      {(options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. जैव विकास के सिद्धांत — लैमार्कवाद, डार्विनवाद, उत्परिवर्तनवाद एवं हार्डी-वीनबर्ग सिद्धांत
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. लैमार्कवाद (Jean-Baptiste Lamarck, 1809 — पुस्तक <i>Philosophie Zoologique</i>):</b> <b>उपार्जित लक्षणों की वंशागति (Inheritance of Acquired Characters)</b> — (a) वातावरण का सीधा प्रभाव, (b) <b>अंगों का उपयोग व अनुपयोग</b> (उदा. ऊँचे पेड़ों की पत्तियाँ खाने से जिराफ की गर्दन व अगली टाँगें लंबी हो गईं; बिल में रहने से साँपों के पैर गायब हो गए; हाथी/खरगोश/कुत्ता की कर्ण पल्लव पेशियाँ)। <b>आलोचना:</b> पहलवान का बच्चा पहलवान नहीं होता; स्त्रियों के कान छेदने पर भी नई बच्ची के कान छिदे नहीं होते; <b>वाइसमैन (Weismann)</b> ने 21 पीढ़ियों तक चूहों की पूँछ काटी फिर भी पूँछ वाले चूहे जन्मे। <b>नव-लैमार्कवाद (समर, टॉवर, मैक्डूगल):</b> हार्मोन व जनन कोशिकाओं पर प्रभाव।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. डार्विनवाद / प्राकृतिक वरणवाद (Charles Robert Darwin, जन्म 12 फरवरी 1809):</b> <b>HMS Beagle</b> जहाज पर विश्व भ्रमण (<b>1831–1836</b>) व पुस्तक <b><i>Origin of Species</i> (1859)</b>। मुख्य बिंदु: (i) <b>अतिप्रजनन</b> (ऑयस्टर एक बार में 10 लाख अंडे), (ii) <b>अस्तित्व के लिए संघर्ष</b> (भोजन, आवास, साथी हेतु), (iii) <b>प्राकृतिक विभिन्नताएँ</b>, (iv) <b>प्राकृतिक वरण / योग्यतम की उत्तरजीविता (Survival of the Fittest — हर्बर्ट स्पेंसर)</b>। जिराफ उदाहरण: पहले से छोटी व लंबी गर्दन वाले दोनों जिराफ थे; प्रकृति ने लंबी गर्दन वालों को चुना। <i>(अल्फ्रेड रसेल वैलेस ने भी समान निष्कर्ष निकाला)</i>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. उत्परिवर्तनवाद (Hugo de Vries):</b> <b>ईवनिंग प्रिमरोज (<i>Oenothera lamarckiana</i>)</b> पर प्रयोग। आनुवंशिक पदार्थ में अचानक बड़े बदलाव (<b>सॉल्टेशन / उत्परिवर्तन</b>) से नई जाति का विकास होता है।
            </li>
          </ul>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[14%]">आधार</th>
                    <th className="w-[43%]">डार्विन की विभिन्नता (Darwinism)</th>
                    <th className="w-[43%]">ह्यूगो डी व्रीज का उत्परिवर्तन (Mutation Theory)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>आकार</b></td>
                    <td>छोटी एवं सतत आनुवंशिक विभिन्नताएँ</td>
                    <td>अचानक होने वाले बड़े परिवर्तन (सॉल्टेशन / Saltation)</td>
                  </tr>
                  <tr>
                    <td><b>दिशा</b></td>
                    <td>दिशात्मक (Directional)</td>
                    <td>यादृच्छिक व दिशाहीन (Random &amp; Directionless)</td>
                  </tr>
                  <tr>
                    <td><b>विकास गति</b></td>
                    <td>धीमी एवं क्रमिक (Gradual)</td>
                    <td>तेज एवं एक ही चरण में नई जाति निर्माण</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">
              ⚖️ हार्डी-वीनबर्ग सिद्धांत (Hardy-Weinberg Principle, 1908)
            </span>
            इंग्लैंड के <b>हार्डी</b> व जर्मनी के <b>वीनबर्ग</b> के अनुसार एक बड़ी यादृच्छिक संगम वाली समष्टि में एलील आवृत्तियाँ पीढ़ी-दर-पीढ़ी स्थिर (आनुवंशिक संतुलन में) रहती हैं:
            <br />
            • <b>गणितीय समीकरण:</b> <b>p + q = 1</b> तथा <b>(p + q)<sup>2</sup> = p<sup>2</sup> + 2pq + q<sup>2</sup> = 1</b> (जहाँ p<sup>2</sup> = AA, 2pq = Aa, q<sup>2</sup> = aa)।
            <br />
            • <b>संतुलन प्रभावित करने वाले 5 कारक:</b> (1) जीन पलायन / जीन प्रवाह, (2) आनुवंशिक विचलन (Genetic drift / संस्थापक प्रभाव), (3) उत्परिवर्तन, (4) आनुवंशिक पुनर्योजन, (5) प्राकृतिक वरण।
          </div>
        </section>
     )}

      {/* 4. मानव का उद्भव और विकास */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. मानव का उद्भव एवं विकास (Origin and Evolution of Man — 5-Mark VVI)
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            मानव का विकास लगभग <b>15 मिलियन वर्ष पूर्व (15 MYA)</b> कपि वंश से हुआ (आधुनिक कपि: गोरिल्ला, चिम्पैंजी, गिबन, ऑरंगुटान)।
            <br />
            <b>मानव विकास का सही क्रम:</b> <b>ड्रायोपिथेकस → रामापिथेकस → ऑस्ट्रेलोपिथेकस → होमो हैबिलिस → होमो इरेक्टस → निएंडरथल मानव → आधुनिक मानव (<i>Homo sapiens</i>)</b>।
          </p>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[22%]">मानव पूर्वज</th>
                    <th className="w-[16%]">कालक्रम</th>
                    <th className="w-[14%]">कपाल क्षमता</th>
                    <th className="w-[48%]">प्रमुख लक्षण (क्लास नोट्स + NCERT)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>ड्रायोपिथेकस</b></td>
                    <td>~15 MYA</td>
                    <td>—</td>
                    <td>अधिक <b>कपि (चिम्पैंजी/गोरिल्ला) समान</b>, शरीर पर घने बाल।</td>
                  </tr>
                  <tr>
                    <td><b>रामापिथेकस</b></td>
                    <td>~15 MYA</td>
                    <td>—</td>
                    <td>अधिक <b>मानव समान</b>, ऊँचाई 4 फीट से कम, घने बाल।</td>
                  </tr>
                  <tr>
                    <td><b>ऑस्ट्रेलोपिथेकस</b></td>
                    <td>~2 MYA</td>
                    <td>~500 cc</td>
                    <td>पूर्वी अफ्रीका के घास मैदान; पत्थरों के औजार से शिकार, मुख्यतः <b>फलभक्षी</b>।</td>
                  </tr>
                  <tr>
                    <td><b>होमो हैबिलिस</b><br />(जीवाश्म: Dr. Leakey)</td>
                    <td>~2 MYA</td>
                    <td><b>650–800 cc</b></td>
                    <td>प्रथम मानव-समान प्राणी, <b>प्रथम औजार निर्माता (First Tool Maker)</b>, संभवतः मांस नहीं खाते थे।</td>
                  </tr>
                  <tr>
                    <td><b>होमो इरेक्टस</b><br />(जावा, 1891)</td>
                    <td>~1.5 MYA</td>
                    <td><b>900 cc</b></td>
                    <td>बड़ा मस्तिष्क, सीधा चलना, संभवतः <b>मांस खाते थे</b>।</td>
                  </tr>
                  <tr>
                    <td><b>निएंडरथल मानव</b><br />(जर्मनी / मध्य एशिया)</td>
                    <td>1,00,000–40,000 वर्ष पूर्व</td>
                    <td><b>1400 cc</b></td>
                    <td>शरीर ढकने हेतु <b>खाल का उपयोग</b>, <b>मृतकों को जमीन में गाड़ते थे</b> (आत्मा की अमरता में विश्वास), झोपड़ी में रहते व बोल सकते थे।</td>
                  </tr>
                  <tr>
                    <td><b>आधुनिक मानव</b><br />(<i>Homo sapiens</i>)</td>
                    <td>75,000–10,000 वर्ष पूर्व</td>
                    <td><b>1300–1600 cc</b></td>
                    <td>हिमयुग में अफ्रीका से उदय, सर्वाहारी; <b>~10,000 वर्ष पूर्व कृषि प्रारंभ</b> व बस्तियाँ बसाकर रहना शुरू किया।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-7-diagram-3"
              caption="चित्र 7.3: मानव विकास क्रम में कपाल क्षमता (मस्तिष्क आयतन) की क्रमिक वृद्धि (650 cc → 1450 cc)"
            >
              <svg viewBox="0 0 680 175" className="w-full h-auto" role="img" aria-label="Human Evolution Cranial Capacity Timeline">
                <rect x="6" y="6" width="668" height="163" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">मानव उद्विकास: कालक्रम एवं कपाल क्षमता (Cranial Capacity) का बढ़ता ग्राफ</text>
                {/* Baseline */}
                <line x1="36" y1="136" x2="646" y2="136" stroke="#334155" strokeWidth="2" />
                {/* Bars */}
                <rect x="52" y="106" width="76" height="30" rx="4" fill="#fde68a" stroke="#b45309" />
                <text x="90" y="100" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400e">~500 cc</text>
                <text x="90" y="150" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">ऑस्ट्रेलोपिथेकस</text>
                <text x="90" y="161" textAnchor="middle" fontSize="8" fill="#64748b">~2 MYA</text>

                <rect x="172" y="88" width="84" height="48" rx="4" fill="#fed7aa" stroke="#c2410c" />
                <text x="214" y="82" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9a3412">650–800 cc</text>
                <text x="214" y="150" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">होमो हैबिलिस</text>
                <text x="214" y="161" textAnchor="middle" fontSize="8" fill="#64748b">प्रथम औजार निर्माता</text>

                <rect x="302" y="76" width="82" height="60" rx="4" fill="#bfdbfe" stroke="#1d4ed8" />
                <text x="343" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">900 cc</text>
                <text x="343" y="150" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">होमो इरेक्टस</text>
                <text x="343" y="161" textAnchor="middle" fontSize="8" fill="#64748b">जावा (~1.5 MYA)</text>

                <rect x="430" y="50" width="84" height="86" rx="4" fill="#ddd6fe" stroke="#6d28d9" />
                <text x="472" y="44" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5b21b6">1400 cc</text>
                <text x="472" y="150" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">निएंडरथल मानव</text>
                <text x="472" y="161" textAnchor="middle" fontSize="8" fill="#64748b">खाल + शव दफनाना</text>

                <rect x="556" y="44" width="86" height="92" rx="4" fill="#bbf7d0" stroke="#15803d" />
                <text x="599" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">1300–1600 cc</text>
                <text x="599" y="150" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e293b">होमो सेपियन्स</text>
                <text x="599" y="161" textAnchor="middle" fontSize="8" fill="#64748b">कृषि (~10,000 वर्ष पूर्व)</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
