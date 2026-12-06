import React from 'react';
import { PrintOptions } from '../../types/biology';
import { OfflineDiagramSlot } from '../diagrams/OfflineDiagramSlot';

interface FullNotesProps {
  options: PrintOptions;
}

export const Chapter5FullNotes: React.FC<FullNotesProps> = ({ options }) => {
  return (
    <>
      {/* 1. आनुवंशिकी, वंशागति एवं मुख्य शब्दावली */}
      {(options.includeOverview || options.includeKeyPoints) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            1. आनुवंशिकी (Genetics), वंशागति एवं 11 मुख्य शब्दावली
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">
              ⭐ परिचय एवं जनक
            </span>
            <b>आनुवंशिकी (Genetics):</b> जीव विज्ञान की वह शाखा जिसमें <b>वंशागति (Heredity)</b> और <b>विविधता (Variation)</b> दोनों का अध्ययन किया जाता है। वंशागति आनुवंशिकी का आधार है।
            <br />
            <b>वंशागति (Inheritance):</b> जनकों (माता-पिता / नर व मादा) से लक्षणों का उनकी संतानों में पीढ़ी-दर-पीढ़ी स्थानांतरित होना।
            <br />
            • <b>‘Genetics’ शब्द:</b> सर्वप्रथम <b>डब्ल्यू. बेटसन (W. Bateson)</b> ने दिया।
            <br />
            • <b>आनुवंशिकी के जनक (Father of Genetics):</b> <b>ग्रेगर जॉन मेंडल (Gregor Johann Mendel)</b> — ऑस्ट्रिया के पादरी, जिन्होंने उद्यान मटर (<i>Pisum sativum</i>) पर <b>1856 से 1863 (7 वर्षों)</b> तक प्रयोग किए।
          </div>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            आनुवंशिकी में प्रयुक्त 11 आवश्यक शब्दावली (क्लास नोट्स)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. जीन (Gene):</b> वह इकाई जो आनुवंशिक लक्षणों को एक पीढ़ी से दूसरी पीढ़ी में पहुँचाती है। मेंडल ने इसे <b>कारक (Factor)</b> कहा था, जबकि <b>जीन शब्द जोहान्सन (Johannsen, 1909)</b> ने दिया।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. युग्मविकल्पी / एलील (Allele):</b> एक ही जीन के विभिन्न (विपरीत) रूपों को एलील कहते हैं। उदा. पौधे की लंबाई के लिए <b>TT, Tt, tt</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. संकर (Hybrid) व संकरण (Hybridization):</b> विपरीत लक्षण वाले नर और मादा जनकों के बीच निषेचन की क्रिया को <b>संकरण</b> तथा उससे बनी संतान को <b>संकर (Hybrid)</b> कहते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>4. प्रभावी (Dominant) व अप्रभावी (Recessive) लक्षण:</b> संकरण के बाद प्रथम पीढ़ी (F<sub>1</sub>) में जो लक्षण दिखाई देता है वह <b>प्रभावी</b> (जैसे लंबापन ‘T’), और जो छिपा रह जाता है वह <b>अप्रभावी</b> (जैसे बौनापन ‘t’) कहलाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>5. समयुग्मजी (Homozygous):</b> जब किसी एक लक्षण को नियंत्रित करने वाले दोनों जीन (एलील) बिल्कुल समान हों — जैसे शुद्ध लंबा (<b>TT</b>) या शुद्ध बौना (<b>tt</b>)। ये एक ही प्रकार के युग्मक बनाते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>6. विषमयुग्मजी (Heterozygous):</b> जब किसी लक्षण के दोनों एलील अलग-अलग हों — जैसे संकर लंबा (<b>Tt</b>)। यह दो प्रकार के युग्मक (T व t) बनाता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>7. फीनोटाइप (Phenotype / लक्षणप्ररूप):</b> किसी जीव का बाहर से दिखाई देने वाला लक्षण — जैसे पौधे का लंबा या बौना दिखना।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>8. जीनोटाइप (Genotype / जीनप्ररूप):</b> किसी जीव की आंतरिक जीनी संरचना — जैसे <b>TT, Tt, tt</b>।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>9. जीन बिंदु (Gene Locus):</b> गुणसूत्र (Chromosome) पर वह निश्चित स्थान जहाँ कोई विशेष जीन स्थित होता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>10. एकसंकर संकरण (Monohybrid Cross):</b> जब केवल <b>एक जोड़ी</b> विपरीत लक्षणों को ध्यान में रखकर संकरण कराया जाए — जैसे लंबा (TT) × बौना (tt)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>11. द्विसंकर संकरण (Dihybrid Cross):</b> जब <b>दो जोड़ी</b> विपरीत लक्षणों को एक साथ लेकर संकरण कराया जाए — जैसे गोल-पीला बीज (RRYY) × झुर्रीदार-हरा बीज (rryy)।
            </li>
          </ul>
        </section>
     )}

      {/* 2. मेंडल द्वारा मटर का चुनाव व मेंडल के तीनों नियम */}
      {(options.includeKeyPoints || options.includeDefinitionsAndTable) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            2. मेंडल द्वारा मटर (Pisum sativum) का चयन एवं मेंडल के वंशागति नियम
          </h2>
          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🌱 मेंडल ने उद्यान मटर (Garden Pea) को ही क्यों चुना? (5 मुख्य कारण)</span>
            (1) मटर एक <b>एकवर्षीय (Annual)</b> पौधा है (जीवनकाल छोटा, एक साल में कई पीढ़ियाँ संभव)।
            (2) इसे बगीचे में आसानी से उगाया जा सकता है और इसमें फूल, फल व बीज अधिक बनते हैं।
            (3) इसके पुष्प <b>द्विलिंगी (Bisexual)</b> होते हैं, जिससे प्राकृतिक <b>स्वपरागण</b> आसानी से होता है।
            (4) आवश्यकता पड़ने पर विपुंसन (Emasculation) द्वारा <b>कृत्रिम पर-परागण</b> भी सरलता से किया जा सकता है।
            (5) इसमें <b>7 जोड़ी स्पष्ट विपरीत लक्षण</b> पाए जाते हैं।
          </div>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[10%]">क्र.</th>
                    <th className="w-[34%]">मटर के 7 लक्षण</th>
                    <th className="w-[28%]">प्रभावी लक्षण (Dominant)</th>
                    <th className="w-[28%]">अप्रभावी लक्षण (Recessive)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>1.</b></td>
                    <td>तने की ऊँचाई (Stem height)</td>
                    <td>लंबा (Tall)</td>
                    <td>बौना (Dwarf)</td>
                  </tr>
                  <tr>
                    <td><b>2.</b></td>
                    <td>पुष्प का रंग (Flower colour)</td>
                    <td>बैंगनी (Violet)</td>
                    <td>सफेद (White)</td>
                  </tr>
                  <tr>
                    <td><b>3.</b></td>
                    <td>पुष्प की स्थिति (Flower position)</td>
                    <td>अक्षीय / कक्षस्थ (Axial)</td>
                    <td>अंत्य / शीर्षस्थ (Terminal)</td>
                  </tr>
                  <tr>
                    <td><b>4.</b></td>
                    <td>फली का आकार (Pod shape)</td>
                    <td>फूली हुई (Inflated)</td>
                    <td>सिकुड़ी हुई (Constricted)</td>
                  </tr>
                  <tr>
                    <td><b>5.</b></td>
                    <td>फली का रंग (Pod colour)</td>
                    <td>हरा (Green)</td>
                    <td>पीला (Yellow)</td>
                  </tr>
                  <tr>
                    <td><b>6.</b></td>
                    <td>बीज का आकार (Seed shape)</td>
                    <td>गोल (Round)</td>
                    <td>झुर्रीदार (Wrinkled)</td>
                  </tr>
                  <tr>
                    <td><b>7.</b></td>
                    <td>बीज का रंग (Seed colour)</td>
                    <td>पीला (Yellow)</td>
                    <td>हरा (Green)</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (A) एक जीन की वंशागति (Monohybrid Cross) — प्रथम व द्वितीय नियम
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            शुद्ध लंबे (<b>TT</b>) व शुद्ध बौने (<b>tt</b>) पौधों के संकरण से <b>F<sub>1</sub> पीढ़ी</b> में 100% संकर लंबे (<b>Tt</b>) पौधे मिले। F<sub>1</sub> के स्वपरागण (Tt × Tt) से <b>F<sub>2</sub> पीढ़ी</b> में कुल 4 में से 3 लंबे व 1 बौना पौधा मिला:
            <br />• <b>F<sub>2</sub> फीनोटाइप अनुपात = 3 : 1</b> (3 लंबे : 1 बौना) | <b>F<sub>2</sub> जीनोटाइप अनुपात = 1 : 2 : 1</b> (1 TT : 2 Tt : 1 tt)।
          </p>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>नियम 1 — प्रभाविता का नियम (Law of Dominance):</b> जब दो विपरीत लक्षणों वाले शुद्ध जनकों में संकरण कराया जाता है, तो F<sub>1</sub> पीढ़ी में केवल एक ही लक्षण (प्रभावी) प्रकट होता है और दूसरा (अप्रभावी) छिपा रहता है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>नियम 2 — पृथक्करण / विसंयोजन / युग्मकों की शुद्धता का नियम (Law of Segregation):</b> युग्मक निर्माण के समय किसी लक्षण के दोनों एलील (T व t) आपस में मिश्रित हुए बिना अलग-अलग युग्मकों में चले जाते हैं। इसी कारण F<sub>1</sub> में छिपा बौना लक्षण F<sub>2</sub> में <b>3:1</b> के अनुपात में फिर प्रकट हो जाता है। <i>यह मेंडल का सार्वत्रिक नियम है (कोई अपवाद नहीं)।</i>
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (B) दो जीनों की वंशागति (Dihybrid Cross) — तृतीय नियम
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            गोल-पीले बीज (<b>RRYY</b>) × झुर्रीदार-हरे बीज (<b>rryy</b>) → F<sub>1</sub> पीढ़ी में सभी <b>गोल-पीले (RrYy)</b>। स्वपरागण (RrYy × RrYy) से F<sub>2</sub> पीढ़ी में 16 संतानों में <b>फीनोटाइप अनुपात = 9 : 3 : 3 : 1</b> (9 गोल-पीले, 3 गोल-हरे, 3 झुर्रीदार-पीले, 1 झुर्रीदार-हरा) तथा <b>जीनोटाइप अनुपात = 1:2:1:2:4:2:1:2:1</b>।
          </p>
          <div data-pdf-block data-pdf-gap="2" className="box-vvi print-avoid-break">
            <span className="box-title">🔥 नियम 3 — स्वतंत्र अपव्यूहन का नियम (Law of Independent Assortment) + बैक व टेस्ट क्रॉस</span>
            • <b>स्वतंत्र अपव्यूहन का नियम:</b> जब दो जोड़ी विपरीत लक्षणों के बीच संकरण कराया जाता है, तो एक लक्षण की वंशागति दूसरे लक्षण की वंशागति से प्रभावित नहीं होती; दोनों स्वतंत्र रूप से अगली पीढ़ी में जाते हैं। (अपवाद: <b>सहलग्नता / Linkage</b>)।
            <br />
            • <b>प्रतीप संकरण (Back Cross):</b> F<sub>1</sub> संकर (Tt) का संकरण उसके <b>किसी भी जनक (TT या tt)</b> से कराना।
            <br />
            • <b>परीक्षार्थ संकरण (Test Cross):</b> अज्ञात प्रभावी जीनोटाइप जानने हेतु F<sub>1</sub> संकर (Tt) का संकरण सदैव <b>समयुग्मजी अप्रभावी जनक (tt)</b> से कराना। इसका अनुपात एकसंकर में <b>1 : 1</b> (50% Tt : 50% tt) तथा द्विसंकर में <b>1 : 1 : 1 : 1</b> होता है।
          </div>
        </section>
     )}

      {/* 3. मेंडलवाद के विचलन — अपूर्ण प्रभाविता व सहप्रभाविता */}
      {(options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            3. मेंडलवाद के विचलन — अपूर्ण प्रभाविता एवं सहप्रभाविता
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>अपूर्ण प्रभाविता (Incomplete Dominance — खोज: कार्ल कॉरेन्स / Carl Correns, 1903):</b> जब F<sub>1</sub> पीढ़ी में प्रभावी एलील अपना पूरा प्रभाव नहीं दिखा पाता और दोनों जनकों के बीच का मध्यवर्ती लक्षण प्रकट होता है।
              <br />
              <b>उदाहरण:</b> <b>स्नैपड्रैगन / श्वान पुष्प (<i>Antirrhinum majus</i>)</b> तथा <b>गुल-ए-अब्बास / 4 O&apos;clock plant (<i>Mirabilis jalapa</i>)</b> में लाल फूल (RR) × सफेद फूल (rr) → <b>F<sub>1</sub> पीढ़ी में सभी गुलाबी फूल (Rr)</b>। F<sub>1</sub> में स्वपरागण (Rr × Rr) कराने पर F<sub>2</sub> में <b>फीनोटाइप व जीनोटाइप दोनों समान = 1 : 2 : 1</b> (1 लाल RR : 2 गुलाबी Rr : 1 सफेद rr)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सहप्रभाविता (Co-dominance):</b> जब F<sub>1</sub> पीढ़ी में दोनों जनकों के एलील बिना मिश्रित हुए <b>साथ-साथ बराबर रूप से</b> प्रकट होते हैं।
              <br />
              <b>उदाहरण 1 (मवेशियों की त्वचा का रंग):</b> लाल रंग (RR) × सफेद रंग (rr) → F<sub>1</sub> पीढ़ी में चितकबरा/रोआन (<b>Roan, Rr</b> — लाल व सफेद दोनों बाल साथ-साथ) → F<sub>2</sub> अनुपात <b>1 : 2 : 1</b> (1 लाल : 2 चितकबरा : 1 सफेद)।
              <br />
              <b>उदाहरण 2:</b> मानव का <b>AB रक्त समूह (I<sup>A</sup>I<sup>B</sup>)</b>।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-5-diagram-1"
              caption="चित्र 5.1: मेंडल का एकसंकर संकरण (3:1), अपूर्ण प्रभाविता (स्नैपड्रैगन 1:2:1) एवं परीक्षार्थ संकरण (Test Cross 1:1)"
            >
              <svg viewBox="0 0 680 235" className="w-full h-auto" role="img" aria-label="Monohybrid, Incomplete Dominance and Test Cross">
                <rect x="6" y="6" width="668" height="223" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Panel 1: Monohybrid Cross */}
                <rect x="16" y="16" width="206" height="202" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="119" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">एकसंकर संकरण (TT × tt)</text>
                <text x="119" y="50" textAnchor="middle" fontSize="10" fill="#334155">F₁: सभी संकर लंबे (Tt) → स्वपरागण</text>
                {/* Punnett grid 1 */}
                <rect x="59" y="64" width="120" height="84" fill="#ffffff" stroke="#15803d" strokeWidth="1.3" />
                <line x1="119" y1="64" x2="119" y2="148" stroke="#15803d" strokeWidth="1.2" />
                <line x1="59" y1="106" x2="179" y2="106" stroke="#15803d" strokeWidth="1.2" />
                <text x="89" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">T</text>
                <text x="149" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">t</text>
                <text x="48" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">T</text>
                <text x="48" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">t</text>
                <text x="89" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#166534">TT (लंबा)</text>
                <text x="149" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#166534">Tt (लंबा)</text>
                <text x="89" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#166534">Tt (लंबा)</text>
                <text x="149" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">tt (बौना)</text>
                <text x="119" y="170" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#14532d">फीनोटाइप: 3 : 1</text>
                <text x="119" y="186" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">जीनोटाइप: 1 : 2 : 1</text>
                <text x="119" y="204" textAnchor="middle" fontSize="9.5" fill="#475569">द्विसंकर F₂ = 9 : 3 : 3 : 1</text>

                {/* Panel 2: Incomplete Dominance */}
                <rect x="236" y="16" width="212" height="202" rx="8" fill="#fdf2f8" stroke="#db2777" strokeWidth="1.5" />
                <text x="342" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#9d174d">अपूर्ण प्रभाविता (स्नैपड्रैगन)</text>
                <text x="342" y="50" textAnchor="middle" fontSize="10" fill="#334155">लाल (RR) × सफेद (rr) → F₁ गुलाबी (Rr)</text>
                <rect x="282" y="64" width="120" height="84" fill="#ffffff" stroke="#be185d" strokeWidth="1.3" />
                <line x1="342" y1="64" x2="342" y2="148" stroke="#be185d" strokeWidth="1.2" />
                <line x1="282" y1="106" x2="402" y2="106" stroke="#be185d" strokeWidth="1.2" />
                <text x="312" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9d174d">R</text>
                <text x="372" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9d174d">r</text>
                <text x="271" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9d174d">R</text>
                <text x="271" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9d174d">r</text>
                <rect x="283" y="65" width="58" height="40" fill="#fecaca" />
                <rect x="343" y="65" width="58" height="40" fill="#fbcfe8" />
                <rect x="283" y="107" width="58" height="40" fill="#fbcfe8" />
                <rect x="343" y="107" width="58" height="40" fill="#f8fafc" />
                <text x="312" y="89" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991b1b">RR लाल</text>
                <text x="372" y="89" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9d174d">Rr गुलाबी</text>
                <text x="312" y="131" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9d174d">Rr गुलाबी</text>
                <text x="372" y="131" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#334155">rr सफेद</text>
                <text x="342" y="170" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9d174d">फीनोटाइप = जीनोटाइप</text>
                <text x="342" y="186" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111827">1 लाल : 2 गुलाबी : 1 सफेद</text>
                <text x="342" y="204" textAnchor="middle" fontSize="9.5" fill="#475569">खोज: कार्ल कॉरेन्स (1903)</text>

                {/* Panel 3: Test Cross */}
                <rect x="462" y="16" width="202" height="202" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="563" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">परीक्षार्थ संकरण (Test Cross)</text>
                <text x="563" y="50" textAnchor="middle" fontSize="10" fill="#334155">F₁ संकर (Tt) × अप्रभावी (tt)</text>
                <rect x="503" y="64" width="120" height="84" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.3" />
                <line x1="563" y1="64" x2="563" y2="148" stroke="#1d4ed8" strokeWidth="1.2" />
                <line x1="503" y1="106" x2="623" y2="106" stroke="#1d4ed8" strokeWidth="1.2" />
                <text x="533" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">T</text>
                <text x="593" y="60" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">t</text>
                <text x="492" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">t</text>
                <text x="492" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e3a8a">t</text>
                <text x="533" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">Tt (लंबा)</text>
                <text x="593" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">tt (बौना)</text>
                <text x="533" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">Tt (लंबा)</text>
                <text x="593" y="130" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b91c1c">tt (बौना)</text>
                <text x="563" y="170" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">एकसंकर अनुपात = 1 : 1</text>
                <text x="563" y="186" textAnchor="middle" fontSize="10" fill="#334155">(50% विषमयुग्मजी : 50% अप्रभावी)</text>
                <text x="563" y="204" textAnchor="middle" fontSize="9.5" fill="#475569">द्विसंकर टेस्ट क्रॉस = 1:1:1:1</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 4. वंशागति का क्रोमोसोम सिद्धांत, मॉर्गन प्रयोग व मानव रुधिर वर्ग */}
      {(options.includeKeyPoints || options.includeTables) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            4. वंशागति का क्रोमोसोम सिद्धांत, मॉर्गन का प्रयोग एवं मानव रुधिर वर्ग (ABO + Rh)
          </h2>
          <p data-pdf-block data-pdf-gap="1.1">
            <b>क्रोमोसोम (गुणसूत्र):</b> कोशिका के केंद्रक में धागेनुमा संरचना, जिसे 1888 में <b>वाल्डेयर (Waldeyer)</b> ने क्रोमोसोम नाम दिया। <b>1902 में वाल्टर सटन (Walter Sutton) एवं थियोडोर बोवेरी (Theodor Boveri)</b> ने <b>वंशागति का क्रोमोसोम सिद्धांत</b> प्रस्तुत किया — इसके अनुसार गुणसूत्रों का व्यवहार बिल्कुल मेंडल के जीनों (कारकों) के समानांतर होता है:
          </p>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जीन व क्रोमोसोम में समानता:</b> (1) दोनों जोड़े (Pairs) में पाए जाते हैं। (2) युग्मक निर्माण (अर्धसूत्री विभाजन) के समय दोनों अलग हो जाते हैं और प्रत्येक युग्मक में जोड़े का केवल एक सदस्य पहुँचता है। (3) अलग-अलग जोड़े एक-दूसरे से स्वतंत्र रूप से विसंयोजित होते हैं।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>थॉमस हंट मॉर्गन (T. H. Morgan) का प्रायोगिक सत्यापन:</b> मॉर्गन ने फल मक्खी <b>ड्रोसोफिला मेलैनोगैस्टर (<i>Drosophila melanogaster</i>)</b> पर प्रयोग करके क्रोमोसोम सिद्धांत को सिद्ध किया। <b>ड्रोसोफिला चुनने के 4 कारण:</b> (1) प्रयोगशाला में सरल कृत्रिम माध्यम पर आसानी से उगाई जा सकती है। (2) जीवन चक्र मात्र <b>2 सप्ताह</b> का और एकल मैथुन से सैकड़ों संततियाँ मिलती हैं। (3) नर (छोटा) व मादा (बड़ी) में स्पष्ट लिंग भेद। (4) कम क्षमता वाले सूक्ष्मदर्शी से दिखने वाली अनेक आनुवंशिक विविधताएँ।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            मानव रुधिर वर्ग (ABO Blood Groups — कार्ल लैंडस्टीनर) एवं Rh फैक्टर
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            रक्त में प्लाज्मा + रक्त कोशिकाएँ (RBC, WBC, Platelets) होती हैं। RBC की झिल्ली पर <b>एंटीजन (A, B)</b> और प्लाज्मा में <b>एंटीबॉडी (a, b)</b> पाई जाती है। मानव रक्त वर्ग का नियंत्रण <b>‘I’ जीन</b> के <b>3 एलील (I<sup>A</sup>, I<sup>B</sup>, i / I<sup>O</sup>)</b> करते हैं — इसलिए यह <b>बहु-एलीलता (Multiple Allelism)</b> का श्रेष्ठ उदाहरण है (4 रक्त वर्ग, <b>6 जीनोटाइप</b>)।
          </p>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[14%]">रुधिर वर्ग</th>
                    <th className="w-[18%]">RBC एंटीजन</th>
                    <th className="w-[18%]">प्लाज्मा एंटीबॉडी</th>
                    <th className="w-[24%]">जीनोटाइप (6 प्रकार)</th>
                    <th className="w-[26%]">विशेष बोर्ड तथ्य</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>A</b></td>
                    <td>एंटीजन A</td>
                    <td>एंटीबॉडी b</td>
                    <td>I<sup>A</sup>I<sup>A</sup> या I<sup>A</sup>i</td>
                    <td>A व O से ले सकता है</td>
                  </tr>
                  <tr>
                    <td><b>B</b></td>
                    <td>एंटीजन B</td>
                    <td>एंटीबॉडी a</td>
                    <td>I<sup>B</sup>I<sup>B</sup> या I<sup>B</sup>i</td>
                    <td>B व O से ले सकता है</td>
                  </tr>
                  <tr>
                    <td><b>AB</b></td>
                    <td>A व B दोनों</td>
                    <td>अनुपस्थित (कोई नहीं)</td>
                    <td><b>I<sup>A</sup>I<sup>B</sup></b></td>
                    <td><b>सर्वग्राही (Universal Receiver)</b>; सहप्रभाविता</td>
                  </tr>
                  <tr>
                    <td><b>O</b></td>
                    <td>अनुपस्थित (कोई नहीं)</td>
                    <td>a व b दोनों</td>
                    <td><b>ii (I<sup>O</sup>I<sup>O</sup>)</b></td>
                    <td><b>सर्वदाता (Universal Donor)</b></td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}

          <div data-pdf-block data-pdf-gap="2" className="box-ncert print-avoid-break">
            <span className="box-title">🩸 Rh फैक्टर (Rhesus Factor)</span>
            रीसस (<i>Rhesus</i>) नामक बंदर के रक्त में एक विशेष प्रोटीन (एंटीजन) खोजा गया। जिन मनुष्यों की RBC पर यह प्रोटीन उपस्थित होता है वे <b>Rh पॉजिटिव (Rh<sup>+</sup>)</b> और जिनमें अनुपस्थित होता है वे <b>Rh निगेटिव (Rh<sup>−</sup>)</b> कहलाते हैं।
          </div>
        </section>
     )}

      {/* 5. सहलग्नता, जीन विनिमय, बहुप्रभाविता एवं लिंग निर्धारण */}
      {(options.includeKeyPoints || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            5. सहलग्नता (Linkage), जीन विनिमय, बहुप्रभाविता एवं लिंग निर्धारण
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>सहलग्नता (Linkage):</b> एक ही क्रोमोसोम पर स्थित दो या अधिक जीनों का अलग हुए बिना एक साथ अगली पीढ़ी में वंशागत होना। 1906 में <b>बेटसन व पुनेट (Bateson &amp; Punnett)</b> ने मीठे मटर (<i>Lathyrus odoratus</i>) में पाया कि द्विसंकर अनुपात 9:3:3:1 से विचलित होकर <b>7:1:1:7</b> आया।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>मॉर्गन के निष्कर्ष (ड्रोसोफिला X-क्रोमोसोम पर आँख का रंग जीन):</b> (1) जीनों में युग्मन (Coupling) व विकर्षण (Repulsion) प्रवृत्ति होती है। (2) जीन क्रोमोसोम पर <b>रैखिक क्रम (Linear order)</b> में सजे रहते हैं। (3) जीन जितने नजदीक होंगे, सहलग्नता उतनी मजबूत (पुनर्योजन कम) होगी; दूर होने पर पुनर्योजन अधिक होगा।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>जीन विनिमय (Crossing Over — मॉर्गन व कैसल, 1912):</b> अर्धसूत्री विभाजन में समजात गुणसूत्रों के नॉन-सिस्टर क्रोमैटिड्स के बीच खंडों का आदान-प्रदान। <b>महत्व:</b> नई विभिन्नताएँ, अच्छे गुणों वाली संतानें और नई जातियों के विकास में सहायक।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>बहुप्रभाविता (Pleiotropy):</b> जब एक अकेला जीन एक साथ अनेक लक्षणों (फीनोटाइप) को नियंत्रित करे। <b>मुख्य उदाहरण: फेनिलकीटोन्यूरिया (PKU)</b> — <i>Phenylalanine hydroxylase</i> एंजाइम के जीन में उत्परिवर्तन से शरीर में फीनाइलऐलेनीन जमा हो जाता है, जिससे बच्चों में <b>मानसिक मंदता</b>, <b>बालों का कम होना</b> और <b>त्वचा के रंग (वर्णकता) में कमी</b> एक साथ दिखाई देती है (अलिंगसूत्री अप्रभावी रोग)।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            लिंग निर्धारण (Sex Determination) — हेंकिंग (1891) व 4 प्रमुख प्रणालियाँ
          </h3>
          <p data-pdf-block data-pdf-gap="1.1">
            <b>हेंकिंग (Henking, 1891)</b> ने कीटों के शुक्राणुजनन के दौरान देखा कि 50% शुक्राणुओं में एक विशेष केंद्रकीय संरचना जाती है जिसे उन्होंने <b>X-काय (X-body)</b> नाम दिया (जिसे बाद में <b>X-क्रोमोसोम</b> कहा गया)।
          </p>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. XX–XO प्रकार (टिड्डा / Grasshopper, खटमल):</b> मादा समयुग्मकी (<b>XX</b>), नर विषमयुग्मकी (<b>XO</b> — एक X गुणसूत्र कम)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. ZZ–ZW प्रकार (पक्षी, मुर्गी, तितली):</b> नर समयुग्मकी (<b>ZZ</b>), मादा विषमयुग्मकी (<b>ZW</b> — अंडे से लिंग तय होता है)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. मानव में XX–XY प्रकार:</b> कुल 23 जोड़ी गुणसूत्र = <b>22 जोड़ी अलिंग गुणसूत्र (Autosomes)</b> + <b>1 जोड़ी लिंग गुणसूत्र</b>। मादा = <b>44+XX</b> (सभी अंडे 22+X), नर = <b>44+XY</b> (50% शुक्राणु 22+X व 50% 22+Y)। अतः शिशु का लिंग <b>पिता के शुक्राणु</b> से तय होता है (50% लड़का XY, 50% लड़की XX)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>4. मधुमक्खी में अगुणित-द्विगुणित (Haplo-diploid) प्रणाली:</b> मादा (रानी व श्रमिक) = द्विगुणित <b>2n = 32</b> (निषेचित अंडे से; रानी जननक्षम व श्रमिक बंध्य/अल्पविकसित जननांग वाली)। नर (ड्रोन) = अगुणित <b>n = 16</b> (अनिषेचित अंडे से <b>अनिषेकजनन / Parthenogenesis</b> द्वारा)। ड्रोन में युग्मक <b>समसूत्री विभाजन (Mitosis)</b> से बनते हैं — इनके पिता व पुत्र नहीं होते, पर दादा व नाती होते हैं।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-5-diagram-2"
              caption="चित्र 5.2: मानव में XX-XY लिंग निर्धारण तथा मधुमक्खी में अगुणित-द्विगुणित (2n=32 / n=16) लिंग निर्धारण"
            >
              <svg viewBox="0 0 680 220" className="w-full h-auto" role="img" aria-label="Human and Honeybee Sex Determination">
                <rect x="6" y="6" width="668" height="208" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Left: Human XX-XY */}
                <rect x="16" y="16" width="316" height="188" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.5" />
                <text x="174" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e3a8a">मानव में लिंग निर्धारण (XX–XY)</text>
                <rect x="44" y="46" width="94" height="28" rx="6" fill="#dbeafe" stroke="#1d4ed8" />
                <text x="91" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">नर (44 + XY)</text>
                <rect x="206" y="46" width="96" height="28" rx="6" fill="#fce7f3" stroke="#be185d" />
                <text x="254" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9d174d">मादा (44 + XX)</text>
                <text x="174" y="65" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">×</text>
                {/* Gametes */}
                <circle cx="66" cy="108" r="18" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.3" />
                <text x="66" y="111" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3a8a">22+X</text>
                <circle cx="118" cy="108" r="18" fill="#ffffff" stroke="#1d4ed8" strokeWidth="1.3" />
                <text x="118" y="111" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">22+Y</text>
                <circle cx="254" cy="108" r="18" fill="#ffffff" stroke="#be185d" strokeWidth="1.3" />
                <text x="254" y="111" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9d174d">22+X</text>
                <line x1="80" y1="74" x2="66" y2="90" stroke="#475569" strokeWidth="1.2" />
                <line x1="102" y1="74" x2="118" y2="90" stroke="#475569" strokeWidth="1.2" />
                <line x1="254" y1="74" x2="254" y2="90" stroke="#475569" strokeWidth="1.2" />
                {/* Offspring */}
                <line x1="66" y1="126" x2="96" y2="150" stroke="#be185d" strokeWidth="1.3" />
                <line x1="242" y1="122" x2="116" y2="150" stroke="#be185d" strokeWidth="1.3" />
                <line x1="118" y1="126" x2="224" y2="150" stroke="#1d4ed8" strokeWidth="1.3" />
                <line x1="254" y1="126" x2="242" y2="150" stroke="#1d4ed8" strokeWidth="1.3" />
                <rect x="34" y="152" width="128" height="36" rx="6" fill="#fbcfe8" stroke="#be185d" />
                <text x="98" y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9d174d">44 + XX (पुत्री 50%)</text>
                <text x="98" y="182" textAnchor="middle" fontSize="9" fill="#831843">समयुग्मकी मादा</text>
                <rect x="180" y="152" width="134" height="36" rx="6" fill="#bfdbfe" stroke="#1d4ed8" />
                <text x="247" y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">44 + XY (पुत्र 50%)</text>
                <text x="247" y="182" textAnchor="middle" fontSize="9" fill="#1e40af">पिता के शुक्राणु से तय</text>

                {/* Right: Honeybee */}
                <rect x="348" y="16" width="316" height="188" rx="8" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="506" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="#854d0e">मधुमक्खी में अगुणित-द्विगुणित प्रणाली</text>
                <rect x="372" y="46" width="114" height="28" rx="6" fill="#fef08a" stroke="#a16207" />
                <text x="429" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#713f12">रानी मादा (2n = 32)</text>
                <rect x="530" y="46" width="112" height="28" rx="6" fill="#fed7aa" stroke="#c2410c" />
                <text x="586" y="64" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9a3412">नर / ड्रोन (n = 16)</text>
                <text x="429" y="88" textAnchor="middle" fontSize="9.5" fill="#713f12">अर्धसूत्री (Meiosis)</text>
                <text x="586" y="88" textAnchor="middle" fontSize="9.5" fill="#9a3412">समसूत्री (Mitosis)</text>
                <circle cx="398" cy="112" r="16" fill="#ffffff" stroke="#a16207" />
                <text x="398" y="116" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">n=16</text>
                <circle cx="462" cy="112" r="16" fill="#ffffff" stroke="#a16207" />
                <text x="462" y="116" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#713f12">n=16</text>
                <circle cx="586" cy="112" r="16" fill="#ffffff" stroke="#c2410c" />
                <text x="586" y="116" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9a3412">n=16</text>
                <line x1="398" y1="128" x2="412" y2="152" stroke="#c2410c" strokeWidth="1.4" />
                <line x1="462" y1="128" x2="545" y2="152" stroke="#15803d" strokeWidth="1.4" />
                <line x1="586" y1="128" x2="565" y2="152" stroke="#15803d" strokeWidth="1.4" />
                <rect x="362" y="152" width="132" height="38" rx="6" fill="#ffedd5" stroke="#c2410c" />
                <text x="428" y="168" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9a3412">नर / ड्रोन (n = 16)</text>
                <text x="428" y="182" textAnchor="middle" fontSize="8.8" fill="#7c2d12">अनिषेकजनन (बिना निषेचन)</text>
                <rect x="506" y="152" width="144" height="38" rx="6" fill="#dcfce7" stroke="#15803d" />
                <text x="578" y="168" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">मादा: रानी/श्रमिक (2n=32)</text>
                <text x="578" y="182" textAnchor="middle" fontSize="8.8" fill="#166534">निषेचन (Fertilisation) द्वारा</text>
              </svg>
            </OfflineDiagramSlot>
         )}
        </section>
     )}

      {/* 6. उत्परिवर्तन, वंशावली विश्लेषण एवं आनुवंशिक विकार */}
      {(options.includeKeyPoints || options.includeTables || options.includeDiagram) && (
        <section>
          <h2
            data-pdf-block
            data-pdf-keep-with-next="true"
            data-pdf-gap="1.5"
            className="sec-banner print-heading"
          >
            6. उत्परिवर्तन (Mutation), वंशावली विश्लेषण एवं आनुवंशिक विकार (VVI 5-Mark)
          </h2>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>उत्परिवर्तन (Mutation):</b> DNA के अनुक्रम में अचानक होने वाला परिवर्तन जिससे जीनोटाइप व फीनोटाइप बदल जाते हैं। इसे उत्पन्न करने वाले कारक <b>उत्परिवर्तजन (Mutagens)</b> कहलाते हैं (भौतिक: UV किरणें, X-किरणें; तथा रासायनिक कारक)। प्रकार: (1) गुणसूत्रीय उत्परिवर्तन, (2) जीन उत्परिवर्तन, (3) <b>बिंदु उत्परिवर्तन (Point Mutation)</b> — DNA के केवल एक क्षार युग्म में बदलाव (उदा. सिकल सेल एनीमिया)।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>वंशावली विश्लेषण (Pedigree Analysis):</b> वंश वृक्ष (Family Tree) के मानक प्रतीकों द्वारा किसी परिवार की कई पीढ़ियों में विशेष लक्षण या रोग की वंशागति का अध्ययन करना।
            </li>
          </ul>

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (A) मेंडेलियन विकार (Mendelian Disorders — एकल जीन उत्परिवर्तन से)
          </h3>
          <ul className="pl-5 list-disc space-y-1 marker:text-[#14532d]">
            <li data-pdf-block data-pdf-gap="1.1">
              <b>1. हीमोफीलिया (Haemophilia / शाही रोग / Queen Disease):</b> यह <b>X-सहलग्न अप्रभावी रोग</b> है। इसमें रक्त का थक्का जमाने वाली शृंखला की एकल प्रोटीन प्रभावित होती है, जिससे छोटी-सी चोट पर भी रक्त का थक्का नहीं जमता और लगातार खून बहता है। वाहक माता (<b>X<sup>h</sup>X</b>) से पुत्रों (<b>X<sup>h</sup>Y</b>) में रोग फैलता है; रोगी स्त्री (<b>X<sup>h</sup>X<sup>h</sup></b>) अत्यंत दुर्लभ है।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>2. वर्णांधता (Colour Blindness / डाल्टोनिज्म — खोज: हॉर्नर / Horner):</b> यह भी <b>X-सहलग्न अप्रभावी रोग</b> है। रोगी <b>लाल एवं हरे रंग</b> में भेद नहीं कर पाता (अतः ड्राइवर/रेलवे सिग्नल नौकरी के लिए अयोग्य)। जीनोटाइप: <b>X<sup>c</sup>X</b> वाहक स्त्री, <b>X<sup>c</sup>Y</b> रोगी पुरुष, <b>X<sup>c</sup>X<sup>c</sup></b> रोगी स्त्री।
            </li>
            <li data-pdf-block data-pdf-gap="1.1">
              <b>3. दात्र कोशिका अरक्तता (Sickle Cell Anemia):</b> यह <b>अलिंगसूत्री अप्रभावी (Autosomal Recessive)</b> तथा <b>बिंदु उत्परिवर्तन</b> रोग है। हीमोग्लोबिन (2 α + 2 β शृंखला, लौह युक्त) की <b>β-ग्लोबिन शृंखला के 6वें स्थान</b> पर <b>GAG (ग्लूटामिक अम्ल / Glu)</b> के स्थान पर <b>GUG (वैलीन / Val)</b> आ जाता है। कम ऑक्सीजन तनाव में RBC उभयावतल से बदलकर <b>हँसियाकार (Sickle-shaped)</b> हो जाती है जिससे O<sub>2</sub> परिवहन बाधित होता है। जीनोटाइप: <b>Hb<sup>A</sup>Hb<sup>A</sup></b> सामान्य, <b>Hb<sup>A</sup>Hb<sup>S</sup></b> वाहक (रोगमुक्त), <b>Hb<sup>S</sup>Hb<sup>S</sup></b> रोगी।
            </li>
          </ul>

          {options.includeDiagram && (
            <OfflineDiagramSlot
              id="chapter-5-diagram-3"
              caption="चित्र 5.3: दात्र कोशिका अरक्तता (Sickle Cell Anemia) — बिंदु उत्परिवर्तन (GAG → GUG : Glu → Val)"
            >
              <svg viewBox="0 0 680 185" className="w-full h-auto" role="img" aria-label="Sickle Cell Anemia Point Mutation">
                <rect x="6" y="6" width="668" height="173" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
                {/* Normal HbA */}
                <rect x="18" y="18" width="298" height="148" rx="8" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.5" />
                <text x="167" y="36" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#14532d">सामान्य हीमोग्लोबिन (Hbᴬ जीन)</text>
                <text x="167" y="56" textAnchor="middle" fontSize="10.5" fill="#1e293b">DNA: CTC / GAG → mRNA: <tspan fontWeight="700" fill="#15803d">GAG</tspan></text>
                <rect x="34" y="68" width="266" height="30" rx="5" fill="#dcfce7" stroke="#15803d" />
                <text x="167" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill="#14532d">Val — His — Leu — Thr — Pro — [6: Glu] — Glu</text>
                <circle cx="95" cy="132" r="22" fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
                <circle cx="95" cy="132" r="10" fill="#fca5a5" />
                <text x="208" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#14532d">सामान्य उभयावतल RBC</text>
                <text x="208" y="144" textAnchor="middle" fontSize="9.5" fill="#334155">O₂ परिवहन सामान्य</text>

                {/* Arrow */}
                <text x="340" y="88" textAnchor="middle" fontSize="18" fontWeight="700" fill="#dc2626">➔</text>
                <text x="340" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#b91c1c">A → U</text>
                <text x="340" y="118" textAnchor="middle" fontSize="8.5" fill="#b91c1c">बिंदु उत्परिवर्तन</text>

                {/* Sickle HbS */}
                <rect x="364" y="18" width="298" height="148" rx="8" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.5" />
                <text x="513" y="36" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#991b1b">दात्र कोशिका हीमोग्लोबिन (Hbˢ जीन)</text>
                <text x="513" y="56" textAnchor="middle" fontSize="10.5" fill="#1e293b">DNA: CAC / GTG → mRNA: <tspan fontWeight="700" fill="#dc2626">GUG</tspan></text>
                <rect x="380" y="68" width="266" height="30" rx="5" fill="#fee2e2" stroke="#dc2626" />
                <text x="513" y="87" textAnchor="middle" fontSize="10" fontWeight="700" fill="#991b1b">Val — His — Leu — Thr — Pro — [6: Val] — Glu</text>
                {/* Sickle RBC */}
                <path d="M 418 112 C 392 118, 392 150, 424 154 C 408 144, 408 124, 418 112 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
                <text x="540" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991b1b">हँसियाकार (Sickle) RBC</text>
                <text x="540" y="144" textAnchor="middle" fontSize="9.5" fill="#334155">कम O₂ में आकार बदलता है</text>
              </svg>
            </OfflineDiagramSlot>
         )}

          <h3 data-pdf-block data-pdf-keep-with-next="true" data-pdf-gap="1" className="sub-heading print-heading">
            (B) क्रोमोसोमीय विकार (Chromosomal Disorders) — असुगुणिता, बहुगुणिता एवं 3 प्रमुख सिंड्रोम
          </h3>
          <div data-pdf-block data-pdf-gap="2" className="box-flow print-avoid-break">
            <span className="box-title">🧬 असुगुणिता (Aneuploidy) बनाम बहुगुणिता (Polyploidy)</span>
            • <b>असुगुणिता (Aneuploidy):</b> कोशिका विभाजन के समय क्रोमैटिड अलग न हो पाने (Non-disjunction) से 1 या 2 गुणसूत्र की कमी या अधिकता:
            <br />
            &nbsp;&nbsp;— <b>मोनोसोमी (2n − 1 = 45)</b> | <b>नलीसोमी (2n − 2 = 44)</b> | <b>ट्राइसोमी / त्रिसूत्रता (2n + 1 = 47)</b> | <b>टेट्रासोमी (2n + 2 = 48)</b>।
            <br />
            • <b>बहुगुणिता (Polyploidy) / सगुणिता:</b> कोशिकाद्रव्य विभाजन न होने से गुणसूत्र का पूरा समुच्चय बढ़ जाना (n, 2n, 3n, 4n) — प्रायः <b>पौधों में</b>।
          </div>

          {options.includeTables && (
            <div className="my-2 table-wrapper-block">
              <table className="bio-table" data-pdf-table="true">
                <thead>
                  <tr>
                    <th className="w-[22%]">सिंड्रोम व खोज</th>
                    <th className="w-[20%]">गुणसूत्र स्थिति</th>
                    <th className="w-[58%]">प्रमुख लक्षण (BSEB VVI)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><b>डाउन सिंड्रोम (मंगोली जड़ता)</b><br />लैंगडन डाउन (1866)</td>
                    <td><b>47 (+21)</b><br />21वें गुणसूत्र की त्रिसूत्रता</td>
                    <td>छोटा कद, छोटा व गोल सिर, जीभ में खाँच, आंशिक खुला मुख, चौड़ी हथेली, शारीरिक व मानसिक विकास अवरुद्ध।</td>
                  </tr>
                  <tr>
                    <td><b>क्लाइनफेल्टर सिंड्रोम</b><br />(Klinefelter&apos;s)</td>
                    <td><b>47 (44 + XXY)</b><br />1 अतिरिक्त X गुणसूत्र</td>
                    <td>शुक्राणु नहीं बनते — <b>बंध्य नर (Sterile male)</b>, स्त्रियों जैसे लक्षण अर्थात् स्तन विकास (<b>गाइनेकोमैस्टिया</b>)।</td>
                  </tr>
                  <tr>
                    <td><b>टर्नर सिंड्रोम</b><br />(Turner&apos;s)</td>
                    <td><b>45 (44 + XO)</b><br />1 X गुणसूत्र की कमी</td>
                    <td><b>बंध्य मादा (Sterile female)</b>, अल्पविकसित अंडाशय, द्वितीयक लैंगिक लक्षणों का अभाव।</td>
                  </tr>
                </tbody>
              </table>
            </div>
         )}
        </section>
     )}
    </>
 );
};
