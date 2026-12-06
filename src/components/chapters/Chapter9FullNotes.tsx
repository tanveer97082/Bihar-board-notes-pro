import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter9FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. पशुपालन, पशु नस्लें, पशु प्रजनन एवं MOET */}
      {(options.includeOverview || options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. पशुपालन (Animal Husbandry), उन्नत नस्लें एवं पशु प्रजनन (MOET सहित)
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ पशुपालन एवं विश्व पशुधन आँकड़े
            </span>
            • <b>पशुपालन (Animal Husbandry):</b> कृषि की वह शाखा जिसमें गाय, भैंस, भेड़, बकरी, सूअर, मुर्गी, मछली व मधुमक्खी जैसे उपयोगी पशुओं के <b>पोषण, आवास, स्वास्थ्य देखभाल, उत्पादन एवं वैज्ञानिक प्रजनन</b> का अध्ययन किया जाता है।
            <br />
            • <b>प्रमुख आँकड़े:</b> विश्व के कुल पशुधन (Livestock) का <b>70% से अधिक हिस्सा केवल भारत व चीन</b> में है, किंतु विश्व फार्म उत्पाद में इनका योगदान केवल <b>25%</b> है (अतः प्रति इकाई उत्पादकता बढ़ाना आवश्यक है)। भारत <b>भैंस व दूध उत्पादन में प्रथम</b>, गाय-बकरी में द्वितीय तथा भेड़, अंडे व मछली उत्पादन में विश्व में प्रमुख स्थान रखता है।
          </div>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 9.1: भारत के प्रमुख पालतू पशुओं की उन्नत नस्लें (Important Breeds)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>पशु</th>
                      <th>प्रमुख उन्नत नस्लें (High-Yielding Breeds)</th>
                      <th>विशेषता / उपयोग</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950">भैंस (Buffalo)</td>
                      <td><b>मुर्रा (Murrah), नीली, मेहसाना, रावी</b></td>
                      <td>उच्च वसायुक्त दूध उत्पादन में सर्वोत्तम</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">गाय (Cow)</td>
                      <td><b>जर्सी (Jersey), हरियाणवी, राठी, साहीवाल, गिर</b></td>
                      <td>अधिक दूध व रोग प्रतिरोधकता (जर्सी उन्नत विदेशी नस्ल)</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">भेड़ (Sheep)</td>
                      <td><b>मालपुरा, मेरीनो, जैसलमेरी</b> तथा <b>हिसारडेल (Hisardale)</b></td>
                      <td>उत्तम ऊन व मांस (हिसारडेल पंजाब में विकसित संकर नस्ल)</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">बकरी (Goat)</td>
                      <td><b>बरबरी, टोगनबर्ग, बीटल</b></td>
                      <td>दूध व मांस उत्पादन</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950">मुर्गी (Poultry)</td>
                      <td><b>व्हाइट लेगहॉर्न (White Leghorn), न्यूहैम्पशायर</b></td>
                      <td>अंडे (लेगहॉर्न सर्वोत्तम) व मांस (ब्रॉयलर)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            पशु प्रजनन की विधियाँ (Animal Breeding Methods — 2/5-Mark VVI)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. अन्तःप्रजनन (Inbreeding):</b> एक ही नस्ल के अधिक निकट संबंधित पशुओं (<b>4–6 पीढ़ियों</b> तक साझा पूर्वज) के मध्य संगम — जैसे सम प्रजनन (निकटतम संबंधी) व वंश प्रजनन।
              <br />
              <b>लाभ:</b> शुद्ध वंशक्रम (Pure Line) विकसित होता है व <b>समयुग्मजता (Homozygosity)</b> बढ़ती है।
              <br />
              <b>हानि:</b> लगातार अन्तःप्रजनन से जननक्षमता व उत्पादकता घट जाती है — इसे <b>अन्तःप्रजनन अवसादन (Inbreeding Depression)</b> कहते हैं। <b>निवारण:</b> उसी नस्ल के असंबंधित श्रेष्ठ पशु से <b>एकल बहिःसंकरण (Single Outcross)</b> कराना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. बाह्य प्रजनन (Out-breeding):</b> असंबंधित पशुओं के बीच संगम — इसके <b>3 प्रकार</b> हैं:
              <br />
              • <b>(i) बहिःसंकरण (Out-crossing):</b> एक ही नस्ल के ऐसे पशु जिनमें 4–6 पीढ़ी तक कोई साझा पूर्वज न हो। यह अन्तःप्रजनन अवसादन को समाप्त करता है।
              <br />
              • <b>(ii) संकरण (Cross-breeding):</b> दो अलग-अलग नस्लों के श्रेष्ठ नर व मादा का संगम। उदा. पंजाब में विकसित <b>हिसारडेल भेड़ = बीकानेरी ईव्ज (मादा) × मेरीनो रैम्स (नर)</b>।
              <br />
              • <b>(iii) अन्तःविशिष्ट संकरण (Interspecific Hybridisation):</b> दो अलग-अलग संबंधित जातियों के नर व मादा का संगम। उदा. बंध्य <b>खच्चर (Mule) = नर गधा × मादा घोड़ी</b> (पहाड़ी बोझा ढोने में अत्यधिक उपयोगी)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. कृत्रिम गर्भाधान (AI — Artificial Insemination):</b> श्रेष्ठ नर से वीर्य एकत्र कर ताजा या हिमीकृत (Frozen) रूप में वांछित मादा के जनन पथ में पहुँचाना — एक नर से अनेक मादाओं का गर्भाधान संभव।
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 MOET (Multiple Ovulation Embryo Transfer Technology) — VVI</span>
            कम समय में उच्च दूध देने वाली गायों व गुणवत्तापूर्ण पशुओं का झुंड बढ़ाने की तकनीक:
            <br />
            1. गाय को <b>FSH के समान सक्रियता वाला हार्मोन</b> दिया जाता है → सामान्य 1 अंडे के बजाय <b>6–8 अंडे</b> परिपक्व होते हैं (अति-अंडोत्सर्ग / Super-ovulation)।
            <br />
            2. इस गाय का श्रेष्ठ साँड़ से संगम या <b>कृत्रिम गर्भाधान (AI)</b> कराया जाता है।
            <br />
            3. <b>8–32 कोशिकीय अवस्था</b> पर निषेचित भ्रूणों को बिना शल्य क्रिया बाहर निकालकर <b>प्रतिनियुक्त माता (Surrogate Mother)</b> में स्थानांतरित कर दिया जाता है। आनुवंशिक माता अगले अति-अंडोत्सर्ग के लिए पुनः तैयार हो जाती है।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-9-diagram-1"
              caption="चित्र 9.1: पशु प्रजनन के प्रकार (अन्तःप्रजनन बनाम बाह्य प्रजनन) तथा MOET (अति-अंडोत्सर्ग भ्रूण अंतरण) प्रक्रिया"
            >
              <svg viewBox="0 0 680 210" className="w-full h-auto" role="img" aria-label="Animal Breeding Types and MOET Process">
                <rect x="6" y="6" width="668" height="198" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: Animal Breeding Hierarchy */}
                <text x="165" y="25" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#14532d">पशु प्रजनन (Animal Breeding)</text>
                <rect x="20" y="38" width="132" height="58" rx="6" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="86" y="54" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#854d0e">अन्तःप्रजनन</text>
                <text x="86" y="67" textAnchor="middle" fontSize="8.2" fill="#713f12">4–6 पीढ़ी संबंधी</text>
                <text x="86" y="80" textAnchor="middle" fontSize="8" fill="#b45309">समयुग्मजता ↑ / अवसादन</text>

                <rect x="166" y="38" width="146" height="154" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="239" y="54" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#166534">बाह्य प्रजनन (3 प्रकार)</text>
                <rect x="174" y="62" width="130" height="36" rx="4" fill="#ffffff" stroke="#86efac" strokeWidth="1" />
                <text x="239" y="76" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#14532d">1. बहिःसंकरण (Outcross)</text>
                <text x="239" y="89" textAnchor="middle" fontSize="7.8" fill="#334155">अवसादन दूर करता है</text>
                <rect x="174" y="104" width="130" height="38" rx="4" fill="#ffffff" stroke="#86efac" strokeWidth="1" />
                <text x="239" y="118" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#14532d">2. संकरण (Cross-breed)</text>
                <text x="239" y="131" textAnchor="middle" fontSize="7.8" fill="#334155">हिसारडेल भेड़ (बीकानेरी×मेरीनो)</text>
                <rect x="174" y="148" width="130" height="38" rx="4" fill="#ffffff" stroke="#86efac" strokeWidth="1" />
                <text x="239" y="162" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#14532d">3. अन्तःविशिष्ट संकरण</text>
                <text x="239" y="175" textAnchor="middle" fontSize="7.8" fill="#334155">खच्चर (गधा × घोड़ी)</text>

                <rect x="20" y="108" width="132" height="84" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="86" y="125" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e3a8a">फार्म प्रबंधन</text>
                <text x="86" y="141" textAnchor="middle" fontSize="8.1" fill="#1e40af">• डेयरी (श्वेत क्रांति)</text>
                <text x="86" y="155" textAnchor="middle" fontSize="8.1" fill="#1e40af">• कुक्कुट (लेगहॉर्न)</text>
                <text x="86" y="169" textAnchor="middle" fontSize="8.1" fill="#1e40af">• मत्स्य (नीली क्रांति)</text>
                <text x="86" y="183" textAnchor="middle" fontSize="8.1" fill="#1e40af">• मधुमक्खी (A. indica)</text>

                {/* Divider */}
                <line x1="330" y1="20" x2="330" y2="194" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,4" />

                {/* Right: MOET Steps */}
                <text x="502" y="25" textAnchor="middle" fontSize="11.2" fontWeight="700" fill="#991b1b">MOET तकनीक के चरण (VVI)</text>
                <rect x="348" y="38" width="310" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="503" y="58" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#7f1d1d">1. उच्च नस्ल गाय को FSH समान हार्मोन → 6–8 अंडे</text>
                <line x1="503" y1="70" x2="503" y2="83" stroke="#dc2626" strokeWidth="2" />
                <rect x="348" y="84" width="310" height="32" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
                <text x="503" y="104" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#92400e">2. श्रेष्ठ साँड़ से संगम / कृत्रिम गर्भाधान (AI)</text>
                <line x1="503" y1="116" x2="503" y2="129" stroke="#d97706" strokeWidth="2" />
                <rect x="348" y="130" width="310" height="32" rx="6" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.3" />
                <text x="503" y="150" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#14532d">3. 8–32 कोशिका भ्रूण → सरोगेट माँ (Surrogate) में अंतरण</text>
                <rect x="348" y="170" width="310" height="24" rx="5" fill="#f1f5f9" stroke="#64748b" strokeWidth="1" />
                <text x="503" y="186" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">परिणाम: कम समय में श्रेष्ठ दुधारू पशुओं के झुंड का तीव्र विकास</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 2. डेयरी, कुक्कुट, मत्स्य एवं मधुमक्खी पालन */}
      {(options.includeKeyPoints || options.includeOverview) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. डेयरी फार्म, कुक्कुट, मत्स्य पालन (नीली क्रांति) एवं मधुमक्खी पालन
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🔹 डेयरी फार्म प्रबंधन के 6 आवश्यक बिंदु एवं श्वेत क्रांति</span>
            1. उन्नत व अधिक दूध देने वाली नस्ल का चयन; 2. स्वच्छ, हवादार व सुरक्षित पशु आवास; 3. संतुलित चारा, खनिज व स्वच्छ जल; 4. दूध दुहते समय पूर्ण स्वच्छता; 5. रोगों से बचाव हेतु समय पर टीकाकरण; 6. पशु चिकित्सक (Veterinary Doctor) द्वारा नियमित जाँच।
            <br />
            • <b>श्वेत क्रांति / ऑपरेशन फ्लड (White Revolution / Operation Flood):</b> NDDB (National Dairy Development Board) द्वारा दुग्ध उत्पादन बढ़ाने हेतु संचालित — <b>जनक: डॉ. वर्गीज कुरियन (Dr. Verghese Kurien)</b>।
          </div>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कुक्कुट फार्म प्रबंधन (Poultry Farming):</b> अंडे व मांस हेतु पालतू पक्षियों जैसे <b>मुर्गी, बटेर, बत्तख तथा टर्की</b> का पालन। रोग-मुक्त नस्ल चयन (बर्ड फ्लू से बचाव), उचित तापमान, दाना-पानी व स्वच्छता आवश्यक।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मत्स्य पालन (Fisheries / नीली क्रांति — Blue Revolution):</b> मछली, झींगा (Prawn), केकड़ा, सीप आदि का पालन व व्यापार।
              <br />
              • <b>अलवणीय जल (Freshwater) की मछलियाँ:</b> <b>कतला (Catla), रोहू (Rohu), कॉमन कार्प (Common Carp)</b>।
              <br />
              • <b>समुद्री जल (Marine) की मछलियाँ:</b> <b>हिल्सा (Hilsa), सार्डिन (Sardines), मैकरेल (Mackerel), पॉमफ्रेट (Pomfrets)</b>।
              <br />
              • <b>पोषण तथ्य:</b> मछली के यकृत के तेल (Fish Liver Oil) में <b>विटामिन A तथा विटामिन D</b> प्रचुर मात्रा में पाए जाते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मधुमक्खी पालन (Apiculture / Bee-keeping):</b> मुख्य उत्पाद — <b>शहद (Honey — उच्च पोषक व आयुर्वेदिक औषधि)</b> तथा <b>मोम (Beeswax — सौंदर्य प्रसाधन व पॉलिश में)</b>।
              <br />
              • <b>प्रमुख प्रजातियाँ:</b> भारत में सबसे सामान्य <b><i>एपिस इंडिका (Apis indica)</i></b> तथा उच्च उत्पादक <b><i>एपिस मेलिफेरा (Apis mellifera)</i></b>।
              <br />
              • <b>फसल लाभ:</b> <b>सूरजमुखी, सरसों (Brassica), सेब व नाशपाती</b> के खेतों में मधुमक्खी के छत्ते रखने से <b>परागण क्षमता</b> बढ़ती है जिससे फसल व शहद दोनों की उपज बढ़ती है।
            </li>
          </ul>
        </section>
     )}

      {/* 3. पादप प्रजनन के 5 चरण, हरित क्रांति, रोग व कीट प्रतिरोधी किस्में एवं जैव प्रबलीकरण */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. पादप प्रजनन (Plant Breeding), हरित क्रांति, रोग-कीट प्रतिरोधी किस्में व जैव प्रबलीकरण
          </h2>

          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 पादप प्रजनन के 5 मुख्य चरण (5 Steps of Plant Breeding) — 5-Mark VVI</span>
            <b>उद्देश्य:</b> अधिक उपज, बेहतर गुणवत्ता, रोग/पीड़क प्रतिरोधकता एवं सूखा/लवण सहनशीलता विकसित करना।
            <br />
            <b>चरण 1 — विभिन्नताओं / जननद्रव्य का संग्रहण (Collection of Variability / Germplasm):</b> फसल के सभी जंगली व देशी किस्मों के समस्त जीन/एलील एकत्र करना।
            <br />
            <b>चरण 2 — जनकों का मूल्यांकन व चयन (Evaluation &amp; Selection of Parents):</b> वांछित लक्षणों वाले श्रेष्ठ जनक चुनना व शुद्ध वंशक्रम बनाना।
            <br />
            <b>चरण 3 — चयनित जनकों के बीच परसंकरण (Cross Hybridisation):</b> एक जनक के परागकण दूसरे जनक के वर्तिकाग्र पर डालकर दोनों के अच्छे गुण एक पौधे में लाना।
            <br />
            <b>चरण 4 — श्रेष्ठ पुनर्योगजों का चयन व परीक्षण (Selection &amp; Testing of Superior Recombinants):</b> वांछित संकर पौधों को चुनकर कई पीढ़ियों तक स्वपरागण से समयुग्मजी बनाना।
            <br />
            <b>चरण 5 — नवीन किस्म का परीक्षण, निर्मुक्ति व व्यवसायीकरण (Testing, Release &amp; Commercialisation):</b> अनुसंधान खेतों व विभिन्न कृषि-जलवायु क्षेत्रों में 3 मौसम तक जाँचकर किसानों के लिए जारी करना।
          </div>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ हरित क्रांति (Green Revolution — 1960 का दशक)
            </span>
            • <b>भारत में हरित क्रांति के जनक:</b> <b>डॉ. एम. एस. स्वामीनाथन (Dr. M. S. Swaminathan)</b>।
            <br />
            • <b>गेहूँ की अर्धवामन (Semi-dwarf) किस्म के जनक:</b> <b>नॉर्मन ई. बोरलॉग (Norman E. Borlaug)</b> (अंतर्राष्ट्रीय गेहूँ व मक्का सुधार केंद्र, मेक्सिको — नोबेल पुरस्कार विजेता)।
            <br />
            • <b>भारत की उन्नत किस्में:</b>
            (a) <b>गेहूँ (1963):</b> <b>सोनालिका (Sonalika)</b> व <b>कल्याण सोना (Kalyan Sona)</b> (उच्च उपज व रोग प्रतिरोधी)।
            (b) <b>धान (Rice):</b> <b>IR-8</b> (फिलीपींस) व <b>ताइचुंग नेटिव-1</b> (ताइवान) से भारत में <b>जया (Jaya)</b> व <b>रत्ना (Ratna)</b> विकसित हुईं।
            (c) <b>गन्ना (Sugarcane):</b> उत्तर भारत के <i>Saccharum barberi</i> (कम शर्करा/उपज) × दक्षिण भारत के <i>Saccharum officinarum</i> (मोटा तना/अधिक शर्करा) का संकरण → पूरे भारत में उगने वाला अधिक शर्करायुक्त गन्ना!
          </div>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <div
                data-pdf-block
                data-pdf-keep-with-next="true"
                data-pdf-gap="1"
                className="text-[0.95em] font-bold font-noto text-[#1e3a8a] mb-1"
              >
                सारणी 9.2: रोग प्रतिरोधी एवं पीड़क/कीट प्रतिरोधी फसल किस्में (BSEB VVI Objective!)
              </div>
              <div className="overflow-x-auto">
                <table className="bio-table" data-pdf-table="true">
                  <thead>
                    <tr>
                      <th>श्रेणी</th>
                      <th>फसल</th>
                      <th>उन्नत किस्म (Variety)</th>
                      <th>किस रोग / कीट के प्रति प्रतिरोधी</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-bold text-slate-950" rowSpan={5}>रोग प्रतिरोधी (Disease Resistant)</td>
                      <td>गेहूँ (Wheat)</td>
                      <td><b>हिमगिरी (Himgiri)</b></td>
                      <td>पर्ण व धारी किट्ट (Leaf &amp; Stripe Rust), हिलबंट</td>
                    </tr>
                    <tr>
                      <td>सरसों (Brassica)</td>
                      <td><b>पूसा स्वर्णिम (करण राई)</b></td>
                      <td>श्वेत किट्ट (White Rust)</td>
                    </tr>
                    <tr>
                      <td>फूलगोभी (Cauliflower)</td>
                      <td><b>पूसा शुभ्रा, पूसा स्नोबॉल K-1</b></td>
                      <td>कृष्ण विगलन (Black Rot) व कुंचित अंगमारी</td>
                    </tr>
                    <tr>
                      <td>लोबिया (Cowpea)</td>
                      <td><b>पूसा कोमल (Pusa Komal)</b></td>
                      <td>जीवाणु अंगमारी (Bacterial Blight)</td>
                    </tr>
                    <tr>
                      <td>मिर्च (Chilli)</td>
                      <td><b>पूसा सदाबहार (Pusa Sadabahar)</b></td>
                      <td>चिली मोजेक वायरस, TMV व पर्णकुंचन</td>
                    </tr>
                    <tr>
                      <td className="font-bold text-slate-950" rowSpan={3}>पीड़क / कीट प्रतिरोधी (Insect Pest Resistant)</td>
                      <td>सरसों (Brassica)</td>
                      <td><b>पूसा गौरव (Pusa Gaurav)</b></td>
                      <td>ऐफिड्स (Aphids)</td>
                    </tr>
                    <tr>
                      <td>फ्लैट बीन / सेम</td>
                      <td><b>पूसा सेम 2 व पूसा सेम 3</b></td>
                      <td>जैसिड्स, ऐफिड्स व फल भेदक</td>
                    </tr>
                    <tr>
                      <td>भिंडी (Okra)</td>
                      <td><b>पूसा सवानी (Pusa Sawani)</b> व <b>पूसा A-4</b></td>
                      <td>तना व फल भेदक (Shoot &amp; Fruit Borer)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
         )}

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>उत्परिवर्तन प्रजनन (Mutation Breeding):</b> रसायनों या गामा विकिरण से कृत्रिम उत्परिवर्तन कराकर रोग प्रतिरोधी किस्म बनाना — उदा. <b>मूँग दाल</b> में पीला मोजेक वायरस व चूर्णिल आसिता प्रतिरोधकता; भिंडी की जंगली प्रजाति से पीला मोजेक प्रतिरोधी किस्म <b>परभणी क्रांति</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जैव प्रबलीकरण (Biofortification — 2-Mark VVI):</b> विश्व में <b>840 मिलियन</b> लोग पर्याप्त भोजन से वंचित हैं तथा <b>3 बिलियन लोग प्रच्छन्न भूख (Hidden Hunger)</b> यानी सूक्ष्म पोषकों (<b>आयोडीन, विटामिन A, जिंक व आयरन</b>) की कमी से पीड़ित हैं। फसलों में उच्च विटामिन, खनिज, प्रोटीन व स्वस्थ वसा की मात्रा बढ़ाना ही <b>जैव प्रबलीकरण</b> है।
              <br />
              • <b>उदाहरण:</b> <b>एटलस 66 (Atlas 66)</b> = उच्च प्रोटीन गेहूँ; संकर <b>मक्का</b> (लाइसिन व ट्रिप्टोफैन अमीनो अम्ल दुगुना); <b>आयरन समृद्ध धान</b> (5 गुना आयरन); IARI द्वारा विकसित <b>विटामिन A</b> (गाजर, पालक, कद्दू), <b>विटामिन C</b> (करेला, बथुआ, सरसों, टमाटर), <b>आयरन/कैल्शियम</b> (पालक, बथुआ) व <b>प्रोटीन समृद्ध</b> सेम व मटर।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-9-diagram-2"
              caption="चित्र 9.2: पादप प्रजनन के 5 क्रमिक चरण तथा हरित क्रांति व जैव प्रबलीकरण का सारांश आरेख"
            >
              <svg viewBox="0 0 680 185" className="w-full h-auto" role="img" aria-label="Five Steps of Plant Breeding and Biofortification">
                <rect x="6" y="6" width="668" height="173" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">पादप प्रजनन के 5 चरण (5-Mark VVI Flowchart)</text>
                {/* 5 horizontal boxes */}
                <rect x="18" y="38" width="118" height="58" rx="6" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="77" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#854d0e">1. जननद्रव्य संग्रहण</text>
                <text x="77" y="69" textAnchor="middle" fontSize="7.8" fill="#713f12">सभी जंगली/देशी</text>
                <text x="77" y="81" textAnchor="middle" fontSize="7.8" fill="#713f12">जीन एकत्र करना</text>
                <line x1="136" y1="67" x2="148" y2="67" stroke="#16a34a" strokeWidth="2" />

                <rect x="150" y="38" width="118" height="58" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="209" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#166534">2. जनक चयन</text>
                <text x="209" y="69" textAnchor="middle" fontSize="7.8" fill="#14532d">श्रेष्ठ जनकों का</text>
                <text x="209" y="81" textAnchor="middle" fontSize="7.8" fill="#14532d">मूल्यांकन व शुद्धता</text>
                <line x1="268" y1="67" x2="280" y2="67" stroke="#16a34a" strokeWidth="2" />

                <rect x="282" y="38" width="118" height="58" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="341" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1e3a8a">3. परसंकरण</text>
                <text x="341" y="69" textAnchor="middle" fontSize="7.8" fill="#1d4ed8">दोनों जनकों के गुण</text>
                <text x="341" y="81" textAnchor="middle" fontSize="7.8" fill="#1d4ed8">एक संकर में लाना</text>
                <line x1="400" y1="67" x2="412" y2="67" stroke="#16a34a" strokeWidth="2" />

                <rect x="414" y="38" width="118" height="58" rx="6" fill="#faf5ff" stroke="#9333ea" strokeWidth="1.3" />
                <text x="473" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b21a8">4. पुनर्योगज चयन</text>
                <text x="473" y="69" textAnchor="middle" fontSize="7.8" fill="#581c87">स्वपरागण द्वारा</text>
                <text x="473" y="81" textAnchor="middle" fontSize="7.8" fill="#581c87">समयुग्मजता बनाना</text>
                <line x1="532" y1="67" x2="544" y2="67" stroke="#16a34a" strokeWidth="2" />

                <rect x="546" y="38" width="116" height="58" rx="6" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.3" />
                <text x="604" y="55" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#991b1b">5. परीक्षण व निर्मुक्ति</text>
                <text x="604" y="69" textAnchor="middle" fontSize="7.8" fill="#7f1d1d">3 मौसम खेत जाँच</text>
                <text x="604" y="81" textAnchor="middle" fontSize="7.8" fill="#7f1d1d">→ किसानों को बीज</text>

                {/* Bottom Highlights */}
                <rect x="18" y="110" width="314" height="56" rx="6" fill="#dcfce7" stroke="#15803d" strokeWidth="1.2" />
                <text x="175" y="128" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#14532d">हरित क्रांति (1960s — डॉ. स्वामीनाथन व नॉर्मन बोरलॉग)</text>
                <text x="175" y="143" textAnchor="middle" fontSize="8.2" fill="#166534">गेहूँ: सोनालिका, कल्याण सोना | धान: IR-8, जया, रत्ना</text>
                <text x="175" y="156" textAnchor="middle" fontSize="8.2" fill="#166534">गन्ना: S. barberi × S. officinarum (अधिक शर्करा)</text>

                <rect x="346" y="110" width="316" height="56" rx="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.2" />
                <text x="504" y="128" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#854d0e">जैव प्रबलीकरण (Hidden Hunger — 3 बिलियन लोग)</text>
                <text x="504" y="143" textAnchor="middle" fontSize="8.2" fill="#713f12">एटलस 66 (प्रोटीन गेहूँ) | संकर मक्का (2× लाइसिन/ट्रिप्टोफैन)</text>
                <text x="504" y="156" textAnchor="middle" fontSize="8.2" fill="#713f12">आयरन धान (5× आयरन) | विटामिन A गाजर, पालक, कद्दू</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. ऊतक संवर्धन, एकल कोशिका प्रोटीन (SCP) व आनुवंशिक अभियांत्रिकी (GMO) */}
      {(options.includeKeyPoints || options.includeFacts || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. ऊतक संवर्धन (Tissue Culture), एकल कोशिका प्रोटीन (SCP) एवं GMO
          </h2>

          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>ऊतक संवर्धन (Tissue Culture) व पूर्णशक्तता (Totipotency):</b> पादप के किसी भी छोटे भाग (<b>कर्तोतक / Explant</b>) को पोषक माध्यम (सुक्रोज, अकार्बनिक लवण, विटामिन, अमीनो अम्ल तथा ऑक्सिन-साइटोकाइनिन हार्मोन) में निर्जर्म दशा में उगाकर पूरा नया पौधा बनाना! एक कोशिका/कर्तोतक से पूर्ण पादप बनाने की इस क्षमता को <b>पूर्णशक्तता (Totipotency)</b> कहते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सूक्ष्मप्रवर्धन (Micropropagation) व सोमाक्लोन:</b> ऊतक संवर्धन से कम समय में हजारों आनुवंशिक रूप से समान पौधे (<b>सोमाक्लोन / Somaclones</b>) उगाना — उदा. टमाटर, केला, सेब।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>विभज्योतक संवर्धन (Meristem Culture — 2-Mark VVI):</b> यदि पौधा विषाणु से संक्रमित हो, तब भी उसका <b>शीर्षस्थ या कक्षस्थ विभज्योतक (Apical/Axillary Meristem)</b> विषाणु-मुक्त रहता है! अतः विभज्योतक संवर्धन से <b>विषाणु-मुक्त (Virus-free) पादप</b> बनाए जाते हैं — उदा. <b>केला, गन्ना, आलू / टमाटर</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>कायिक संकरण (Somatic Hybridisation):</b> दो अलग किस्मों की पादप कोशिकाओं की कोशिका भित्ति घोलकर प्राप्त नग्न <b>प्रोटोप्लास्ट (Protoplast)</b> का संलयन कराना। उदा. <b>आलू + टमाटर का संलयन → पोमैटो (Pomato)</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>एकल कोशिका प्रोटीन (SCP — Single Cell Protein):</b> मानव व पशुओं के लिए प्रोटीन का वैकल्पिक सूक्ष्मजीवी स्रोत।
              <br />
              • <b><i>स्पाइरुलिना (Spirulina — नील-हरित शैवाल):</i></b> आलू प्रसंस्करण अपशिष्ट, शीरा व वाहितमल पर आसानी से उगती है (प्रोटीन, खनिज, वसा व विटामिन से भरपूर + पर्यावरण प्रदूषण में कमी)।
              <br />
              • <b><i>मिथाइलोफिलस मिथाइलोट्रोफस (Methylophilus methylotrophus):</i></b> इस जीवाणु की मात्र <b>250 ग्राम</b> मात्रा तीव्र वृद्धि दर से <b>25 टन प्रोटीन</b> बना सकती है (जबकि 250 kg की गाय प्रतिदिन मात्र 200 ग्राम प्रोटीन बनाती है)!
            </li>
          </ul>

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">⭐ खाद्य उत्पादन में आनुवंशिक अभियांत्रिकी (GMO / ट्रांसजेनिक जीव) — VVI</span>
            • <b>1. फ्लेवर सेवर टमाटर (Flavr Savr Tomato):</b> आनुवंशिक रूपांतरण से पकने के बाद गलने वाले एंजाइम (पॉलीगैलेक्ट्यूरोनेज) को धीमा किया गया → टमाटर लंबे समय तक <b>ताजा, कठोर व स्वादिष्ट</b> रहता है।
            <br />
            • <b>2. गोल्डन राइस (Golden Rice — सुनहरा धान):</b> धान में डेफोडिल (Daffodil) पादप का <b>β-कैरोटीन जीन</b> डाला गया जिससे यह <b>विटामिन A से भरपूर</b> हो गया (रतौंधी / अंधेपन से बचाव)।
            <br />
            • <b>3. ट्रांसजेनिक जंतु (Transgenic Animals):</b> उन्नत जीन प्रवेश से अधिक दूध (जैसे रोजी गाय — α-लैक्टएल्ब्यूमिन), अधिक मांस व रोग प्रतिरोधी पशु उत्पादन।
          </div>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-9-diagram-3"
              caption="चित्र 9.3: ऊतक संवर्धन (पूर्णशक्तता व विभज्योतक संवर्धन), कायिक संकरण (पोमैटो), SCP व गोल्डन राइस"
            >
              <svg viewBox="0 0 680 195" className="w-full h-auto" role="img" aria-label="Plant Tissue Culture, Pomato, SCP and Golden Rice">
                <rect x="6" y="6" width="668" height="183" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: Tissue Culture flow */}
                <text x="175" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">पादप ऊतक संवर्धन (पूर्णशक्तता / Totipotency)</text>
                <rect x="20" y="38" width="94" height="44" rx="6" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.3" />
                <text x="67" y="56" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#14532d">कर्तोतक</text>
                <text x="67" y="70" textAnchor="middle" fontSize="8" fill="#166534">(Explant / मेरिस्टम)</text>
                <line x1="114" y1="60" x2="128" y2="60" stroke="#16a34a" strokeWidth="2" />

                <rect x="130" y="38" width="96" height="44" rx="6" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="178" y="56" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#854d0e">पोषक माध्यम</text>
                <text x="178" y="70" textAnchor="middle" fontSize="8" fill="#713f12">ऑक्सिन + साइटोकाइनिन</text>
                <line x1="226" y1="60" x2="240" y2="60" stroke="#16a34a" strokeWidth="2" />

                <rect x="242" y="38" width="96" height="44" rx="6" fill="#dcfce7" stroke="#15803d" strokeWidth="1.3" />
                <text x="290" y="56" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#14532d">हजारों सोमाक्लोन</text>
                <text x="290" y="70" textAnchor="middle" fontSize="8" fill="#166534">(विषाणु-मुक्त पौधे)</text>

                {/* Somatic Hybridisation */}
                <rect x="20" y="96" width="318" height="78" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
                <text x="179" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">कायिक संकरण (Somatic Hybridisation)</text>
                <text x="179" y="132" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#1d4ed8">आलू का प्रोटोप्लास्ट + टमाटर का प्रोटोप्लास्ट</text>
                <text x="179" y="148" textAnchor="middle" fontSize="8.5" fill="#1e40af">↓ (कोशिका भित्ति रहित संलयन)</text>
                <text x="179" y="164" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#991b1b">पोमैटो (Pomato) कायिक संकर पादप</text>

                {/* Divider */}
                <line x1="352" y1="20" x2="352" y2="178" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4,4" />

                {/* Right: SCP & GMO */}
                <text x="514" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="#9a3412">SCP एवं आनुवंशिक अभियांत्रिकी (GMO)</text>
                <rect x="366" y="38" width="296" height="60" rx="6" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.3" />
                <text x="514" y="55" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#9a3412">एकल कोशिका प्रोटीन (SCP)</text>
                <text x="514" y="70" textAnchor="middle" fontSize="8.3" fill="#7c2d12">• Spirulina: आलू अपशिष्ट/शीरा पर उगने वाला प्रोटीन शैवाल</text>
                <text x="514" y="84" textAnchor="middle" fontSize="8.3" fill="#7c2d12">• Methylophilus methylotrophus: 250g → 25 टन प्रोटीन!</text>

                <rect x="366" y="108" width="296" height="66" rx="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.3" />
                <text x="514" y="125" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#854d0e">प्रमुख ट्रांसजेनिक (GMO) खाद्य उत्पाद</text>
                <text x="514" y="141" textAnchor="middle" fontSize="8.3" fill="#713f12">• गोल्डन राइस: β-कैरोटीन जीन → विटामिन A समृद्ध</text>
                <text x="514" y="155" textAnchor="middle" fontSize="8.3" fill="#713f12">• फ्लेवर सेवर टमाटर: देर से गलने वाला, लंबे समय तक ताजा</text>
                <text x="514" y="168" textAnchor="middle" fontSize="8.2" fill="#713f12">• ट्रांसजेनिक जंतु: अधिक दूध व उच्च गुणवत्ता मांस</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}
    </>
 );
};
