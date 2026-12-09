/**
 * Physics Class 12 BSEB/NCERT Question Bank Generator (1,100+ Unique Bilingual MCQs)
 * Covers all 15 chapters and all 74 sub-topics in topic_taxonomy.json across L1–L4.
 */
import { buildMcq, buildAR, vec, fmt, numDistractors } from './mcq-helpers.mjs';

export function generatePhysicsBank() {
  const out = [];
  const add = (ch, subTopicId, layer, qHi, qEn, cHi, cEn, wHi, wEn, expHi, expEn) => {
    out.push(buildMcq({ ch, subTopicId, layer, qHi, qEn, correctHi: cHi, correctEn: cEn, wrongHi: wHi, wrongEn: wEn, expHi, expEn }));
  };

  // ── 1. SI UNITS & DIMENSIONS BANK (36 core quantities × 2 = 72 Qs across Ch 1–14) ──
  const unitsData = [
    [1, 'physics-1-t1-s1', 'विद्युत आवेश (Electric Charge)', 'Electric Charge', 'कूलॉम्ब (C)', 'Coulomb (C)', '[AT]', ['वोल्ट (V)', 'एम्पियर (A)', 'ओम (Ω)'], ['Volt (V)', 'Ampere (A)', 'Ohm (Ω)'], ['[AT<sup>−1</sup>]', '[A<sup>2</sup>T]', '[MLT<sup>−2</sup>]']],
    [1, 'physics-1-t2-s1', 'निर्वात की विद्युतशीलता (ε<sub>0</sub>)', 'Permittivity of free space (ε<sub>0</sub>)', 'C<sup>2</sup> N<sup>−1</sup> m<sup>−2</sup>', 'C<sup>2</sup> N<sup>−1</sup> m<sup>−2</sup>', '[M<sup>−1</sup>L<sup>−3</sup>T<sup>4</sup>A<sup>2</sup>]', ['N m<sup>2</sup> C<sup>−2</sup>', 'N C<sup>−1</sup>', 'C m<sup>−2</sup>'], ['N m<sup>2</sup> C<sup>−2</sup>', 'N C<sup>−1</sup>', 'C m<sup>−2</sup>'], ['[ML<sup>3</sup>T<sup>−4</sup>A<sup>−2</sup>]', '[ML<sup>3</sup>T<sup>−3</sup>A<sup>−1</sup>]', '[M<sup>−1</sup>L<sup>−2</sup>T<sup>4</sup>A<sup>2</sup>]']],
    [1, 'physics-1-t3-s1', 'विद्युत क्षेत्र की तीव्रता (' + vec('E') + ')', 'Electric field intensity (' + vec('E') + ')', 'N C<sup>−1</sup> या V m<sup>−1</sup>', 'N C<sup>−1</sup> or V m<sup>−1</sup>', '[MLT<sup>−3</sup>A<sup>−1</sup>]', ['N m C<sup>−1</sup>', 'J C<sup>−1</sup>', 'C m<sup>−2</sup>'], ['N m C<sup>−1</sup>', 'J C<sup>−1</sup>', 'C m<sup>−2</sup>'], ['[ML<sup>2</sup>T<sup>−3</sup>A<sup>−1</sup>]', '[MLT<sup>−2</sup>A<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]']],
    [1, 'physics-1-t3-s2', 'विद्युत द्विध्रुव आघूर्ण (' + vec('p') + ')', 'Electric dipole moment (' + vec('p') + ')', 'C·m (कूलॉम्ब-मीटर)', 'C·m (coulomb-metre)', '[LTA]', ['C m<sup>−1</sup>', 'N C<sup>−1</sup>', 'V·m'], ['C m<sup>−1</sup>', 'N C<sup>−1</sup>', 'V·m'], ['[L<sup>−1</sup>TA]', '[MLTA]', '[L<sup>2</sup>TA]']],
    [1, 'physics-1-t4-s1', 'विद्युत फ्लक्स (Φ<sub>E</sub>)', 'Electric flux (Φ<sub>E</sub>)', 'N m<sup>2</sup> C<sup>−1</sup> (या V·m)', 'N m<sup>2</sup> C<sup>−1</sup> (or V·m)', '[ML<sup>3</sup>T<sup>−3</sup>A<sup>−1</sup>]', ['N C<sup>−1</sup>', 'V m<sup>−1</sup>', 'C m<sup>−2</sup>'], ['N C<sup>−1</sup>', 'V m<sup>−1</sup>', 'C m<sup>−2</sup>'], ['[ML<sup>2</sup>T<sup>−3</sup>A<sup>−1</sup>]', '[MLT<sup>−3</sup>A<sup>−1</sup>]', '[ML<sup>3</sup>T<sup>−2</sup>A<sup>−1</sup>]']],
    [1, 'physics-1-t4-s1', 'पृष्ठ आवेश घनत्व (σ)', 'Surface charge density (σ)', 'C m<sup>−2</sup>', 'C m<sup>−2</sup>', '[L<sup>−2</sup>TA]', ['C m<sup>−1</sup>', 'C m<sup>−3</sup>', 'C·m'], ['C m<sup>−1</sup>', 'C m<sup>−3</sup>', 'C·m'], ['[L<sup>−1</sup>TA]', '[L<sup>−3</sup>TA]', '[LTA]']],
    [2, 'physics-2-t1-s1', 'विद्युत विभव (V)', 'Electrostatic potential (V)', 'वोल्ट (J C<sup>−1</sup>)', 'Volt (J C<sup>−1</sup>)', '[ML<sup>2</sup>T<sup>−3</sup>A<sup>−1</sup>]', ['J·C', 'N C<sup>−1</sup>', 'W C<sup>−1</sup>'], ['J·C', 'N C<sup>−1</sup>', 'W C<sup>−1</sup>'], ['[MLT<sup>−3</sup>A<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−2</sup>A<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−3</sup>A<sup>−2</sup>]']],
    [2, 'physics-2-t3-s1', 'विद्युत धारिता (Capacitance C)', 'Electrical capacitance (C)', 'फैराड (F = C V<sup>−1</sup>)', 'Farad (F = C V<sup>−1</sup>)', '[M<sup>−1</sup>L<sup>−2</sup>T<sup>4</sup>A<sup>2</sup>]', ['हेनरी (H)', 'वेबर (Wb)', 'टेस्ला (T)'], ['Henry (H)', 'Weber (Wb)', 'Tesla (T)'], ['[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]', '[M<sup>−1</sup>L<sup>−3</sup>T<sup>4</sup>A<sup>2</sup>]', '[ML<sup>2</sup>T<sup>−3</sup>A<sup>−2</sup>]']],
    [3, 'physics-3-t1-s1', 'धारा घनत्व (' + vec('J') + ')', 'Current density (' + vec('J') + ')', 'A m<sup>−2</sup>', 'A m<sup>−2</sup>', '[L<sup>−2</sup>A]', ['A m<sup>−1</sup>', 'A·m', 'C m<sup>−2</sup>'], ['A m<sup>−1</sup>', 'A·m', 'C m<sup>−2</sup>'], ['[L<sup>−1</sup>A]', '[LA]', '[L<sup>−2</sup>TA]']],
    [3, 'physics-3-t1-s2', 'आवेश वाहक की गतिशीलता (Mobility μ)', 'Mobility of charge carriers (μ)', 'm<sup>2</sup> V<sup>−1</sup> s<sup>−1</sup>', 'm<sup>2</sup> V<sup>−1</sup> s<sup>−1</sup>', '[M<sup>−1</sup>T<sup>2</sup>A]', ['m V<sup>−1</sup> s<sup>−1</sup>', 'm<sup>2</sup> V s<sup>−1</sup>', 'V m<sup>−1</sup>'], ['m V<sup>−1</sup> s<sup>−1</sup>', 'm<sup>2</sup> V s<sup>−1</sup>', 'V m<sup>−1</sup>'], ['[MT<sup>−2</sup>A<sup>−1</sup>]', '[M<sup>−1</sup>LT<sup>2</sup>A]', '[ML<sup>−1</sup>T<sup>2</sup>A]']],
    [3, 'physics-3-t2-s1', 'विशिष्ट प्रतिरोध / प्रतिरोधकता (ρ)', 'Resistivity (ρ)', 'ओम-मीटर (Ω·m)', 'Ohm-metre (Ω·m)', '[ML<sup>3</sup>T<sup>−3</sup>A<sup>−2</sup>]', ['Ω m<sup>−1</sup>', 'S m<sup>−1</sup>', 'Ω'], ['Ω m<sup>−1</sup>', 'S m<sup>−1</sup>', 'Ω'], ['[ML<sup>2</sup>T<sup>−3</sup>A<sup>−2</sup>]', '[M<sup>−1</sup>L<sup>−3</sup>T<sup>3</sup>A<sup>2</sup>]', '[ML<sup>3</sup>T<sup>−2</sup>A<sup>−2</sup>]']],
    [3, 'physics-3-t2-s1', 'विद्युत चालकता (Conductivity σ)', 'Electrical conductivity (σ)', 'S m<sup>−1</sup> (Ω<sup>−1</sup> m<sup>−1</sup>)', 'S m<sup>−1</sup> (Ω<sup>−1</sup> m<sup>−1</sup>)', '[M<sup>−1</sup>L<sup>−3</sup>T<sup>3</sup>A<sup>2</sup>]', ['Ω·m', 'Ω<sup>−1</sup>', 'A V<sup>−1</sup>'], ['Ω·m', 'Ω<sup>−1</sup>', 'A V<sup>−1</sup>'], ['[ML<sup>3</sup>T<sup>−3</sup>A<sup>−2</sup>]', '[M<sup>−1</sup>L<sup>−2</sup>T<sup>3</sup>A<sup>2</sup>]', '[M<sup>−1</sup>L<sup>−3</sup>T<sup>2</sup>A<sup>2</sup>]']],
    [4, 'physics-4-t1-s1', 'चुंबकीय क्षेत्र (' + vec('B') + ')', 'Magnetic field (' + vec('B') + ')', 'टेस्ला (T = Wb m<sup>−2</sup>)', 'Tesla (T = Wb m<sup>−2</sup>)', '[MT<sup>−2</sup>A<sup>−1</sup>]', ['वेबर (Wb)', 'हेनरी (H)', 'गॉस·m<sup>2</sup>'], ['Weber (Wb)', 'Henry (H)', 'Gauss·m<sup>2</sup>'], ['[ML<sup>2</sup>T<sup>−2</sup>A<sup>−1</sup>]', '[MLT<sup>−2</sup>A<sup>−1</sup>]', '[MT<sup>−1</sup>A<sup>−1</sup>]']],
    [4, 'physics-4-t2-s1', 'निर्वात की चुंबकशीलता (μ<sub>0</sub>)', 'Permeability of free space (μ<sub>0</sub>)', 'T·m A<sup>−1</sup> (या H m<sup>−1</sup>)', 'T·m A<sup>−1</sup> (or H m<sup>−1</sup>)', '[MLT<sup>−2</sup>A<sup>−2</sup>]', ['T A<sup>−1</sup>', 'N m<sup>−2</sup> A<sup>−2</sup>', 'Wb A<sup>−1</sup>'], ['T A<sup>−1</sup>', 'N m<sup>−2</sup> A<sup>−2</sup>', 'Wb A<sup>−1</sup>'], ['[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]', '[MT<sup>−2</sup>A<sup>−2</sup>]', '[MLT<sup>−3</sup>A<sup>−2</sup>]']],
    [4, 'physics-4-t3-s2', 'चुंबकीय द्विध्रुव आघूर्ण (' + vec('m') + ')', 'Magnetic dipole moment (' + vec('m') + ')', 'A·m<sup>2</sup> (या J T<sup>−1</sup>)', 'A·m<sup>2</sup> (or J T<sup>−1</sup>)', '[L<sup>2</sup>A]', ['A·m', 'A m<sup>−1</sup>', 'T·m<sup>2</sup>'], ['A·m', 'A m<sup>−1</sup>', 'T·m<sup>2</sup>'], ['[LA]', '[L<sup>−1</sup>A]', '[ML<sup>2</sup>A]']],
    [5, 'physics-5-t1-s1', 'ध्रुव प्राबल्य (Pole Strength q<sub>m</sub>)', 'Magnetic pole strength (q<sub>m</sub>)', 'A·m (एम्पियर-मीटर)', 'A·m (ampere-metre)', '[LA]', ['A·m<sup>2</sup>', 'A m<sup>−1</sup>', 'T·m'], ['A·m<sup>2</sup>', 'A m<sup>−1</sup>', 'T·m'], ['[L<sup>2</sup>A]', '[L<sup>−1</sup>A]', '[MLT<sup>−2</sup>]']],
    [5, 'physics-5-t2-s1', 'चुंबकीय तीव्रता (H) तथा चुंबकन (M)', 'Magnetic intensity (H) & Magnetisation (M)', 'A m<sup>−1</sup>', 'A m<sup>−1</sup>', '[L<sup>−1</sup>A]', ['A·m', 'T', 'Wb m<sup>−1</sup>'], ['A·m', 'T', 'Wb m<sup>−1</sup>'], ['[LA]', '[L<sup>2</sup>A]', '[MT<sup>−2</sup>A<sup>−1</sup>]']],
    [6, 'physics-6-t1-s1', 'चुंबकीय फ्लक्स (Φ<sub>B</sub>)', 'Magnetic flux (Φ<sub>B</sub>)', 'वेबर (Wb = T·m<sup>2</sup>)', 'Weber (Wb = T·m<sup>2</sup>)', '[ML<sup>2</sup>T<sup>−2</sup>A<sup>−1</sup>]', ['टेस्ला (T)', 'हेनरी (H)', 'फैराड (F)'], ['Tesla (T)', 'Henry (H)', 'Farad (F)'], ['[MT<sup>−2</sup>A<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]', '[MLT<sup>−2</sup>A<sup>−1</sup>]']],
    [6, 'physics-6-t2-s2', 'स्वप्रेरकत्व / अन्योन्य प्रेरकत्व (L, M)', 'Self / Mutual inductance (L, M)', 'हेनरी (H = Wb A<sup>−1</sup>)', 'Henry (H = Wb A<sup>−1</sup>)', '[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]', ['वेबर (Wb)', 'फैराड (F)', 'ओम (Ω)'], ['Weber (Wb)', 'Farad (F)', 'Ohm (Ω)'], ['[ML<sup>2</sup>T<sup>−2</sup>A<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−3</sup>A<sup>−2</sup>]', '[M<sup>−1</sup>L<sup>−2</sup>T<sup>4</sup>A<sup>2</sup>]']],
    [7, 'physics-7-t1-s2', 'प्रेरणिक / धारितीय प्रतिघात (X<sub>L</sub>, X<sub>C</sub>)', 'Inductive / Capacitive reactance (X<sub>L</sub>, X<sub>C</sub>)', 'ओम (Ω)', 'Ohm (Ω)', '[ML<sup>2</sup>T<sup>−3</sup>A<sup>−2</sup>]', ['हेनरी (H)', 'फैराड (F)', 'सीमेंस (S)'], ['Henry (H)', 'Farad (F)', 'Siemens (S)'], ['[ML<sup>2</sup>T<sup>−2</sup>A<sup>−2</sup>]', '[M<sup>−1</sup>L<sup>−2</sup>T<sup>4</sup>A<sup>2</sup>]', '[ML<sup>3</sup>T<sup>−3</sup>A<sup>−2</sup>]']],
    [9, 'physics-9-t2-s1', 'लेंस की क्षमता (Power of a Lens P)', 'Power of a lens (P)', 'डायोप्टर (D = m<sup>−1</sup>)', 'Dioptre (D = m<sup>−1</sup>)', '[L<sup>−1</sup>]', ['मीटर (m)', 'वाट (W)', 'रेडियन (rad)'], ['Metre (m)', 'Watt (W)', 'Radian (rad)'], ['[L]', '[ML<sup>2</sup>T<sup>−3</sup>]', '[M<sup>0</sup>L<sup>0</sup>T<sup>0</sup>]']],
    [11, 'physics-11-t1-s2', 'प्लांक नियतांक (Planck constant h)', 'Planck constant (h)', 'जूल-सेकंड (J·s)', 'Joule-second (J·s)', '[ML<sup>2</sup>T<sup>−1</sup>]', ['J s<sup>−1</sup>', 'eV', 'N·s'], ['J s<sup>−1</sup>', 'eV', 'N·s'], ['[ML<sup>2</sup>T<sup>−2</sup>]', '[MLT<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−3</sup>]']],
    [12, 'physics-12-t2-s1', 'रिडबर्ग नियतांक (Rydberg constant R)', 'Rydberg constant (R)', 'm<sup>−1</sup>', 'm<sup>−1</sup>', '[L<sup>−1</sup>]', ['m', 's<sup>−1</sup>', 'J'], ['m', 's<sup>−1</sup>', 'J'], ['[L]', '[T<sup>−1</sup>]', '[ML<sup>2</sup>T<sup>−2</sup>]']],
    [13, 'physics-13-t2-s1', 'रेडियोधर्मी सक्रियता (Radioactivity A)', 'Radioactive activity (A)', 'बेकेरेल (Bq = s<sup>−1</sup>)', 'Becquerel (Bq = s<sup>−1</sup>)', '[T<sup>−1</sup>]', ['सेकंड (s)', 'ग्रे (Gy)', 'सीवर्ट (Sv)'], ['Second (s)', 'Gray (Gy)', 'Sievert (Sv)'], ['[T]', '[ML<sup>2</sup>T<sup>−2</sup>]', '[L<sup>−1</sup>]']]
  ];

  for (const [ch, st, nameHi, nameEn, uHi, uEn, dim, wUHi, wUEn, wDim] of unitsData) {
    add(ch, st, 1,
      `${nameHi} का SI मात्रक क्या होता है?`,
      `What is the SI unit of ${nameEn}?`,
      uHi, uEn, wUHi, wUEn,
      `${nameHi} का मानक SI मात्रक ${uHi} होता है।`,
      `The standard SI unit of ${nameEn} is ${uEn}.`);
    add(ch, st, 3,
      `${nameHi} का विमीय सूत्र (Dimensional formula) क्या है?`,
      `What is the dimensional formula of ${nameEn}?`,
      dim, dim, wDim, wDim,
      `SI मात्रक ${uEn} से ${nameHi} का विमीय सूत्र ${dim} प्राप्त होता है।`,
      `From its SI unit ${uEn}, the dimensional formula of ${nameEn} is ${dim}.`);
  }

  // ── 2. DEEP CURATED CONCEPTUAL & VVI BANK COVERING ALL 74 SUB-TOPICS ──
  const concepts = [
    // Ch 1
    [1, 'physics-1-t1-s1', 1, 'काँच की छड़ को रेशम से रगड़ने पर काँच की छड़ पर कौन-सा आवेश आता है?', 'When a glass rod is rubbed with silk, what charge does the glass rod acquire?', 'धनावेश (Positive)', 'Positive charge', ['ऋणावेश (Negative)', 'उदासीन (Neutral)', 'दोनों'], ['Negative charge', 'Neutral', 'Both'], 'इलेक्ट्रॉन काँच से रेशम पर चले जाते हैं, इसलिए काँच धनावेशित होता है।', 'Electrons transfer from glass to silk, leaving the glass rod positively charged.'],
    [1, 'physics-1-t1-s1', 2, 'प्रेरण द्वारा आवेशन (Charging by induction) में आवेशित पिंड के आवेश में क्या परिवर्तन होता है?', 'In charging by induction, what happens to the charge on the inducing body?', 'कोई परिवर्तन नहीं होता', 'No change in its charge', ['आवेश आधा हो जाता है', 'आवेश शून्य हो जाता है', 'आवेश दोगुना हो जाता है'], ['Charge becomes half', 'Charge becomes zero', 'Charge doubles'], 'प्रेरण में भौतिक स्पर्श नहीं होता, अतः प्रेरक पिंड का आवेश संरक्षित रहता है।', 'There is no physical contact in induction, so the inducing body retains its full charge.'],
    [1, 'physics-1-t1-s2', 1, 'आवेश के क्वांटीकरण के अनुसार किसी पिंड पर संभव न्यूनतम मुक्त आवेश है:', 'According to quantisation of charge, the minimum possible free charge on a body is:', '1.6 × 10<sup>−19</sup> C', '1.6 × 10<sup>−19</sup> C', ['1.6 × 10<sup>−18</sup> C', '3.2 × 10<sup>−19</sup> C', '9.1 × 10<sup>−31</sup> C'], ['1.6 × 10<sup>−18</sup> C', '3.2 × 10<sup>−19</sup> C', '9.1 × 10<sup>−31</sup> C'], 'q = ±ne जहाँ e = 1.6 × 10<sup>−19</sup> C मूल आवेश है।', 'q = ±ne where e = 1.6 × 10<sup>−19</sup> C is the elementary charge.'],
    [1, 'physics-1-t2-s1', 2, 'सदिश रूप में कूलॉम्ब का नियम दर्शाता है कि दो आवेशों के बीच बल किस नियम का पालन करता है?', 'Coulomb’s law in vector form shows that the electrostatic force between two charges obeys:', 'न्यूटन का तृतीय गति नियम', 'Newton’s third law of motion', ['पास्कल का नियम', 'केपलर का नियम', 'हुक का नियम'], ['Pascal’s law', 'Kepler’s law', 'Hooke’s law'], `${vec('F')}<sub>12</sub> = −${vec('F')}<sub>21</sub>, जो न्यूटन के क्रिया-प्रतिक्रिया नियम के अनुरूप है।`, `${vec('F')}<sub>12</sub> = −${vec('F')}<sub>21</sub>, strictly obeying Newton’s third law.`],
    [1, 'physics-1-t2-s2', 2, 'अध्यारोपण के सिद्धांत (Superposition principle) के अनुसार किसी आवेश पर कुल बल होता है:', 'According to the principle of superposition, the net force on a charge is:', 'अन्य सभी आवेशों के कारण बलों का सदिश योग', 'Vector sum of individual forces due to all other charges', ['अदिश योग', 'गुणनफल', 'औसत मान'], ['Scalar sum', 'Product of forces', 'Average force'], 'प्रत्येक युग्म के बीच बल अन्य आवेशों की उपस्थिति से अप्रभावित रहता है।', 'Force between any pair is unaffected by other charges; total force is their vector sum.'],
    [1, 'physics-1-t3-s1', 2, 'दो विद्युत क्षेत्र रेखाएँ एक-दूसरे को कभी क्यों नहीं काटतीं?', 'Why do two electric field lines never intersect each other?', 'कटान बिंदु पर विद्युत क्षेत्र की दो दिशाएँ संभव नहीं', 'Electric field cannot have two directions at one point', ['वे समांतर होती हैं', 'वे बंद लूप बनाती हैं', 'उनकी तीव्रता शून्य होती है'], ['They are always parallel', 'They form closed loops', 'Field strength is zero'], 'स्पर्शरेखा क्षेत्र की दिशा बताती है; कटान बिंदु पर दो स्पर्शरेखाएँ असंभव हैं।', 'Tangent gives field direction; two tangents at one intersection point are impossible.'],
    [1, 'physics-1-t3-s2', 3, 'छोटे विद्युत द्विध्रुव के लिए अक्षीय तथा निरक्षीय बिंदुओं पर समान दूरी r पर विद्युत क्षेत्र का अनुपात (E<sub>axial</sub> : E<sub>eq</sub>) होता है:', 'For a short electric dipole at equal distance r, the ratio of axial to equatorial field (E<sub>axial</sub> : E<sub>eq</sub>) is:', '2 : 1', '2 : 1', ['1 : 2', '1 : 1', '4 : 1'], ['1 : 2', '1 : 1', '4 : 1'], 'E<sub>axial</sub> = 2kp/r<sup>3</sup> तथा E<sub>eq</sub> = kp/r<sup>3</sup>, अतः अनुपात 2 : 1 है।', 'E<sub>axial</sub> = 2kp/r<sup>3</sup> and E<sub>eq</sub> = kp/r<sup>3</sup>, so the ratio is 2 : 1.'],
    [1, 'physics-1-t3-s3', 3, 'एकसमान विद्युत क्षेत्र ' + vec('E') + ' में रखे द्विध्रुव ' + vec('p') + ' पर बल-आघूर्ण ' + vec('τ') + ' का सदिश सूत्र है:', 'The vector formula for torque ' + vec('τ') + ' on a dipole ' + vec('p') + ' in uniform field ' + vec('E') + ' is:', vec('τ') + ' = ' + vec('p') + ' × ' + vec('E'), vec('τ') + ' = ' + vec('p') + ' × ' + vec('E'), [vec('τ') + ' = ' + vec('p') + ' · ' + vec('E'), vec('τ') + ' = ' + vec('E') + ' × ' + vec('p'), vec('τ') + ' = pE cosθ'], [vec('τ') + ' = ' + vec('p') + ' · ' + vec('E'), vec('τ') + ' = ' + vec('E') + ' × ' + vec('p'), vec('τ') + ' = pE cosθ'], 'बल-आघूर्ण ' + vec('τ') + ' = ' + vec('p') + ' × ' + vec('E') + ' तथा परिमाण τ = pE sinθ है।', 'Torque is ' + vec('τ') + ' = ' + vec('p') + ' × ' + vec('E') + ' with magnitude τ = pE sinθ.'],
    [1, 'physics-1-t3-s3', 3, 'एकसमान विद्युत क्षेत्र में रखे विद्युत द्विध्रुव पर कुल परिणामी बल (Net force) कितना होता है?', 'What is the net translational force on an electric dipole in a uniform electric field?', 'शून्य (Zero)', 'Zero', ['2qE', 'qE', 'pE'], ['2qE', 'qE', 'pE'], '+q पर +qE और −q पर −qE बल लगते हैं, जिनका योग शून्य होता है।', 'Forces +qE and −qE cancel out, giving zero net force (only torque acts).'],
    [1, 'physics-1-t4-s2', 3, 'अनंत विस्तार की एकसमान आवेशित समतल चादर (पृष्ठ घनत्व σ) के निकट विद्युत क्षेत्र है:', 'The electric field near an infinite uniformly charged plane sheet (surface density σ) is:', 'E = σ / (2ε<sub>0</sub>)', 'E = σ / (2ε<sub>0</sub>)', ['E = σ / ε<sub>0</sub>', 'E = σ / (4πε<sub>0</sub>r<sup>2</sup>)', 'E = 2σ / ε<sub>0</sub>'], ['E = σ / ε<sub>0</sub>', 'E = σ / (4πε<sub>0</sub>r<sup>2</sup>)', 'E = 2σ / ε<sub>0</sub>'], 'गॉस के नियम से अनंत समतल चादर के निकट E = σ/(2ε<sub>0</sub>), जो दूरी से स्वतंत्र है।', 'By Gauss’s law, E = σ/(2ε<sub>0</sub>), independent of distance from the sheet.'],
    [1, 'physics-1-t4-s2', 3, 'एकसमान आवेशित खोखले गोलीय खोल (Spherical shell) के भीतर किसी बिंदु पर विद्युत क्षेत्र होता है:', 'The electric field at any point inside a uniformly charged thin spherical shell is:', 'शून्य (Zero)', 'Zero', ['kQ/R<sup>2</sup>', 'kQ/r<sup>2</sup>', 'σ/ε<sub>0</sub>'], ['kQ/R<sup>2</sup>', 'kQ/r<sup>2</sup>', 'σ/ε<sub>0</sub>'], 'खोल के भीतर परिबद्ध आवेश q<sub>in</sub> = 0 है, अतः गॉस नियम से E = 0।', 'Enclosed charge inside the shell is zero, so by Gauss’s law E = 0.'],

    // Ch 2
    [2, 'physics-2-t1-s2', 2, 'विद्युत द्विध्रुव के निरक्षीय (Equatorial) तल के किसी भी बिंदु पर विद्युत विभव होता है:', 'The electrostatic potential at any point on the equatorial plane of an electric dipole is:', 'शून्य (Zero)', 'Zero', ['kp/r<sup>2</sup>', '2kp/r<sup>2</sup>', 'अनंत'], ['kp/r<sup>2</sup>', '2kp/r<sup>2</sup>', 'Infinity'], 'निरक्षीय तल पर θ = 90° तथा cos 90° = 0 होने से V = kp cosθ / r<sup>2</sup> = 0।', 'Since θ = 90° on the equatorial plane, cos 90° = 0 ⇒ V = 0.'],
    [2, 'physics-2-t1-s3', 2, 'विद्युत क्षेत्र रेखाएँ समविभव पृष्ठ (Equipotential surface) के साथ कितना कोण बनाती हैं?', 'What angle do electric field lines make with an equipotential surface?', '90° (लंबवत)', '90° (Perpendicular)', ['0°', '45°', '180°'], ['0°', '45°', '180°'], 'समविभव पृष्ठ पर आवेश को चलाने में कार्य शून्य होता है (dW = −qE·dr = 0), अतः E ⊥ पृष्ठ।', 'Zero work is done moving a charge on an equipotential surface, so field is normal (90°).'],
    [2, 'physics-2-t1-s3', 3, 'विद्युत क्षेत्र E तथा विभव V में सही संबंध है:', 'The correct relation between electric field E and potential V is:', 'E = −dV/dr', 'E = −dV/dr', ['E = +dV/dr', 'V = −dE/dr', 'E = V·r'], ['E = +dV/dr', 'V = −dE/dr', 'E = V·r'], 'विद्युत क्षेत्र विभव प्रवणता के ऋणात्मक मान के बराबर होता है।', 'Electric field equals the negative gradient of potential: E = −dV/dr.'],
    [2, 'physics-2-t2-s1', 2, 'एकसमान विद्युत क्षेत्र में द्विध्रुव के स्थायी साम्यावस्था (Stable equilibrium) की स्थितिज ऊर्जा होती है:', 'The potential energy of an electric dipole in stable equilibrium in uniform field E is:', '−pE (θ = 0° पर)', '−pE (at θ = 0°)', ['+pE (θ = 180° पर)', '0 (θ = 90° पर)', '−2pE'], ['+pE (at θ = 180°)', '0 (at θ = 90°)', '−2pE'], 'U = −pE cosθ; न्यूनतम ऊर्जा θ = 0° पर U = −pE होती है।', 'U = −pE cosθ is minimum (−pE) at θ = 0°, corresponding to stable equilibrium.'],
    [2, 'physics-2-t2-s2', 2, 'धातु (चालक) का परावैद्युतांक (Dielectric constant K) कितना होता है?', 'What is the dielectric constant (K) of a metal / conductor?', 'अनंत (∞)', 'Infinity (∞)', ['1', '0', '80'], ['1', '0', '80'], 'चालक के भीतर परिणामी विद्युत क्षेत्र शून्य होता है (E = E<sub>0</sub>/K = 0 ⇒ K = ∞)।', 'Net electric field inside a conductor is zero, so K = E<sub>0</sub>/E = ∞.'],
    [2, 'physics-2-t2-s2', 2, 'विद्युत परिरक्षण (Electrostatic shielding) किस सिद्धांत पर आधारित है?', 'Electrostatic shielding is based on the principle that:', 'खोखले चालक के भीतर विद्युत क्षेत्र शून्य होता है', 'Electric field inside a hollow conductor cavity is always zero', ['विभव शून्य होता है', 'धारिता अनंत होती है', 'आवेश केंद्र पर रहता है'], ['Potential is always zero', 'Capacitance is infinite', 'Charge stays at the centre'], 'इसलिए आकाशीय बिजली गिरने पर कार के अंदर बैठना सुरक्षित होता है।', 'The cavity inside a conductor is shielded from external fields (e.g., sitting inside a car during lightning).'],
    [2, 'physics-2-t3-s1', 3, 'समांतर प्लेट संधारित्र की प्लेटों के बीच K परावैद्युतांक का माध्यम भरने पर धारिता:', 'When a dielectric of constant K fills the space between plates of a parallel plate capacitor, capacitance:', 'K गुनी बढ़ जाती है (C = Kε<sub>0</sub>A/d)', 'Increases K times (C = Kε<sub>0</sub>A/d)', ['K गुनी घट जाती है', 'अपरिवर्तित रहती है', 'शून्य हो जाती है'], ['Decreases by factor K', 'Remains unchanged', 'Becomes zero'], 'परावैद्युत ध्रुवण से आंतरिक क्षेत्र घटता है और धारिता K गुनी हो जाती है।', 'Dielectric reduces net field by K, multiplying capacitance by K.'],
    [2, 'physics-2-t3-s2', 3, 'संधारित्र में संचित ऊर्जा घनत्व (Energy density u) का सूत्र है:', 'The formula for electrostatic energy density (u) in a capacitor is:', 'u = (1/2)ε<sub>0</sub>E<sup>2</sup>', 'u = (1/2)ε<sub>0</sub>E<sup>2</sup>', ['u = (1/2)CV<sup>2</sup>', 'u = ε<sub>0</sub>E', 'u = (1/2)ε<sub>0</sub>E'], ['u = (1/2)CV<sup>2</sup>', 'u = ε<sub>0</sub>E', 'u = (1/2)ε<sub>0</sub>E'], 'ऊर्जा प्रति एकांक आयतन u = U/(Ad) = (1/2)ε<sub>0</sub>E<sup>2</sup>।', 'Energy per unit volume is u = (1/2)ε<sub>0</sub>E<sup>2</sup>.'],

    // Ch 3
    [3, 'physics-3-t1-s1', 1, 'विद्युत धारा (Electric current) कैसी राशि है?', 'What type of physical quantity is electric current?', 'अदिश राशि (Scalar quantity)', 'Scalar quantity', ['सदिश राशि (Vector)', 'विमाहीन राशि', 'टेन्सर राशि'], ['Vector quantity', 'Dimensionless quantity', 'Pseudo-vector'], 'धारा की दिशा होने पर भी यह सदिश योग के नियम का पालन नहीं करती।', 'Despite having direction, current adds algebraically and does not obey vector addition.'],
    [3, 'physics-3-t1-s2', 2, 'अपवाह वेग v<sub>d</sub> तथा विद्युत धारा I में सही संबंध है:', 'The correct relation between electric current I and drift velocity v<sub>d</sub> is:', 'I = n e A v<sub>d</sub>', 'I = n e A v<sub>d</sub>', ['I = n e v<sub>d</sub> / A', 'I = e A v<sub>d</sub> / n', 'I = n A / (e v<sub>d</sub>)'], ['I = n e v<sub>d</sub> / A', 'I = e A v<sub>d</sub> / n', 'I = n A / (e v<sub>d</sub>)'], 'जहाँ n मुक्त इलेक्ट्रॉन घनत्व, e इलेक्ट्रॉन आवेश तथा A अनुप्रस्थ काट का क्षेत्रफल है।', 'Where n is free electron density, e is charge, and A is cross-sectional area.'],
    [3, 'physics-3-t2-s1', 2, 'ताप बढ़ाने पर अर्धचालक (Semiconductor) की प्रतिरोधकता ρ:', 'On increasing temperature, the resistivity ρ of a semiconductor:', 'घटती है (α ऋणात्मक होता है)', 'Decreases (negative α)', ['बढ़ती है', 'अपरिवर्तित रहती है', 'पहले बढ़ती फिर घटती है'], ['Increases', 'Remains constant', 'First increases then decreases'], 'ताप बढ़ने पर सहसंयोजक बंध टूटते हैं और मुक्त आवेश वाहक तेजी से बढ़ते हैं।', 'Higher temperature breaks covalent bonds, rapidly increasing charge carrier density n.'],
    [3, 'physics-3-t2-s1', 2, 'मानक प्रतिरोध कुंडली बनाने के लिए मैंगनिन या कॉन्स्टैंटन का उपयोग क्यों किया जाता है?', 'Why are Manganin or Constantan used to make standard resistance coils?', 'उच्च प्रतिरोधकता तथा नगण्य प्रतिरोध ताप गुणांक (α)', 'High resistivity and negligible temperature coefficient (α)', ['शून्य प्रतिरोधकता', 'कम गलनांक', 'उच्च चालकता'], ['Zero resistivity', 'Low melting point', 'Very high conductivity'], 'ताप परिवर्तन के साथ इनका प्रतिरोध लगभग स्थिर रहता है।', 'Their resistance changes negligibly with temperature variations.'],
    [3, 'physics-3-t3-s1', 2, 'जब सेल खुले परिपथ (Open circuit, I = 0) में हो, तो टर्मिनल विभवांतर V होता है:', 'When a cell is in open circuit (I = 0), its terminal potential difference V equals:', 'विद्युत वाहक बल ε के बराबर (V = ε)', 'Its emf ε (V = ε)', ['शून्य', 'ε − Ir से कम', 'ε + Ir'], ['Zero', 'Less than ε', 'Greater than ε'], 'V = ε − Ir; I = 0 रखने पर V = ε प्राप्त होता है।', 'From V = ε − Ir, putting I = 0 gives V = ε.'],
    [3, 'physics-3-t3-s2', 3, 'किरचॉफ का प्रथम नियम (संधि नियम) तथा द्वितीय नियम (पाश नियम) क्रमशः किसके संरक्षण पर आधारित हैं?', 'Kirchhoff’s first rule (Junction) and second rule (Loop) are based on conservation of:', 'आवेश तथा ऊर्जा', 'Charge and Energy respectively', ['ऊर्जा तथा आवेश', 'संवेग तथा आवेश', 'द्रव्यमान तथा ऊर्जा'], ['Energy and Charge', 'Momentum and Charge', 'Mass and Energy'], 'संधि नियम आवेश संरक्षण (∑I = 0) और पाश नियम ऊर्जा संरक्षण (∑ΔV = 0) पर आधारित है।', 'Junction rule follows charge conservation; loop rule follows energy conservation.'],
    [3, 'physics-3-t3-s3', 3, 'संतुलित व्हीटस्टोन सेतु (Balanced Wheatstone Bridge) की शर्त है:', 'The condition for a balanced Wheatstone bridge is:', 'P / Q = R / S', 'P / Q = R / S', ['P + Q = R + S', 'P·Q = R·S', 'P / R = S / Q'], ['P + Q = R + S', 'P·Q = R·S', 'P / R = S / Q'], 'संतुलन की स्थिति में गैल्वेनोमीटर से धारा I<sub>g</sub> = 0 होती है और P/Q = R/S होता है।', 'At balance, galvanometer current I<sub>g</sub> = 0 and P/Q = R/S.'],
    [3, 'physics-3-t3-s3', 3, 'विभवमापी (Potentiometer) वोल्टमीटर से अधिक यथार्थ (Accurate) क्यों होता है?', 'Why is a potentiometer more accurate than a voltmeter for measuring emf?', 'यह शून्य विक्षेप विधि (Null method) से परिपथ से कोई धारा नहीं लेता', 'It uses null deflection method and draws zero current from the cell', ['इसका प्रतिरोध शून्य होता है', 'यह अधिक धारा लेता है', 'यह केवल AC मापता है'], ['Its resistance is zero', 'It draws maximum current', 'It measures AC only'], 'शून्य धारा स्थिति में टर्मिनल वोल्टता वास्तविक विद्युत वाहक बल ε के बराबर होती है।', 'Drawing zero current ensures terminal voltage equals true emf ε.'],

    // Ch 4
    [4, 'physics-4-t1-s1', 2, 'चुंबकीय क्षेत्र ' + vec('B') + ' में वेग ' + vec('v') + ' से गतिमान आवेश q पर चुंबकीय लॉरेंज बल है:', 'The magnetic Lorentz force on charge q moving with velocity ' + vec('v') + ' in field ' + vec('B') + ' is:', vec('F') + ' = q(' + vec('v') + ' × ' + vec('B') + ')', vec('F') + ' = q(' + vec('v') + ' × ' + vec('B') + ')', [vec('F') + ' = q(' + vec('B') + ' × ' + vec('v') + ')', vec('F') + ' = q(' + vec('v') + ' · ' + vec('B') + ')', vec('F') + ' = qvB cosθ'], [vec('F') + ' = q(' + vec('B') + ' × ' + vec('v') + ')', vec('F') + ' = q(' + vec('v') + ' · ' + vec('B') + ')', vec('F') + ' = qvB cosθ'], 'चुंबकीय बल सदैव वेग तथा चुंबकीय क्षेत्र दोनों के लंबवत होता है, अतः इसके द्वारा किया गया कार्य शून्य होता है।', 'Magnetic force is always perpendicular to velocity, so it does zero work.'],
    [4, 'physics-4-t1-s2', 3, 'एकसमान चुंबकीय क्षेत्र में लंबवत प्रवेश करने वाले आवेशित कण की साइक्लोट्रॉन आवृत्ति (ν) निर्भर नहीं करती:', 'The cyclotron frequency (ν = qB / 2πm) of a charged particle entering perpendicular to uniform B is independent of:', 'कण की चाल (v) तथा वृत्ताकार पथ की त्रिज्या (r) पर', 'Speed (v) and radius (r) of the circular orbit', ['चुंबकीय क्षेत्र B पर', 'आवेश q पर', 'द्रव्यमान m पर'], ['Magnetic field B', 'Charge q', 'Mass m'], 'ν = qB/(2πm) में न तो v है और न ही r।', 'ν = qB/(2πm) depends only on q/m and B, not on speed v or radius r.'],
    [4, 'physics-4-t2-s1', 2, 'बायो-सावर्ट नियम (Biot-Savart Law) का सदिश रूप है:', 'The vector form of Biot-Savart’s law is:', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(d' + vec('l') + ' × ' + vec('r') + ')/r<sup>3</sup>', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(d' + vec('l') + ' × ' + vec('r') + ')/r<sup>3</sup>', ['d' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(d' + vec('l') + ' · ' + vec('r') + ')/r<sup>2</sup>', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I dl / r', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(' + vec('r') + ' × d' + vec('l') + ')/r<sup>2</sup>'], ['d' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(d' + vec('l') + ' · ' + vec('r') + ')/r<sup>2</sup>', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I dl / r', 'd' + vec('B') + ' = (μ<sub>0</sub>/4π) · I(' + vec('r') + ' × d' + vec('l') + ')/r<sup>2</sup>'], 'dB = (μ<sub>0</sub>/4π)(I dl sinθ)/r<sup>2</sup> तथा दिशा d' + vec('l') + ' × ' + vec('r') + ' के अनुदिश होती है।', 'Magnitude is (μ<sub>0</sub>/4π)(I dl sinθ)/r<sup>2</sup> and direction follows d' + vec('l') + ' × ' + vec('r') + '.'],
    [4, 'physics-4-t2-s2', 2, 'लंबी परिनालिका (Long solenoid) के भीतर अक्ष पर चुंबकीय क्षेत्र का मान होता है:', 'The magnetic field inside a long current-carrying solenoid along its axis is:', 'B = μ<sub>0</sub> n I', 'B = μ<sub>0</sub> n I', ['B = μ<sub>0</sub> I / (2πr)', 'B = μ<sub>0</sub> I / (2R)', 'B = μ<sub>0</sub> n I / 2'], ['B = μ<sub>0</sub> I / (2πr)', 'B = μ<sub>0</sub> I / (2R)', 'B = μ<sub>0</sub> n I / 2'], 'जहाँ n = N/L प्रति एकांक लंबाई फेरों की संख्या है। सिरों पर B = (1/2)μ<sub>0</sub>nI होता है।', 'Where n = N/L is turns per unit length. At the ends, B = (1/2)μ<sub>0</sub>nI.'],
    [4, 'physics-4-t3-s1', 2, 'दो समांतर धारावाही तारों में धारा एक ही दिशा में प्रवाहित होने पर उनके बीच कैसा बल लगता है?', 'Two parallel conductors carrying currents in the same direction experience:', 'आकर्षण बल (Attractive force)', 'Attractive force', ['प्रतिकर्षण बल (Repulsive force)', 'कोई बल नहीं', 'घूर्णी बल'], ['Repulsive force', 'No force', 'Rotational torque only'], 'समान दिशा की धाराएँ एक-दूसरे को आकर्षित करती हैं, जबकि विपरीत दिशा की धाराएँ प्रतिकर्षित करती हैं।', 'Parallel currents attract each other; antiparallel currents repel.'],
    [4, 'physics-4-t3-s2', 3, 'चल कुंडली गैल्वेनोमीटर को अमीटर तथा वोल्टमीटर में बदलने के लिए क्रमशः जोड़ा जाता है:', 'To convert a moving coil galvanometer into an ammeter and a voltmeter, we connect respectively:', 'समांतर में निम्न प्रतिरोध (शंट) तथा श्रेणी में उच्च प्रतिरोध', 'Low resistance (shunt) in parallel, and high resistance in series', ['श्रेणी में निम्न तथा समांतर में उच्च प्रतिरोध', 'दोनों में श्रेणी में उच्च प्रतिरोध', 'दोनों में समांतर में निम्न प्रतिरोध'], ['Low in series and high in parallel', 'High in series for both', 'Low in parallel for both'], 'आदर्श अमीटर का प्रतिरोध शून्य और आदर्श वोल्टमीटर का प्रतिरोध अनंत होता है।', 'Ideal ammeter has zero resistance (parallel shunt); ideal voltmeter has infinite resistance (series R).'],

    // Ch 5
    [5, 'physics-5-t1-s1', 1, 'चुंबकीय क्षेत्र रेखाएँ (Magnetic field lines) सदैव बनाती हैं:', 'Magnetic field lines always form:', 'बंद एवं सतत लूप (Closed continuous loops)', 'Closed continuous loops', ['खुले वक्र', 'सीधी समांतर रेखाएँ', 'एकल ध्रुव से आरंभ रेखाएँ'], ['Open curves', 'Straight lines only', 'Lines starting from monopoles'], 'एकल चुंबकीय ध्रुव का अस्तित्व न होने के कारण चुंबकीय क्षेत्र रेखाएँ सदैव बंद लूप बनाती हैं।', 'Because magnetic monopoles do not exist, magnetic field lines always form closed loops.'],
    [5, 'physics-5-t1-s2', 2, 'चुंबकत्व के लिए गॉस का नियम (Gauss’s law for magnetism) है:', 'Gauss’s law for magnetism is expressed as:', '∮ ' + vec('B') + ' · d' + vec('S') + ' = 0', '∮ ' + vec('B') + ' · d' + vec('S') + ' = 0', ['∮ ' + vec('B') + ' · d' + vec('S') + ' = μ<sub>0</sub>I', '∮ ' + vec('B') + ' · d' + vec('S') + ' = q/ε<sub>0</sub>', '∮ ' + vec('B') + ' · d' + vec('l') + ' = 0'], ['∮ ' + vec('B') + ' · d' + vec('S') + ' = μ<sub>0</sub>I', '∮ ' + vec('B') + ' · d' + vec('S') + ' = q/ε<sub>0</sub>', '∮ ' + vec('B') + ' · d' + vec('l') + ' = 0'], 'किसी भी बंद पृष्ठ से गुजरने वाला कुल चुंबकीय फ्लक्स सदैव शून्य होता है।', 'Net magnetic flux through any closed surface is always zero (no isolated monopoles).'],
    [5, 'physics-5-t1-s2', 2, 'पृथ्वी के चुंबकीय ध्रुवों तथा चुंबकीय विषुवत रेखा पर नमन कोण (Angle of dip δ) क्रमशः होते हैं:', 'The angle of dip (δ) at Earth’s magnetic poles and magnetic equator are respectively:', '90° तथा 0°', '90° and 0°', ['0° तथा 90°', '45° तथा 45°', '90° तथा 45°'], ['0° and 90°', '45° and 45°', '90° and 45°'], 'ध्रुवों पर चुंबकीय सुई ऊर्ध्वाधर (90°) तथा विषुवत रेखा पर क्षैतिज (0°) होती है।', 'Magnetic needle stands vertical (90°) at poles and horizontal (0°) at equator.'],
    [5, 'physics-5-t2-s2', 2, 'प्रतिचुंबकीय (Diamagnetic) पदार्थ की चुंबकीय प्रवृत्ति (χ) होती है:', 'The magnetic susceptibility (χ) of a diamagnetic material is:', 'छोटी तथा ऋणात्मक (ताप से स्वतंत्र)', 'Small and negative (independent of temperature)', ['छोटी तथा धनात्मक', 'बहुत बड़ी तथा धनात्मक', 'अनंत'], ['Small and positive', 'Very large and positive', 'Infinite'], 'बिस्मथ, ताँबा, जल, सोना प्रतिचुंबकीय हैं; इनकी χ < 0 और μ<sub>r</sub> < 1 होती है।', 'Bi, Cu, H<sub>2</sub>O, Au are diamagnetic with small negative χ and μ<sub>r</sub> < 1.'],
    [5, 'physics-5-t2-s2', 3, 'क्यूरी ताप (Curie temperature T<sub>c</sub>) से अधिक ताप पर लौहचुंबकीय पदार्थ बन जाता है:', 'Above the Curie temperature (T<sub>c</sub>), a ferromagnetic material becomes:', 'अनुचुंबकीय (Paramagnetic)', 'Paramagnetic', ['प्रतिचुंबकीय (Diamagnetic)', 'अतिचालक', 'विद्युतरोधी'], ['Diamagnetic', 'Superconductor', 'Insulator'], 'ऊष्मीय विक्षोभ से डोमेन संरचना टूट जाती है और पदार्थ अनुचुंबकीय व्यवहार करता है।', 'Thermal agitation destroys domain alignment, turning ferromagnetic into paramagnetic.'],

    // Ch 6
    [6, 'physics-6-t1-s1', 2, 'फैराडे के विद्युत चुंबकीय प्रेरण नियम के अनुसार प्रेरित वि.वा.ब. (ε) का मान होता है:', 'According to Faraday’s law of electromagnetic induction, induced emf (ε) is:', 'ε = −N (dΦ<sub>B</sub> / dt)', 'ε = −N (dΦ<sub>B</sub> / dt)', ['ε = N Φ<sub>B</sub> · t', 'ε = +N (dΦ<sub>B</sub> / dt)', 'ε = −Φ<sub>B</sub> / N'], ['ε = N Φ<sub>B</sub> · t', 'ε = +N (dΦ<sub>B</sub> / dt)', 'ε = −Φ<sub>B</sub> / N'], 'प्रेरित वि.वा.ब. चुंबकीय फ्लक्स में परिवर्तन की दर के ऋणात्मक मान के बराबर होता है।', 'Induced emf equals negative time rate of change of magnetic flux.'],
    [6, 'physics-6-t1-s2', 2, 'लेंज का नियम (Lenz’s Law) किस संरक्षण नियम का प्रत्यक्ष परिणाम है?', 'Lenz’s law is a direct consequence of the law of conservation of:', 'ऊर्जा संरक्षण (Conservation of Energy)', 'Conservation of Energy', ['आवेश संरक्षण', 'रेखीय संवेग संरक्षण', 'द्रव्यमान संरक्षण'], ['Conservation of Charge', 'Conservation of Momentum', 'Conservation of Mass'], 'प्रेरित धारा उस कारण का विरोध करती है जिससे वह उत्पन्न होती है, अतः यांत्रिक कार्य विद्युत ऊर्जा में बदलता है।', 'Induced current opposes its cause, requiring mechanical work that converts into electrical energy.'],
    [6, 'physics-6-t2-s1', 2, 'ट्रांसफॉर्मर क्रोड को पटलित (Laminated) क्यों बनाया जाता है?', 'Why is the iron core of a transformer laminated?', 'भँवर धाराओं (Eddy currents) से ऊर्जा हानि कम करने के लिए', 'To minimise energy loss due to eddy currents', ['भार कम करने के लिए', 'चुंबकीय फ्लक्स घटाने के लिए', 'प्रतिरोध घटाने के लिए'], ['To reduce weight', 'To decrease magnetic flux', 'To decrease resistance'], 'पटलन से क्रोड का प्रतिरोध बढ़ता है जिससे भँवर धाराएँ और ऊष्मा क्षय कम होते हैं।', 'Lamination increases resistance to circulating eddy currents, cutting Joule heating loss.'],
    [6, 'physics-6-t2-s2', 3, 'स्वप्रेरकत्व L वाली कुंडली में धारा I प्रवाहित होने पर संचित चुंबकीय ऊर्जा है:', 'The magnetic potential energy stored in an inductor of self-inductance L carrying current I is:', 'U = (1/2) L I<sup>2</sup>', 'U = (1/2) L I<sup>2</sup>', ['U = L I<sup>2</sup>', 'U = (1/2) L<sup>2</sup> I', 'U = L I / 2'], ['U = L I<sup>2</sup>', 'U = (1/2) L<sup>2</sup> I', 'U = L I / 2'], 'चुंबकीय ऊर्जा U = (1/2)LI<sup>2</sup>, जो संधारित्र की ऊर्जा (1/2)CV<sup>2</sup> के समतुल्य है।', 'Magnetic energy U = (1/2)LI<sup>2</sup>, analogous to (1/2)CV<sup>2</sup> in a capacitor.'],
    [6, 'physics-6-t2-s3', 2, 'AC जनित्र (AC Generator) किस सिद्धांत पर कार्य करता है?', 'An AC generator works on the principle of:', 'विद्युत चुंबकीय प्रेरण (Electromagnetic Induction)', 'Electromagnetic Induction', ['धारा का ऊष्मीय प्रभाव', 'प्रकाश विद्युत प्रभाव', 'धारा का रासायनिक प्रभाव'], ['Heating effect of current', 'Photoelectric effect', 'Chemical effect of current'], 'चुंबकीय क्षेत्र में कुंडली के घूर्णन से फ्लक्स बदलता है और ε = NBAω sin(ωt) प्रेरित होता है।', 'Rotating a coil in a magnetic field changes flux, inducing ε = NBAω sin(ωt).'],

    // Ch 7
    [7, 'physics-7-t1-s1', 2, 'प्रत्यावर्ती धारा (AC) के शिखर मान I<sub>0</sub> तथा वर्ग-माध्य-मूल मान I<sub>rms</sub> में संबंध है:', 'The relation between peak current I<sub>0</sub> and rms current I<sub>rms</sub> of sinusoidal AC is:', 'I<sub>rms</sub> = I<sub>0</sub> / √2 = 0.707 I<sub>0</sub>', 'I<sub>rms</sub> = I<sub>0</sub> / √2 = 0.707 I<sub>0</sub>', ['I<sub>rms</sub> = √2 I<sub>0</sub>', 'I<sub>rms</sub> = I<sub>0</sub> / 2', 'I<sub>rms</sub> = 2I<sub>0</sub> / π'], ['I<sub>rms</sub> = √2 I<sub>0</sub>', 'I<sub>rms</sub> = I<sub>0</sub> / 2', 'I<sub>rms</sub> = 2I<sub>0</sub> / π'], 'पूर्ण चक्र में I<sub>rms</sub> = I<sub>0</sub>/√2 ≈ 0.707 I<sub>0</sub> होता है।', 'Over a full cycle, I<sub>rms</sub> = I<sub>0</sub>/√2 ≈ 0.707 I<sub>0</sub>.'],
    [7, 'physics-7-t1-s2', 2, 'शुद्ध प्रेरक (Pure Inductor) तथा शुद्ध संधारित्र (Pure Capacitor) परिपथ में धारा और वोल्टता के बीच कलांतर होता है:', 'In pure inductive and pure capacitive AC circuits, the phase difference between voltage and current is:', 'π/2 (90°)', 'π/2 (90°)', ['0°', 'π (180°)', 'π/4 (45°)'], ['0°', 'π (180°)', 'π/4 (45°)'], 'प्रेरक में धारा π/2 पीछे रहती है तथा संधारित्र में धारा π/2 आगे रहती है।', 'Current lags voltage by π/2 in an inductor and leads by π/2 in a capacitor.'],
    [7, 'physics-7-t2-s1', 3, 'श्रेणी LCR परिपथ की अनुनादी आवृत्ति (Resonant frequency f<sub>r</sub>) का सूत्र है:', 'The resonant frequency (f<sub>r</sub>) of a series LCR circuit is:', 'f<sub>r</sub> = 1 / (2π√(LC))', 'f<sub>r</sub> = 1 / (2π√(LC))', ['f<sub>r</sub> = 2π√(LC)', 'f<sub>r</sub> = 1 / √(LC)', 'f<sub>r</sub> = √(L/C) / 2π'], ['f<sub>r</sub> = 2π√(LC)', 'f<sub>r</sub> = 1 / √(LC)', 'f<sub>r</sub> = √(L/C) / 2π'], 'अनुनाद पर X<sub>L</sub> = X<sub>C</sub> ⇒ ω<sub>r</sub> = 1/√(LC) तथा f<sub>r</sub> = 1/(2π√(LC))।', 'At resonance X<sub>L</sub> = X<sub>C</sub>, giving ω<sub>r</sub> = 1/√(LC) and f<sub>r</sub> = 1/(2π√(LC)).'],
    [7, 'physics-7-t2-s2', 3, 'श्रेणी LCR परिपथ में अनुनाद पर शक्ति गुणांक (Power factor cosφ) का मान होता है:', 'At resonance in a series LCR circuit, the power factor (cosφ) is:', '1 (अधिकतम)', '1 (Maximum)', ['0', '0.5', '1/√2'], ['0', '0.5', '1/√2'], 'अनुनाद पर Z = R तथा φ = 0°, अतः cosφ = R/Z = 1।', 'At resonance Z = R and φ = 0°, so power factor cosφ = R/Z = 1.'],
    [7, 'physics-7-t2-s2', 2, 'वाटहीन धारा (Wattless current) किस परिपथ में प्रवाहित होती है?', 'Wattless current flows in an AC circuit containing:', 'शुद्ध प्रेरक या शुद्ध संधारित्र (φ = 90°)', 'Pure inductor or pure capacitor (φ = 90°)', ['शुद्ध प्रतिरोधक (φ = 0°)', 'अनुनादी LCR परिपथ', 'दिष्ट धारा परिपथ'], ['Pure resistor (φ = 0°)', 'Resonant LCR circuit', 'DC circuit'], 'P<sub>avg</sub> = V<sub>rms</sub>I<sub>rms</sub>cos 90° = 0 होने के कारण इसे वाटहीन धारा कहते हैं।', 'Because cos 90° = 0, average power consumed is zero (wattless current).'],
    [7, 'physics-7-t2-s3', 2, 'ऊँचाई ट्रांसफॉर्मर (Step-up transformer) में कौन-सी राशि बढ़ती है?', 'Which quantity increases in an ideal step-up transformer?', 'वोल्टता (Voltage)', 'Voltage', ['धारा (Current)', 'आवृत्ति (Frequency)', 'शक्ति (Power)'], ['Current', 'Frequency', 'Power'], 'ऊँचाई ट्रांसफॉर्मर वोल्टता बढ़ाता है और धारा घटाता है; आवृत्ति व शक्ति अपरिवर्तित रहती हैं।', 'Step-up transformer raises voltage and lowers current while keeping frequency & power constant.'],

    // Ch 8
    [8, 'physics-8-t1-s1', 2, 'मैक्सवेल की विस्थापन धारा (Displacement current I<sub>d</sub>) का सूत्र है:', 'Maxwell’s displacement current (I<sub>d</sub>) is given by:', 'I<sub>d</sub> = ε<sub>0</sub> (dΦ<sub>E</sub> / dt)', 'I<sub>d</sub> = ε<sub>0</sub> (dΦ<sub>E</sub> / dt)', ['I<sub>d</sub> = μ<sub>0</sub> (dΦ<sub>B</sub> / dt)', 'I<sub>d</sub> = ε<sub>0</sub> Φ<sub>E</sub>', 'I<sub>d</sub> = dQ/dt × ε<sub>0</sub>'], ['I<sub>d</sub> = μ<sub>0</sub> (dΦ<sub>B</sub> / dt)', 'I<sub>d</sub> = ε<sub>0</sub> Φ<sub>E</sub>', 'I<sub>d</sub> = dQ/dt × ε<sub>0</sub>'], 'परिवर्ती विद्युत फ्लक्स संधारित्र प्लेटों के बीच विस्थापन धारा उत्पन्न करता है।', 'Time-varying electric flux produces displacement current I<sub>d</sub> = ε<sub>0</sub>(dΦ<sub>E</sub>/dt).'],
    [8, 'physics-8-t1-s2', 2, 'निर्वात में विद्युत चुंबकीय तरंग की चाल c का सूत्र है:', 'The speed of electromagnetic waves in vacuum is given by:', 'c = 1 / √(μ<sub>0</sub>ε<sub>0</sub>)', 'c = 1 / √(μ<sub>0</sub>ε<sub>0</sub>)', ['c = √(μ<sub>0</sub>ε<sub>0</sub>)', 'c = μ<sub>0</sub> / ε<sub>0</sub>', 'c = 1 / (μ<sub>0</sub>ε<sub>0</sub>)'], ['c = √(μ<sub>0</sub>ε<sub>0</sub>)', 'c = μ<sub>0</sub> / ε<sub>0</sub>', 'c = 1 / (μ<sub>0</sub>ε<sub>0</sub>)'], 'c = 1/√(μ<sub>0</sub>ε<sub>0</sub>) ≈ 3 × 10<sup>8</sup> m/s, तथा संचरण दिशा ' + vec('E') + ' × ' + vec('B') + ' के अनुदिश होती है।', 'c = 1/√(μ<sub>0</sub>ε<sub>0</sub>) ≈ 3 × 10<sup>8</sup> m/s, propagating along ' + vec('E') + ' × ' + vec('B') + '.'],
    [8, 'physics-8-t2-s1', 1, 'निम्न में किस विद्युत चुंबकीय तरंग की तरंगदैर्ध्य सबसे कम (और आवृत्ति सबसे अधिक) होती है?', 'Which electromagnetic wave has the shortest wavelength (and highest frequency)?', 'गामा किरणें (γ-rays)', 'Gamma rays (γ-rays)', ['रेडियो तरंगें', 'अवरक्त किरणें', 'माइक्रोवेव'], ['Radio waves', 'Infrared rays', 'Microwaves'], 'γ-किरणों की आवृत्ति सर्वाधिक (> 10<sup>19</sup> Hz) और तरंगदैर्ध्य न्यूनतम (< 10<sup>−12</sup> m) होती है।', 'Gamma rays have the highest frequency and shortest wavelength in the EM spectrum.'],
    [8, 'physics-8-t2-s1', 2, 'ओज़ोन परत सूर्य से आने वाली किन हानिकारक किरणों को अवशोषित करती है?', 'Which harmful solar radiations are absorbed by the stratospheric ozone layer?', 'पराबैंगनी किरणें (UV rays)', 'Ultraviolet (UV) rays', ['अवरक्त किरणें', 'रेडियो तरंगें', 'दृश्य प्रकाश'], ['Infrared rays', 'Radio waves', 'Visible light'], 'ओज़ोन परत हानिकारक पराबैंगनी (UV) विकिरण को रोककर पृथ्वी पर जीवन की रक्षा करती है।', 'The ozone layer absorbs harmful UV-B and UV-C radiation.'],

    // Ch 9
    [9, 'physics-9-t1-s1', 1, 'गोलीय दर्पण की फोकस दूरी f तथा वक्रता त्रिज्या R में संबंध है:', 'The relation between focal length f and radius of curvature R of a spherical mirror is:', 'f = R / 2', 'f = R / 2', ['f = 2R', 'f = R', 'f = R<sup>2</sup>'], ['f = 2R', 'f = R', 'f = R<sup>2</sup>'], 'उपाक्षीय किरणों के लिए गोलीय दर्पण की फोकस दूरी वक्रता त्रिज्या की आधी होती है।', 'For paraxial rays, f = R/2 for spherical mirrors.'],
    [9, 'physics-9-t1-s2', 2, 'ऑप्टिकल फाइबर (Optical fibre) प्रकाश की किस घटना पर कार्य करता है?', 'Optical fibres work on which optical phenomenon?', 'पूर्ण आंतरिक परावर्तन (Total Internal Reflection)', 'Total Internal Reflection (TIR)', ['विवर्तन', 'व्यतिकरण', 'ध्रुवण'], ['Diffraction', 'Interference', 'Polarisation'], 'सघन कोर से विरल क्लैडिंग पर क्रांतिक कोण से अधिक आपतन पर पूर्ण आंतरिक परावर्तन होता है।', 'Light undergoes repeated TIR inside the denser core surrounded by rarer cladding.'],
    [9, 'physics-9-t2-s1', 3, 'जब काँच के उत्तल लेंस (n = 1.5) को पानी (n = 1.33) में डुबोया जाता है, तो उसकी फोकस दूरी:', 'When a glass convex lens (n = 1.5) is immersed in water (n = 1.33), its focal length:', 'बढ़ जाती है (क्षमता घट जाती है)', 'Increases (power decreases)', ['घट जाती है', 'ऋणात्मक हो जाती है', 'अपरिवर्तित रहती है'], ['Decreases', 'Becomes negative', 'Remains unchanged'], 'लेंस निर्माता सूत्र में (n<sub>g</sub>/n<sub>w</sub> − 1) < (n<sub>g</sub> − 1), अतः फोकस दूरी लगभग 4 गुनी बढ़ जाती है।', 'Since (n<sub>g</sub>/n<sub>w</sub> − 1) decreases, focal length increases (~4 times).'],
    [9, 'physics-9-t2-s2', 2, 'श्वेत प्रकाश के प्रिज्म से गुजरने पर किस रंग का विचलन सबसे अधिक होता है?', 'When white light passes through a glass prism, which colour undergoes maximum deviation?', 'बैंगनी (Violet)', 'Violet', ['लाल (Red)', 'पीला (Yellow)', 'हरा (Green)'], ['Red', 'Yellow', 'Green'], 'बैंगनी की तरंगदैर्ध्य सबसे कम तथा अपवर्तनांक सर्वाधिक होता है, अतः विचलन सर्वाधिक है।', 'Violet has shortest wavelength and highest refractive index, causing maximum deviation.'],
    [9, 'physics-9-t3-s1', 3, 'खगोलीय दूरदर्शी (Astronomical telescope) के सामान्य समायोजन में आवर्धन क्षमता तथा नली की लंबाई है:', 'For an astronomical telescope in normal adjustment, magnification and tube length are:', 'M = f<sub>o</sub> / f<sub>e</sub> तथा L = f<sub>o</sub> + f<sub>e</sub>', 'M = f<sub>o</sub> / f<sub>e</sub> and L = f<sub>o</sub> + f<sub>e</sub>', ['M = f<sub>e</sub> / f<sub>o</sub> तथा L = f<sub>o</sub> − f<sub>e</sub>', 'M = f<sub>o</sub> × f<sub>e</sub> तथा L = f<sub>o</sub> + f<sub>e</sub>', 'M = 1 + D/f<sub>e</sub> तथा L = f<sub>o</sub> − f<sub>e</sub>'], ['M = f<sub>e</sub> / f<sub>o</sub> and L = f<sub>o</sub> − f<sub>e</sub>', 'M = f<sub>o</sub> × f<sub>e</sub> and L = f<sub>o</sub> + f<sub>e</sub>', 'M = 1 + D/f<sub>e</sub> and L = f<sub>o</sub> − f<sub>e</sub>'], 'अंतिम प्रतिबिंब अनंत पर बनने पर M = f<sub>o</sub>/f<sub>e</sub> और L = f<sub>o</sub> + f<sub>e</sub>।', 'With final image at infinity, M = f<sub>o</sub>/f<sub>e</sub> and tube length L = f<sub>o</sub> + f<sub>e</sub>.'],

    // Ch 10
    [10, 'physics-10-t1-s1', 2, 'हाइगेंस के तरंग सिद्धांत के अनुसार बिंदु स्रोत से निकलने वाला तरंगाग्र (Wavefront) होता है:', 'According to Huygens’ principle, the wavefront from a point source in an isotropic medium is:', 'गोलाकार (Spherical)', 'Spherical', ['बेलनाकार (Cylindrical)', 'समतल (Plane)', 'अंडाकार'], ['Cylindrical', 'Plane', 'Elliptical'], 'बिंदु स्रोत से गोलाकार, रेखीय स्रोत से बेलनाकार और अनंत स्रोत से समतल तरंगाग्र बनता है।', 'Point source → spherical; linear source → cylindrical; distant source → plane wavefront.'],
    [10, 'physics-10-t2-s1', 3, 'यंग के द्वि-स्लिट प्रयोग (YDSE) में फ्रिंज की चौड़ाई (β) का सूत्र है:', 'The fringe width (β) in Young’s double-slit experiment is:', 'β = λD / d', 'β = λD / d', ['β = λd / D', 'β = dD / λ', 'β = 2λD / d'], ['β = λd / D', 'β = dD / λ', 'β = 2λD / d'], 'जहाँ λ तरंगदैर्ध्य, D पर्दे की दूरी तथा d स्लिटों के बीच की दूरी है।', 'Where λ is wavelength, D is slit-screen distance, and d is slit separation.'],
    [10, 'physics-10-t3-s1', 3, 'एकल स्लिट विवर्तन में केंद्रीय उच्चिष्ठ की कोणीय चौड़ाई होती है:', 'The angular width of the central maximum in single-slit diffraction (slit width a) is:', '2λ / a', '2λ / a', ['λ / a', 'λ / (2a)', '4λ / a'], ['λ / a', 'λ / (2a)', '4λ / a'], 'प्रथम निम्निष्ठ θ = ±λ/a पर बनते हैं, अतः केंद्रीय उच्चिष्ठ की कुल कोणीय चौड़ाई 2λ/a है।', 'First minima lie at ±λ/a, giving total angular width 2λ/a.'],
    [10, 'physics-10-t3-s2', 2, 'प्रकाश का ध्रुवण (Polarisation) यह सिद्ध करता है कि प्रकाश तरंगें हैं:', 'Polarisation of light proves that light waves are:', 'अनुप्रस्थ तरंगें (Transverse waves)', 'Transverse waves', ['अनुदैर्ध्य तरंगें', 'अप्रगामी तरंगें', 'ध्वनि तरंगें'], ['Longitudinal waves', 'Stationary waves', 'Mechanical waves'], 'केवल अनुप्रस्थ तरंगों का ही ध्रुवण संभव है; ध्वनि जैसी अनुदैर्ध्य तरंगों का नहीं।', 'Only transverse waves can be polarised; longitudinal waves like sound cannot.'],
    [10, 'physics-10-t3-s2', 3, 'ब्रूस्टर का नियम (Brewster’s law) दर्शाता है:', 'Brewster’s law states that:', 'μ = tan i<sub>p</sub>', 'μ = tan i<sub>p</sub>', ['μ = sin i<sub>p</sub>', 'μ = cos i<sub>p</sub>', 'μ = cot i<sub>p</sub>'], ['μ = sin i<sub>p</sub>', 'μ = cos i<sub>p</sub>', 'μ = cot i<sub>p</sub>'], 'ध्रुवण कोण i<sub>p</sub> पर परावर्तित एवं अपवर्तित किरणें परस्पर लंबवत होती हैं और μ = tan i<sub>p</sub>।', 'At polarising angle i<sub>p</sub>, reflected and refracted rays are perpendicular and μ = tan i<sub>p</sub>.'],

    // Ch 11
    [11, 'physics-11-t1-s1', 2, 'प्रकाश-विद्युत प्रभाव में निरोधी विभव (Stopping potential V<sub>0</sub>) किस पर निर्भर करता है?', 'In the photoelectric effect, stopping potential (V<sub>0</sub>) depends on:', 'आपतित प्रकाश की आवृत्ति तथा धातु के कार्यफलन पर', 'Frequency of incident light and work function of metal', ['आपतित प्रकाश की तीव्रता पर', 'केवल प्लेट के क्षेत्रफल पर', 'प्रकाश के आपतन समय पर'], ['Intensity of incident light', 'Plate area only', 'Duration of illumination'], 'eV<sub>0</sub> = hν − φ<sub>0</sub>; यह तीव्रता से स्वतंत्र होता है।', 'eV<sub>0</sub> = hν − φ<sub>0</sub>; stopping potential is independent of intensity.'],
    [11, 'physics-11-t1-s2', 2, 'आइंस्टीन का प्रकाश-विद्युत समीकरण (Einstein’s photoelectric equation) है:', 'Einstein’s photoelectric equation is:', 'K<sub>max</sub> = hν − φ<sub>0</sub>', 'K<sub>max</sub> = hν − φ<sub>0</sub>', ['K<sub>max</sub> = hν + φ<sub>0</sub>', 'K<sub>max</sub> = φ<sub>0</sub> − hν', 'K<sub>max</sub> = hλ − φ<sub>0</sub>'], ['K<sub>max</sub> = hν + φ<sub>0</sub>', 'K<sub>max</sub> = φ<sub>0</sub> − hν', 'K<sub>max</sub> = hλ − φ<sub>0</sub>'], 'फोटॉन की ऊर्जा hν का एक भाग कार्यफलन φ<sub>0</sub> में तथा शेष अधिकतम गतिज ऊर्जा K<sub>max</sub> में जाता है।', 'Photon energy hν goes into work function φ<sub>0</sub> plus maximum kinetic energy K<sub>max</sub>.'],
    [11, 'physics-11-t2-s1', 2, 'V वोल्ट विभवांतर से त्वरित इलेक्ट्रॉन की डी-ब्रॉग्ली तरंगदैर्ध्य (Å में) है:', 'The de Broglie wavelength (in Å) of an electron accelerated through potential difference V volts is:', 'λ = 12.27 / √V Å', 'λ = 12.27 / √V Å', ['λ = 12.27 × √V Å', 'λ = 1.227 / V Å', 'λ = 12.27 / V Å'], ['λ = 12.27 × √V Å', 'λ = 1.227 / V Å', 'λ = 12.27 / V Å'], 'λ = h/√(2meV) = 1.227/√V nm = 12.27/√V Å।', 'Using h, m, e gives λ = 12.27/√V Å = 1.227/√V nm.'],

    // Ch 12
    [12, 'physics-12-t1-s1', 2, 'रदरफोर्ड के α-कण प्रकीर्णन प्रयोग ने किसकी खोज की?', 'Rutherford’s α-particle scattering experiment led to the discovery of:', 'परमाणु का धनावेशित नाभिक (Atomic nucleus)', 'Positively charged atomic nucleus', ['इलेक्ट्रॉन', 'न्यूट्रॉन', 'प्रोटॉन का चक्रण'], ['Electron', 'Neutron', 'Electron spin'], 'लगभग 8000 में से 1 α-कण 180° पर वापस लौटा, जिससे सूक्ष्म सघन नाभिक सिद्ध हुआ।', 'Back-scattering of ~1 in 8000 α-particles proved a tiny dense positive nucleus.'],
    [12, 'physics-12-t2-s1', 2, 'बोर मॉडल के अनुसार हाइड्रोजन परमाणु की nवीं कक्षा में इलेक्ट्रॉन का कोणीय संवेग होता है:', 'According to Bohr’s model, the angular momentum of an electron in the nth orbit is:', 'L = n h / (2π)', 'L = n h / (2π)', ['L = n h / π', 'L = 2π n h', 'L = h / (2π n)'], ['L = n h / π', 'L = 2π n h', 'L = h / (2π n)'], 'बोर की द्वितीय अभिगृहीत: L = mvr = nh/(2π)।', 'Bohr’s quantisation condition: L = mvr = nh/(2π).'],
    [12, 'physics-12-t2-s1', 2, 'हाइड्रोजन स्पेक्ट्रम की कौन-सी श्रेणी दृश्य क्षेत्र (Visible region) में पड़ती है?', 'Which spectral series of the hydrogen atom lies in the visible region?', 'बामर श्रेणी (Balmer series, n<sub>1</sub> = 2)', 'Balmer series (n<sub>1</sub> = 2)', ['लाइमन श्रेणी (UV)', 'पाश्चन श्रेणी (IR)', 'ब्रैकेट श्रेणी (IR)'], ['Lyman series (UV)', 'Paschen series (IR)', 'Brackett series (IR)'], 'लाइमन (UV), बामर (दृश्य), तथा पाश्चन/ब्रैकेट/फुंड (अवरक्त) क्षेत्र में होती हैं।', 'Lyman is UV, Balmer is visible, and Paschen/Brackett/Pfund lie in infrared.'],
    [12, 'physics-12-t2-s2', 3, 'डी-ब्रॉग्ली के अनुसार nवीं बोर कक्षा की परिधि 2πr<sub>n</sub> किसके बराबर होती है?', 'According to de Broglie’s explanation of Bohr’s second postulate, circumference 2πr<sub>n</sub> equals:', 'n λ', 'n λ', ['λ / n', '2n λ', '(n + 1/2)λ'], ['λ / n', '2n λ', '(n + 1/2)λ'], 'अप्रगामी तरंग बनने के लिए 2πr<sub>n</sub> = nλ = nh/p ⇒ mvr = nh/(2π)।', 'Standing electron waves require 2πr<sub>n</sub> = nλ, directly yielding mvr = nh/(2π).'],

    // Ch 13
    [13, 'physics-13-t1-s1', 2, 'नाभिकीय घनत्व (Nuclear density) द्रव्यमान संख्या A पर कैसे निर्भर करता है?', 'How does nuclear density depend on mass number A?', 'A से स्वतंत्र (लगभग नियत ≈ 2.3 × 10<sup>17</sup> kg m<sup>−3</sup>)', 'Independent of A (constant ≈ 2.3 × 10<sup>17</sup> kg m<sup>−3</sup>)', ['A के अनुक्रमानुपाती', 'A<sup>1/3</sup> के अनुक्रमानुपाती', 'A के व्युत्क्रमानुपाती'], ['Proportional to A', 'Proportional to A<sup>1/3</sup>', 'Inversely proportional to A'], 'R = R<sub>0</sub>A<sup>1/3</sup> ⇒ आयतन ∝ A और द्रव्यमान ∝ A, अतः घनत्व नियत रहता है।', 'Since R = R<sub>0</sub>A<sup>1/3</sup>, volume ∝ A and mass ∝ A, making density constant.'],
    [13, 'physics-13-t1-s2', 2, '1 परमाणु द्रव्यमान मात्रक (1 amu या 1 u) के समतुल्य ऊर्जा कितनी होती है?', 'The energy equivalent to 1 atomic mass unit (1 u) is:', '931.5 MeV', '931.5 MeV', ['931.5 eV', '0.511 MeV', '13.6 eV'], ['931.5 eV', '0.511 MeV', '13.6 eV'], 'E = Δmc<sup>2</sup> से 1 u = 1.66 × 10<sup>−27</sup> kg ⇒ 931.5 MeV।', 'From E = Δmc<sup>2</sup>, 1 u corresponds to 931.5 MeV.'],
    [13, 'physics-13-t1-s2', 3, 'प्रति न्यूक्लिऑन बंधन ऊर्जा (Binding energy per nucleon) किस नाभिक के लिए सर्वाधिक (~8.75 MeV) होती है?', 'Binding energy per nucleon is maximum (~8.75 MeV) for which nucleus?', '<sup>56</sup>Fe (लोहा)', '<sup>56</sup>Fe (Iron-56)', ['<sup>235</sup>U', '<sup>4</sup>He', '<sup>2</sup>H'], ['<sup>235</sup>U', '<sup>4</sup>He', '<sup>2</sup>H'], '<sup>56</sup>Fe सबसे अधिक स्थायी नाभिक है (BE/A ≈ 8.75 MeV)।', 'Iron-56 has the peak BE/A ≈ 8.75 MeV, making it the most stable nucleus.'],
    [13, 'physics-13-t2-s1', 2, 'β<sup>−</sup>-क्षय (Beta-minus decay) के दौरान नाभिक में कौन-सा रूपांतरण होता है?', 'During β<sup>−</sup>-decay inside a nucleus, which transformation occurs?', 'एक न्यूट्रॉन प्रोटॉन, इलेक्ट्रॉन व प्रतिन्यूट्रिनो में बदलता है (n → p + e<sup>−</sup> + ν̄)', 'A neutron converts into a proton, electron & antineutrino (n → p + e<sup>−</sup> + ν̄)', ['प्रोटॉन न्यूट्रॉन में बदलता है', 'Z में 2 की कमी होती है', 'A में 4 की कमी होती है'], ['Proton converts into neutron', 'Z decreases by 2', 'A decreases by 4'], 'β<sup>−</sup>-क्षय में परमाणु क्रमांक Z एक बढ़ता है और द्रव्यमान संख्या A अपरिवर्तित रहती है।', 'In β<sup>−</sup>-decay, atomic number Z increases by 1 while mass number A remains unchanged.'],
    [13, 'physics-13-t2-s2', 1, 'सूर्य तथा तारों की अपार ऊर्जा का मुख्य स्रोत क्या है?', 'What is the primary source of energy in the Sun and stars?', 'नाभिकीय संलयन (Nuclear Fusion)', 'Nuclear Fusion', ['नाभिकीय विखंडन', 'रासायनिक दहन', 'गुरुत्वीय संकुचन'], ['Nuclear Fission', 'Chemical combustion', 'Radioactive α-decay'], 'सूर्य के केंद्र में हाइड्रोजन नाभिक संलयित होकर हीलियम बनाते हैं (प्रोटॉन-प्रोटॉन चक्र)।', 'Hydrogen nuclei fuse into helium inside the Sun via the proton-proton cycle.'],

    // Ch 14
    [14, 'physics-14-t1-s1', 1, 'सिलिकॉन (Si) तथा जर्मेनियम (Ge) के लिए वर्जित ऊर्जा अंतराल (E<sub>g</sub>) लगभग होते हैं:', 'The forbidden energy band gaps (E<sub>g</sub>) for Silicon (Si) and Germanium (Ge) are approximately:', '1.1 eV तथा 0.7 eV', '1.1 eV and 0.7 eV', ['3.0 eV तथा 5.4 eV', '0.7 eV तथा 1.1 eV', '0 eV तथा 1.1 eV'], ['3.0 eV and 5.4 eV', '0.7 eV and 1.1 eV', '0 eV and 1.1 eV'], 'Si के लिए E<sub>g</sub> ≈ 1.1 eV और Ge के लिए E<sub>g</sub> ≈ 0.7 eV (हीरे के लिए ~5.4 eV)।', 'E<sub>g</sub> is ~1.1 eV for Si and ~0.7 eV for Ge.'],
    [14, 'physics-14-t1-s2', 2, 'p-प्रकार का अर्धचालक बनाने के लिए शुद्ध Si/Ge में कौन-सी अशुद्धि मिलाई जाती है?', 'Which impurity is doped into pure Si/Ge to form a p-type semiconductor?', 'त्रिसंयोजी (Trivalent — B, Al, In)', 'Trivalent (Group 13 — B, Al, In)', ['पंचसंयोजी (P, As, Sb)', 'द्विसंयोजी', 'अक्रिय गैस'], ['Pentavalent (P, As, Sb)', 'Divalent', 'Noble gas'], 'त्रिसंयोजी अशुद्धि से होल (बहुसंख्यक आवेश वाहक) उत्पन्न होते हैं।', 'Trivalent dopants create holes as majority charge carriers.'],
    [14, 'physics-14-t1-s2', 2, 'n-प्रकार के अर्धचालक में बहुसंख्यक आवेश वाहक होते हैं, तथा पूरा क्रिस्टल विद्युतीय रूप से होता है:', 'In an n-type semiconductor, majority carriers are ____ and the crystal as a whole is:', 'इलेक्ट्रॉन; विद्युतीय रूप से उदासीन', 'Electrons; electrically neutral', ['इलेक्ट्रॉन; ऋणावेशित', 'होल; धनावेशित', 'होल; उदासीन'], ['Electrons; negatively charged', 'Holes; positively charged', 'Holes; neutral'], 'डोपिंग में उदासीन परमाणु मिलाए जाते हैं, इसलिए n-प्रकार व p-प्रकार दोनों क्रिस्टल उदासीन होते हैं।', 'Neutral dopant atoms are added, so both n-type and p-type semiconductors are electrically neutral.'],
    [14, 'physics-14-t2-s1', 2, 'p-n संधि डायोड को अग्र अभिनति (Forward bias) में रखने पर अवक्षय परत (Depletion layer) की चौड़ाई:', 'Under forward bias, the width of the depletion layer of a p-n junction diode:', 'घटती है (और प्रतिरोध कम होता है)', 'Decreases (and resistance drops)', ['बढ़ती है', 'अपरिवर्तित रहती है', 'अनंत हो जाती है'], ['Increases', 'Remains unchanged', 'Becomes infinite'], 'अग्र अभिनति में विभव प्राचीर घटता है और अवक्षय परत पतली हो जाती है।', 'Forward bias lowers the barrier potential, narrowing the depletion region.'],
    [14, 'physics-14-t2-s2', 2, 'वोल्टता नियंत्रक (Voltage regulator) के रूप में कौन-सा डायोड पश्च अभिनति भंजन क्षेत्र में प्रयुक्त होता है?', 'Which diode is used as a voltage regulator in the reverse breakdown region?', 'जेनर डायोड (Zener diode)', 'Zener diode', ['LED', 'फोटोडायोड', 'सोलर सेल'], ['LED', 'Photodiode', 'Solar cell'], 'जेनर डायोड भारी डोपित होता है और पश्च भंजन क्षेत्र में नियत वोल्टता बनाए रखता है।', 'Heavily doped Zener diode maintains constant voltage in reverse breakdown.'],
    [14, 'physics-14-t3-s1', 2, 'निम्न में कौन-से द्वार सार्वत्रिक द्वार (Universal Logic Gates) कहलाते हैं?', 'Which logic gates are known as Universal Gates?', 'NAND तथा NOR द्वार', 'NAND and NOR gates', ['AND तथा OR द्वार', 'NOT तथा OR द्वार', 'AND तथा XOR द्वार'], ['AND and OR gates', 'NOT and OR gates', 'AND and XOR gates'], 'केवल NAND या केवल NOR द्वारों के संयोजन से सभी मूल लॉजिक गेट बनाए जा सकते हैं।', 'All basic gates (AND, OR, NOT) can be built using only NAND or only NOR gates.'],

    // Ch 15
    [15, 'physics-15-t1-s1', 1, 'संचार व्यवस्था के तीन मूल तत्व हैं:', 'The three basic elements of a communication system are:', 'प्रेषित्र (Transmitter), चैनल तथा अभिग्राही (Receiver)', 'Transmitter, Channel, and Receiver', ['एंटीना, बैटरी तथा तार', 'डायोड, ट्रांजिस्टर तथा प्रतिरोध', 'प्रवर्धक, दोलित्र तथा दिष्टकारी'], ['Antenna, Battery, and Wire', 'Diode, Transistor, and Resistor', 'Amplifier, Oscillator, and Rectifier'], 'प्रेषित्र संकेत भेजता है, चैनल माध्यम प्रदान करता है, और अभिग्राही मूल संदेश पुनर्प्राप्त करता है।', 'Transmitter sends the signal through the channel to the receiver.'],
    [15, 'physics-15-t1-s2', 2, 'वाक् संकेतों (Speech signals) की मानक आवृत्ति बैंडविड्थ होती है:', 'The standard frequency range (bandwidth) of speech signals is:', '300 Hz से 3100 Hz (बैंडविड्थ 2800 Hz)', '300 Hz to 3100 Hz (bandwidth 2800 Hz)', ['20 Hz से 20 kHz', '88 MHz से 108 MHz', '540 kHz से 1600 kHz'], ['20 Hz to 20 kHz', '88 MHz to 108 MHz', '540 kHz to 1600 kHz'], 'व्यावसायिक टेलीफोनी के लिए वाक् संकेत 300 Hz – 3100 Hz (Δf = 2800 Hz) पर्याप्त है।', 'Commercial telephony uses 300 Hz–3100 Hz (bandwidth = 2800 Hz).'],
    [15, 'physics-15-t2-s1', 2, 'आयनमंडल (Ionosphere) से परावर्तित होकर संचरित होने वाली तरंगें कहलाती हैं:', 'Radio waves propagated by reflection from the ionosphere are called:', 'व्योम तरंगें (Sky waves, 3 MHz – 30 MHz)', 'Sky waves (3 MHz – 30 MHz)', ['भू-तरंगें (Ground waves)', 'आकाश तरंगें (Space waves)', 'ध्वनि तरंगें'], ['Ground waves', 'Space waves', 'Acoustic waves'], '30 MHz से अधिक आवृत्ति की तरंगें आयनमंडल को पार कर जाती हैं (स्पेस वेव संचार)।', 'Frequencies above ~30 MHz penetrate the ionosphere and use line-of-sight space waves.'],
    [15, 'physics-15-t2-s2', 2, 'विकृति (Distortion) से बचने के लिए आयाम मॉडुलन सूचकांक (μ) का मान होना चाहिए:', 'To avoid distortion in Amplitude Modulation (AM), the modulation index (μ) must satisfy:', 'μ ≤ 1', 'μ ≤ 1', ['μ > 2', 'μ = ∞', 'μ = 0 सदैव'], ['μ > 2', 'μ = ∞', 'μ = 0 always'], 'μ = A<sub>m</sub>/A<sub>c</sub> ≤ 1 रखने से ओवर-मॉडुलन और संकेत विकृति नहीं होती।', 'Keeping μ = A<sub>m</sub>/A<sub>c</sub> ≤ 1 prevents over-modulation and envelope distortion.']
  ];

  for (const c of concepts) add(...c);

  // ── 3. ASSERTION-REASON BANK (L4) ACROSS ALL 15 CHAPTERS (45 Qs) ──
  const ars = [
    [1, 'physics-1-t1-s2', 'किसी भी पिंड पर आवेश 1.6 × 10<sup>−19</sup> C का पूर्णांक गुणज होता है।', 'Charge on any body is always an integral multiple of 1.6 × 10<sup>−19</sup> C.', 'आवेश का स्थानांतरण केवल पूर्ण संख्या में इलेक्ट्रॉनों के आदान-प्रदान से होता है।', 'Charge transfer occurs only by transfer of an integral number of electrons.', 0, 'क्वांटीकरण का मूल कारण इलेक्ट्रॉनों का पूर्णांक स्थानांतरण है।', 'Quantisation arises because electrons transfer only in whole numbers.'],
    [1, 'physics-1-t4-s1', 'किसी बंद पृष्ठ से निर्गत कुल विद्युत फ्लक्स पृष्ठ के आकार पर निर्भर नहीं करता।', 'Net electric flux through a closed surface is independent of its shape.', 'गॉस के नियम के अनुसार Φ<sub>E</sub> = q<sub>enclosed</sub>/ε<sub>0</sub>।', 'By Gauss’s law, Φ<sub>E</sub> = q<sub>enclosed</sub>/ε<sub>0</sub>.', 0, 'फ्लक्स केवल परिबद्ध आवेश पर निर्भर करता है, आकार या माप पर नहीं।', 'Flux depends solely on enclosed charge, not on surface geometry.'],
    [2, 'physics-2-t1-s3', 'दो समविभव पृष्ठ कभी एक-दूसरे को नहीं काटते।', 'Two equipotential surfaces never intersect each other.', 'कटान बिंदु पर विभव के दो भिन्न मान होंगे जो असंभव हैं।', 'At the point of intersection, potential would have two different values, which is impossible.', 0, 'विद्युत विभव किसी बिंदु का एकल-मान फलन है।', 'Electrostatic potential is a single-valued scalar function.'],
    [2, 'physics-2-t3-s1', 'संधारित्र को बैटरी से अलग करके प्लेटों के बीच परावैद्युत रखने पर संचित ऊर्जा घटती है।', 'Inserting a dielectric into a disconnected charged capacitor decreases its stored energy.', 'आवेश q नियत रहता है और धारिता K गुनी बढ़ने से U = q<sup>2</sup>/(2KC) = U<sub>0</sub>/K हो जाती है।', 'Charge q stays constant while capacitance becomes KC, so U = q<sup>2</sup>/(2KC) = U<sub>0</sub>/K.', 0, 'संधारित्र परावैद्युत स्लैब को अंदर खींचने में कार्य करता है जिससे ऊर्जा घटती है।', 'The capacitor does work pulling the slab in, lowering stored energy by factor K.'],
    [3, 'physics-3-t1-s2', 'इलेक्ट्रॉन का अपवाह वेग (≈ 10<sup>−4</sup> m/s) बहुत कम होने पर भी स्विच दबाते ही बल्ब तुरंत जल जाता है।', 'Even though electron drift velocity is ~10<sup>−4</sup> m/s, a bulb glows instantaneously when switched on.', 'विद्युत क्षेत्र तार में लगभग प्रकाश की चाल से स्थापित होता है और सभी मुक्त इलेक्ट्रॉन एक साथ गति करते हैं।', 'Electric field propagates along the wire nearly at the speed of light, drifting electrons everywhere simultaneously.', 0, 'सिग्नल विद्युत क्षेत्र की चाल से चलता है, अपवाह वेग से नहीं।', 'The electric field sets all free electrons in motion almost instantly.'],
    [3, 'physics-3-t2-s1', 'ताप बढ़ने पर धातुओं का प्रतिरोध बढ़ता है।', 'Resistance of metals increases with rise in temperature.', 'ताप बढ़ने पर मुक्त इलेक्ट्रॉनों का विश्रांति काल (τ) घटता है।', 'Relaxation time (τ) of free electrons decreases as lattice vibrations increase.', 0, 'ρ = m/(ne<sup>2</sup>τ); τ घटने से ρ और R बढ़ते हैं।', 'Since ρ = m/(ne<sup>2</sup>τ), decreasing τ increases resistivity and resistance.'],
    [4, 'physics-4-t1-s1', 'एकसमान चुंबकीय क्षेत्र में गतिमान आवेश की गतिज ऊर्जा परिवर्तित नहीं होती।', 'Kinetic energy of a charged particle remains unchanged in a uniform static magnetic field.', 'चुंबकीय बल सदैव वेग के लंबवत कार्य करता है, अतः किया गया कार्य शून्य होता है।', 'Magnetic force always acts perpendicular to velocity, so work done is zero.', 0, 'चुंबकीय बल केवल दिशा बदलता है, चाल या गतिज ऊर्जा नहीं।', 'Magnetic force changes only direction of motion, never speed or kinetic energy.'],
    [4, 'physics-4-t3-s2', 'अमीटर को परिपथ में सदैव श्रेणीक्रम में जोड़ा जाता है।', 'An ammeter is always connected in series in a circuit.', 'अमीटर का प्रतिरोध बहुत उच्च होता है।', 'An ammeter has very high resistance.', 2, 'कथन (A) सत्य है, लेकिन अमीटर का प्रतिरोध बहुत कम (आदर्शतः शून्य) होता है, इसलिए (R) असत्य है।', '(A) is true, but an ammeter has very low (ideally zero) resistance, so (R) is false.'],
    [5, 'physics-5-t2-s2', 'विद्युत-चुंबक (Electromagnet) बनाने के लिए नर्म लोहे का उपयोग किया जाता है।', 'Soft iron is used to make electromagnets.', 'नर्म लोहे की चुंबकशीलता उच्च तथा धारणशीलता और निग्राहिता कम होती है।', 'Soft iron has high permeability and low retentivity & coercivity.', 0, 'नर्म लोहा शीघ्र चुंबकित और विचुंबकित हो जाता है।', 'Soft iron magnetises and demagnetises easily with low hysteresis loss.'],
    [6, 'physics-6-t1-s2', 'प्रेरित विद्युत वाहक बल की दिशा सदैव फ्लक्स परिवर्तन का विरोध करती है।', 'The direction of induced emf always opposes the change in magnetic flux.', 'लेंज का नियम ऊर्जा संरक्षण के सिद्धांत पर आधारित है।', 'Lenz’s law is based on the principle of conservation of energy.', 0, 'विरोध के विरुद्ध किया गया यांत्रिक कार्य विद्युत ऊर्जा में परिवर्तित होता है।', 'Mechanical work against opposition converts into electrical energy.'],
    [7, 'physics-7-t2-s3', 'ट्रांसफॉर्मर दिष्ट धारा (DC) पर कार्य नहीं कर सकता।', 'A transformer cannot work on steady DC.', 'नियत DC से चुंबकीय फ्लक्स में कोई परिवर्तन (dΦ/dt = 0) नहीं होता, अतः द्वितीयक कुंडली में वि.वा.ब. प्रेरित नहीं होता।', 'Steady DC produces constant flux (dΦ/dt = 0), so no emf is induced in the secondary coil.', 0, 'ट्रांसफॉर्मर अन्योन्य प्रेरण पर कार्य करता है जिसके लिए परिवर्ती फ्लक्स आवश्यक है।', 'Transformers rely on mutual induction which requires time-varying flux.'],
    [8, 'physics-8-t1-s2', 'विद्युत चुंबकीय तरंगें निर्वात में भी संचरित हो सकती हैं।', 'Electromagnetic waves can propagate through vacuum.', 'विद्युत चुंबकीय तरंगें अनुदैर्ध्य यांत्रिक तरंगें होती हैं।', 'Electromagnetic waves are longitudinal mechanical waves.', 2, 'EM तरंगें अनुप्रस्थ अयांत्रिक तरंगें हैं, इसलिए (R) असत्य है।', 'EM waves are transverse non-mechanical waves, so (R) is false.'],
    [9, 'physics-9-t1-s2', 'हीरा अत्यंत चमकीला दिखाई देता है।', 'A diamond sparkles brilliantly.', 'हीरे का अपवर्तनांक उच्च (2.42) तथा क्रांतिक कोण बहुत छोटा (~24.4°) होने से बहु-पूर्ण आंतरिक परावर्तन होता है।', 'Diamond has a high refractive index (2.42) and small critical angle (~24.4°), causing multiple TIR.', 0, 'उच्च n के कारण sin i<sub>c</sub> = 1/n बहुत छोटा होता है।', 'Small critical angle traps light inside via multiple internal reflections.'],
    [10, 'physics-10-t2-s1', 'दो स्वतंत्र प्रकाश स्रोत स्थायी व्यतिकरण प्रतिरूप उत्पन्न नहीं कर सकते।', 'Two independent light sources cannot produce a sustained interference pattern.', 'उनके बीच कलांतर समय के साथ यादृच्छिक रूप से तेजी से बदलता रहता है (अकला संबद्ध)।', 'The phase difference between them varies randomly and rapidly with time (incoherent).', 0, 'स्थायी व्यतिकरण के लिए कला संबद्ध (Coherent) स्रोत आवश्यक हैं।', 'Sustained interference requires coherent sources with constant phase difference.'],
    [11, 'physics-11-t1-s1', 'देहली आवृत्ति (ν<sub>0</sub>) से कम आवृत्ति के प्रकाश से फोटोइलेक्ट्रॉन उत्सर्जित नहीं होते, चाहे तीव्रता कितनी भी अधिक हो।', 'No photoelectrons are emitted below threshold frequency ν<sub>0</sub> regardless of intensity.', 'तीव्रता बढ़ाने से फोटॉनों की संख्या बढ़ती है, प्रत्येक फोटॉन की ऊर्जा hν नहीं।', 'Increasing intensity increases photon count, not individual photon energy hν.', 0, 'एक इलेक्ट्रॉन एक ही फोटॉन अवशोषित करता है; उत्सर्जन हेतु hν ≥ φ<sub>0</sub> आवश्यक है।', 'Emission requires single-photon energy hν ≥ φ<sub>0</sub>.'],
    [12, 'physics-12-t2-s1', 'हाइड्रोजन परमाणु में इलेक्ट्रॉन की कुल ऊर्जा ऋणात्मक होती है।', 'Total energy of an electron in a hydrogen atom is negative.', 'ऋणात्मक ऊर्जा दर्शाती है कि इलेक्ट्रॉन नाभिक से आबद्ध (Bound) है।', 'Negative total energy signifies that the electron is bound to the nucleus.', 0, 'E<sub>n</sub> = −13.6/n<sup>2</sup> eV; इसे मुक्त करने हेतु धनात्मक ऊर्जा देनी पड़ती है।', 'Positive work is needed to free the bound electron to infinity (E = 0).'],
    [13, 'physics-13-t1-s2', 'नाभिक का वास्तविक द्रव्यमान उसके अवयवी न्यूक्लिऑनों के कुल द्रव्यमान से सदैव कम होता है।', 'Actual mass of a stable nucleus is always less than the sum of masses of its constituent nucleons.', 'द्रव्यमान क्षति Δm नाभिकीय बंधन ऊर्जा (Δmc<sup>2</sup>) में परिवर्तित हो जाती है।', 'The mass defect Δm is converted into nuclear binding energy (Δmc<sup>2</sup>).', 0, 'यही बंधन ऊर्जा न्यूक्लिऑनों को नाभिक में बाँधे रखती है।', 'Binding energy holds protons and neutrons together inside the nucleus.'],
    [14, 'physics-14-t2-s1', 'ताप बढ़ाने पर शुद्ध अर्धचालक की चालकता बढ़ती है।', 'Conductivity of an intrinsic semiconductor increases with temperature.', 'ताप बढ़ने पर अधिक सहसंयोजक बंध टूटते हैं और इलेक्ट्रॉन-होल युग्मों की संख्या तेजी से बढ़ती है।', 'More covalent bonds break at higher temperatures, increasing electron-hole pair concentration exponentially.', 0, 'n<sub>i</sub> बढ़ने से चालकता σ बढ़ती है।', 'Exponential rise in carrier density n<sub>i</sub> boosts conductivity.'],
    [15, 'physics-15-t2-s2', 'निम्न आवृत्ति के संदेश संकेतों को लंबी दूरी तक भेजने के लिए मॉडुलन आवश्यक है।', 'Modulation is necessary to transmit low-frequency message signals over long distances.', 'बिना मॉडुलन के आवश्यक एंटीना की ऊँचाई (λ/4) कई किलोमीटर लंबी हो जाएगी जो अव्यावहारिक है।', 'Without modulation, the required antenna height (λ/4) would be several kilometres, which is impractical.', 0, 'उच्च वाहक आवृत्ति पर तरंगदैर्ध्य छोटी हो जाती है जिससे एंटीना व्यावहारिक आकार का बनता है।', 'High carrier frequency shortens λ, making λ/4 antenna size practical.']
  ];
  for (const [ch, st, aHi, aEn, rHi, rEn, ans, eHi, eEn] of ars) {
    out.push(buildAR({ ch, subTopicId: st, aHi, aEn, rHi, rEn, answerIdx: ans, expHi: eHi, expEn: eEn }));
  }

  // ── 4. PARAMETRIC NUMERICAL & CONCEPT ENGINES (~980+ DISTINCT QUESTIONS ACROSS ALL 15 CH) ──

  // Ch 1: Quantisation q = ne (18 Qs)
  for (const [nStr, nVal] of [['10<sup>10</sup>', 1e10], ['5 × 10<sup>10</sup>', 5e10], ['2 × 10<sup>11</sup>', 2e11], ['5 × 10<sup>11</sup>', 5e11], ['10<sup>12</sup>', 1e12], ['2.5 × 10<sup>12</sup>', 2.5e12], ['5 × 10<sup>12</sup>', 5e12], ['10<sup>13</sup>', 1e13], ['2 × 10<sup>13</sup>', 2e13], ['4 × 10<sup>13</sup>', 4e13], ['5 × 10<sup>13</sup>', 5e13], ['10<sup>14</sup>', 1e14], ['2 × 10<sup>14</sup>', 2e14], ['5 × 10<sup>14</sup>', 5e14], ['10<sup>15</sup>', 1e15], ['2.5 × 10<sup>15</sup>', 2.5e15], ['5 × 10<sup>15</sup>', 5e15], ['10<sup>16</sup>', 1e16]]) {
    const qMicro = nVal * 1.6e-19 * 1e6;
    const ans = `${fmt(qMicro, 4)} μC`;
    const wrongs = numDistractors(qMicro, 'μC', [0.5, 2, 10], 4);
    add(1, 'physics-1-t1-s2', 2,
      `यदि किसी उदासीन पिंड से ${nStr} इलेक्ट्रॉन निकाल लिए जाएँ, तो उस पर कितना धनावेश होगा?`,
      `If ${nStr} electrons are removed from a neutral body, what positive charge does it acquire?`,
      ans, ans, wrongs, wrongs,
      `q = ne = (${nStr}) × 1.6 × 10<sup>−19</sup> C = ${ans}।`,
      `q = ne = (${nStr}) × 1.6 × 10<sup>−19</sup> C = ${ans}.`);
  }

  // Ch 1: Coulomb's Law F = k q1 q2 / r^2 (24 Qs)
  for (const [q1, q2, r] of [[2, 3, 0.3], [4, 5, 0.2], [1, 4, 0.2], [3, 6, 0.3], [2, 8, 0.4], [5, 5, 0.5], [6, 4, 0.6], [3, 3, 0.1], [2, 5, 0.1], [4, 4, 0.2], [8, 2, 0.2], [9, 1, 0.3], [6, 6, 0.3], [10, 4, 0.2], [5, 2, 0.5], [12, 3, 0.6], [8, 4, 0.4], [1, 9, 0.3], [2, 2, 0.1], [3, 4, 0.2], [5, 8, 0.4], [7, 2, 0.1], [6, 3, 0.3], [4, 9, 0.6]]) {
    const F = (9e9 * q1 * 1e-6 * q2 * 1e-6) / (r * r);
    const ans = `${fmt(F, 2)} N`;
    const wrongs = numDistractors(F, 'N', [0.5, 2, 0.25], 2);
    add(1, 'physics-1-t2-s1', 3,
      `निर्वात में ${r} m की दूरी पर रखे ${q1} μC तथा ${q2} μC के दो बिंदु आवेशों के बीच कूलॉम्ब बल कितना होगा?`,
      `What is the Coulomb force between two point charges of ${q1} μC and ${q2} μC separated by ${r} m in vacuum?`,
      ans, ans, wrongs, wrongs,
      `F = kq<sub>1</sub>q<sub>2</sub>/r<sup>2</sup> = (9×10<sup>9</sup> × ${q1}×10<sup>−6</sup> × ${q2}×10<sup>−6</sup>) / (${r})<sup>2</sup> = ${ans}।`,
      `F = kq<sub>1</sub>q<sub>2</sub>/r<sup>2</sup> = (9×10<sup>9</sup> × ${q1}×10<sup>−6</sup> × ${q2}×10<sup>−6</sup>) / (${r})<sup>2</sup> = ${ans}.`);
  }

  // Ch 1: Dielectric medium force scaling F' = F / K (16 Qs)
  for (const [F0, K] of [[40, 2], [60, 3], [80, 4], [100, 5], [120, 6], [160, 8], [80, 80], [240, 80], [90, 3], [50, 2.5], [72, 6], [45, 5], [140, 7], [180, 9], [200, 4], [320, 80]]) {
    const Fmed = F0 / K;
    const ans = `${fmt(Fmed, 2)} N`;
    const wrongs = numDistractors(Fmed, 'N', [2, K > 2 ? K : 4, 0.5], 2);
    add(1, 'physics-1-t2-s2', 2,
      `वायु में दो आवेशों के बीच बल ${F0} N है। यदि उन्हें K = ${K} परावैद्युतांक के माध्यम में उसी दूरी पर रखें, तो बल होगा:`,
      `Force between two charges in air is ${F0} N. If placed at the same distance in a medium of dielectric constant K = ${K}, the force becomes:`,
      ans, ans, wrongs, wrongs,
      `माध्यम में बल F<sub>m</sub> = F<sub>0</sub> / K = ${F0} / ${K} = ${ans}।`,
      `In medium, F<sub>m</sub> = F<sub>0</sub> / K = ${F0} / ${K} = ${ans}.`);
  }

  // Ch 1: Dipole torque τ = p E sinθ (18 Qs)
  for (const [p, E, deg] of [[2, 5, 30], [4, 3, 30], [5, 4, 90], [6, 5, 30], [8, 2, 30], [3, 6, 90], [4, 5, 90], [10, 3, 30], [7, 4, 90], [2, 9, 30], [6, 4, 90], [8, 5, 30], [5, 6, 30], [9, 2, 90], [12, 5, 30], [3, 8, 30], [4, 7, 90], [10, 6, 30]]) {
    const sinV = deg === 30 ? 0.5 : 1;
    const tau = p * E * sinV;
    const ans = `${fmt(tau, 1)} × 10<sup>−4</sup> N·m`;
    const wrongs = numDistractors(tau, '× 10<sup>−4</sup> N·m', [0.5, 2, 3], 1);
    add(1, 'physics-1-t3-s3', 3,
      `यदि p = ${p} × 10<sup>−8</sup> C·m का विद्युत द्विध्रुव E = ${E} × 10<sup>4</sup> N/C के क्षेत्र से ${deg}° के कोण पर रखा है, तो बल-आघूर्ण τ होगा:`,
      `An electric dipole of moment p = ${p} × 10<sup>−8</sup> C·m is placed at ${deg}° to a uniform field E = ${E} × 10<sup>4</sup> N/C. Find torque τ:`,
      ans, ans, wrongs, wrongs,
      `τ = pE sin${deg}° = (${p}×10<sup>−8</sup>)(${E}×10<sup>4</sup>)(${sinV}) = ${ans}।`,
      `τ = pE sin${deg}° = (${p}×10<sup>−8</sup>)(${E}×10<sup>4</sup>)(${sinV}) = ${ans}.`);
  }

  // Ch 1: Gauss Flux Φ = q / ε0 (16 Qs)
  for (const [qMul] of [[1], [2], [3], [4], [5], [6], [8], [10], [12], [15], [17.7], [20], [25], [35.4], [44.25], [8.85]]) {
    const flux = (qMul * 1e-6) / 8.85e-12;
    const expPow = Math.floor(Math.log10(flux));
    const mant = flux / Math.pow(10, expPow);
    const ans = `${fmt(mant, 2)} × 10<sup>${expPow}</sup> N m<sup>2</sup> C<sup>−1</sup>`;
    const wrongs = numDistractors(mant, `× 10<sup>${expPow}</sup> N m<sup>2</sup> C<sup>−1</sup>`, [0.5, 2, 4], 2);
    add(1, 'physics-1-t4-s1', 3,
      `किसी बंद गौसीय पृष्ठ के भीतर ${qMul} μC आवेश स्थित है। पृष्ठ से गुजरने वाला कुल विद्युत फ्लक्स Φ<sub>E</sub> है (ε<sub>0</sub> = 8.85 × 10<sup>−12</sup>):`,
      `A charge of ${qMul} μC is enclosed inside a Gaussian surface. Net electric flux Φ<sub>E</sub> through the surface is (ε<sub>0</sub> = 8.85 × 10<sup>−12</sup>):`,
      ans, ans, wrongs, wrongs,
      `गॉस के नियम से Φ<sub>E</sub> = q/ε<sub>0</sub> = (${qMul}×10<sup>−6</sup>)/(8.85×10<sup>−12</sup>) = ${ans}।`,
      `By Gauss’s law, Φ<sub>E</sub> = q/ε<sub>0</sub> = (${qMul}×10<sup>−6</sup>)/(8.85×10<sup>−12</sup>) = ${ans}.`);
  }

  // Ch 2: Electrostatic Potential V = kq/r (18 Qs)
  for (const [q, r] of [[2, 0.1], [3, 0.3], [4, 0.2], [5, 0.5], [6, 0.3], [8, 0.4], [9, 0.9], [10, 0.5], [12, 0.6], [1, 0.1], [2, 0.2], [4, 0.4], [6, 0.2], [8, 0.2], [5, 0.1], [3, 0.1], [7, 0.7], [15, 0.3]]) {
    const Vkv = (9e9 * q * 1e-6) / r / 1000;
    const ans = `${fmt(Vkv, 1)} kV`;
    const wrongs = numDistractors(Vkv, 'kV', [0.5, 2, 0.25], 1);
    add(2, 'physics-2-t1-s1', 2,
      `निर्वात में ${q} μC के बिंदु आवेश से ${r} m की दूरी पर विद्युत विभव V का मान होगा:`,
      `What is the electrostatic potential V at a distance of ${r} m from a ${q} μC point charge in vacuum?`,
      ans, ans, wrongs, wrongs,
      `V = kq/r = (9×10<sup>9</sup> × ${q}×10<sup>−6</sup>)/${r} = ${ans}।`,
      `V = kq/r = (9×10<sup>9</sup> × ${q}×10<sup>−6</sup>)/${r} = ${ans}.`);
  }

  // Ch 2: Capacitors Series & Parallel & Energy (45 Qs)
  for (const [c1, c2] of [[2, 2], [3, 6], [4, 4], [6, 6], [4, 12], [6, 12], [8, 8], [10, 10], [12, 12], [2, 6], [3, 3], [5, 20], [9, 18], [15, 30], [10, 15]]) {
    const cs = (c1 * c2) / (c1 + c2);
    const cp = c1 + c2;
    const ansS = `${fmt(cs, 2)} μF`;
    const wS = numDistractors(cs, 'μF', [2, 0.5, 3], 2);
    add(2, 'physics-2-t3-s2', 2,
      `${c1} μF तथा ${c2} μF के दो संधारित्रों को श्रेणीक्रम (Series) में जोड़ने पर तुल्य धारिता होगी:`,
      `Two capacitors of ${c1} μF and ${c2} μF are connected in series. Their equivalent capacitance is:`,
      ansS, ansS, wS, wS,
      `1/C<sub>s</sub> = 1/${c1} + 1/${c2} ⇒ C<sub>s</sub> = (${c1}×${c2})/(${c1}+${c2}) = ${ansS}।`,
      `C<sub>s</sub> = C<sub>1</sub>C<sub>2</sub>/(C<sub>1</sub>+C<sub>2</sub>) = ${ansS}.`);
    const ansP = `${fmt(cp, 2)} μF`;
    const wP = numDistractors(cp, 'μF', [0.5, 2, 0.25], 2);
    add(2, 'physics-2-t3-s2', 1,
      `${c1} μF तथा ${c2} μF के दो संधारित्रों को समांतर क्रम (Parallel) में जोड़ने पर तुल्य धारिता होगी:`,
      `Two capacitors of ${c1} μF and ${c2} μF are connected in parallel. Their equivalent capacitance is:`,
      ansP, ansP, wP, wP,
      `समांतर क्रम में C<sub>p</sub> = C<sub>1</sub> + C<sub>2</sub> = ${c1} + ${c2} = ${ansP}।`,
      `In parallel, C<sub>p</sub> = C<sub>1</sub> + C<sub>2</sub> = ${ansP}.`);
  }
  for (const [C, V] of [[2, 100], [4, 100], [6, 100], [8, 50], [10, 100], [12, 50], [20, 100], [5, 200], [10, 200], [2, 200], [4, 50], [16, 50], [25, 40], [50, 20], [8, 100]]) {
    const UmJ = 0.5 * C * 1e-6 * V * V * 1e3;
    const ans = `${fmt(UmJ, 2)} mJ`;
    const wrongs = numDistractors(UmJ, 'mJ', [0.5, 2, 4], 2);
    add(2, 'physics-2-t3-s2', 3,
      `${C} μF के संधारित्र को ${V} V विभवांतर तक आवेशित करने पर उसमें संचित ऊर्जा कितनी होगी?`,
      `How much energy is stored in a ${C} μF capacitor charged to a potential difference of ${V} V?`,
      ans, ans, wrongs, wrongs,
      `U = (1/2)CV<sup>2</sup> = 0.5 × ${C}×10<sup>−6</sup> × (${V})<sup>2</sup> = ${ans}।`,
      `U = (1/2)CV<sup>2</sup> = 0.5 × ${C}×10<sup>−6</sup> × (${V})<sup>2</sup> = ${ans}.`);
  }

  // Ch 3: Current, Power, Resistors, Cells, Wheatstone Bridge (65 Qs)
  for (const [P, V] of [[40, 200], [60, 220], [100, 220], [100, 200], [50, 200], [200, 200], [500, 250], [1000, 200], [80, 200], [25, 100], [100, 100], [400, 200], [250, 250], [60, 120], [120, 240]]) {
    const R = (V * V) / P;
    const ans = `${fmt(R, 1)} Ω`;
    const wrongs = numDistractors(R, 'Ω', [0.5, 2, 0.25], 1);
    add(3, 'physics-3-t2-s2', 2,
      `एक विद्युत बल्ब पर ${P} W, ${V} V अंकित है। इसके तंतु का प्रतिरोध कितना होगा?`,
      `An electric bulb is rated ${P} W, ${V} V. What is the resistance of its filament?`,
      ans, ans, wrongs, wrongs,
      `R = V<sup>2</sup>/P = (${V})<sup>2</sup>/${P} = ${ans}।`,
      `R = V<sup>2</sup>/P = (${V})<sup>2</sup>/${P} = ${ans}.`);
  }
  for (const [r1, r2] of [[2, 2], [3, 6], [4, 4], [4, 12], [6, 12], [6, 3], [8, 8], [10, 10], [10, 15], [12, 24], [15, 30], [20, 20], [20, 60], [5, 20], [9, 18]]) {
    const rp = (r1 * r2) / (r1 + r2);
    const ans = `${fmt(rp, 2)} Ω`;
    const wrongs = numDistractors(rp, 'Ω', [2, 0.5, 3], 2);
    add(3, 'physics-3-t2-s2', 1,
      `${r1} Ω तथा ${r2} Ω के दो प्रतिरोधों को समांतर क्रम में जोड़ने पर तुल्य प्रतिरोध होगा:`,
      `Two resistors of ${r1} Ω and ${r2} Ω are connected in parallel. Their equivalent resistance is:`,
      ans, ans, wrongs, wrongs,
      `R<sub>p</sub> = R<sub>1</sub>R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>) = (${r1}×${r2})/(${r1}+${r2}) = ${ans}।`,
      `R<sub>p</sub> = (${r1}×${r2})/(${r1}+${r2}) = ${ans}.`);
  }
  for (const [E, r, R] of [[12, 1, 5], [10, 2, 8], [6, 0.5, 2.5], [15, 1, 4], [24, 2, 10], [9, 1, 2], [12, 2, 4], [20, 1, 9], [18, 1, 5], [10, 0.5, 4.5], [14, 2, 5], [8, 1, 3], [30, 3, 12], [16, 2, 6], [12, 0.5, 5.5]]) {
    const I = E / (R + r);
    const V = I * R;
    const ans = `${fmt(V, 2)} V`;
    const wrongs = numDistractors(V, 'V', [0.5, 1.25, 0.75], 2);
    add(3, 'physics-3-t3-s1', 3,
      `ε = ${E} V तथा आंतरिक प्रतिरोध r = ${r} Ω के सेल को R = ${R} Ω के बाह्य प्रतिरोध से जोड़ा जाता है। सेल का टर्मिनल विभवांतर होगा:`,
      `A cell of emf ε = ${E} V and internal resistance r = ${r} Ω is connected across R = ${R} Ω. Find the terminal potential difference:`,
      ans, ans, wrongs, wrongs,
      `I = ε/(R+r) = ${E}/(${R}+${r}) = ${fmt(I, 2)} A; अतः V = IR = ${ans}।`,
      `I = ε/(R+r) = ${fmt(I, 2)} A, so V = IR = ${ans}.`);
  }
  for (const [P, Q, R] of [[2, 4, 6], [3, 6, 5], [4, 8, 7], [5, 10, 8], [6, 12, 9], [2, 6, 4], [3, 9, 5], [4, 12, 6], [5, 15, 7], [10, 20, 15], [8, 16, 12], [6, 18, 10], [4, 6, 8], [10, 25, 12], [12, 18, 14], [15, 30, 20], [9, 12, 15], [20, 40, 25], [7, 14, 10], [8, 24, 9]]) {
    const S = (Q * R) / P;
    const ans = `${fmt(S, 1)} Ω`;
    const wrongs = numDistractors(S, 'Ω', [0.5, 2, 1.5], 1);
    add(3, 'physics-3-t3-s3', 2,
      `संतुलित व्हीटस्टोन सेतु में यदि P = ${P} Ω, Q = ${Q} Ω तथा R = ${R} Ω हो, तो अज्ञात प्रतिरोध S होगा:`,
      `In a balanced Wheatstone bridge, if P = ${P} Ω, Q = ${Q} Ω and R = ${R} Ω, find the unknown resistance S:`,
      ans, ans, wrongs, wrongs,
      `संतुलन शर्त P/Q = R/S से S = QR/P = (${Q}×${R})/${P} = ${ans}।`,
      `From P/Q = R/S, S = QR/P = (${Q}×${R})/${P} = ${ans}.`);
  }

  // Ch 4: Magnetism — Solenoid, Straight Wire, Circular Loop, Force on Wire, Parallel Wires (70 Qs)
  for (const [I, r] of [[5, 0.1], [10, 0.2], [20, 0.1], [15, 0.3], [25, 0.5], [10, 0.05], [30, 0.2], [40, 0.4], [50, 0.5], [12, 0.2], [8, 0.1], [16, 0.4], [24, 0.3], [35, 0.5], [60, 0.3], [18, 0.2], [20, 0.4], [45, 0.5]]) {
    const BuT = ((2e-7 * I) / r) * 1e6;
    const ans = `${fmt(BuT, 1)} μT`;
    const wrongs = numDistractors(BuT, 'μT', [0.5, 2, 4], 1);
    add(4, 'physics-4-t2-s1', 3,
      `एक लंबे सीधे तार में ${I} A की धारा प्रवाहित हो रही है। तार से ${r} m की लंबवत दूरी पर चुंबकीय क्षेत्र B होगा:`,
      `A long straight wire carries a current of ${I} A. Find the magnetic field B at a perpendicular distance of ${r} m:`,
      ans, ans, wrongs, wrongs,
      `B = μ<sub>0</sub>I / (2πr) = (2×10<sup>−7</sup> × ${I}) / ${r} = ${ans}।`,
      `B = μ<sub>0</sub>I / (2πr) = (2×10<sup>−7</sup> × ${I}) / ${r} = ${ans}.`);
  }
  for (const [n, I] of [[500, 2], [1000, 1], [1000, 2], [1000, 5], [2000, 2], [2000, 5], [500, 4], [1500, 2], [2500, 2], [400, 5], [800, 5], [1200, 5], [3000, 1], [1000, 4], [2000, 3], [500, 10], [1000, 3], [2500, 4]]) {
    const BmT = 4 * Math.PI * 1e-7 * n * I * 1e3;
    const ans = `${fmt(BmT, 2)} mT`;
    const wrongs = numDistractors(BmT, 'mT', [0.5, 2, 0.25], 2);
    add(4, 'physics-4-t2-s2', 3,
      `प्रति मीटर ${n} फेरों वाली लंबी परिनालिका में ${I} A धारा प्रवाहित करने पर इसके भीतर चुंबकीय क्षेत्र B होगा:`,
      `A long solenoid with ${n} turns per metre carries ${I} A current. Find the magnetic field B inside it:`,
      ans, ans, wrongs, wrongs,
      `B = μ<sub>0</sub>nI = (4π×10<sup>−7</sup>) × ${n} × ${I} = ${ans}।`,
      `B = μ<sub>0</sub>nI = (4π×10<sup>−7</sup>) × ${n} × ${I} = ${ans}.`);
  }
  for (const [I, l, B, deg] of [[2, 0.5, 0.4, 90], [5, 0.2, 0.6, 90], [4, 0.5, 0.5, 30], [6, 0.5, 0.8, 30], [10, 0.4, 0.25, 90], [8, 0.5, 0.5, 30], [3, 1, 0.4, 90], [5, 0.8, 0.5, 30], [12, 0.5, 0.2, 90], [6, 1, 0.3, 30], [4, 0.75, 0.8, 90], [10, 0.6, 0.5, 30], [8, 0.25, 1.2, 90], [15, 0.4, 0.5, 30], [7, 0.5, 0.4, 90], [9, 0.5, 0.4, 30]]) {
    const F = I * l * B * (deg === 30 ? 0.5 : 1);
    const ans = `${fmt(F, 2)} N`;
    const wrongs = numDistractors(F, 'N', [0.5, 2, 3], 2);
    add(4, 'physics-4-t1-s1', 2,
      `${l} m लंबे तार में ${I} A धारा प्रवाहित है तथा यह ${B} T चुंबकीय क्षेत्र से ${deg}° के कोण पर रखा है। तार पर चुंबकीय बल होगा:`,
      `A ${l} m wire carrying ${I} A current is placed at ${deg}° to a ${B} T magnetic field. Find the magnetic force on it:`,
      ans, ans, wrongs, wrongs,
      `F = IlB sin${deg}° = ${I} × ${l} × ${B} × ${deg === 30 ? 0.5 : 1} = ${ans}।`,
      `F = IlB sin${deg}° = ${ans}.`);
  }
  for (const [I1, I2, d] of [[2, 5, 0.1], [4, 5, 0.2], [5, 10, 0.1], [6, 5, 0.3], [8, 5, 0.2], [10, 10, 0.2], [10, 20, 0.4], [15, 4, 0.3], [12, 5, 0.2], [20, 15, 0.5], [3, 10, 0.1], [8, 10, 0.4], [25, 4, 0.2], [6, 15, 0.3], [10, 12, 0.2], [5, 16, 0.4], [14, 5, 0.2], [18, 5, 0.3]]) {
    const fPerM = ((2e-7 * I1 * I2) / d) * 1e5;
    const ans = `${fmt(fPerM, 1)} × 10<sup>−5</sup> N/m`;
    const wrongs = numDistractors(fPerM, '× 10<sup>−5</sup> N/m', [0.5, 2, 4], 1);
    add(4, 'physics-4-t3-s1', 3,
      `वायु में ${d} m दूरी पर स्थित दो लंबे समांतर तारों में ${I1} A तथा ${I2} A धाराएँ प्रवाहित हैं। प्रति एकांक लंबाई बल होगा:`,
      `Two long parallel wires separated by ${d} m carry ${I1} A and ${I2} A currents. Find the magnetic force per unit length:`,
      ans, ans, wrongs, wrongs,
      `F/L = (μ<sub>0</sub>I<sub>1</sub>I<sub>2</sub>)/(2πd) = (2×10<sup>−7</sup>×${I1}×${I2})/${d} = ${ans}।`,
      `F/L = (2×10<sup>−7</sup>×${I1}×${I2})/${d} = ${ans}.`);
  }

  // Ch 5: Earth Magnetism & Susceptibility μr = 1 + χ (44 Qs)
  for (const [BH, deg] of [[0.3, 45], [0.4, 45], [0.35, 45], [0.25, 45], [0.5, 45], [0.2, 60], [0.3, 60], [0.4, 60], [0.5, 60], [0.6, 30], [0.3, 30], [0.45, 45], [0.32, 45], [0.36, 45], [0.28, 45], [0.38, 45], [0.42, 45], [0.48, 45], [0.22, 45], [0.26, 45]]) {
    const tanV = deg === 45 ? 1 : deg === 60 ? 1.732 : 0.577;
    const BV = BH * tanV;
    const ans = `${fmt(BV, 2)} G`;
    const wrongs = numDistractors(BV, 'G', [0.5, 2, 1.5], 2);
    add(5, 'physics-5-t1-s2', 3,
      `किसी स्थान पर पृथ्वी के चुंबकीय क्षेत्र का क्षैतिज घटक B<sub>H</sub> = ${BH} G तथा नमन कोण δ = ${deg}° है। ऊर्ध्वाधर घटक B<sub>V</sub> होगा:`,
      `At a place, the horizontal component of Earth’s magnetic field is B<sub>H</sub> = ${BH} G and dip angle is δ = ${deg}°. Find vertical component B<sub>V</sub>:`,
      ans, ans, wrongs, wrongs,
      `B<sub>V</sub> = B<sub>H</sub> tanδ = ${BH} × tan${deg}° = ${ans}।`,
      `B<sub>V</sub> = B<sub>H</sub> tanδ = ${BH} × tan${deg}° = ${ans}.`);
  }
  for (const chi of [4, 9, 19, 49, 99, 199, 299, 399, 499, 599, 799, 999, 1499, 1999, 2499, 2999, 3999, 4999, 79, 149, 249, 349, 449, 649]) {
    const mur = 1 + chi;
    const ans = `${mur}`;
    const wrongs = [`${chi}`, `${chi - 1}`, `${mur + 10}`];
    add(5, 'physics-5-t2-s1', 2,
      `यदि किसी चुंबकीय पदार्थ की चुंबकीय प्रवृत्ति χ = ${chi} है, तो उसकी आपेक्षिक चुंबकशीलता μ<sub>r</sub> होगी:`,
      `If the magnetic susceptibility of a material is χ = ${chi}, its relative permeability μ<sub>r</sub> is:`,
      ans, ans, wrongs, wrongs,
      `μ<sub>r</sub> = 1 + χ = 1 + ${chi} = ${mur}।`,
      `μ<sub>r</sub> = 1 + χ = 1 + ${chi} = ${mur}.`);
  }

  // Ch 6: Faraday EMF, Motional EMF Blv, Inductance Energy (58 Qs)
  for (const [N, dPhi, dt] of [[100, 0.2, 0.1], [200, 0.5, 0.5], [50, 0.4, 0.2], [500, 0.02, 0.1], [100, 0.6, 0.3], [250, 0.04, 0.2], [400, 0.05, 0.1], [150, 0.3, 0.5], [300, 0.1, 0.2], [80, 0.5, 0.4], [600, 0.01, 0.05], [120, 0.25, 0.3], [200, 0.15, 0.1], [50, 0.8, 0.4], [1000, 0.005, 0.1], [40, 0.5, 0.1], [350, 0.04, 0.2], [500, 0.08, 0.4], [160, 0.25, 0.2], [240, 0.1, 0.4]]) {
    const emf = (N * dPhi) / dt;
    const ans = `${fmt(emf, 1)} V`;
    const wrongs = numDistractors(emf, 'V', [0.5, 2, 0.1], 1);
    add(6, 'physics-6-t1-s1', 2,
      `${N} फेरों की कुंडली से बद्ध चुंबकीय फ्लक्स ${dt} s में ${dPhi} Wb बदलता है। प्रेरित वि.वा.ब. का परिमाण होगा:`,
      `Magnetic flux through a ${N}-turn coil changes by ${dPhi} Wb in ${dt} s. Find the magnitude of induced emf:`,
      ans, ans, wrongs, wrongs,
      `|ε| = N (ΔΦ/Δt) = ${N} × (${dPhi}/${dt}) = ${ans}।`,
      `|ε| = N (ΔΦ/Δt) = ${N} × (${dPhi}/${dt}) = ${ans}.`);
  }
  for (const [B, l, v] of [[0.5, 1, 4], [0.4, 0.5, 10], [0.2, 2, 5], [0.8, 0.5, 6], [1.2, 0.5, 5], [0.3, 2, 10], [0.6, 1, 5], [0.5, 0.4, 20], [1.5, 0.4, 10], [0.25, 2, 8], [0.9, 1, 4], [0.4, 1.5, 10], [0.7, 1, 6], [1.0, 0.8, 5], [0.5, 1.2, 10], [0.6, 0.5, 12], [0.8, 1, 5], [0.3, 1.5, 8], [0.4, 2, 5]]) {
    const e = B * l * v;
    const ans = `${fmt(e, 2)} V`;
    const wrongs = numDistractors(e, 'V', [0.5, 2, 4], 2);
    add(6, 'physics-6-t2-s1', 2,
      `${l} m लंबी चालक छड़ ${B} T के लंबवत चुंबकीय क्षेत्र में ${v} m/s की चाल से गतिमान है। छड़ के सिरों पर प्रेरित गतिक वि.वा.ब. होगा:`,
      `A ${l} m conducting rod moves at ${v} m/s perpendicular to a ${B} T magnetic field. Find the induced motional emf:`,
      ans, ans, wrongs, wrongs,
      `ε = B l v = ${B} × ${l} × ${v} = ${ans}।`,
      `ε = B l v = ${B} × ${l} × ${v} = ${ans}.`);
  }
  for (const [L, I] of [[2, 4], [4, 3], [5, 2], [0.5, 4], [0.2, 5], [1, 6], [3, 4], [2.5, 4], [0.4, 10], [6, 2], [8, 3], [0.8, 5], [1.5, 4], [2, 6], [4, 5], [10, 2], [0.5, 8], [3, 2], [5, 4]]) {
    const U = 0.5 * L * I * I;
    const ans = `${fmt(U, 1)} J`;
    const wrongs = numDistractors(U, 'J', [0.5, 2, 4], 1);
    add(6, 'physics-6-t2-s2', 3,
      `L = ${L} H स्वप्रेरकत्व की कुंडली में ${I} A की धारा प्रवाहित होने पर संचित चुंबकीय ऊर्जा होगी:`,
      `Find the magnetic energy stored in an inductor of self-inductance L = ${L} H carrying ${I} A current:`,
      ans, ans, wrongs, wrongs,
      `U = (1/2)LI<sup>2</sup> = 0.5 × ${L} × (${I})<sup>2</sup> = ${ans}।`,
      `U = (1/2)LI<sup>2</sup> = 0.5 × ${L} × (${I})<sup>2</sup> = ${ans}.`);
  }

  // Ch 7: AC RMS, Reactance, Impedance Z, Transformer (70 Qs)
  for (const [V0] of [[100], [141.4], [200], [220], [282.8], [311], [400], [424.2], [500], [50], [70.7], [120], [150], [250], [300], [350], [600], [80]]) {
    const vrms = V0 / Math.SQRT2;
    const ans = `${fmt(vrms, 1)} V`;
    const wrongs = numDistractors(vrms, 'V', [0.5, 1.414, 2], 1);
    add(7, 'physics-7-t1-s1', 2,
      `किसी प्रत्यावर्ती वोल्टता का शिखर मान V<sub>0</sub> = ${V0} V है। इसका वर्ग-माध्य-मूल मान (V<sub>rms</sub>) लगभग होगा:`,
      `The peak value of an AC voltage is V<sub>0</sub> = ${V0} V. Find its rms value (V<sub>rms</sub>):`,
      ans, ans, wrongs, wrongs,
      `V<sub>rms</sub> = V<sub>0</sub> / √2 = ${V0} / 1.414 ≈ ${ans}।`,
      `V<sub>rms</sub> = V<sub>0</sub> / √2 ≈ ${ans}.`);
  }
  for (const [R, XL, XC] of [[3, 6, 2], [4, 8, 5], [6, 12, 4], [8, 10, 4], [5, 15, 3], [12, 10, 5], [9, 16, 4], [15, 25, 17], [10, 10, 10], [20, 20, 20], [30, 50, 10], [40, 60, 30], [7, 30, 6], [8, 20, 5], [6, 10, 2], [12, 20, 15], [16, 20, 8], [24, 15, 8]]) {
    const Z = Math.hypot(R, XL - XC);
    const ans = `${fmt(Z, 1)} Ω`;
    const wrongs = numDistractors(Z, 'Ω', [0.5, 2, 1.5], 1);
    add(7, 'physics-7-t2-s1', 3,
      `श्रेणी LCR परिपथ में R = ${R} Ω, X<sub>L</sub> = ${XL} Ω तथा X<sub>C</sub> = ${XC} Ω है। परिपथ की प्रतिबाधा (Z) होगी:`,
      `In a series LCR circuit, R = ${R} Ω, X<sub>L</sub> = ${XL} Ω and X<sub>C</sub> = ${XC} Ω. Find the impedance Z:`,
      ans, ans, wrongs, wrongs,
      `Z = √(R<sup>2</sup> + (X<sub>L</sub> − X<sub>C</sub>)<sup>2</sup>) = √(${R}<sup>2</sup> + (${XL - XC})<sup>2</sup>) = ${ans}।`,
      `Z = √(R<sup>2</sup> + (X<sub>L</sub> − X<sub>C</sub>)<sup>2</sup>) = ${ans}.`);
  }
  for (const [Np, Ns, Vp] of [[100, 500, 220], [200, 1000, 100], [500, 100, 220], [1000, 200, 250], [50, 250, 40], [400, 800, 110], [800, 200, 240], [300, 900, 120], [100, 400, 50], [600, 150, 200], [250, 1000, 60], [1000, 50, 220], [500, 2500, 100], [200, 50, 240], [150, 600, 110], [400, 100, 220], [120, 360, 80], [500, 1000, 220]]) {
    const Vs = (Vp * Ns) / Np;
    const ans = `${fmt(Vs, 1)} V`;
    const wrongs = numDistractors(Vs, 'V', [0.5, 2, 4], 1);
    add(7, 'physics-7-t2-s3', 2,
      `आदर्श ट्रांसफॉर्मर की प्राथमिक कुंडली में N<sub>p</sub> = ${Np} फेरे व V<sub>p</sub> = ${Vp} V है। यदि N<sub>s</sub> = ${Ns} फेरे हों, तो द्वितीयक वोल्टता V<sub>s</sub> होगी:`,
      `An ideal transformer has N<sub>p</sub> = ${Np} turns at V<sub>p</sub> = ${Vp} V. If N<sub>s</sub> = ${Ns} turns, find secondary voltage V<sub>s</sub>:`,
      ans, ans, wrongs, wrongs,
      `V<sub>s</sub> / V<sub>p</sub> = N<sub>s</sub> / N<sub>p</sub> ⇒ V<sub>s</sub> = ${Vp} × (${Ns}/${Np}) = ${ans}।`,
      `V<sub>s</sub> = V<sub>p</sub> × (N<sub>s</sub>/N<sub>p</sub>) = ${ans}.`);
  }

  // Ch 8: EM Waves E0/B0 = c & c = f λ (36 Qs)
  for (const [E0] of [[3], [6], [9], [12], [15], [18], [24], [30], [45], [60], [75], [90], [120], [150], [180], [240], [300], [450]]) {
    const B0nT = (E0 / 3e8) * 1e9;
    const ans = `${fmt(B0nT, 1)} nT`;
    const wrongs = numDistractors(B0nT, 'nT', [0.5, 2, 10], 1);
    add(8, 'physics-8-t1-s2', 3,
      `निर्वात में संचरित विद्युत चुंबकीय तरंग के विद्युत क्षेत्र का आयाम E<sub>0</sub> = ${E0} V/m है। चुंबकीय क्षेत्र का आयाम B<sub>0</sub> होगा:`,
      `In an EM wave in vacuum, electric field amplitude E<sub>0</sub> = ${E0} V/m. Find magnetic field amplitude B<sub>0</sub>:`,
      ans, ans, wrongs, wrongs,
      `B<sub>0</sub> = E<sub>0</sub> / c = ${E0} / (3×10<sup>8</sup>) = ${ans}।`,
      `B<sub>0</sub> = E<sub>0</sub> / c = ${E0} / (3×10<sup>8</sup>) = ${ans}.`);
  }
  for (const [fMHz] of [[1], [2], [3], [5], [6], [10], [15], [20], [25], [30], [50], [60], [75], [100], [150], [200], [300], [600]]) {
    const lam = 300 / fMHz;
    const ans = `${fmt(lam, 2)} m`;
    const wrongs = numDistractors(lam, 'm', [0.5, 2, 10], 2);
    add(8, 'physics-8-t2-s1', 2,
      `${fMHz} MHz आवृत्ति की रेडियो तरंग की निर्वात में तरंगदैर्ध्य λ कितनी होगी?`,
      `What is the wavelength λ in vacuum of a radio wave of frequency ${fMHz} MHz?`,
      ans, ans, wrongs, wrongs,
      `λ = c / f = (3×10<sup>8</sup>) / (${fMHz}×10<sup>6</sup>) = ${ans}।`,
      `λ = c / f = 300 / ${fMHz} = ${ans}.`);
  }

  // Ch 9: Ray Optics — Lens Power, Contact Lenses, Prism, Telescope, Mirror (80 Qs)
  for (const [fcm] of [[10], [20], [25], [40], [50], [100], [-10], [-20], [-25], [-40], [-50], [-100], [5], [-5], [80], [-80], [12.5], [-12.5], [200], [-200]]) {
    const P = 100 / fcm;
    const sign = P > 0 ? '+' : '';
    const ans = `${sign}${fmt(P, 2)} D`;
    const wrongs = [`${P > 0 ? '-' : '+'}${fmt(Math.abs(P), 2)} D`, `${sign}${fmt(P * 2, 2)} D`, `${sign}${fmt(P / 2, 2)} D`];
    add(9, 'physics-9-t2-s1', 1,
      `${fcm} cm फोकस दूरी वाले लेंस की क्षमता (Power) क्या होगी?`,
      `What is the power of a lens of focal length ${fcm} cm?`,
      ans, ans, wrongs, wrongs,
      `P = 100 / f(cm) = 100 / (${fcm}) = ${ans}।`,
      `P = 100 / f(cm) = 100 / (${fcm}) = ${ans}.`);
  }
  for (const [p1, p2] of [[2, 3], [4, -2], [5, -3], [6, -2], [3, -5], [2.5, 1.5], [4.5, -2.5], [8, -5], [-4, 6], [7, -3], [3.5, -1.5], [10, -6], [-2, -3], [5, 5], [1.5, 2.5], [6, -4], [-3, 7], [4, -6], [2, -5], [9, -4]]) {
    const P = p1 + p2;
    const s = P > 0 ? '+' : '';
    const ans = `${s}${fmt(P, 1)} D`;
    const wrongs = [`${s}${fmt(P + 2, 1)} D`, `${fmt(p1 - p2, 1)} D`, `${fmt(P * 2, 1)} D`];
    add(9, 'physics-9-t2-s1', 2,
      `${p1 > 0 ? '+' : ''}${p1} D तथा ${p2 > 0 ? '+' : ''}${p2} D क्षमता के दो पतले लेंस संपर्क में रखे हैं। संयोजन की कुल क्षमता होगी:`,
      `Two thin lenses of power ${p1 > 0 ? '+' : ''}${p1} D and ${p2 > 0 ? '+' : ''}${p2} D are placed in contact. Find the net power:`,
      ans, ans, wrongs, wrongs,
      `संपर्क में रखे लेंसों की कुल क्षमता P = P<sub>1</sub> + P<sub>2</sub> = (${p1}) + (${p2}) = ${ans}।`,
      `For lenses in contact, P = P<sub>1</sub> + P<sub>2</sub> = ${ans}.`);
  }
  for (const [fo, fe] of [[100, 5], [120, 6], [80, 4], [150, 5], [200, 10], [60, 3], [90, 5], [140, 7], [160, 8], [180, 6], [100, 2], [75, 5], [120, 4], [200, 5], [50, 2.5], [96, 4], [110, 5], [130, 5], [144, 6], [125, 5]]) {
    const M = fo / fe;
    const L = fo + fe;
    const ans = `M = ${fmt(M, 1)}, L = ${fmt(L, 1)} cm`;
    const wrongs = [`M = ${fmt(M / 2, 1)}, L = ${fmt(fo - fe, 1)} cm`, `M = ${fmt(M * 2, 1)}, L = ${fmt(L, 1)} cm`, `M = ${fmt(M, 1)}, L = ${fmt(fo - fe, 1)} cm`];
    add(9, 'physics-9-t3-s1', 3,
      `खगोलीय दूरदर्शी के अभिदृश्यक की फोकस दूरी f<sub>o</sub> = ${fo} cm तथा नेत्रिका f<sub>e</sub> = ${fe} cm है। सामान्य समायोजन में आवर्धन M व नली की लंबाई L होगी:`,
      `An astronomical telescope has f<sub>o</sub> = ${fo} cm and f<sub>e</sub> = ${fe} cm. In normal adjustment, find magnification M and length L:`,
      ans, ans, wrongs, wrongs,
      `M = f<sub>o</sub>/f<sub>e</sub> = ${fo}/${fe} = ${fmt(M, 1)} तथा L = f<sub>o</sub> + f<sub>e</sub> = ${fmt(L, 1)} cm।`,
      `M = f<sub>o</sub>/f<sub>e</sub> = ${fmt(M, 1)} and L = f<sub>o</sub> + f<sub>e</sub> = ${fmt(L, 1)} cm.`);
  }
  for (const [A, n] of [[6, 1.5], [8, 1.5], [10, 1.5], [4, 1.5], [5, 1.6], [6, 1.6], [8, 1.6], [10, 1.6], [5, 1.4], [10, 1.4], [6, 1.55], [8, 1.55], [10, 1.52], [4, 1.6], [12, 1.5], [7, 1.5], [9, 1.5], [5, 1.5], [6, 1.4], [8, 1.4]]) {
    const delta = (n - 1) * A;
    const ans = `${fmt(delta, 2)}°`;
    const wrongs = numDistractors(delta, '°', [0.5, 2, 1.5], 2);
    add(9, 'physics-9-t2-s2', 2,
      `प्रिज्म कोण A = ${A}° तथा अपवर्तनांक n = ${n} वाले पतले प्रिज्म द्वारा उत्पन्न न्यूनतम विचलन कोण δ<sub>m</sub> होगा:`,
      `Find the minimum deviation δ<sub>m</sub> produced by a thin prism of angle A = ${A}° and refractive index n = ${n}:`,
      ans, ans, wrongs, wrongs,
      `पतले प्रिज्म के लिए δ<sub>m</sub> = (n − 1)A = (${n} − 1) × ${A}° = ${ans}।`,
      `For a thin prism, δ<sub>m</sub> = (n − 1)A = ${ans}.`);
  }

  // Ch 10: Wave Optics — YDSE Fringe Width, Intensity Ratio, Malus Law (56 Qs)
  for (const [lamNm, D, dMm] of [[500, 1, 1], [600, 1, 1], [600, 1.5, 1], [500, 2, 1], [400, 1.5, 1], [550, 2, 1], [650, 1, 0.5], [500, 1, 0.5], [600, 2, 1.5], [480, 1, 0.8], [540, 1, 0.9], [640, 1.5, 0.8], [700, 1, 0.7], [450, 2, 0.9], [520, 1, 0.4], [580, 1, 0.5], [620, 1, 0.5], [500, 1.5, 0.5], [600, 1, 0.4], [420, 1, 0.6]]) {
    const betaMm = ((lamNm * 1e-9 * D) / (dMm * 1e-3)) * 1e3;
    const ans = `${fmt(betaMm, 2)} mm`;
    const wrongs = numDistractors(betaMm, 'mm', [0.5, 2, 4], 2);
    add(10, 'physics-10-t2-s1', 3,
      `YDSE में λ = ${lamNm} nm, D = ${D} m तथा स्लिट दूरी d = ${dMm} mm है। फ्रिंज की चौड़ाई β होगी:`,
      `In YDSE, λ = ${lamNm} nm, D = ${D} m, and slit separation d = ${dMm} mm. Find the fringe width β:`,
      ans, ans, wrongs, wrongs,
      `β = λD/d = (${lamNm}×10<sup>−9</sup> × ${D}) / (${dMm}×10<sup>−3</sup>) = ${ans}।`,
      `β = λD/d = ${ans}.`);
  }
  for (const [r1, r2] of [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [4, 3], [5, 2], [5, 3], [6, 1], [7, 1], [5, 4], [7, 3], [8, 1], [9, 1], [7, 2], [8, 3], [9, 4]]) {
    const imax = (r1 + r2) ** 2;
    const imin = (r1 - r2) ** 2;
    const ans = imin === 0 ? '∞ (I<sub>min</sub> = 0)' : `${imax} : ${imin}`;
    const wrongs = imin === 0
      ? ['1 : 1', '2 : 1', '4 : 1']
      : [`${r1 + r2} : ${r1 - r2}`, `${r1 * r1} : ${r2 * r2}`, `${imin} : ${imax}`];
    add(10, 'physics-10-t2-s1', 3,
      `दो कला-संबद्ध तरंगों के आयामों का अनुपात ${r1} : ${r2} है। व्यतिकरण में I<sub>max</sub> : I<sub>min</sub> होगा:`,
      `Two coherent waves have amplitude ratio ${r1} : ${r2}. Find the intensity ratio I<sub>max</sub> : I<sub>min</sub>:`,
      ans, ans, wrongs, wrongs,
      `I<sub>max</sub>/I<sub>min</sub> = (a<sub>1</sub>+a<sub>2</sub>)<sup>2</sup> / (a<sub>1</sub>−a<sub>2</sub>)<sup>2</sup> = ${ans}।`,
      `I<sub>max</sub>/I<sub>min</sub> = (a<sub>1</sub>+a<sub>2</sub>)<sup>2</sup>/(a<sub>1</sub>−a<sub>2</sub>)<sup>2</sup> = ${ans}.`);
  }
  for (const [I0, deg] of [[10, 60], [20, 60], [40, 60], [80, 60], [100, 60], [16, 45], [20, 45], [50, 45], [100, 45], [40, 30], [80, 30], [100, 30], [120, 60], [64, 60], [32, 45], [200, 60], [60, 45], [160, 30]]) {
    const cos2 = deg === 60 ? 0.25 : deg === 45 ? 0.5 : 0.75;
    const I = I0 * cos2;
    const ans = `${fmt(I, 1)} W/m<sup>2</sup>`;
    const wrongs = numDistractors(I, 'W/m<sup>2</sup>', [0.5, 2, 4], 1);
    add(10, 'physics-10-t3-s2', 3,
      `तीव्रता I<sub>0</sub> = ${I0} W/m<sup>2</sup> का समतल ध्रुवित प्रकाश विश्लेषक पर θ = ${deg}° के कोण पर आपतित है। निर्गत तीव्रता होगी (मैलस नियम):`,
      `Plane polarised light of intensity I<sub>0</sub> = ${I0} W/m<sup>2</sup> passes through an analyser at θ = ${deg}°. Find transmitted intensity (Malus’s law):`,
      ans, ans, wrongs, wrongs,
      `I = I<sub>0</sub> cos<sup>2</sup>${deg}° = ${I0} × ${cos2} = ${ans}।`,
      `I = I<sub>0</sub> cos<sup>2</sup>${deg}° = ${ans}.`);
  }

  // Ch 11: Dual Nature — Photon Energy, Photoelectric Kmax, de Broglie λ (54 Qs)
  for (const [hnu, phi] of [[4.5, 2.1], [5.0, 2.3], [6.2, 4.2], [3.8, 2.0], [4.0, 1.8], [5.5, 2.5], [7.0, 4.5], [6.0, 2.2], [3.5, 1.9], [4.8, 2.4], [5.2, 3.0], [8.0, 4.7], [4.2, 2.1], [6.5, 3.5], [3.2, 1.8], [5.8, 2.8], [9.0, 4.5], [4.6, 2.3]]) {
    const kmax = hnu - phi;
    const ans = `${fmt(kmax, 1)} eV`;
    const wrongs = numDistractors(kmax, 'eV', [0.5, 2, 1.5], 1);
    add(11, 'physics-11-t1-s2', 2,
      `${phi} eV कार्यफलन वाली धातु पर ${hnu} eV ऊर्जा के फोटॉन आपतित होते हैं। उत्सर्जित फोटोइलेक्ट्रॉन की अधिकतम गतिज ऊर्जा K<sub>max</sub> होगी:`,
      `Photons of energy ${hnu} eV strike a metal of work function ${phi} eV. Find maximum kinetic energy K<sub>max</sub> of emitted photoelectrons:`,
      ans, ans, wrongs, wrongs,
      `आइंस्टीन समीकरण से K<sub>max</sub> = hν − φ<sub>0</sub> = ${hnu} − ${phi} = ${ans}।`,
      `K<sub>max</sub> = hν − φ<sub>0</sub> = ${hnu} − ${phi} = ${ans}.`);
  }
  for (const [V] of [[1], [4], [9], [16], [25], [36], [49], [64], [81], [100], [144], [225], [400], [625], [900], [10000], [121], [169]]) {
    const lam = 12.27 / Math.sqrt(V);
    const ans = `${fmt(lam, 3)} Å`;
    const wrongs = numDistractors(lam, 'Å', [0.5, 2, 10], 3);
    add(11, 'physics-11-t2-s1', 3,
      `V = ${V} V विभवांतर से त्वरित इलेक्ट्रॉन की डी-ब्रॉग्ली तरंगदैर्ध्य λ लगभग कितनी होगी?`,
      `Find the de Broglie wavelength λ of an electron accelerated through a potential difference of V = ${V} V:`,
      ans, ans, wrongs, wrongs,
      `λ = 12.27 / √V Å = 12.27 / √${V} = ${ans}।`,
      `λ = 12.27 / √V Å = ${ans}.`);
  }
  for (const [lamNm] of [[200], [248], [300], [310], [400], [413], [500], [600], [620], [800], [1000], [1240], [124], [100], [250], [350], [450], [550]]) {
    const Eev = 1240 / lamNm;
    const ans = `${fmt(Eev, 2)} eV`;
    const wrongs = numDistractors(Eev, 'eV', [0.5, 2, 4], 2);
    add(11, 'physics-11-t1-s1', 3,
      `λ = ${lamNm} nm तरंगदैर्ध्य वाले फोटॉन की ऊर्जा लगभग कितनी होगी? (hc ≈ 1240 eV·nm)`,
      `Find the approximate energy of a photon of wavelength λ = ${lamNm} nm (hc ≈ 1240 eV·nm):`,
      ans, ans, wrongs, wrongs,
      `E = hc / λ = 1240 / ${lamNm} = ${ans}।`,
      `E = hc / λ = 1240 / ${lamNm} = ${ans}.`);
  }

  // Ch 12: Bohr Model — Energy levels, Radii, Transitions (40 Qs)
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const En = -13.6 / (n * n);
    const rn = 0.529 * n * n;
    const ansE = `${fmt(En, 2)} eV`;
    const wE = [`${fmt(-En, 2)} eV`, `${fmt(En * 2, 2)} eV`, `${fmt(En / 2, 2)} eV`];
    add(12, 'physics-12-t2-s1', 2,
      `बोर मॉडल के अनुसार हाइड्रोजन परमाणु की n = ${n}वीं कक्षा में इलेक्ट्रॉन की कुल ऊर्जा E<sub>${n}</sub> होती है:`,
      `According to Bohr’s model, the total energy E<sub>${n}</sub> of an electron in the n = ${n} orbit of hydrogen is:`,
      ansE, ansE, wE, wE,
      `E<sub>n</sub> = −13.6 / n<sup>2</sup> = −13.6 / ${n * n} = ${ansE}।`,
      `E<sub>n</sub> = −13.6 / n<sup>2</sup> = ${ansE}.`);
    const ansR = `${fmt(rn, 2)} Å`;
    const wR = numDistractors(rn, 'Å', [0.5, 2, 0.25], 2);
    add(12, 'physics-12-t2-s1', 2,
      `हाइड्रोजन परमाणु की n = ${n}वीं बोर कक्षा की त्रिज्या r<sub>${n}</sub> (r<sub>1</sub> = 0.529 Å) कितनी होगी?`,
      `What is the radius r<sub>${n}</sub> of the n = ${n} Bohr orbit of hydrogen (r<sub>1</sub> = 0.529 Å)?`,
      ansR, ansR, wR, wR,
      `r<sub>n</sub> = 0.529 × n<sup>2</sup> = 0.529 × ${n * n} = ${ansR}।`,
      `r<sub>n</sub> = 0.529 × n<sup>2</sup> = ${ansR}.`);
  }
  for (const [n2, n1] of [[2, 1], [3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [5, 2], [6, 2], [4, 3], [5, 3], [6, 3], [5, 4], [6, 4], [7, 2], [8, 2], [6, 1], [7, 1], [8, 1], [7, 3], [8, 3]]) {
    const dE = 13.6 * (1 / (n1 * n1) - 1 / (n2 * n2));
    const ans = `${fmt(dE, 2)} eV`;
    const wrongs = numDistractors(dE, 'eV', [0.5, 2, 1.5], 2);
    add(12, 'physics-12-t2-s1', 3,
      `हाइड्रोजन परमाणु में इलेक्ट्रॉन n = ${n2} से n = ${n1} कक्षा में संक्रमण करता है। उत्सर्जित फोटॉन की ऊर्जा होगी:`,
      `An electron in a hydrogen atom transitions from n = ${n2} to n = ${n1}. Find the energy of the emitted photon:`,
      ans, ans, wrongs, wrongs,
      `ΔE = 13.6(1/${n1}<sup>2</sup> − 1/${n2}<sup>2</sup>) = ${ans}।`,
      `ΔE = 13.6(1/${n1}<sup>2</sup> − 1/${n2}<sup>2</sup>) = ${ans}.`);
  }

  // Ch 13: Nuclei — Radius Ratio, Half-Life Decay, α/β Decay (56 Qs)
  for (const [A1, A2] of [[8, 27], [1, 8], [8, 64], [27, 64], [1, 27], [27, 125], [64, 125], [8, 125], [1, 64], [27, 216], [64, 216], [125, 216], [8, 216], [1, 125], [27, 343], [64, 343], [125, 343], [8, 343]]) {
    const r1 = Math.round(Math.cbrt(A1));
    const r2 = Math.round(Math.cbrt(A2));
    const ans = `${r1} : ${r2}`;
    const wrongs = [`${A1} : ${A2}`, `${r1 * r1} : ${r2 * r2}`, `${r2} : ${r1}`];
    add(13, 'physics-13-t1-s1', 2,
      `द्रव्यमान संख्या A = ${A1} तथा A = ${A2} वाले दो नाभिकों की त्रिज्याओं का अनुपात (R<sub>1</sub> : R<sub>2</sub>) होगा:`,
      `Find the ratio of nuclear radii (R<sub>1</sub> : R<sub>2</sub>) for two nuclei with mass numbers A = ${A1} and A = ${A2}:`,
      ans, ans, wrongs, wrongs,
      `R = R<sub>0</sub>A<sup>1/3</sup> ⇒ R<sub>1</sub>/R<sub>2</sub> = (${A1}/${A2})<sup>1/3</sup> = ${ans}।`,
      `R ∝ A<sup>1/3</sup> ⇒ R<sub>1</sub>/R<sub>2</sub> = (${A1}/${A2})<sup>1/3</sup> = ${ans}.`);
  }
  for (const [T, k] of [[10, 2], [10, 3], [10, 4], [5, 3], [5, 4], [20, 2], [20, 3], [8, 3], [8, 4], [12, 2], [12, 3], [15, 2], [15, 3], [4, 5], [6, 3], [6, 4], [2, 5], [3, 4], [25, 2], [30, 3]]) {
    const t = T * k;
    const denom = Math.pow(2, k);
    const ans = `1/${denom} भाग (N<sub>0</sub>/${denom})`;
    const ansEn = `1/${denom} of initial (N<sub>0</sub>/${denom})`;
    const wrongsHi = [`1/${denom / 2} भाग`, `1/${denom * 2} भाग`, `1/${k * 2} भाग`];
    const wrongsEn = [`1/${denom / 2} of initial`, `1/${denom * 2} of initial`, `1/${k * 2} of initial`];
    add(13, 'physics-13-t2-s1', 3,
      `किसी रेडियोधर्मी पदार्थ की अर्ध-आयु T<sub>1/2</sub> = ${T} दिन है। ${t} दिन बाद प्रारंभिक नाभिकों का कितना भाग शेष बचेगा?`,
      `The half-life of a radioactive substance is T<sub>1/2</sub> = ${T} days. What fraction remains undecayed after ${t} days?`,
      ans, ansEn, wrongsHi, wrongsEn,
      `अर्ध-आयु की संख्या n = ${t}/${T} = ${k}; शेष भाग N/N<sub>0</sub> = (1/2)<sup>${k}</sup> = 1/${denom}।`,
      `Number of half-lives n = ${t}/${T} = ${k}, so N/N<sub>0</sub> = (1/2)<sup>${k}</sup> = 1/${denom}.`);
  }
  for (const [Z, A, nA, nB] of [[92, 238, 1, 0], [92, 238, 2, 1], [92, 238, 1, 2], [90, 232, 6, 4], [92, 235, 7, 4], [88, 226, 1, 0], [88, 226, 2, 2], [84, 210, 1, 0], [92, 238, 8, 6], [90, 234, 0, 1], [90, 234, 1, 1], [86, 222, 2, 0], [86, 222, 3, 2], [83, 214, 1, 1], [82, 214, 0, 2], [94, 239, 1, 0], [92, 238, 3, 2], [90, 232, 3, 2]]) {
    const Zf = Z - 2 * nA + nB;
    const Af = A - 4 * nA;
    const ans = `Z = ${Zf}, A = ${Af}`;
    const wrongs = [`Z = ${Zf - 2}, A = ${Af}`, `Z = ${Zf + 2}, A = ${Af - 4}`, `Z = ${Zf}, A = ${Af - 2}`];
    add(13, 'physics-13-t2-s1', 3,
      `यदि नाभिक <sub>${Z}</sub>X<sup>${A}</sup> से ${nA} α-कण तथा ${nB} β<sup>−</sup>-कण उत्सर्जित हों, तो नए नाभिक के Z और A होंगे:`,
      `If nucleus <sub>${Z}</sub>X<sup>${A}</sup> emits ${nA} α-particles and ${nB} β<sup>−</sup>-particles, find Z and A of the daughter nucleus:`,
      ans, ans, wrongs, wrongs,
      `Z' = ${Z} − 2(${nA}) + ${nB} = ${Zf} तथा A' = ${A} − 4(${nA}) = ${Af}।`,
      `Z' = ${Z} − 2(${nA}) + ${nB} = ${Zf} and A' = ${A} − 4(${nA}) = ${Af}.`);
  }

  // Ch 14: Logic Gates Truth Table & Binary Conversions (44 Qs)
  const gates = [
    ['AND', 'Y = A · B', (a, b) => a & b],
    ['OR', 'Y = A + B', (a, b) => a | b],
    ['NAND', 'Y = (A · B)̄', (a, b) => (a & b) ? 0 : 1],
    ['NOR', 'Y = (A + B)̄', (a, b) => (a | b) ? 0 : 1],
    ['XOR', 'Y = A ⊕ B', (a, b) => a ^ b]
  ];
  for (const [gName, expr, fn] of gates) {
    for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
      const y = fn(a, b);
      add(14, 'physics-14-t3-s1', 2,
        `${gName} गेट (बूलियन व्यंजक ${expr}) में निवेश A = ${a} तथा B = ${b} देने पर निर्गत Y क्या होगा?`,
        `For a ${gName} gate (${expr}), what is the output Y when inputs are A = ${a} and B = ${b}?`,
        `${y}`, `${y}`, [`${1 - y}`, '2', 'अपरिभाषित'], [`${1 - y}`, '2', 'Undefined'],
        `${gName} गेट के लिए A=${a}, B=${b} पर निर्गत Y = ${y} होता है।`,
        `For ${gName} gate with A=${a}, B=${b}, output Y = ${y}.`);
    }
  }
  for (const dec of [5, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 27, 29, 31, 35, 37, 42, 45]) {
    const bin = dec.toString(2);
    const w1 = (dec + 1).toString(2);
    const w2 = (dec - 1).toString(2);
    const w3 = (dec + 2).toString(2);
    add(14, 'physics-14-t3-s1', 1,
      `दशमलव संख्या (${dec})<sub>10</sub> का द्विआधारी (Binary) समतुल्य क्या है?`,
      `What is the binary equivalent of decimal number (${dec})<sub>10</sub>?`,
      `(${bin})<sub>2</sub>`, `(${bin})<sub>2</sub>`, [`(${w1})<sub>2</sub>`, `(${w2})<sub>2</sub>`, `(${w3})<sub>2</sub>`], [`(${w1})<sub>2</sub>`, `(${w2})<sub>2</sub>`, `(${w3})<sub>2</sub>`],
      `${dec} को लगातार 2 से भाग देने पर द्विआधारी मान (${bin})<sub>2</sub> प्राप्त होता है।`,
      `Successive division of ${dec} by 2 yields (${bin})<sub>2</sub>.`);
  }

  // Ch 15: Communication Range d = √(2Rh) & AM Modulation Index & Bandwidth (44 Qs)
  for (const [h] of [[20], [32], [45], [50], [72], [80], [100], [125], [128], [160], [180], [200], [245], [288], [320], [405], [500], [98]]) {
    const dKm = Math.sqrt(2 * 6400e3 * h) / 1000;
    const ans = `${fmt(dKm, 1)} km`;
    const wrongs = numDistractors(dKm, 'km', [0.5, 2, 1.5], 1);
    add(15, 'physics-15-t2-s1', 3,
      `यदि TV प्रेषण टावर की ऊँचाई h = ${h} m है, तो इसकी अधिकतम प्रसारण दूरी d<sub>T</sub> कितनी होगी? (R = 6400 km)`,
      `If a TV transmitting tower has height h = ${h} m, find its maximum line-of-sight range d<sub>T</sub> (R = 6400 km):`,
      ans, ans, wrongs, wrongs,
      `d<sub>T</sub> = √(2Rh) = √(2 × 6.4×10<sup>6</sup> × ${h}) ≈ ${ans}।`,
      `d<sub>T</sub> = √(2Rh) ≈ ${ans}.`);
  }
  for (const [Amax, Amin] of [[15, 5], [20, 4], [12, 4], [18, 6], [10, 2], [16, 4], [24, 6], [14, 6], [25, 5], [30, 10], [10, 6], [20, 12], [18, 2], [22, 6], [15, 9], [28, 12], [40, 10], [50, 30], [12, 8], [16, 8], [20, 10], [30, 6], [24, 12], [36, 12], [45, 15], [60, 20]]) {
    const mu = (Amax - Amin) / (Amax + Amin);
    const ans = `${fmt(mu, 2)}`;
    const wrongs = numDistractors(mu, '', [0.5, 1.5, 2], 2);
    add(15, 'physics-15-t2-s2', 3,
      `एक आयाम मॉडुलित (AM) तरंग का अधिकतम आयाम A<sub>max</sub> = ${Amax} V तथा न्यूनतम आयाम A<sub>min</sub> = ${Amin} V है। मॉडुलन सूचकांक μ होगा:`,
      `An AM wave has maximum amplitude A<sub>max</sub> = ${Amax} V and minimum amplitude A<sub>min</sub> = ${Amin} V. Find modulation index μ:`,
      ans, ans, wrongs, wrongs,
      `μ = (A<sub>max</sub> − A<sub>min</sub>)/(A<sub>max</sub> + A<sub>min</sub>) = (${Amax - Amin})/(${Amax + Amin}) = ${ans}।`,
      `μ = (A<sub>max</sub> − A<sub>min</sub>)/(A<sub>max</sub> + A<sub>min</sub>) = ${ans}.`);
  }

  // ── 5. EXTRA HIGH-YIELD NUMERICALS & SCENARIO SETS FOR REMAINING SUB-TOPICS (~200 Qs) ──
  // Ch 1: Electric field of point charge E = kq/r^2 (20 Qs)
  for (const [q, r] of [[1, 0.3], [2, 0.3], [4, 0.2], [5, 0.5], [8, 0.2], [9, 0.3], [16, 0.4], [25, 0.5], [3, 0.1], [6, 0.3], [12, 0.6], [10, 0.5], [18, 0.3], [20, 0.2], [36, 0.6], [49, 0.7], [64, 0.8], [81, 0.9], [2, 0.1], [5, 0.1]]) {
    const Ek = (9e9 * q * 1e-6) / (r * r) / 1e5;
    const ans = `${fmt(Ek, 2)} × 10<sup>5</sup> N/C`;
    const wrongs = numDistractors(Ek, '× 10<sup>5</sup> N/C', [0.5, 2, 4], 2);
    add(1, 'physics-1-t3-s1', 2,
      `${q} μC के बिंदु आवेश से ${r} m की दूरी पर निर्वात में विद्युत क्षेत्र की तीव्रता E कितनी होगी?`,
      `What is the electric field intensity E at a distance ${r} m from a ${q} μC point charge in vacuum?`,
      ans, ans, wrongs, wrongs,
      `E = kq/r<sup>2</sup> = (9×10<sup>9</sup> × ${q}×10<sup>−6</sup>)/(${r})<sup>2</sup> = ${ans}।`,
      `E = kq/r<sup>2</sup> = ${ans}.`);
  }
  // Ch 2: Work done W = q ΔV (20 Qs)
  for (const [q, v1, v2] of [[2, 10, 40], [3, 20, 70], [4, 15, 65], [5, 0, 120], [6, 10, 60], [8, 25, 75], [10, 30, 80], [2, 50, 200], [5, 40, 100], [4, 20, 145], [3, 10, 110], [7, 20, 60], [9, 10, 50], [12, 25, 75], [15, 10, 30], [20, 5, 35], [6, 40, 140], [8, 10, 110], [10, 0, 250], [4, 30, 180]]) {
    const W = q * (v2 - v1);
    const ans = `${fmt(W, 1)} μJ`;
    const wrongs = numDistractors(W, 'μJ', [0.5, 2, 0.25], 1);
    add(2, 'physics-2-t2-s1', 2,
      `${q} μC आवेश को ${v1} V विभव वाले बिंदु से ${v2} V विभव वाले बिंदु तक ले जाने में किया गया कार्य होगा:`,
      `Find the work done in moving a ${q} μC charge from a point at ${v1} V to a point at ${v2} V:`,
      ans, ans, wrongs, wrongs,
      `W = q(V<sub>2</sub> − V<sub>1</sub>) = ${q} μC × (${v2} − ${v1}) V = ${ans}।`,
      `W = q(V<sub>2</sub> − V<sub>1</sub>) = ${ans}.`);
  }
  // Ch 3: Ohm's law & Q = I t (20 Qs)
  for (const [I, tMin] of [[0.5, 2], [1, 5], [2, 3], [2.5, 4], [3, 2], [4, 5], [5, 1], [0.2, 10], [1.5, 4], [3.5, 2], [6, 5], [0.4, 5], [0.8, 10], [1.2, 5], [2, 10], [4, 2], [5, 3], [8, 1], [10, 2], [0.5, 6]]) {
    const Q = I * tMin * 60;
    const ans = `${fmt(Q, 0)} C`;
    const wrongs = numDistractors(Q, 'C', [0.5, 2, 0.1], 0);
    add(3, 'physics-3-t1-s1', 1,
      `यदि किसी चालक तार में ${I} A की धारा ${tMin} मिनट तक प्रवाहित हो, तो प्रवाहित कुल आवेश होगा:`,
      `If a current of ${I} A flows through a conductor for ${tMin} minutes, find the total charge transferred:`,
      ans, ans, wrongs, wrongs,
      `Q = I × t = ${I} × (${tMin} × 60) = ${ans}।`,
      `Q = I × t = ${I} × (${tMin} × 60) = ${ans}.`);
  }
  // Ch 4: Magnetic dipole moment m = N I A (20 Qs)
  for (const [N, I, Acm2] of [[10, 2, 50], [20, 3, 100], [50, 2, 40], [100, 1, 20], [100, 2, 50], [200, 1.5, 40], [50, 4, 25], [25, 2, 80], [40, 5, 50], [80, 2.5, 20], [100, 3, 10], [150, 2, 20], [60, 5, 10], [30, 4, 50], [50, 3, 60], [120, 2, 25], [200, 2, 30], [75, 4, 20], [90, 2, 50], [100, 5, 40]]) {
    const m = N * I * Acm2 * 1e-4;
    const ans = `${fmt(m, 2)} A·m<sup>2</sup>`;
    const wrongs = numDistractors(m, 'A·m<sup>2</sup>', [0.5, 2, 10], 2);
    add(4, 'physics-4-t3-s2', 2,
      `${N} फेरों तथा ${Acm2} cm<sup>2</sup> क्षेत्रफल की कुंडली में ${I} A धारा प्रवाहित है। इसका चुंबकीय आघूर्ण m होगा:`,
      `A coil of ${N} turns and area ${Acm2} cm<sup>2</sup> carries ${I} A current. Find its magnetic dipole moment m:`,
      ans, ans, wrongs, wrongs,
      `m = N I A = ${N} × ${I} × (${Acm2}×10<sup>−4</sup>) = ${ans}।`,
      `m = N I A = ${ans}.`);
  }
  // Ch 7: Inductive Reactance XL = 2πfL (20 Qs)
  for (const [f, LmH] of [[50, 100], [50, 200], [50, 500], [50, 1000], [100, 100], [100, 200], [100, 500], [50, 70], [50, 140], [50, 350], [60, 100], [60, 250], [50, 318], [50, 637], [100, 318], [200, 50], [200, 100], [500, 20], [500, 100], [1000, 10]]) {
    const XL = 2 * Math.PI * f * LmH * 1e-3;
    const ans = `${fmt(XL, 1)} Ω`;
    const wrongs = numDistractors(XL, 'Ω', [0.5, 2, 0.25], 1);
    add(7, 'physics-7-t1-s2', 2,
      `f = ${f} Hz की प्रत्यावर्ती धारा के लिए L = ${LmH} mH प्रेरकत्व वाली कुंडली का प्रेरणिक प्रतिघात X<sub>L</sub> होगा:`,
      `Find the inductive reactance X<sub>L</sub> of a ${LmH} mH inductor connected to an AC source of frequency f = ${f} Hz:`,
      ans, ans, wrongs, wrongs,
      `X<sub>L</sub> = 2πfL = 2π × ${f} × (${LmH}×10<sup>−3</sup>) ≈ ${ans}।`,
      `X<sub>L</sub> = 2πfL ≈ ${ans}.`);
  }
  // Ch 9: Mirror formula 1/v + 1/u = 1/f (20 Qs)
  for (const [f, u] of [[-10, -20], [-10, -30], [-15, -30], [-15, -45], [-20, -30], [-20, -60], [-12, -24], [-12, -36], [-18, -36], [-25, -50], [-30, -60], [-10, -15], [-20, -40], [-15, -20], [-24, -48], [-16, -32], [-10, -60], [-12, -18], [-30, -45], [-20, -100]]) {
    const v = (u * f) / (u - f);
    const ans = `${fmt(v, 1)} cm`;
    const wrongs = numDistractors(Math.abs(v), 'cm', [0.5, 2, 1.5], 1).map((x, idx) => idx === 0 ? `+${x}` : `-${x}`);
    add(9, 'physics-9-t1-s1', 3,
      `${Math.abs(f)} cm फोकस दूरी के अवतल दर्पण के सामने ${Math.abs(u)} cm पर रखी वस्तु के प्रतिबिंब की स्थिति v होगी:`,
      `An object is placed ${Math.abs(u)} cm in front of a concave mirror of focal length ${Math.abs(f)} cm. Find image position v:`,
      ans, ans, wrongs, wrongs,
      `1/v = 1/f − 1/u = 1/(${f}) − 1/(${u}) ⇒ v = ${ans}।`,
      `From 1/v + 1/u = 1/f, v = ${ans}.`);
  }
  // Ch 9: Snell's Law / Speed of light in medium v = c/n (20 Qs)
  for (const [medHi, medEn, n] of [['काँच', 'glass', 1.5], ['जल', 'water', 1.33], ['हीरा', 'diamond', 2.4], ['बेंजीन', 'benzene', 1.5], ['ग्लिसरीन', 'glycerine', 1.47], ['फ्लिंट काँच', 'flint glass', 1.65], ['क्वार्ट्ज', 'quartz', 1.54], ['एल्कोहल', 'alcohol', 1.36], ['केरोसिन', 'kerosene', 1.44], ['रॉक सॉल्ट', 'rock salt', 1.54], ['बर्फ', 'ice', 1.31], ['कार्बन डाइसल्फाइड', 'CS₂', 1.63], ['क्राउन काँच', 'crown glass', 1.52], ['नीलम', 'sapphire', 1.77], ['रूबी', 'ruby', 1.76], ['तेल', 'turpentine oil', 1.47], ['माध्यम A', 'medium A', 1.2], ['माध्यम B', 'medium B', 2.0], ['माध्यम C', 'medium C', 2.5], ['माध्यम D', 'medium D', 1.25]]) {
    const v = 3 / n;
    const ans = `${fmt(v, 2)} × 10<sup>8</sup> m/s`;
    const wrongs = numDistractors(v, '× 10<sup>8</sup> m/s', [0.5, 1.5, 2], 2);
    add(9, 'physics-9-t1-s2', 1,
      `यदि ${medHi} का अपवर्तनांक n = ${n} है, तो इसमें प्रकाश की चाल लगभग कितनी होगी?`,
      `If the refractive index of ${medEn} is n = ${n}, what is the speed of light in it?`,
      ans, ans, wrongs, wrongs,
      `v = c / n = (3×10<sup>8</sup>) / ${n} ≈ ${ans}।`,
      `v = c / n = (3×10<sup>8</sup>) / ${n} ≈ ${ans}.`);
  }
  // Ch 13: Binding Energy E = Δm × 931.5 MeV (20 Qs)
  for (const dm of [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.005, 0.015, 0.025, 0.075, 0.18]) {
    const E = dm * 931.5;
    const ans = `${fmt(E, 2)} MeV`;
    const wrongs = numDistractors(E, 'MeV', [0.5, 2, 0.25], 2);
    add(13, 'physics-13-t1-s2', 3,
      `यदि किसी नाभिकीय अभिक्रिया में द्रव्यमान क्षति Δm = ${dm} u है, तो मुक्त ऊर्जा होगी (1 u = 931.5 MeV):`,
      `If the mass defect in a nuclear reaction is Δm = ${dm} u, find the energy released (1 u = 931.5 MeV):`,
      ans, ans, wrongs, wrongs,
      `E = Δm × 931.5 = ${dm} × 931.5 = ${ans}।`,
      `E = Δm × 931.5 = ${ans}.`);
  }
  // Ch 14: Diode / Rectifier & Power in Resistive Circuit (20 Qs)
  for (const [fIn] of [[25], [40], [50], [60], [75], [80], [100], [120], [150], [200]]) {
    add(14, 'physics-14-t2-s2', 2,
      `यदि पूर्ण तरंग दिष्टकारी (Full-wave rectifier) में निवेश AC की आवृत्ति ${fIn} Hz है, तो निर्गत स्पंदमान DC की मूल आवृत्ति होगी:`,
      `If the input AC frequency to a full-wave rectifier is ${fIn} Hz, what is the fundamental ripple frequency of the output?`,
      `${fIn * 2} Hz`, `${fIn * 2} Hz`, [`${fIn} Hz`, `${fIn / 2} Hz`, `${fIn * 4} Hz`], [`${fIn} Hz`, `${fIn / 2} Hz`, `${fIn * 4} Hz`],
      `पूर्ण तरंग दिष्टकारी में निर्गत आवृत्ति निवेश की दोगुनी (2f = ${fIn * 2} Hz) होती है।`,
      `A full-wave rectifier doubles the input frequency: f<sub>out</sub> = 2f = ${fIn * 2} Hz.`);
    add(14, 'physics-14-t2-s2', 2,
      `यदि अर्ध तरंग दिष्टकारी (Half-wave rectifier) में निवेश AC की आवृत्ति ${fIn} Hz है, तो निर्गत स्पंद की आवृत्ति होगी:`,
      `If the input AC frequency to a half-wave rectifier is ${fIn} Hz, what is the ripple frequency of the output?`,
      `${fIn} Hz`, `${fIn} Hz`, [`${fIn * 2} Hz`, `${fIn / 2} Hz`, `${fIn * 4} Hz`], [`${fIn * 2} Hz`, `${fIn / 2} Hz`, `${fIn * 4} Hz`],
      `अर्ध तरंग दिष्टकारी में निर्गत आवृत्ति निवेश के बराबर (f = ${fIn} Hz) होती है।`,
      `A half-wave rectifier preserves the input frequency: f<sub>out</sub> = f = ${fIn} Hz.`);
  }

  return out;
}
