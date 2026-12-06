import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter4FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. जनन स्वास्थ्य, WHO परिभाषा, समस्याएँ एवं कार्यनीतियाँ */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. जनन स्वास्थ्य (Reproductive Health) — परिभाषा, समस्याएँ एवं कार्यनीतियाँ
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">⭐ WHO (विश्व स्वास्थ्य संगठन) की मानक परिभाषा</span>
            <b>जनन स्वास्थ्य</b> का अर्थ जनन के सभी पहलुओं सहित एक संपूर्ण स्वास्थ्य — अर्थात् <b>शारीरिक (Physical), भावनात्मक (Emotional), व्यवहारात्मक (Behavioural) और सामाजिक स्वास्थ्य</b> है।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            जनन स्वास्थ्य से जुड़ी प्रमुख समस्याएँ (क्लास नोट्स के 7 बिंदु)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              (i) <b>बाल विवाह</b>, (ii) <b>लड़कियों का कम उम्र में गर्भधारण</b>, (iii) <b>जनन अंगों की साफ-सफाई न होना</b>, (iv) <b>शिशु मृत्यु दर (IMR) व मातृ मृत्यु दर (MMR)</b> अधिक होना, (v) <b>मासिक चक्र (महावारी)</b> से संबंधित सही जानकारी का अभाव, (vi) <b>गर्भनिरोधक साधनों</b> के उपयोग की जानकारी न होना, (vii) <b>यौन संचारित रोगों (STDs)</b> का पता लगाना व जागरूकता की कमी।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            प्रमुख राष्ट्रीय कार्यक्रम एवं कार्यनीतियाँ (Strategies)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. परिवार नियोजन कार्यक्रम (Family Planning Programme):</b> भारत विश्व का पहला देश है जिसने राष्ट्रीय स्तर पर <b>1951</b> में यह कार्यक्रम शुरू किया। अब इसे <b>परिवार कल्याण</b> के नाम से जाना जाता है। मुख्य उद्देश्य: जनसंख्या नियंत्रण, बाल विवाह रोकना, महिलाओं के स्वास्थ्य में सुधार और यौन संचारित रोगों की रोकथाम।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. जनन एवं बाल स्वास्थ्य सेवा कार्यक्रम (RCH — Reproductive and Child Health Care):</b> जनन संबंधी विभिन्न पहलुओं के बारे में लोगों में जागरूकता पैदा करना और जननात्मक रूप से स्वस्थ समाज तैयार करने के लिए आवश्यक सुविधाएँ व प्रोत्साहन देना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कार्यनीति के व्यावहारिक कदम:</b> श्रव्य-दृश्य (TV, रेडियो) व मुद्रित सामग्री से जागरूकता; विद्यालयों में <b>यौन शिक्षा (Sex Education)</b> को बढ़ावा ताकि किशोर भ्रांतियों से बचें; जनन अंगों, किशोरावस्था के बदलाव, सुरक्षित यौन क्रिया व STDs की सही जानकारी; नवविवाहित जोड़ों को छोटे परिवार व यौन अपराधों/दुरुपयोग के प्रति जागरूक करना; सगर्भता, प्रसव, गर्भपात, महावारी, बंध्यता व STDs हेतु चिकित्सा सुविधा; तथा शिशुओं का व्यापक टीकाकरण।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सकारात्मक प्रभाव:</b> चिकित्सा सहायता प्राप्त प्रसव व बेहतर प्रसवोत्तर देखभाल से <b>मातृ मृत्यु दर (MMR) व शिशु मृत्यु दर (IMR) में भारी गिरावट</b> आई तथा छोटे परिवार वाले जोड़ों की संख्या बढ़ी।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 VVI बोर्ड प्रश्न (2 अंक): उल्बवेधन (Amniocentesis) क्या है? इस पर प्रतिबंध क्यों है?</span>
            • <b>विधि:</b> गर्भस्थ भ्रूण के चारों ओर स्थित <b>उल्ब तरल (Amniotic fluid)</b> की थोड़ी मात्रा निकालकर उसमें घुले पदार्थों व भ्रूण कोशिकाओं के <b>गुणसूत्र पैटर्न (Chromosomal pattern)</b> की जाँच करना <b>उल्बवेधन</b> कहलाता है।
            <br />• <b>सही उपयोग:</b> जन्म से पहले आनुवंशिक विकार जैसे — <b>डाउन सिंड्रोम, हीमोफीलिया, सिकल सेल एनीमिया</b> व थैलेसीमिया का पता लगाना।
            <br />• <b>दुरुपयोग व प्रतिबंध:</b> लोग इसका दुरुपयोग भ्रूण का <b>लिंग परीक्षण (Sex determination)</b> करके <b>मादा भ्रूण हत्या</b> के लिए करने लगे। इसलिए भारत सरकार ने <b>1994 (PCPNDT Act)</b> के तहत लिंग जाँच हेतु उल्बवेधन पर वैधानिक प्रतिबंध लगा दिया।
          </div>
        </section>
     )}

      {/* 2. जनसंख्या वृद्धि एवं जनसंख्या विस्फोट */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. जनसंख्या वृद्धि एवं जनसंख्या विस्फोट (Population Explosion)
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            अपेक्षाकृत बहुत कम समय में जनसंख्या में हुई अत्यधिक तीव्र वृद्धि को <b>जनसंख्या विस्फोट</b> कहते हैं।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>वर्ष</th>
                    <th>विश्व की जनसंख्या</th>
                    <th>भारत की जनसंख्या</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">1900 / 1947 (स्वतंत्रता)</td>
                    <td>लगभग 2 अरब (2 Billion — 1900)</td>
                    <td>लगभग <b>35 करोड़ (350 मिलियन)</b> — 1947 में</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2000</td>
                    <td>लगभग 6 अरब (6 Billion)</td>
                    <td>लगभग <b>1 अरब (1 Billion)</b> पार</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2011</td>
                    <td>लगभग 7.2 अरब</td>
                    <td>लगभग <b>1.2 अरब</b> (विश्व का हर छठा व्यक्ति भारतीय)</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जनसंख्या विस्फोट के 3 मुख्य कारण:</b> (1) मृत्यु दर (Death rate) में तीव्र गिरावट, (2) मातृ मृत्यु दर (MMR) व शिशु मृत्यु दर (IMR) में कमी, (3) जनन आयु वर्ग के व्यक्तियों की संख्या में वृद्धि।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>दुष्प्रभाव:</b> भोजन, आवास, कपड़ा, शिक्षा, स्वास्थ्य सेवाओं और रोजगार की भारी कमी।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>नियंत्रण के उपाय:</b> (1) जन्मदर नियंत्रण व गर्भनिरोधक का प्रसार, (2) <b>"हम दो हमारे दो"</b> छोटे परिवार को बढ़ावा व प्रोत्साहन, (3) शिक्षा व जागरूकता, (4) विवाह की वैधानिक न्यूनतम आयु का पालन — <b>लड़की हेतु 18 वर्ष तथा लड़के हेतु 21 वर्ष</b>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-4-diagram"
              caption="चित्र 4.1: विश्व व भारत जनसंख्या विस्फोट ग्राफ (NCERT आँकड़े) तथा आवधिक संयम (10–17 दिन निषेच्य अवधि)"
            >
              <svg viewBox="0 0 680 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="जनसंख्या विस्फोट एवं आवधिक संयम आरेख">
                <rect x="0" y="0" width="680" height="215" fill="#ffffff" />

                {/* Left: Population Bar Chart */}
                <g transform="translate(15, 12)">
                  <rect x="0" y="0" width="335" height="190" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="167" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">
                    विश्व व भारत जनसंख्या विस्फोट (अरब में)
                  </text>
                  <line x1="42" y1="158" x2="318" y2="158" stroke="#334155" strokeWidth="1.2" />
                  <line x1="42" y1="34" x2="42" y2="158" stroke="#334155" strokeWidth="1.2" />

                  {/* World Bars */}
                  <rect x="58" y="126" width="26" height="32" fill="#60a5fa" stroke="#1d4ed8" />
                  <text x="71" y="122" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">2.0B</text>
                  <text x="71" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">1900</text>

                  <rect x="98" y="64" width="26" height="94" fill="#3b82f6" stroke="#1d4ed8" />
                  <text x="111" y="60" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">6.0B</text>
                  <text x="111" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">2000</text>

                  <rect x="138" y="46" width="26" height="112" fill="#1d4ed8" stroke="#1e3a8a" />
                  <text x="151" y="42" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">7.2B</text>
                  <text x="151" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">2011</text>
                  <text x="111" y="185" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1d4ed8">विश्व जनसंख्या</text>

                  {/* India Bars */}
                  <rect x="200" y="138" width="26" height="20" fill="#fca5a5" stroke="#b91c1c" />
                  <text x="213" y="134" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#991b1b">35 Cr</text>
                  <text x="213" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">1947</text>

                  <rect x="240" y="102" width="26" height="56" fill="#f87171" stroke="#b91c1c" />
                  <text x="253" y="98" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#991b1b">100 Cr</text>
                  <text x="253" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">2000</text>

                  <rect x="280" y="90" width="26" height="68" fill="#dc2626" stroke="#991b1b" />
                  <text x="293" y="86" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#991b1b">120 Cr</text>
                  <text x="293" y="172" textAnchor="middle" fontSize="8.5" fill="#334155">2011</text>
                  <text x="253" y="185" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b91c1c">भारत जनसंख्या</text>
                </g>

                {/* Right: Periodic Abstinence Window */}
                <g transform="translate(365, 12)">
                  <rect x="0" y="0" width="300" height="190" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="150" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f766e">
                    आवधिक संयम — 28 दिन का निषेच्य काल
                  </text>

                  {/* 28-day timeline bar */}
                  <rect x="18" y="64" width="52" height="34" rx="4" fill="#fee2e2" stroke="#dc2626" />
                  <text x="44" y="80" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#991b1b">दिन 1–5</text>
                  <text x="44" y="92" textAnchor="middle" fontSize="8" fill="#7f1d1d">रजोस्राव</text>

                  <rect x="72" y="64" width="38" height="34" rx="4" fill="#dcfce7" stroke="#15803d" />
                  <text x="91" y="80" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#166534">6–9</text>
                  <text x="91" y="92" textAnchor="middle" fontSize="8" fill="#166534">सुरक्षित</text>

                  <rect x="112" y="54" width="84" height="48" rx="5" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.2" />
                  <text x="154" y="72" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#991b1b">दिन 10 से 17</text>
                  <text x="154" y="85" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#854d0e">निषेच्य अवधि</text>
                  <text x="154" y="96" textAnchor="middle" fontSize="7.8" fill="#854d0e">(14वें दिन अंडोत्सर्ग)</text>

                  <rect x="198" y="64" width="84" height="34" rx="4" fill="#dcfce7" stroke="#15803d" />
                  <text x="240" y="80" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#166534">दिन 18–28</text>
                  <text x="240" y="92" textAnchor="middle" fontSize="8" fill="#166534">सुरक्षित अवधि</text>

                  <text x="150" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e293b">
                    दिन 10–17 के बीच मैथुन से बचना = आवधिक संयम
                  </text>
                  <text x="150" y="149" textAnchor="middle" fontSize="9" fill="#475569">
                    • विवाह वैधानिक आयु: लड़की 18 वर्ष, लड़का 21 वर्ष
                  </text>
                  <text x="150" y="165" textAnchor="middle" fontSize="9" fill="#0f766e" fontWeight="700">
                    • नारा: "हम दो, हमारे दो" (परिवार नियोजन: 1951)
                  </text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. गर्भनिरोधक विधियाँ */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. आदर्श गर्भनिरोधक के गुण एवं गर्भनिरोध की 5 प्रमुख विधियाँ
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            <b>आदर्श गर्भनिरोधक (Ideal Contraceptive) के गुण:</b> उपयोगकर्ता के अनुकूल (User-friendly), आसानी से उपलब्ध, पूर्णतः प्रभावी, उत्क्रमणीय (Reversible), कोई दुष्प्रभाव नहीं या न्यूनतम हो तथा मैथुन क्रिया में कोई बाधा न डाले।
          </p>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (i) प्राकृतिक विधियाँ (Natural Methods — अंडाणु व शुक्राणु के मिलन को रोकना, दुष्प्रभाव शून्य, असफलता दर अधिक)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>A. आवधिक संयम (Periodic Abstinence):</b> मासिक चक्र के <b>10वें से 17वें दिन</b> (निषेच्य अवधि — क्योंकि ~14वें दिन अंडोत्सर्ग होता है) के बीच मैथुन से बचना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>B. बाह्य स्खलन / अंतरित मैथुन (Withdrawal / Coitus interruptus):</b> वीर्य स्खलन से ठीक पहले पुरुष द्वारा शिश्न को योनि से बाहर निकाल लेना ताकि वीर्यसेचन न हो।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>C. स्तनपान अनार्तव (Lactational Amenorrhoea):</b> प्रसव के बाद जब तक माँ शिशु को भरपूर स्तनपान कराती है, तब तक अंडोत्सर्ग व आर्तव चक्र नहीं होता। यह विधि प्रसव के <b>अधिकतम 6 माह तक</b> ही प्रभावी मानी जाती है।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (ii) रोध विधियाँ (Barrier Methods — भौतिक अवरोध)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कंडोम (Condom):</b> पतले रबर/लैटेक्स से बना (नर व मादा दोनों हेतु उपलब्ध; प्रसिद्ध ब्रांड <b>निरोध / Nirodh</b>)। एक बार उपयोग योग्य (Disposable)। विशेष लाभ: यह गर्भनिरोध के साथ-साथ <b>यौन संचारित रोगों (STD/AIDS) से भी सुरक्षा</b> प्रदान करता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>डायाफ्राम (Diaphragm), गर्भाशय ग्रीवा टोपी (Cervical caps) एवं वाल्ट (Vaults):</b> रबर के बने रोध जिन्हें स्त्री गर्भाशय ग्रीवा ढकने के लिए लगाती है; ये <b>पुनः उपयोग योग्य (Reusable)</b> होते हैं। इनके साथ शुक्राणुनाशी क्रीम/जेली/फोम लगाने से प्रभावशीलता और बढ़ जाती है।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (iii) अंतः गर्भाशयी युक्तियाँ (IUDs — Intra Uterine Devices)
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            इन्हें डॉक्टर या प्रशिक्षित नर्स द्वारा योनि मार्ग से गर्भाशय में लगाया जाता है। भारत में गर्भधारण में अंतर रखने के लिए यह सबसे लोकप्रिय विधि है।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>IUD का प्रकार</th>
                    <th>प्रमुख उदाहरण (100% VVI)</th>
                    <th>कार्यविधि (Mechanism)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">1. औषधिरहित IUDs (Non-medicated)</td>
                    <td><b>लिप्पेस लूप (Lippes loop)</b></td>
                    <td>गर्भाशय के भीतर शुक्राणुओं की <b>भक्षकाणुक्रिया (Phagocytosis)</b> बढ़ाती है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2. ताँबा मोचक IUDs (Copper releasing)</td>
                    <td><b>CuT, Cu7, Multiload 375</b></td>
                    <td>मुक्त <b>Cu²⁺ आयन</b> शुक्राणुओं की <b>गतिशीलता एवं निषेचन क्षमता</b> को कम कर देते हैं।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">3. हार्मोन मोचक IUDs (Hormone releasing)</td>
                    <td><b>प्रोजेस्टासर्ट (Progestasert), LNG-20</b></td>
                    <td>गर्भाशय को अंतर्रोपण के लिए अनुपयुक्त तथा गर्भाशय ग्रीवा को शुक्राणुओं का विरोधी बनाती हैं।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 4.2: कॉपर-T (IUD) की गर्भाशय में स्थिति तथा 3 प्रकार की IUDs (NCERT Fig. 4.2)">
              <svg viewBox="0 0 680 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="कॉपर-T एवं IUD संरचना">
                <rect x="0" y="0" width="680" height="185" fill="#ffffff" />

                {/* Left: Copper-T inside Uterus */}
                <g transform="translate(20, 12)">
                  <rect x="0" y="0" width="285" height="162" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="142" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9d174d">
                    गर्भाशय में कॉपर-T (CuT) की स्थिति
                  </text>
                  <path d="M98 42 C112 30, 172 30, 186 42 C192 66, 172 102, 160 120 L160 150 L124 150 L124 120 C112 102, 92 66, 98 42 Z" fill="#fce7f3" stroke="#be185d" strokeWidth="1.8" />
                  {/* T-shape IUD */}
                  <line x1="116" y1="56" x2="168" y2="56" stroke="#1e3a8a" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="142" y1="56" x2="142" y2="112" stroke="#1e3a8a" strokeWidth="4.5" strokeLinecap="round" />
                  {/* Copper coil */}
                  <rect x="137" y="68" width="10" height="32" rx="2" fill="#ea580c" stroke="#9a3412" strokeWidth="1.2" />
                  {/* Retrieval thread */}
                  <path d="M142 112 Q138 130 144 146" fill="none" stroke="#475569" strokeWidth="1.3" strokeDasharray="2 2" />
                  {/* Cu2+ ions */}
                  <text x="195" y="66" fontSize="9.5" fontWeight="700" fill="#c2410c">Cu²⁺ आयन स्राव</text>
                  <line x1="149" y1="80" x2="192" y2="68" stroke="#c2410c" strokeWidth="1" />
                  <text x="195" y="88" fontSize="8.8" fill="#334155">शुक्राणु गतिशीलता</text>
                  <text x="195" y="100" fontSize="8.8" fill="#334155">व निषेचन क्षमता कम</text>
                  <text x="16" y="138" fontSize="9" fontWeight="700" fill="#475569">धागा (Thread)</text>
                  <line x1="88" y1="135" x2="138" y2="135" stroke="#475569" strokeWidth="1" />
                </g>

                {/* Right: 3 IUD cards */}
                <g transform="translate(320, 12)">
                  <rect x="0" y="0" width="345" height="162" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="172" y="19" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">
                    IUDs के 3 प्रकार एवं अन्य प्रमुख युक्तियाँ
                  </text>
                  <rect x="14" y="30" width="317" height="34" rx="5" fill="#fefce8" stroke="#ca8a04" />
                  <text x="24" y="45" fontSize="9.8" fontWeight="700" fill="#854d0e">1. औषधिरहित: Lippes Loop</text>
                  <text x="24" y="58" fontSize="8.8" fill="#334155">गर्भाशय में शुक्राणुओं की भक्षकाणुक्रिया बढ़ाती है।</text>

                  <rect x="14" y="71" width="317" height="36" rx="5" fill="#fff7ed" stroke="#ea580c" />
                  <text x="24" y="86" fontSize="9.8" fontWeight="700" fill="#9a3412">2. ताँबा मोचक: CuT, Cu7, Multiload 375</text>
                  <text x="24" y="99" fontSize="8.8" fill="#334155">Cu²⁺ आयन शुक्राणु की गतिशीलता व निषेचन क्षमता रोकते हैं।</text>

                  <rect x="14" y="114" width="317" height="38" rx="5" fill="#eff6ff" stroke="#2563eb" />
                  <text x="24" y="129" fontSize="9.8" fontWeight="700" fill="#1d4ed8">3. हार्मोन मोचक: Progestasert, LNG-20</text>
                  <text x="24" y="143" fontSize="8.8" fill="#334155">गर्भाशय को अंतर्रोपण हेतु अनुपयुक्त व ग्रीवा को शुक्राणु विरोधी बनाती हैं।</text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (iv) मुखीय गोलियाँ (Oral Pills), टीके/अंतर्रोप एवं आपातकालीन गर्भनिरोधक
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>हार्मोनल गोलियाँ (जैसे माला-डी / Mala-D):</b> प्रोजेस्टोजन या प्रोजेस्टोजन-एस्ट्रोजन का संयोजन। मासिक चक्र के पहले 5 दिन में शुरू कर लगातार <b>21 दिन</b> ली जाती है और <b>7 दिन</b> का अंतराल दिया जाता है। कार्य: <b>अंडोत्सर्ग व अंतर्रोपण रोकना</b> और ग्रीवा श्लेष्मा गाढ़ा करना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सहेली (Saheli — 100% VVI):</b> भारत के <b>केंद्रीय औषधि अनुसंधान संस्थान (CDRI), लखनऊ</b> के वैज्ञानिकों द्वारा विकसित <b>गैर-स्टेरॉयडल (Non-steroidal)</b> गोली है। इसे सप्ताह में केवल <b>एक बार</b> लिया जाता है और इसके दुष्प्रभाव बहुत कम होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>टीके व अंतर्रोप (Injectables & Implants):</b> प्रोजेस्टोजन या प्रोजेस्टोजन-एस्ट्रोजन त्वचा के नीचे लगाए जाते हैं (प्रभाव अवधि लंबी)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>आपातकालीन गर्भनिरोधक (Emergency Contraceptives):</b> असुरक्षित मैथुन या बलात्कार के <b>72 घंटे के भीतर</b> प्रोजेस्टोजन / प्रोजेस्टोजन-एस्ट्रोजन संयोजन (जैसे Unwanted-72 / i-Pill) या IUD का उपयोग कर अनचाही सगर्भता रोकी जा सकती है।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (v) शल्यक्रिया विधियाँ / बंध्यकरण (Surgical Methods / Sterilisation — स्थायी विधि)
          </h3>
          <div className="box-vvi my-2">
            <div data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="box-title">
              🔥 VVI अंतर (2/5 अंक): शुक्रवाहक उच्छेदन (Vasectomy) बनाम नलिका उच्छेदन (Tubectomy)
            </div>
            <div className="overflow-x-auto">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>आधार</th>
                    <th>शुक्रवाहक उच्छेदन (Vasectomy — नर)</th>
                    <th>नलिका उच्छेदन (Tubectomy — मादा)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">शल्यक्रिया प्रक्रिया</td>
                    <td>वृषणकोष में छोटे चीरे द्वारा <b>शुक्रवाहक (Vas deferens)</b> का छोटा भाग काटकर बाँध दिया जाता है।</td>
                    <td>उदर या योनि द्वारा <b>अंडवाहिनी (Fallopian tube)</b> का छोटा भाग काटकर बाँध दिया जाता है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">प्रभाव</td>
                    <td>वीर्य में शुक्राणुओं का परिवहन रुक जाता है।</td>
                    <td>अंडाणु का गर्भाशय की ओर परिवहन व निषेचन रुक जाता है।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">स्थायित्व</td>
                    <td>स्थायी विधि (अत्यधिक प्रभावी, उत्क्रमणीयता अत्यंत कम)।</td>
                    <td>स्थायी विधि (अत्यधिक प्रभावी, उत्क्रमणीयता अत्यंत कम)।</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 4.3: शल्यक्रिया बंध्यकरण — (A) वैक्सटॉमी (Vasectomy) एवं (B) ट्यूबेक्टॉमी (Tubectomy) (NCERT Fig. 4.4)">
              <svg viewBox="0 0 680 195" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="वैक्सटॉमी एवं ट्यूबेक्टॉमी आरेख">
                <rect x="0" y="0" width="680" height="195" fill="#ffffff" />

                {/* Panel A: Vasectomy */}
                <g transform="translate(18, 12)">
                  <rect x="0" y="0" width="315" height="172" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="157" y="19" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">
                    (A) वैक्सटॉमी (Vasectomy — नर में)
                  </text>
                  {/* Testis */}
                  <ellipse cx="98" cy="126" rx="22" ry="28" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                  <ellipse cx="182" cy="126" rx="22" ry="28" fill="#bbf7d0" stroke="#15803d" strokeWidth="1.8" />
                  {/* Vas deferens cut & tied */}
                  <path d="M98 98 L98 76" stroke="#15803d" strokeWidth="3.5" />
                  <path d="M98 58 L98 38 L134 38" stroke="#15803d" strokeWidth="3.5" fill="none" />
                  <line x1="90" y1="76" x2="106" y2="76" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="90" y1="58" x2="106" y2="58" stroke="#dc2626" strokeWidth="2.5" />

                  <path d="M182 98 L182 76" stroke="#15803d" strokeWidth="3.5" />
                  <path d="M182 58 L182 38 L146 38" stroke="#15803d" strokeWidth="3.5" fill="none" />
                  <line x1="174" y1="76" x2="190" y2="76" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="174" y1="58" x2="190" y2="58" stroke="#dc2626" strokeWidth="2.5" />

                  <text x="202" y="69" fontSize="9.2" fontWeight="700" fill="#b91c1c">शुक्रवाहक काटकर</text>
                  <text x="202" y="81" fontSize="9.2" fontWeight="700" fill="#b91c1c">बाँध दिया गया</text>
                  <text x="140" y="164" textAnchor="middle" fontSize="9" fontWeight="700" fill="#14532d">वृषण (Testis) — शुक्राणु मार्ग अवरुद्ध</text>
                </g>

                {/* Panel B: Tubectomy */}
                <g transform="translate(348, 12)">
                  <rect x="0" y="0" width="315" height="172" rx="8" fill="#f8fafc" stroke="#cbd5e1" />
                  <text x="157" y="19" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9d174d">
                    (B) ट्यूबेक्टॉमी (Tubectomy — मादा में)
                  </text>
                  {/* Uterus */}
                  <path d="M126 52 C140 42, 174 42, 188 52 C192 78, 176 112, 168 128 L168 152 L146 152 L146 128 C138 112, 122 78, 126 52 Z" fill="#fce7f3" stroke="#be185d" strokeWidth="1.8" />
                  {/* Left Fallopian Cut & Tied */}
                  <path d="M126 58 L100 58" stroke="#be185d" strokeWidth="4" />
                  <path d="M84 58 C64 58, 56 72, 58 88" stroke="#be185d" strokeWidth="4" fill="none" />
                  <line x1="100" y1="50" x2="100" y2="66" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="84" y1="50" x2="84" y2="66" stroke="#dc2626" strokeWidth="2.5" />
                  <ellipse cx="78" cy="100" rx="15" ry="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />

                  {/* Right Fallopian Cut & Tied */}
                  <path d="M188 58 L214 58" stroke="#be185d" strokeWidth="4" />
                  <path d="M230 58 C250 58, 258 72, 256 88" stroke="#be185d" strokeWidth="4" fill="none" />
                  <line x1="214" y1="50" x2="214" y2="66" stroke="#dc2626" strokeWidth="2.5" />
                  <line x1="230" y1="50" x2="230" y2="66" stroke="#dc2626" strokeWidth="2.5" />
                  <ellipse cx="236" cy="100" rx="15" ry="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />

                  <text x="157" y="164" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">
                    फैलोपियन नलिका काटकर बाँधी गई (अंडाणु का मार्ग अवरुद्ध)
                  </text>
                </g>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. MTP एवं यौन संचारित रोग (STDs / STIs) */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. सगर्भता का चिकित्सीय समापन (MTP) एवं यौन संचारित रोग (STDs / STIs)
          </h2>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (क) सगर्भता का चिकित्सीय समापन (MTP — Medical Termination of Pregnancy)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभाषा:</b> गर्भावस्था पूर्ण होने से पहले स्वेच्छा या चिकित्सीय कारणों से गर्भ समाप्त करना <b>प्रेरित गर्भपात / MTP</b> कहलाता है। भारत सरकार ने दुरुपयोग (गैरकानूनी मादा भ्रूण हत्या) रोकने हेतु कड़े नियमों के साथ <b>1971</b> में MTP को कानूनी मान्यता दी (2017 में संशोधित)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सुरक्षित अवधि:</b> MTP <b>प्रथम तिमाही (सगर्भता के 12 सप्ताह तक)</b> में सबसे अधिक सुरक्षित माना जाता है; द्वितीय तिमाही में यह अधिक जोखिमपूर्ण होता है। इसे सदैव <b>प्रशिक्षित चिकित्सक</b> से ही कराना चाहिए (नीम-हकीमों से नहीं)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>MTP कब किया जाता है:</b> (1) असुरक्षित मैथुन या गर्भनिरोधक असफल होने पर हुई अनचाही सगर्भता, (2) बलात्कार के कारण हुई सगर्भता, (3) जब गर्भावस्था जारी रखना माँ या भ्रूण के लिए जानलेवा/घातक हो।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (ख) यौन संचारित रोग / संक्रमण (STDs / STIs / VD / RTI)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभाषा:</b> जो रोग या संक्रमण मैथुन (Sexual intercourse) के द्वारा एक व्यक्ति से दूसरे में फैलते हैं, उन्हें <b>यौन संचारित रोग (STDs / STIs)</b>, <b>रतिज रोग (VD)</b> या <b>जनन मार्ग संक्रमण (RTI)</b> कहते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रमुख उदाहरण:</b> <b>गोनोरिया (सुजाक), सिफलिस (उपदंश), क्लैमिडियता, जननिक मस्से, ट्राइकोमोनसता</b> (शीघ्र पहचान पर पूर्णतः साध्य) तथा <b>हेपेटाइटिस-B, जननिक हर्पीस (Genital herpes) एवं HIV/AIDS</b> (ये <b>3 रोग पूर्णतः असाध्य / Not completely curable</b> हैं)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>संक्रमण के अन्य माध्यम:</b> संक्रमित व्यक्ति से सुई या शल्य उपकरण साझा करना, संक्रमित रक्त आधान (Blood transfusion), तथा संक्रमित माँ से गर्भस्थ शिशु को (विशेषकर हेपेटाइटिस-B व HIV)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रारंभिक लक्षण व जटिलताएँ:</b> जननांग क्षेत्र में खुजली, तरल स्राव, हल्का दर्द व सूजन; समय पर इलाज न होने पर श्रोणि सूजन रोग (PID), गर्भपात, अस्थानिक सगर्भता (Ectopic pregnancy), बंध्यता या जनन मार्ग कैंसर हो सकता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बचाव के 3 सुनहरे सिद्धांत (NCERT):</b> (1) अनजान या अनेक सहभागियों के साथ यौन संबंध से बचें, (2) मैथुन के समय सदैव कंडोम का उपयोग करें, (3) किसी भी संदेह पर तुरंत योग्य डॉक्टर से जाँच व पूरा इलाज कराएँ।
            </li>
          </ul>
        </section>
     )}

      {/* 5. बंध्यता एवं सहायक जनन प्रौद्योगिकियाँ (ART) */}
      {options.includeKeyPoints && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. बंध्यता (Infertility) एवं सहायक जनन प्रौद्योगिकियाँ (ART — 5-अंक VVI)
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            <b>बंध्यता (Infertility):</b> 2 वर्ष से अधिक समय तक असुरक्षित सहवास के बाद भी संतान उत्पन्न न कर पाना बंध्यता कहलाता है। इसके कारण शारीरिक, जन्मजात, रोगजन्य, औषधिजन्य, प्रतिरक्षात्मक या मनोवैज्ञानिक हो सकते हैं — और दोष <b>नर या मादा किसी में भी</b> हो सकता है (केवल स्त्री को दोषी ठहराना सामाजिक कुरीति है)। ऐसे निःसंतान दंपतियों को संतान सुख देने वाली विशेष तकनीकों को <b>सहायक जनन प्रौद्योगिकियाँ (ART — Assisted Reproductive Technologies)</b> कहते हैं।
          </p>

          {options.includeDefinitionsAndTable && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th>ART तकनीक (पूरा नाम)</th>
                    <th>सरल कार्यविधि (कैसे और कब उपयोग होती है)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-bold">1. IVF-ET (पात्रे निषेचन — टेस्ट ट्यूब बेबी)</td>
                    <td>प्रयोगशाला में शरीर के बाहर (In vitro) अंडाणु + शुक्राणु का निषेचन कर भ्रूण बनाया जाता है, फिर भ्रूण स्थानांतरण (ET) निम्न 2 तरीकों से होता है:</td>
                  </tr>
                  <tr>
                    <td className="font-bold">• ZIFT (Zygote Intra Fallopian Transfer)</td>
                    <td>युग्मनज या <b>8 कोरकखंड (≤8 blastomeres)</b> तक के प्रारंभिक भ्रूण को <b>फैलोपियन नलिका</b> में स्थानांतरित करना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">• IUT (Intra Uterine Transfer)</td>
                    <td><b>8 कोरकखंड से अधिक (&gt;8 blastomeres)</b> वाले भ्रूण को सीधे <b>गर्भाशय (Uterus)</b> में स्थानांतरित करना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">2. जीवे निषेचन (In Vivo Fertilization)</td>
                    <td>स्त्री के शरीर के भीतर ही युग्मकों का संलयन कराकर बने भ्रूण का उन महिलाओं में स्थानांतरण जो गर्भधारण नहीं कर पातीं।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">3. GIFT (Gamete Intra Fallopian Transfer)</td>
                    <td>जो महिला अंडाणु नहीं बना सकती पर निषेचन व भ्रूण विकास के लिए उपयुक्त वातावरण दे सकती है, उसमें दाता (Donor) का अंडाणु फैलोपियन नलिका में स्थानांतरित करना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">4. ICSI (Intra Cytoplasmic Sperm Injection)</td>
                    <td>प्रयोगशाला में एक शुक्राणु को सीधे अंडाणु के कोशिकाद्रव्य में सुई से इंजेक्ट कर भ्रूण बनाना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">5. AI (Artificial Insemination) एवं IUI</td>
                    <td>जब पुरुष वीर्यसेचन में असमर्थ हो या वीर्य में शुक्राणुओं की संख्या बहुत कम हो, तो पति या स्वस्थ दाता के वीर्य को कृत्रिम रूप से योनि या सीधे गर्भाशय (<b>IUI — Intra Uterine Insemination</b>) में प्रविष्ट कराना।</td>
                  </tr>
                  <tr>
                    <td className="font-bold">6. सरोगेट माता (Surrogate Mother)</td>
                    <td>यदि स्त्री का अंडाणु स्वस्थ हो किंतु अस्वस्थ गर्भाशय के कारण भ्रूण परिवर्धन संभव न हो, तो कृत्रिम निषेचन से बने भ्रूण को किसी अन्य इच्छुक स्त्री के गर्भाशय में रोपित किया जाता है — उस स्त्री को <b>सरोगेट माता</b> कहते हैं।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot caption="चित्र 4.4: सहायक जनन प्रौद्योगिकियाँ (ART) — IVF-ET (ZIFT बनाम IUT), GIFT, ICSI एवं AI/IUI फ्लोचार्ट">
              <svg viewBox="0 0 680 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ART तकनीक फ्लोचार्ट">
                <rect x="0" y="0" width="680" height="215" fill="#ffffff" />
                <text x="340" y="18" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1e3a8a">
                  सहायक जनन प्रौद्योगिकियाँ (ART) — बिहार बोर्ड 5-अंक मास्टर फ्लोचार्ट
                </text>

                {/* Top Center Node */}
                <rect x="200" y="28" width="280" height="28" rx="6" fill="#14532d" />
                <text x="340" y="46" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
                  बंध्यता (Infertility) → ART तकनीकें
                </text>

                {/* Connector Lines */}
                <path d="M340 56 L340 70 M112 70 L568 70 M112 70 L112 82 M295 70 L295 82 M445 70 L445 82 M568 70 L568 82" stroke="#475569" strokeWidth="1.5" fill="none" />

                {/* Branch 1: IVF-ET */}
                <rect x="16" y="82" width="194" height="34" rx="5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
                <text x="113" y="96" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1e3a8a">1. IVF-ET (टेस्ट ट्यूब बेबी)</text>
                <text x="113" y="109" textAnchor="middle" fontSize="8.3" fill="#334155">लैब में निषेचन (अंडाणु + शुक्राणु)</text>

                {/* ZIFT & IUT split */}
                <path d="M113 116 L113 128 M62 128 L164 128 M62 128 L62 138 M164 128 L164 138" stroke="#1d4ed8" strokeWidth="1.4" fill="none" />
                <rect x="14" y="138" width="96" height="62" rx="5" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.4" />
                <text x="62" y="153" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#854d0e">ZIFT</text>
                <text x="62" y="167" textAnchor="middle" fontSize="8.2" fill="#334155">≤ 8 कोरकखंड</text>
                <text x="62" y="179" textAnchor="middle" fontSize="8.2" fill="#334155">→ फैलोपियन</text>
                <text x="62" y="191" textAnchor="middle" fontSize="8.2" fill="#334155">नलिका में</text>

                <rect x="116" y="138" width="96" height="62" rx="5" fill="#fce7f3" stroke="#be185d" strokeWidth="1.4" />
                <text x="164" y="153" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#9d174d">IUT</text>
                <text x="164" y="167" textAnchor="middle" fontSize="8.2" fill="#334155">&gt; 8 कोरकखंड</text>
                <text x="164" y="179" textAnchor="middle" fontSize="8.2" fill="#334155">→ सीधे गर्भाशय</text>
                <text x="164" y="191" textAnchor="middle" fontSize="8.2" fill="#334155">(Uterus) में</text>

                {/* Branch 2: GIFT */}
                <rect x="228" y="82" width="134" height="118" rx="5" fill="#ecfdf5" stroke="#0f766e" strokeWidth="1.5" />
                <text x="295" y="99" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f766e">2. GIFT</text>
                <text x="295" y="114" textAnchor="middle" fontSize="8.4" fill="#334155">दाता (Donor) का</text>
                <text x="295" y="127" textAnchor="middle" fontSize="8.4" fill="#334155">अंडाणु सीधे स्त्री की</text>
                <text x="295" y="140" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#14532d">फैलोपियन नलिका</text>
                <text x="295" y="153" textAnchor="middle" fontSize="8.4" fill="#334155">में स्थानांतरण</text>
                <text x="295" y="174" textAnchor="middle" fontSize="8" fill="#475569">(निषेचन शरीर के</text>
                <text x="295" y="186" textAnchor="middle" fontSize="8" fill="#475569">भीतर होता है)</text>

                {/* Branch 3: ICSI */}
                <rect x="378" y="82" width="134" height="118" rx="5" fill="#fff1f2" stroke="#dc2626" strokeWidth="1.5" />
                <text x="445" y="99" textAnchor="middle" fontSize="10" fontWeight="800" fill="#b91c1c">3. ICSI</text>
                <text x="445" y="114" textAnchor="middle" fontSize="8.4" fill="#334155">प्रयोगशाला में एक</text>
                <text x="445" y="127" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#991b1b">शुक्राणु को सीधे</text>
                <text x="445" y="140" textAnchor="middle" fontSize="8.4" fill="#334155">अंडाणु के कोशिकाद्रव्य</text>
                <text x="445" y="153" textAnchor="middle" fontSize="8.4" fill="#334155">में इंजेक्ट करना</text>
                <text x="445" y="176" textAnchor="middle" fontSize="8" fill="#475569">(अति-कम शुक्राणु</text>
                <text x="445" y="188" textAnchor="middle" fontSize="8" fill="#475569">संख्या में वरदान)</text>

                {/* Branch 4: AI / IUI & Surrogacy */}
                <rect x="528" y="82" width="136" height="118" rx="5" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.5" />
                <text x="596" y="99" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6d28d9">4. AI / IUI व सरोगेसी</text>
                <text x="596" y="115" textAnchor="middle" fontSize="8.4" fill="#334155">• <b>AI/IUI:</b> पति/दाता</text>
                <text x="596" y="128" textAnchor="middle" fontSize="8.4" fill="#334155">का वीर्य योनि या</text>
                <text x="596" y="141" textAnchor="middle" fontSize="8.4" fill="#334155">गर्भाशय में प्रवेश</text>
                <text x="596" y="162" textAnchor="middle" fontSize="8.4" fill="#334155">• <b>सरोगेट माता:</b> अन्य</text>
                <text x="596" y="175" textAnchor="middle" fontSize="8.4" fill="#334155">स्त्री के गर्भाशय में</text>
                <text x="596" y="188" textAnchor="middle" fontSize="8.4" fill="#334155">भ्रूण का परिवर्धन</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeFacts && (
            <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
              <span className="box-title">⭐ NCERT संवेदनशीलता नोट व महत्वपूर्ण संक्षिप्त नाम (Full Forms — VVI)</span>
              • ART तकनीकें अत्यंत महँगी हैं और सीमित शहरों में ही उपलब्ध हैं; अतः अनाथ बच्चों को <b>विधिक दत्तक ग्रहण (Legal Adoption)</b> द्वारा गोद लेना निःसंतान दंपतियों के लिए सबसे श्रेष्ठ व मानवीय विकल्प है।
              <br />• <b>प्रमुख बोर्ड Full Forms:</b> <b>WHO</b> (World Health Organisation), <b>RCH</b> (Reproductive and Child Health Care), <b>MMR/IMR</b> (Maternal / Infant Mortality Rate), <b>IUD</b> (Intra Uterine Device), <b>CDRI</b> (Central Drug Research Institute, Lucknow), <b>MTP</b> (Medical Termination of Pregnancy), <b>STD/STI</b> (Sexually Transmitted Disease/Infection), <b>ART</b> (Assisted Reproductive Technology), <b>IVF-ET</b> (In Vitro Fertilisation - Embryo Transfer), <b>ZIFT</b>, <b>IUT</b>, <b>GIFT</b>, <b>ICSI</b>, <b>AI/IUI</b>।
            </div>
         )}
        </section>
     )}
    </>
 );
};
