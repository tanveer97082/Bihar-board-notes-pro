import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter8FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. स्वास्थ्य, WHO, रोगों के प्रकार, रोगजनक व रोगवाहक */}
      {(options.includeOverview || options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. स्वास्थ्य (Health), रोग (Disease) के प्रकार, रोगजनक व रोगवाहक
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ स्वास्थ्य की परिभाषा — WHO (World Health Organization)
            </span>
            • <b>WHO (विश्व स्वास्थ्य संगठन, मुख्यालय — जिनेवा, स्विट्जरलैंड)</b> के अनुसार: स्वास्थ्य का अर्थ केवल रोग या बीमारी का न होना नहीं है, बल्कि व्यक्ति का <b>पूर्ण शारीरिक, मानसिक तथा सामाजिक</b> (व भावनात्मक/व्यावहारिक) रूप से स्वस्थ होना ही वास्तविक स्वास्थ्य है।
            <br />
            • <b>अच्छे स्वास्थ्य के 3 मूल मंत्र:</b> (1) संतुलित आहार (Balanced Diet), (2) व्यक्तिगत व सामुदायिक स्वच्छता (Personal Hygiene), (3) नियमित व्यायाम एवं योग।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            रोग (Disease), रोगजनक (Pathogen) एवं रोगवाहक (Vector)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>रोग (Disease):</b> शरीर के किसी अंग या तंत्र की सामान्य कार्यप्रणाली में गड़बड़ी जिससे विशेष लक्षण दिखाई देते हैं, रोग कहलाता है। यह मुख्यतः <b>दो प्रकार</b> का होता है:
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(i) जन्मजात या आनुवंशिक रोग (Congenital / Genetic Diseases):</b> जो जन्म से ही माता-पिता (जनक) से संतान में आते हैं। उदाहरण — <b>हीमोफीलिया, वर्णांधता (Colour Blindness), सिकल सेल एनीमिया, डाउन सिंड्रोम</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>(ii) उपार्जित रोग (Acquired Diseases):</b> जो जन्म के बाद जीवनकाल में होते हैं। इसके 2 उप-प्रकार हैं —
              <br />
              <b>(a) संक्रामक रोग (Infectious):</b> एक व्यक्ति से दूसरे व्यक्ति में आसानी से फैलते हैं। उदा. <b>हैजा, चेचक, मलेरिया, जुखाम, खाँसी, टी.बी. (तपेदिक), टाइफाइड, एड्स (AIDS)</b>।
              <br />
              <b>(b) असंक्रामक रोग (Non-infectious):</b> एक से दूसरे व्यक्ति में नहीं फैलते। उदा. <b>मधुमेह (Diabetes), कैंसर, एलर्जी, चोट, हृदय रोग, श्वसन रोग</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>रोगजनक (Pathogen):</b> रोग उत्पन्न करने वाले कारक। ये <b>जैविक</b> (जीवाणु, विषाणु, कवक, प्रोटोजोआ, कृमि) या <b>अजैविक</b> (धूल, धूप, हानिकारक रसायन, विकिरण) हो सकते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>रोगवाहक (Vector):</b> ऐसे जीव जो स्वयं रोग उत्पन्न नहीं करते, पर रोगजनक को एक व्यक्ति से दूसरे स्वस्थ व्यक्ति तक पहुँचाते हैं। उदा. <b>मादा एनाफिलीज मच्छर</b> (मलेरिया वाहक), <b>मादा क्यूलेक्स मच्छर</b> (फाइलेरिया वाहक), <b>घरेलू मक्खी</b> (अमीबिएसिस वाहक)।
            </li>
          </ul>
        </section>
     )}

      {/* 2. प्रमुख संक्रामक रोग (जीवाणु, विषाणु, प्रोटोजोआ, कृमि व कवक जनित) */}
      {(options.includeKeyPoints || options.includeDefinitionsAndTable || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. मानव के प्रमुख संक्रामक रोग (Major Human Infectious Diseases) — VVI
          </h2>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 8.1: प्रमुख संक्रामक रोग — रोगजनक, संचरण, लक्षण एवं उपचार/बचाव
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>रोग का नाम</th>
                      <th>रोगजनक व प्रकार</th>
                      <th>प्रभावित अंग व संचरण</th>
                      <th>मुख्य लक्षण, जाँच व उपचार</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">टाइफाइड (Typhoid)</td>
                      <td><i>साल्मोनेला टाइफी (Salmonella typhi)</i> — जीवाणु</td>
                      <td><b>छोटी आँत</b> (फिर रक्त से अन्य अंग); संदूषित जल व भोजन</td>
                      <td>लगातार उच्च ज्वर (<b>39°–40°C</b>), कमजोरी, पेट दर्द, कब्ज, सिरदर्द, भूख न लगना; गंभीर में आँत में छेद। जाँच: <b>विडाल टेस्ट (Widal Test)</b>। बचाव: उबला पानी, साफ भोजन। <i>(NCERT: मैरी मैलोन / टाइफाइड मैरी प्रसिद्ध वाहक)</i></td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">निमोनिया (Pneumonia)</td>
                      <td><i>स्ट्रेप्टोकोकस निमोनी (Streptococcus pneumoniae)</i> व <i>हीमोफिलस इन्फ्लुएंजी</i> — जीवाणु</td>
                      <td>फेफड़ों की <b>कूपिकाएँ (Alveoli)</b> (तरल भरना); बिंदुकणों (Droplets) व संक्रमित बर्तन</td>
                      <td>ज्वर, ठिठुरन, खाँसी, सिरदर्द, साँस लेने में दिक्कत; गंभीर में होंठ व नाखून नीले-धूसर। उपचार: विश्राम, प्रतिजैविक (Antibiotics)।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">तपेदिक / टी.बी. (Tuberculosis)</td>
                      <td><i>माइकोबैक्टीरियम ट्यूबरकुलोसिस (Mycobacterium tuberculosis)</i> — जीवाणु</td>
                      <td>मुख्यतः <b>फेफड़े</b> (<b>ट्यूबरकुलिन</b> विष बनता है); वायु/खाँसी बिंदुकण</td>
                      <td>लगातार खाँसी, <b>रक्तयुक्त बलगम</b>, वजन घटना, शाम को हल्का बुखार। टीका: <b>BCG (Bacillus Calmette-Guérin)</b>; प्रतिजैविक: <b>स्ट्रेप्टोमाइसीन (Streptomycin)</b>।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">हैजा (Cholera)</td>
                      <td><i>विब्रियो कोलेरी (Vibrio cholerae)</i> — जीवाणु</td>
                      <td><b>छोटी आँत</b>; संदूषित जल व भोजन</td>
                      <td>बार-बार पतले दस्त (चावल के माड़ जैसा), उल्टी, निर्जलीकरण, आँखें धँसना। उपचार: ORS घोल व स्वच्छ जल।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">एंथ्रेक्स (Anthrax)</td>
                      <td><i>बैसिलस एंथ्रेसिस (Bacillus anthracis)</i> — जीवाणु</td>
                      <td>पालतू पशुओं (गाय/भैंस/भेड़) से मानव त्वचा/फेफड़ों में</td>
                      <td>त्वचा पर काले फफोले, ज्वर, श्वसन कष्ट। उपचार: एंथ्रेक्स टीका व प्रतिजैविक।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">साधारण जुखाम (Common Cold)</td>
                      <td><b>राइनोवायरस (Rhino viruses)</b> — विषाणु</td>
                      <td>केवल <b>नाक व श्वसन मार्ग</b> (फेफड़ों को नहीं); छींक/बिंदुकण</td>
                      <td>नाक बंद व स्राव, गले में खराश, खाँसी, सिरदर्द, थकान। सामान्यतः <b>3–7 दिन</b> में स्वतः ठीक।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">अमीबीय पेचिश (Amoebiasis)</td>
                      <td><i>एंटअमीबा हिस्टोलिटिका (Entamoeba histolytica)</i> — प्रोटोजोआ</td>
                      <td><b>बड़ी आँत</b> में संक्रमण/फोड़े; वाहक: <b>घरेलू मक्खी</b></td>
                      <td>कब्ज, पेट में ऐंठन व दर्द, <b>अधिक श्लेष्मा व रुधिर के थक्के वाला मल</b>। बचाव: खुले में शौच न करना, सब्जियाँ KMnO<sub>4</sub> से धोना, ORS। दवा: एमीटीन (सावधानी से), वायोफॉर्म, चीनोफॉर्म, डायडोक्वीन।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">हाथीपाँव / फाइलेरियासिस</td>
                      <td><i>वुचेरेरिया बैन्क्रॉफ्टाई (W. bancrofti)</i> व <i>W. malayi</i> — कृमि</td>
                      <td>निचले अंगों की <b>लसीका वाहिनियाँ</b> व जननांग; वाहक: <b>मादा क्यूलेक्स मच्छर</b></td>
                      <td>पैरों में वर्षों तक धीरे-धीरे अत्यधिक सूजन (हाथी के पैर जैसा मोटा) व जननांग विरूपता।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">एस्कैरिएसिस (Ascariasis)</td>
                      <td><i>एस्कैरिस ल्यूम्ब्रिकॉइड्स (Ascaris lumbricoides)</i> — गोलकृमि</td>
                      <td>बच्चों की <b>आँत</b> में अंतःपरजीवी; दूषित मिट्टी/सब्जी/जल से अंडे</td>
                      <td>आंतरिक रक्तस्राव, पेशीय दर्द, ज्वर, अरक्तता (एनीमिया), आंत्र मार्ग में अवरोध।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">दाद (Ringworm)</td>
                      <td><i>माइक्रोस्पोरम, ट्राइकोफाइटॉन, एपिडर्मोफाइटॉन</i> — कवक</td>
                      <td>त्वचा, नाखून, शिरोवल्क (कमर/अँगुलियों की सिलवटों में नमी व ऊष्मा से)</td>
                      <td>सूखे, शल्की (Scaly) विक्षत तथा तीव्र खुजली। संक्रमित तौलिया/कपड़े/कंघी से प्रसार।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 मलेरिया (Malaria) एवं प्लाज्मोडियम का द्वि-परपोषी जीवन चक्र — 5-Mark VVI</span>
            • <b>रोगजनक:</b> <i>प्लाज्मोडियम (Plasmodium)</i> प्रोटोजोआ की 4 जातियाँ — <i>P. vivax</i>, <i>P. malariae</i>, <i>P. ovale</i> तथा <b><i>P. falciparum</i> (सबसे घातक / दुर्दम मलेरिया — जानलेवा!)</b>।
            <br />
            • <b>द्वि-परपोषी (Digenetic):</b> जीवन चक्र दो पोषकों में पूरा होता है — (1) <b>मादा एनाफिलीज मच्छर</b> (रोगवाहक + इसके आमाशय में <b>लैंगिक जनन</b>), (2) <b>मानव</b> (यकृत व RBC में <b>अलैंगिक जनन</b>)।
            <br />
            • <b>संक्रमण का क्रम:</b> मादा एनाफिलीज काटने पर लार से संक्रामक अवस्था <b>स्पोरोजोइट्स (Sporozoites)</b> मानव रक्त में प्रवेश → <b>यकृत (Liver)</b> कोशिकाओं में अलैंगिक गुणन → <b>मीरोजोइट्स</b> रक्त की <b>RBC</b> पर आक्रमण → RBC फटने से विषैला पदार्थ <b>हीमोजोइन (Haemozoin)</b> मुक्त → हर <b>3–4 दिन पर कंपकंपी (ठिठुरन) व तेज बुखार!</b>
            <br />
            • <b>मच्छर में चक्र:</b> RBC में नर-मादा <b>युग्मकजनक (Gametocytes)</b> बनते हैं → मच्छर रक्त चूसता है → मच्छर के आमाशय में निषेचन व परिवर्धन → नए <b>स्पोरोजोइट्स</b> बनते हैं → मच्छर की <b>लार ग्रंथियों</b> में एकत्र हो जाते हैं।
            <br />
            • <b>रोकथाम:</b> जलजमाव न होने दें, मच्छरदानी व कीटनाशी छिड़काव, तालाबों में मच्छर लार्वा खाने वाली <b>गैम्बूसिया मछली (Gambusia)</b> छोड़ना।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-8-diagram-1"
              caption="चित्र 8.1: मलेरिया परजीवी (Plasmodium) का द्वि-परपोषी जीवन चक्र — मानव (अलैंगिक) व मादा एनाफिलीज (लैंगिक)"
            >
              <svg viewBox="0 0 680 235" className="w-full h-auto" role="img" aria-label="Plasmodium Life Cycle">
                <rect x="6" y="6" width="668" height="223" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d">प्लाज्मोडियम (मलेरिया परजीवी) का जीवन चक्र — 5-Mark VVI</text>
                {/* Left half: Human */}
                <rect x="20" y="38" width="315" height="178" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="177" y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#854d0e">मानव पोषी (अलैंगिक जनन — यकृत व RBC)</text>
                <rect x="34" y="66" width="132" height="36" rx="6" fill="#ffffff" stroke="#eab308" strokeWidth="1.3" />
                <text x="100" y="81" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e293b">1. स्पोरोजोइट्स प्रवेश</text>
                <text x="100" y="95" textAnchor="middle" fontSize="8.3" fill="#475569">मच्छर के काटने से रक्त में</text>
                <rect x="190" y="66" width="132" height="36" rx="6" fill="#ffffff" stroke="#eab308" strokeWidth="1.3" />
                <text x="256" y="81" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e293b">2. यकृत (Liver) में गुणन</text>
                <text x="256" y="95" textAnchor="middle" fontSize="8.3" fill="#475569">अलैंगिक जनन → मीरोजोइट्स</text>
                <line x1="166" y1="84" x2="188" y2="84" stroke="#ca8a04" strokeWidth="2" />
                <polygon points="184,80 191,84 184,88" fill="#ca8a04" />

                <rect x="190" y="118" width="132" height="42" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.4" />
                <text x="256" y="134" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#991b1b">3. RBC फटना + हीमोजोइन</text>
                <text x="256" y="148" textAnchor="middle" fontSize="8.2" fill="#7f1d1d">हर 3–4 दिन ठिठुरन व बुखार!</text>
                <line x1="256" y1="102" x2="256" y2="116" stroke="#dc2626" strokeWidth="2" />
                <polygon points="252,112 256,119 260,112" fill="#dc2626" />

                <rect x="34" y="168" width="288" height="36" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="178" y="183" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#1e3a8a">4. RBC में नर व मादा युग्मकजनक (Gametocytes) निर्माण</text>
                <text x="178" y="196" textAnchor="middle" fontSize="8.2" fill="#1d4ed8">रक्त चूसने पर मादा एनाफिलीज के आमाशय में प्रवेश →</text>
                <line x1="256" y1="160" x2="256" y2="167" stroke="#2563eb" strokeWidth="2" />

                {/* Right half: Mosquito */}
                <rect x="355" y="38" width="305" height="178" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="507" y="55" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#166534">मादा एनाफिलीज मच्छर (लैंगिक जनन व वाहक)</text>
                <rect x="372" y="156" width="272" height="44" rx="6" fill="#ffffff" stroke="#16a34a" strokeWidth="1.3" />
                <text x="508" y="173" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#14532d">5. मच्छर के आमाशय (Gut) में निषेचन</text>
                <text x="508" y="188" textAnchor="middle" fontSize="8.3" fill="#334155">नर + मादा युग्मक → युग्मनज → ऊसिस्ट विकास</text>

                <rect x="372" y="72" width="272" height="46" rx="6" fill="#dcfce7" stroke="#15803d" strokeWidth="1.4" />
                <text x="508" y="90" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#14532d">6. परिपक्व स्पोरोजोइट्स → लार ग्रंथि</text>
                <text x="508" y="105" textAnchor="middle" fontSize="8.3" fill="#166534">अगले स्वस्थ व्यक्ति को काटने पर चक्र पुनः शुरू</text>
                <line x1="508" y1="156" x2="508" y2="122" stroke="#15803d" strokeWidth="2.2" />
                <polygon points="504,126 508,118 512,126" fill="#15803d" />

                {/* Connecting arrows between human & mosquito */}
                <line x1="322" y1="184" x2="368" y2="184" stroke="#2563eb" strokeWidth="2.5" />
                <polygon points="365,179 374,184 365,189" fill="#2563eb" />
                <line x1="372" y1="84" x2="326" y2="84" stroke="#15803d" strokeWidth="2.5" />
                <polygon points="329,79 320,84 329,89" fill="#15803d" />
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 3. प्रतिरक्षा तंत्र, प्रतिरक्षी (H2L2), टीकाकरण, एलर्जी व लसीकाभ अंग */}
      {(options.includeKeyPoints || options.includeDefinitionsAndTable || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. प्रतिरक्षा तंत्र (Immunity), प्रतिरक्षी अणु (H₂L₂), एलर्जी एवं लसीकाभ अंग
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ प्रतिरक्षा विज्ञान (Immunology — जनक: एडवर्ड जेनर / Edward Jenner)
            </span>
            शरीर की रोगजनकों (रोगाणुओं) से लड़ने की प्राकृतिक क्षमता <b>प्रतिरक्षा (Immunity)</b> कहलाती है। यह <b>2 प्रकार</b> की होती है:
            <br />
            • <b>(1) सहज प्रतिरक्षा (Innate Immunity):</b> जन्म से मौजूद, <b>अविशिष्ट (Non-specific)</b>। इसके <b>4 रोध (Barriers)</b> हैं:
            (i) <b>शारीरिक रोध:</b> त्वचा तथा श्वसन/जठरांत्र/जनन-मूत्र पथ की श्लेष्मा (Mucus) परत।
            (ii) <b>कायिकीय रोध:</b> आमाशय का अम्ल (HCl), मुख की लार, आँखों के आँसू।
            (iii) <b>कोशिकीय रोध:</b> रक्त की WBC — PMNL (न्यूट्रोफिल), मोनोसाइट, NK (प्राकृतिक मारक) कोशिकाएँ तथा ऊतकों के वृहद्भक्षकाणु (Macrophages)।
            (iv) <b>साइटोकाइन रोध:</b> विषाणु-संक्रमित कोशिकाओं द्वारा स्रावित <b>इंटरफेरॉन (Interferon)</b> प्रोटीन, जो स्वस्थ कोशिकाओं को विषाणु संक्रमण से बचाता है।
            <br />
            • <b>(2) उपार्जित प्रतिरक्षा (Acquired Immunity):</b> रोगजनक-<b>विशिष्ट (Pathogen-specific)</b> व <b>स्मृति (Memory)</b> आधारित। पहली बार रोगाणु आने पर <b>प्राथमिक अनुक्रिया</b> (धीमी/कम तीव्र) तथा उसी रोगाणु के दुबारा आने पर <b>द्वितीयक या पूर्ववृत्तीय (Anamnestic) अनुक्रिया</b> (अत्यंत तीव्र!) होती है।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            B-लसीकाणु, T-लसीकाणु (CMI) एवं प्रतिरक्षी अणु (Antibody — H₂L₂)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>B-लसीकाणु (तरल प्रतिरक्षा / Humoral Immunity):</b> रक्त में <b>प्लाज्मा B-कोशिकाएँ</b> प्रतिरक्षी (Antibody) की फैक्ट्री होती हैं। कुल <b>5 प्रकार की प्रतिरक्षी</b> बनती हैं — <b>IgA, IgD, IgE, IgM, IgG</b> (ट्रिक: <b>GAMDE</b>)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>प्रतिरक्षी (Antibody) अणु की संरचना (H<sub>2</sub>L<sub>2</sub>):</b> प्रत्येक प्रतिरक्षी <b>Y-आकार</b> का ग्लाइकोप्रोटीन है जिसमें <b>4 पॉलीपेप्टाइड शृंखलाएँ</b> — <b>2 भारी लंबी (Heavy — H)</b> तथा <b>2 हल्की छोटी (Light — L)</b> शृंखलाएँ <b>डाइसल्फाइड बंध (–S–S–)</b> से जुड़ी होती हैं। ऊपरी सिरों पर <b>प्रतिजन बंधन स्थल (Antigen-binding sites)</b> होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>T-लसीकाणु (कोशिका माध्यित प्रतिरक्षा / CMI):</b> स्वयं प्रतिरक्षी नहीं बनातीं बल्कि B-कोशिकाओं की मदद करती हैं तथा <b>अंग प्रत्यारोपण (Organ Transplant) की अस्वीकृति</b> के लिए उत्तरदायी हैं। इसके <b>4 प्रकार</b> हैं:
              (1) <b>घातक T-कोशिका (Killer/Cytotoxic T):</b> संक्रमित/कैंसर कोशिकाओं को नष्ट करती है;
              (2) <b>सहायक T-कोशिका (Helper T / T<sub>H</sub>):</b> B-कोशिकाओं को सक्रिय करती है (HIV का मुख्य लक्ष्य!);
              (3) <b>दमनकारी / निरोधक T-कोशिका (Suppressor T)</b>: प्रतिरक्षा को नियंत्रित कर स्व-कोशिकाओं को बचाती है;
              (4) <b>स्मृति T-कोशिका (Memory T):</b> भविष्य के संक्रमण को याद रखती है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सक्रिय (Active) बनाम निष्क्रिय (Passive) प्रतिरक्षा (2-Mark VVI):</b> <b>सक्रिय प्रतिरक्षा</b> में प्रतिजन (रोगाणु/टीका) प्रवेश पर शरीर स्वयं प्रतिरक्षी बनाता है — प्रभाव <b>धीमा पर स्थायी/दीर्घकालिक</b>। <b>निष्क्रिय प्रतिरक्षा</b> में बनी-बनाई प्रतिरक्षी सीधे दी जाती है — प्रभाव <b>तीव्र पर अल्पकालिक</b>; उदा. माँ के पहले पीले दूध <b>कोलोस्ट्रम में IgA</b>, गर्भ में अपरा से <b>IgG</b> तथा टिटनेस/सर्पदंश का एंटीटॉक्सिन।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>टीकाकरण (Vaccination):</b> मृत या दुर्बल किए गए रोगाणु/प्रतिजन शरीर में डालकर स्मृति B व T कोशिकाएँ बनाना। यह <b>सक्रिय प्रतिरक्षीकरण (Active Immunisation)</b> का सिद्धांत है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>एलर्जी (Allergy / प्रत्यूर्जता):</b> धूल, परागकण, चिंचड़ी (<b>एलर्जेन</b>) के प्रति प्रतिरक्षा तंत्र की अति-संवेदनशील प्रतिक्रिया। इसमें <b>IgE प्रतिरक्षी</b> बनती है और <b>मास्ट कोशिकाएँ (Mast Cells)</b> <b>हिस्टामीन व सेरोटोनिन</b> छोड़ती हैं → छींक, खाँसी, आँख से पानी, साँस फूलना। दवाएँ: <b>एंटी-हिस्टामीन, एड्रिनेलीन, स्टेरॉइड्स</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>स्वप्रतिरक्षा रोग (Auto-immune Disease):</b> जब शरीर की प्रतिरक्षा अपनी ही कोशिकाओं पर हमला कर दे; उदा. <b>रूमेटॉइड आर्थराइटिस (आमावती संधिशोथ)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>लसीकाभ अंग (Lymphoid Organs):</b>
              (a) <b>प्राथमिक लसीकाभ अंग:</b> <b>अस्थि मज्जा (Bone Marrow)</b> व <b>थाइमस (Thymus)</b> — यहाँ लसीकाणु उत्पन्न व परिपक्व होते हैं।
              (b) <b>द्वितीयक लसीकाभ अंग:</b> <b>प्लीहा (Spleen)</b>, <b>लसीका पर्व (Lymph Nodes)</b>, <b>टॉन्सिल</b>, छोटी आँत के <b>पेयर पैचेज</b>, परिशेषिका तथा <b>MALT (श्लेष्मा संबद्ध लसीकाभ ऊतक — कुल लसीकाभ ऊतक का 50%)</b>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-8-diagram-2"
              caption="चित्र 8.2: प्रतिरक्षी अणु (Antibody — H₂L₂) की संरचना तथा एलर्जी (IgE → मास्ट कोशिका → हिस्टामीन) क्रियाविधि"
            >
              <svg viewBox="0 0 680 220" className="w-full h-auto" role="img" aria-label="Antibody Structure H2L2 and Allergy Mechanism">
                <rect x="6" y="6" width="668" height="208" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: Antibody H2L2 */}
                <text x="175" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">प्रतिरक्षी अणु की संरचना (H₂L₂)</text>
                {/* Heavy chains (blue) */}
                <path d="M 162 192 L 162 115 L 116 66" fill="none" stroke="#1d4ed8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 188 192 L 188 115 L 234 66" fill="none" stroke="#1d4ed8" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                {/* Light chains (teal) */}
                <path d="M 134 114 L 94 74" fill="none" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />
                <path d="M 216 114 L 256 74" fill="none" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />
                {/* Disulfide bonds */}
                <line x1="166" y1="128" x2="184" y2="128" stroke="#dc2626" strokeWidth="2.5" />
                <line x1="166" y1="138" x2="184" y2="138" stroke="#dc2626" strokeWidth="2.5" />
                <line x1="130" y1="103" x2="144" y2="92" stroke="#dc2626" strokeWidth="2.2" />
                <line x1="220" y1="103" x2="206" y2="92" stroke="#dc2626" strokeWidth="2.2" />
                {/* Antigen binding sites */}
                <circle cx="105" cy="56" r="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                <circle cx="245" cy="56" r="10" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="175" y="47" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#854d0e">प्रतिजन बंधन स्थल (Antigen Binding Site)</text>
                <text x="58" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0f766e">हल्की शृंखला (L)</text>
                <text x="292" y="96" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#0f766e">हल्की शृंखला (L)</text>
                <text x="275" y="156" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1d4ed8">भारी शृंखला (H)</text>
                <text x="80" y="144" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#dc2626">डाइसल्फाइड बंध (–S–S–)</text>
                <text x="175" y="206" textAnchor="middle" fontSize="8.8" fill="#334155">5 प्रकार: IgG, IgA, IgM, IgE, IgD</text>

                {/* Divider */}
                <line x1="352" y1="22" x2="352" y2="200" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,4" />

                {/* Right: Allergy Flow */}
                <text x="515" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#991b1b">एलर्जी (Allergy) की क्रियाविधि</text>
                <rect x="378" y="38" width="274" height="32" rx="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="515" y="58" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#713f12">एलर्जेन (धूल, परागकण, चिंचड़ी) शरीर में प्रवेश</text>
                <line x1="515" y1="70" x2="515" y2="84" stroke="#991b1b" strokeWidth="2" />
                <rect x="378" y="85" width="274" height="34" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="515" y="106" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#991b1b">IgE प्रतिरक्षी निर्माण → मास्ट कोशिका (Mast Cell) सक्रिय</text>
                <line x1="515" y1="119" x2="515" y2="133" stroke="#991b1b" strokeWidth="2" />
                <rect x="378" y="134" width="274" height="32" rx="6" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.3" />
                <text x="515" y="154" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#9a3412">हिस्टामीन (Histamine) व सेरोटोनिन का तीव्र स्राव</text>
                <line x1="515" y1="166" x2="515" y2="177" stroke="#0f766e" strokeWidth="2" />
                <rect x="378" y="178" width="274" height="28" rx="6" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.3" />
                <text x="515" y="196" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#14532d">उपचार: एंटी-हिस्टामीन, एड्रिनेलीन, स्टेरॉइड्स</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. STD, AIDS (HIV), हेपेटाइटिस व कैंसर */}
      {(options.includeKeyPoints || options.includeOverview || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. यौन संचारित रोग (STD), AIDS (HIV), हेपेटाइटिस एवं कैंसर (Cancer)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 प्रमुख यौन संचारित रोग (STDs) एवं हेपेटाइटिस</span>
            • <b>STDs के प्रमुख रोगजनक:</b> (1) <i>कैंडिडा एल्बिकैंस</i> (कवक), (2) <b><i>ट्राइकोमोनास वैजिनेलिस (Trichomonas vaginalis)</i></b> (प्रोटोजोआ), (3) <i>नीसेरिया गोनोरी</i> (गोनोरिया — जीवाणु), (4) <i>ट्रेपोनेमा पैलिडम</i> (सिफलिस — जीवाणु), (5) <b>HPV</b> (जननांग मस्से), (6) <b>HIV</b> (AIDS)।
            <br />
            • <b>हेपेटाइटिस (Hepatitis / यकृत शोथ):</b> यह यकृत (Liver) को प्रभावित करता है। <b>हेपेटाइटिस-A</b> दूषित जल/भोजन से तथा <b>हेपेटाइटिस-B</b> संक्रमित रक्त, लार व यौन संपर्क से फैलता है (इसका प्रभावी टीका उपलब्ध है)। यकृत क्षति से रक्त में <b>बिलिरुबिन (Bilirubin)</b> बढ़ जाता है जिससे त्वचा व आँखें पीली (<b>पीलिया / Jaundice</b>) पड़ जाती हैं।
          </div>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 AIDS (Acquired Immuno Deficiency Syndrome) व HIV — 5-Mark VVI</span>
            • <b>कारक:</b> <b>HIV (Human Immunodeficiency Virus)</b> — एक <b>रेट्रोवायरस (पश्चविषाणु)</b> जिसमें <b>RNA जीनोम</b> व <b>रिवर्स ट्रांसक्रिप्टेज़ (Reverse Transcriptase)</b> एंजाइम होता है। उत्पत्ति: अफ्रीका (1981 में सर्वप्रथम पहचान)।
            <br />
            • <b>प्रसार के 4 माध्यम:</b> (1) संक्रमित व्यक्ति से असुरक्षित यौन संबंध, (2) संक्रमित रक्त/रक्त उत्पाद चढ़ाना, (3) संक्रमित सुई/सिरिंज साझा करना, (4) संक्रमित माता से गर्भस्थ शिशु को अपरा (Placenta) द्वारा। <i>(छूने, साथ खाने या मच्छर से नहीं फैलता!)</i>
            <br />
            • <b>क्रियाविधि:</b> HIV <b>वृहद्भक्षकाणु (Macrophage — HIV फैक्ट्री)</b> तथा <b>सहायक T-लसीकाणु (T<sub>4</sub> / T<sub>H</sub> कोशिका)</b> में प्रवेश कर रिवर्स ट्रांसक्रिप्टेज़ द्वारा वायरल DNA बनाता है → T<sub>H</sub> कोशिकाओं की संख्या लगातार घटती है → रोगी की प्रतिरक्षा समाप्त हो जाती है और सामान्य संक्रमण (TB, टॉक्सोप्लाज्मा आदि) भी जानलेवा हो जाते हैं।
            <br />
            • <b>जाँच व जागरूकता:</b> परीक्षण = <b>ELISA (Enzyme Linked Immuno-Sorbent Assay)</b>; राष्ट्रीय संगठन = <b>NACO</b>; <b>1 दिसंबर = विश्व एड्स दिवस (World AIDS Day)</b>।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            कैंसर (Cancer — अध्ययन: ऑन्कोलॉजी / Oncology)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>परिभाषा:</b> सामान्य कोशिकाओं में <b>संस्पर्श संदमन (Contact Inhibition)</b> का गुण होता है जो अनियंत्रित विभाजन रोकता है। कैंसर कोशिकाओं में यह गुण नष्ट होने से कोशिकाओं का अनियंत्रित समूह या <b>अर्बुद (Tumour)</b> बन जाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अर्बुद के 2 प्रकार (2-Mark VVI):</b> (1) <b>सुदम अर्बुद (Benign Tumour):</b> मूल स्थान तक सीमित रहता है, अन्य अंगों में नहीं फैलता, कम हानिकारक (उदा. साधारण मस्सा)। (2) <b>दुर्दम अर्बुद (Malignant Tumour):</b> तेजी से बढ़ता है और रक्त द्वारा दूरस्थ अंगों में जाकर नया अर्बुद बनाता है — इस भयानक गुण को <b>मेटास्टेसिस (Metastasis)</b> कहते हैं!
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कैंसर के 5 मुख्य प्रकार:</b> (1) <b>कार्सिनोमा (Carcinoma):</b> उपकला ऊतक/त्वचा, (2) <b>सारकोमा (Sarcoma):</b> संयोजी ऊतक/अस्थि/पेशी, (3) <b>लिम्फोमा (Lymphoma):</b> लसीका तंत्र, (4) <b>लाइपोमा/लाइपोसारकोमा:</b> वसा ऊतक, (5) <b>ल्यूकेमिया (Leukaemia):</b> रक्त कैंसर (असामान्य WBC वृद्धि)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कारक (Carcinogens), निदान व उपचार:</b> कारक — आयनकारी किरणें (X-ray, γ-ray), गैर-आयनकारी UV किरणें, तंबाकू धुआँ, <b>ऑन्कोजीन (c-onc)</b> सक्रियण। निदान — <b>बायोप्सी (ऊतक जाँच)</b>, रक्त/अस्थि मज्जा जाँच, X-ray, CT स्कैन व <b>MRI</b> (सबसे सुरक्षित, बिना विकिरण)। उपचार — <b>शल्य क्रिया (Surgery), रेडियोथेरेपी, कीमोथेरेपी</b> तथा <b>इम्यूनोथेरेपी (α-इंटरफेरॉन)</b>।
            </li>
          </ul>
        </section>
     )}

      {/* 5. ड्रग्स, तंबाकू, एल्कोहल एवं 33 VVI Full Forms */}
      {(options.includeKeyPoints || options.includeTables || options.includeFacts || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. ड्रग्स, तंबाकू व एल्कोहल कुप्रयोग + 33 VVI Full Forms बैंक
          </h2>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 8.2: प्रमुख नशीले पदार्थ (Drugs & Tobacco) — पादप स्रोत व शरीर पर प्रभाव
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>वर्ग / ड्रग</th>
                      <th>पादप स्रोत</th>
                      <th>शरीर पर प्रभाव एवं मुख्य तथ्य</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">ओपियोइड्स (मॉर्फीन, हेरोइन/स्मैक, कोडीन)</td>
                      <td>पोस्त पादप <i>पैपेवर सोम्नीफेरम (Papaver somniferum)</i> का लेटेक्स</td>
                      <td><b>CNS व जठरांत्र (GI)</b> ग्राही से जुड़ते हैं (अवसादक — शारीरिक क्रियाएँ धीमी)। <b>हेरोइन / स्मैक / ब्राउन शुगर</b> = मॉर्फीन के <b>डाईएसिटिलीकरण</b> से बना सफेद, गंधहीन, तीखा रवेदार यौगिक (डाईएसिटिल मॉर्फीन)। <b>कोडीन</b> = मेथिल मॉर्फीन (कफ सिरप में)।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">कैनाबिनोइड्स (भाँग, हशीश, चरस, गाँजा, मारिजुआना)</td>
                      <td><i>कैनाबिस सैटाइवा (Cannabis sativa)</i> के पुष्पक्रम, पत्ती व राल</td>
                      <td>मुख्यतः <b>हृदय वाहिका तंत्र (Cardiovascular System)</b> को प्रभावित करते हैं। अंतःश्वसन या मुँह द्वारा लिए जाते हैं।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">कोका एल्केलॉइड्स (कोकीन / कोक / क्रैक)</td>
                      <td>दक्षिण अमेरिका का <i>एरिथ्रोजाइलम कोका (Erythroxylum coca)</i></td>
                      <td>तंत्रिका प्रेषक <b>डोपामाइन (Dopamine)</b> के परिवहन में बाधा → CNS पर तीव्र उद्दीपन, सुखाभास (Euphoria) व अधिक मात्रा में <b>विभ्रम (Hallucination)</b>।</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">उत्तेजक व तंबाकू (Tobacco)</td>
                      <td>कॉफी (<b>कैफीन</b>), चाय (<b>थीन</b>); तंबाकू: <i>निकोटियाना टैबेकम (Nicotiana tabacum)</i> (~400 वर्ष उपयोग)</td>
                      <td>तंबाकू का <b>निकोटीन</b> अधिवृक्क ग्रंथि को उद्दीपित कर एड्रिनेलीन छोड़ता है → <b>BP व हृदय स्पंदन दर वृद्धि</b>। धूम्रपान से रक्त में <b>CO बढ़ती है व O<sub>2</sub> घटती है</b>; मुँह, गले व फेफड़ों का कैंसर।</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-8-diagram-3"
              caption="चित्र 8.3: HIV (रेट्रोवायरस) द्वारा प्रतिरक्षा ह्रास एवं प्रमुख ड्रग्स के पादप स्रोत व लक्ष्य अंग"
            >
              <svg viewBox="0 0 680 215" className="w-full h-auto" role="img" aria-label="HIV Retrovirus Pathway and Drugs Sources">
                <rect x="6" y="6" width="668" height="203" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: HIV Replication */}
                <text x="175" y="25" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#991b1b">HIV रेट्रोवायरस प्रतिकृति (ELISA जाँच)</text>
                <rect x="24" y="36" width="300" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="174" y="56" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#7f1d1d">HIV (RNA कोर) → मैक्रोफेज व सहायक T₄ कोशिका में प्रवेश</text>
                <line x1="174" y1="68" x2="174" y2="82" stroke="#dc2626" strokeWidth="2" />
                <rect x="24" y="83" width="300" height="34" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
                <text x="174" y="98" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#92400e">रिवर्स ट्रांसक्रिप्टेज़ द्वारा वायरल RNA → वायरल DNA</text>
                <text x="174" y="111" textAnchor="middle" fontSize="8.2" fill="#78350f">पोषी DNA में समावेश → अनगिनत नए HIV कण बनते हैं</text>
                <line x1="174" y1="117" x2="174" y2="131" stroke="#dc2626" strokeWidth="2" />
                <rect x="24" y="132" width="300" height="32" rx="6" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.3" />
                <text x="174" y="152" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#9a3412">सहायक T-कोशिकाएँ (T_H) नष्ट → प्रतिरक्षा तंत्र ध्वस्त (AIDS)</text>
                <rect x="24" y="172" width="300" height="26" rx="5" fill="#f1f5f9" stroke="#64748b" strokeWidth="1" />
                <text x="174" y="189" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#334155">1 दिसंबर: विश्व एड्स दिवस | संस्था: NACO</text>

                {/* Right: Drugs Quick Map */}
                <line x1="342" y1="20" x2="342" y2="198" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,4" />
                <text x="510" y="25" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#14532d">प्रमुख ड्रग्स — पादप स्रोत व लक्ष्य अंग</text>
                <rect x="358" y="38" width="302" height="34" rx="6" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.2" />
                <text x="509" y="52" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#854d0e">ओपियोइड्स (हेरोइन/स्मैक) — Papaver somniferum</text>
                <text x="509" y="65" textAnchor="middle" fontSize="8.3" fill="#713f12">लक्ष्य: CNS व जठरांत्र (अवसादक)</text>

                <rect x="358" y="80" width="302" height="34" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.2" />
                <text x="509" y="94" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#166534">कैनाबिनोइड्स (भाँग/चरस/गाँजा) — Cannabis sativa</text>
                <text x="509" y="107" textAnchor="middle" fontSize="8.3" fill="#14532d">लक्ष्य: हृदय वाहिका तंत्र (Cardiovascular)</text>

                <rect x="358" y="122" width="302" height="34" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
                <text x="509" y="136" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#1e3a8a">कोकीन / क्रैक — Erythroxylum coca</text>
                <text x="509" y="149" textAnchor="middle" fontSize="8.3" fill="#1d4ed8">लक्ष्य: डोपामाइन परिवहन बाधा (CNS उद्दीपक)</text>

                <rect x="358" y="164" width="302" height="34" rx="6" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.2" />
                <text x="509" y="178" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#991b1b">तंबाकू (निकोटीन) — Nicotiana tabacum</text>
                <text x="509" y="191" textAnchor="middle" fontSize="8.3" fill="#7f1d1d">अधिवृक्क उद्दीपन (BP↑) + CO↑ / O₂↓ + कैंसर</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 8.3: बिहार बोर्ड VVI — 33 महत्वपूर्ण संक्षिप्त रूप (Full Forms Bank)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>संक्षिप्त रूप</th>
                      <th>पूर्ण रूप (Full Form)</th>
                      <th>संक्षिप्त रूप</th>
                      <th>पूर्ण रूप (Full Form)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold">1. WHO</td>
                      <td>World Health Organization</td>
                      <td className="font-bold">18. CNS</td>
                      <td>Central Nervous System</td>
                    </tr>
                    <tr>
                      <td className="font-bold">2. HIV</td>
                      <td>Human Immunodeficiency Virus</td>
                      <td className="font-bold">19. PNS</td>
                      <td>Peripheral Nervous System</td>
                    </tr>
                    <tr>
                      <td className="font-bold">3. DNA</td>
                      <td>Deoxyribonucleic Acid</td>
                      <td className="font-bold">20. CDRI</td>
                      <td>Central Drug Research Institute (लखनऊ)</td>
                    </tr>
                    <tr>
                      <td className="font-bold">4. HGP</td>
                      <td>Human Genome Project</td>
                      <td className="font-bold">21. RBC</td>
                      <td>Red Blood Corpuscles / Cells</td>
                    </tr>
                    <tr>
                      <td className="font-bold">5. AIDS</td>
                      <td>Acquired Immuno Deficiency Syndrome</td>
                      <td className="font-bold">22. WBC</td>
                      <td>White Blood Corpuscles / Cells</td>
                    </tr>
                    <tr>
                      <td className="font-bold">6. CMI</td>
                      <td>Cell-Mediated Immunity</td>
                      <td className="font-bold">23. BCG</td>
                      <td>Bacillus Calmette-Guérin</td>
                    </tr>
                    <tr>
                      <td className="font-bold">7. NACO</td>
                      <td>National AIDS Control Organisation</td>
                      <td className="font-bold">24. ELISA</td>
                      <td>Enzyme Linked Immuno-Sorbent Assay</td>
                    </tr>
                    <tr>
                      <td className="font-bold">8. RNA</td>
                      <td>Ribonucleic Acid</td>
                      <td className="font-bold">25. ICMR</td>
                      <td>Indian Council of Medical Research</td>
                    </tr>
                    <tr>
                      <td className="font-bold">9. IVF</td>
                      <td>In-Vitro Fertilisation</td>
                      <td className="font-bold">26. tRNA</td>
                      <td>Transfer Ribonucleic Acid</td>
                    </tr>
                    <tr>
                      <td className="font-bold">10. GIFT</td>
                      <td>Gamete Intra Fallopian Transfer</td>
                      <td className="font-bold">27. TB</td>
                      <td>Tuberculosis (तपेदिक / क्षय रोग)</td>
                    </tr>
                    <tr>
                      <td className="font-bold">11. ZIFT</td>
                      <td>Zygote Intra Fallopian Transfer</td>
                      <td className="font-bold">28. GMO</td>
                      <td>Genetically Modified Organism</td>
                    </tr>
                    <tr>
                      <td className="font-bold">12. IUT</td>
                      <td>Intra Uterine Transfer</td>
                      <td className="font-bold">29. STD</td>
                      <td>Sexually Transmitted Disease</td>
                    </tr>
                    <tr>
                      <td className="font-bold">13. AI</td>
                      <td>Artificial Insemination</td>
                      <td className="font-bold">30. IMR</td>
                      <td>Infant Mortality Rate</td>
                    </tr>
                    <tr>
                      <td className="font-bold">14. ATP</td>
                      <td>Adenosine Triphosphate</td>
                      <td className="font-bold">31. ECG</td>
                      <td>Electrocardiograph / Electrocardiogram</td>
                    </tr>
                    <tr>
                      <td className="font-bold">15. ADP</td>
                      <td>Adenosine Diphosphate</td>
                      <td className="font-bold">32. MMC</td>
                      <td>Megaspore / Microspore Mother Cell</td>
                    </tr>
                    <tr>
                      <td className="font-bold">16. PCR</td>
                      <td>Polymerase Chain Reaction</td>
                      <td className="font-bold">33. IUDs / MTP</td>
                      <td>Intra Uterine Devices / Medical Termination of Pregnancy</td>
                    </tr>
                    <tr>
                      <td className="font-bold">17. MALT</td>
                      <td>Mucosa-Associated Lymphoid Tissue (50%)</td>
                      <td className="font-bold">एक्स्ट्रा</td>
                      <td>1 दिसंबर = विश्व एड्स दिवस | WHO मुख्यालय = जिनेवा</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}
        </section>
     )}
    </>
 );
};
