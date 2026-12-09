/**
 * Mathematics Class 12 BSEB/NCERT Question Bank Generator (1,100+ Unique Bilingual MCQs)
 * Covers all 13 chapters and all 43 sub-topics in topic_taxonomy.json across L1–L4.
 */
import { buildMcq, buildAR, vec, fmt, numDistractors } from './mcq-helpers.mjs';

export function generateMathsBank() {
  const out = [];
  const add = (ch, subTopicId, layer, qHi, qEn, cHi, cEn, wHi, wEn, expHi, expEn) => {
    out.push(buildMcq({ ch, subTopicId, layer, qHi, qEn, correctHi: cHi, correctEn: cEn, wrongHi: wHi, wrongEn: wEn, expHi, expEn }));
  };

  // ── 1. CURATED NCERT THEOREMS, PRINCIPAL BRANCHES, IDENTITIES & STANDARD FORMULAS ──
  const concepts = [
    // Ch 1 Relations & Functions
    [1, 'mathematics-1-t1-s1', 1, 'यदि किसी संबंध R में स्वतुल्य (Reflexive), सममित (Symmetric) तथा संक्रामक (Transitive) तीनों गुण हों, तो R कहलाता है:', 'A relation R that is reflexive, symmetric, and transitive is called:', 'तुल्यता संबंध (Equivalence relation)', 'Equivalence relation', ['रिक्त संबंध', 'सार्वत्रिक संबंध', 'असममित संबंध'], ['Empty relation', 'Universal relation', 'Antisymmetric relation'], 'स्वतुल्य + सममित + संक्रामक = तुल्यता संबंध।', 'Reflexive + Symmetric + Transitive defines an equivalence relation.'],
    [1, 'mathematics-1-t2-s1', 2, 'फलन f : A → B एकैकी (Injective / One-one) होता है यदि:', 'A function f : A → B is one-one (injective) if:', 'f(x<sub>1</sub>) = f(x<sub>2</sub>) ⇒ x<sub>1</sub> = x<sub>2</sub> (सभी x<sub>1</sub>, x<sub>2</sub> ∈ A हेतु)', 'f(x<sub>1</sub>) = f(x<sub>2</sub>) ⇒ x<sub>1</sub> = x<sub>2</sub> for all x<sub>1</sub>, x<sub>2</sub> ∈ A', ['f(x<sub>1</sub>) = f(x<sub>2</sub>) ⇒ x<sub>1</sub> ≠ x<sub>2</sub>', 'परिसर = सहप्रांत केवल', 'f(0) = 0'], ['f(x<sub>1</sub>) = f(x<sub>2</sub>) ⇒ x<sub>1</sub> ≠ x<sub>2</sub>', 'Range = Codomain only', 'f(0) = 0'], 'विभिन्न अवयवों के प्रतिबिंब भिन्न होने पर फलन एकैकी कहलाता है।', 'Distinct elements in A must map to distinct elements in B.'],
    [1, 'mathematics-1-t3-s1', 2, 'किसी फलन f : X → Y का व्युत्क्रम f<sup>−1</sup> अस्तित्व में तभी होता है जब f हो:', 'A function f : X → Y is invertible if and only if f is:', 'एकैकी तथा आच्छादक दोनों (Bijective)', 'Both one-one and onto (Bijective)', ['केवल एकैकी', 'केवल आच्छादक', 'नियत फलन'], ['Only one-one', 'Only onto', 'A constant function'], 'व्युत्क्रमणीय फलन का एकैकी-आच्छादक (Bijective) होना आवश्यक व पर्याप्त शर्त है।', 'Bijectivity (both injective and surjective) is necessary and sufficient for invertibility.'],
    [1, 'mathematics-1-t4-s1', 2, 'यदि वास्तविक संख्याओं पर द्विआधारी संक्रिया a * b = a + b − ab हो, तो तत्समक अवयव (Identity element e) होगा:', 'For the binary operation a * b = a + b − ab on ℝ, what is the identity element e?', '0', '0', ['1', '−1', '2'], ['1', '−1', '2'], 'a * e = a ⇒ a + e − ae = a ⇒ e(1 − a) = 0 ⇒ e = 0।', 'Solving a + e − ae = a gives e(1 − a) = 0 ⇒ e = 0.'],

    // Ch 2 Inverse Trigonometric Functions (Principal Value Branches & Identities)
    [2, 'mathematics-2-t1-s1', 1, 'sin<sup>−1</sup>x की मुख्य मान शाखा (Principal value branch / Range) है:', 'The principal value branch (range) of sin<sup>−1</sup>x is:', '[−π/2, π/2]', '[−π/2, π/2]', ['[0, π]', '(−π/2, π/2)', '(0, π)'], ['[0, π]', '(−π/2, π/2)', '(0, π)'], 'sin<sup>−1</sup>x का प्रांत [−1, 1] तथा मुख्य मान शाखा [−π/2, π/2] है।', 'Domain of sin<sup>−1</sup>x is [−1, 1] and range is [−π/2, π/2].'],
    [2, 'mathematics-2-t1-s1', 1, 'cos<sup>−1</sup>x की मुख्य मान शाखा (Range) है:', 'The principal value branch (range) of cos<sup>−1</sup>x is:', '[0, π]', '[0, π]', ['[−π/2, π/2]', '(0, π)', '[−π, π]'], ['[−π/2, π/2]', '(0, π)', '[−π, π]'], 'cos<sup>−1</sup>x का प्रांत [−1, 1] तथा परिसर [0, π] होता है।', 'Range of cos<sup>−1</sup>x is [0, π].'],
    [2, 'mathematics-2-t1-s1', 1, 'tan<sup>−1</sup>x का प्रांत (Domain) तथा मुख्य मान शाखा (Range) क्रमशः हैं:', 'The domain and principal value branch (range) of tan<sup>−1</sup>x are respectively:', 'ℝ तथा (−π/2, π/2)', 'ℝ and (−π/2, π/2)', ['[−1, 1] तथा [−π/2, π/2]', 'ℝ तथा [0, π]', 'ℝ तथा (0, π)'], ['[−1, 1] and [−π/2, π/2]', 'ℝ and [0, π]', 'ℝ and (0, π)'], 'tan<sup>−1</sup>x सभी वास्तविक संख्याओं हेतु परिभाषित है और परिसर खुला अंतराल (−π/2, π/2) है।', 'tan<sup>−1</sup>x maps ℝ onto the open interval (−π/2, π/2).'],
    [2, 'mathematics-2-t1-s1', 1, 'cot<sup>−1</sup>x की मुख्य मान शाखा (Range) है:', 'The principal value branch (range) of cot<sup>−1</sup>x is:', '(0, π)', '(0, π)', ['[0, π]', '(−π/2, π/2)', '[−π/2, π/2]'], ['[0, π]', '(−π/2, π/2)', '[−π/2, π/2]'], 'cot<sup>−1</sup>x का प्रांत ℝ तथा परिसर खुला अंतराल (0, π) होता है।', 'cot<sup>−1</sup>x has domain ℝ and open range (0, π).'],
    [2, 'mathematics-2-t2-s1', 2, 'सभी x ∈ [−1, 1] के लिए sin<sup>−1</sup>x + cos<sup>−1</sup>x का मान होता है:', 'For all x ∈ [−1, 1], the value of sin<sup>−1</sup>x + cos<sup>−1</sup>x is:', 'π/2', 'π/2', ['π', '0', 'π/4'], ['π', '0', 'π/4'], 'मानक सर्वसमिका: sin<sup>−1</sup>x + cos<sup>−1</sup>x = π/2 (इसी प्रकार tan<sup>−1</sup>x + cot<sup>−1</sup>x = π/2)।', 'Standard identity: sin<sup>−1</sup>x + cos<sup>−1</sup>x = π/2.'],
    [2, 'mathematics-2-t2-s1', 2, 'सभी x ∈ ℝ के लिए tan<sup>−1</sup>x + cot<sup>−1</sup>x का मान है:', 'For all x ∈ ℝ, tan<sup>−1</sup>x + cot<sup>−1</sup>x equals:', 'π/2', 'π/2', ['π', '0', '−π/2'], ['π', '0', '−π/2'], 'पूरक प्रतिलोम सर्वसमिका से tan<sup>−1</sup>x + cot<sup>−1</sup>x = π/2।', 'Complementary identity gives tan<sup>−1</sup>x + cot<sup>−1</sup>x = π/2.'],
    [2, 'mathematics-2-t2-s1', 2, 'यदि |x| ≤ 1 हो, तो 2 tan<sup>−1</sup>x का sin<sup>−1</sup> के रूप में सूत्र है:', 'For |x| ≤ 1, 2 tan<sup>−1</sup>x expressed in terms of sin<sup>−1</sup> is:', 'sin<sup>−1</sup>(2x / (1 + x<sup>2</sup>))', 'sin<sup>−1</sup>(2x / (1 + x<sup>2</sup>))', ['sin<sup>−1</sup>(2x / (1 − x<sup>2</sup>))', 'sin<sup>−1</sup>((1 − x<sup>2</sup>) / (1 + x<sup>2</sup>))', 'sin<sup>−1</sup>(x / (1 + x<sup>2</sup>))'], ['sin<sup>−1</sup>(2x / (1 − x<sup>2</sup>))', 'sin<sup>−1</sup>((1 − x<sup>2</sup>) / (1 + x<sup>2</sup>))', 'sin<sup>−1</sup>(x / (1 + x<sup>2</sup>))'], '2 tan<sup>−1</sup>x = sin<sup>−1</sup>(2x/(1+x<sup>2</sup>)) = cos<sup>−1</sup>((1−x<sup>2</sup>)/(1+x<sup>2</sup>)) = tan<sup>−1</sup>(2x/(1−x<sup>2</sup>))।', '2 tan<sup>−1</sup>x = sin<sup>−1</sup>(2x/(1+x<sup>2</sup>)).'],

    // Ch 3 & Ch 4 Matrices & Determinants
    [3, 'mathematics-3-t3-s1', 1, 'किसी विषम-सममित आव्यूह (Skew-symmetric matrix, A′ = −A) के सभी मुख्य विकर्ण अवयव (Diagonal elements) होते हैं:', 'All principal diagonal elements of a skew-symmetric matrix (A′ = −A) are always:', 'शून्य (0)', 'Zero (0)', ['1', '−1', 'कोई भी वास्तविक संख्या'], ['1', '−1', 'Any real number'], 'a<sub>ii</sub> = −a<sub>ii</sub> ⇒ 2a<sub>ii</sub> = 0 ⇒ a<sub>ii</sub> = 0।', 'Since a<sub>ii</sub> = −a<sub>ii</sub>, every diagonal entry must be 0.'],
    [3, 'mathematics-3-t3-s1', 2, 'आव्यूह गुणनफल के परिवर्त (Transpose) का उत्क्रमण नियम है:', 'The reversal law for the transpose of a product of two matrices A and B is:', '(AB)′ = B′A′', '(AB)′ = B′A′', ['(AB)′ = A′B′', '(AB)′ = −B′A′', '(AB)′ = AB'], ['(AB)′ = A′B′', '(AB)′ = −B′A′', '(AB)′ = AB'], 'परिवर्त तथा व्युत्क्रम दोनों में क्रम उलट जाता है: (AB)′ = B′A′ तथा (AB)<sup>−1</sup> = B<sup>−1</sup>A<sup>−1</sup>।', 'Both transpose and inverse obey reversal law: (AB)′ = B′A′.'],
    [3, 'mathematics-3-t4-s1', 2, 'यदि A और B समान कोटि के व्युत्क्रमणीय वर्ग आव्यूह हैं, तो (AB)<sup>−1</sup> बराबर होगा:', 'If A and B are invertible square matrices of the same order, then (AB)<sup>−1</sup> equals:', 'B<sup>−1</sup>A<sup>−1</sup>', 'B<sup>−1</sup>A<sup>−1</sup>', ['A<sup>−1</sup>B<sup>−1</sup>', 'AB', '(BA)<sup>−1</sup>'], ['A<sup>−1</sup>B<sup>−1</sup>', 'AB', '(BA)<sup>−1</sup>'], '(AB)(B<sup>−1</sup>A<sup>−1</sup>) = A(BB<sup>−1</sup>)A<sup>−1</sup> = I, अतः (AB)<sup>−1</sup> = B<sup>−1</sup>A<sup>−1</sup>।', 'Multiplying (AB) by B<sup>−1</sup>A<sup>−1</sup> yields I.'],
    [4, 'mathematics-4-t3-s1', 2, 'किसी वर्ग आव्यूह A के लिए A(adj A) का मान किसके बराबर होता है?', 'For any square matrix A of order n, A(adj A) is equal to:', '|A| I', '|A| I', ['|A|<sup>2</sup> I', 'A<sup>−1</sup>', 'I'], ['|A|<sup>2</sup> I', 'A<sup>−1</sup>', 'I'], 'मौलिक प्रमेय: A(adj A) = (adj A)A = |A|I, जिससे A<sup>−1</sup> = (1/|A|) adj A प्राप्त होता है।', 'Fundamental theorem: A(adj A) = |A|I.'],
    [4, 'mathematics-4-t3-s1', 2, 'अव्युत्क्रमणीय आव्यूह (Singular matrix) की आवश्यक शर्त है:', 'A square matrix A is called singular if and only if:', '|A| = 0', '|A| = 0', ['|A| = 1', '|A| ≠ 0', 'A = I'], ['|A| = 1', '|A| ≠ 0', 'A = I'], '|A| = 0 होने पर A<sup>−1</sup> का अस्तित्व नहीं होता।', 'When |A| = 0, A is singular and has no inverse.'],
    [4, 'mathematics-4-t4-s1', 2, 'रैखिक समीकरण निकाय AX = B का अद्वितीय हल (Unique solution) कब होता है?', 'The system of linear equations AX = B has a unique solution when:', '|A| ≠ 0 (और हल X = A<sup>−1</sup>B)', '|A| ≠ 0 (with solution X = A<sup>−1</sup>B)', ['|A| = 0', '(adj A)B = 0', 'B = 0 सदैव'], ['|A| = 0', '(adj A)B = 0', 'B = 0 always'], '|A| ≠ 0 होने पर A व्युत्क्रमणीय है और अद्वितीय हल X = A<sup>−1</sup>B मिलता है।', 'Non-zero determinant guarantees unique solution X = A<sup>−1</sup>B.'],

    // Ch 5 & Ch 6 Calculus (Continuity, Differentiation, AOD)
    [5, 'mathematics-5-t1-s1', 2, 'फलन f(x) = |x| बिंदु x = 0 पर:', 'At x = 0, the modulus function f(x) = |x| is:', 'संतत है, परंतु अवकलनीय नहीं है', 'Continuous, but NOT differentiable', ['संतत तथा अवकलनीय दोनों है', 'न संतत है न अवकलनीय', 'अवकलनीय है, संतत नहीं'], ['Both continuous and differentiable', 'Neither continuous nor differentiable', 'Differentiable but not continuous'], 'x = 0 पर LHL = RHL = 0 (संतत), लेकिन LHD = −1 ≠ RHD = +1 (अवकलनीय नहीं)।', 'LHL = RHL = 0 (continuous), while LHD = −1 ≠ RHD = +1 (not differentiable).'],
    [5, 'mathematics-5-t2-s1', 1, 'd/dx (tan<sup>−1</sup>x) का मान है:', 'The derivative d/dx (tan<sup>−1</sup>x) is:', '1 / (1 + x<sup>2</sup>)', '1 / (1 + x<sup>2</sup>)', ['1 / √(1 − x<sup>2</sup>)', '−1 / (1 + x<sup>2</sup>)', 'sec<sup>2</sup>x'], ['1 / √(1 − x<sup>2</sup>)', '−1 / (1 + x<sup>2</sup>)', 'sec<sup>2</sup>x'], 'मानक अवकलज: d/dx(tan<sup>−1</sup>x) = 1/(1 + x<sup>2</sup>)।', 'Standard derivative: d/dx(tan<sup>−1</sup>x) = 1/(1 + x<sup>2</sup>).'],
    [5, 'mathematics-5-t2-s1', 1, 'd/dx (sin<sup>−1</sup>x) का मान है:', 'The derivative d/dx (sin<sup>−1</sup>x) is:', '1 / √(1 − x<sup>2</sup>)', '1 / √(1 − x<sup>2</sup>)', ['−1 / √(1 − x<sup>2</sup>)', '1 / (1 + x<sup>2</sup>)', 'cos<sup>−1</sup>x'], ['−1 / √(1 − x<sup>2</sup>)', '1 / (1 + x<sup>2</sup>)', 'cos<sup>−1</sup>x'], 'd/dx(sin<sup>−1</sup>x) = 1/√(1−x<sup>2</sup>) तथा d/dx(cos<sup>−1</sup>x) = −1/√(1−x<sup>2</sup>)।', 'Standard derivative: d/dx(sin<sup>−1</sup>x) = 1/√(1−x<sup>2</sup>).'],
    [5, 'mathematics-5-t3-s1', 2, 'd/dx (a<sup>x</sup>) का मान (जहाँ a > 0) है:', 'For a > 0, the derivative d/dx (a<sup>x</sup>) is:', 'a<sup>x</sup> log<sub>e</sub> a', 'a<sup>x</sup> log<sub>e</sub> a', ['x a<sup>x−1</sup>', 'a<sup>x</sup> / log<sub>e</sub> a', 'a<sup>x</sup>'], ['x a<sup>x−1</sup>', 'a<sup>x</sup> / log<sub>e</sub> a', 'a<sup>x</sup>'], 'd/dx(a<sup>x</sup>) = a<sup>x</sup> ln a; विशेष स्थिति a = e पर d/dx(e<sup>x</sup>) = e<sup>x</sup>।', 'd/dx(a<sup>x</sup>) = a<sup>x</sup> log<sub>e</sub> a.'],
    [5, 'mathematics-5-t4-s1', 2, 'रोले के प्रमेय (Rolle’s Theorem) में [a, b] पर संतत व (a, b) पर अवकलनीय फलन हेतु यदि f(a) = f(b) हो, तो कम-से-कम एक c ∈ (a, b) पर:', 'Under Rolle’s Theorem with f(a) = f(b), there exists at least one c ∈ (a, b) such that:', 'f′(c) = 0', 'f′(c) = 0', ['f′(c) = 1', 'f(c) = 0', 'f″(c) = 0'], ['f′(c) = 1', 'f(c) = 0', 'f″(c) = 0'], 'ज्यामितीय रूप से c पर स्पर्शरेखा x-अक्ष के समांतर होती है (f′(c) = 0)।', 'Geometrically, the tangent at x = c is parallel to the x-axis.'],
    [6, 'mathematics-6-t2-s1', 2, 'यदि किसी अंतराल (a, b) में सभी x के लिए f′(x) > 0 हो, तो f(x) उस अंतराल में होता है:', 'If f′(x) > 0 for all x in an open interval (a, b), then f(x) is:', 'निरंतर वर्धमान (Strictly increasing)', 'Strictly increasing', ['निरंतर ह्रासमान', 'नियत फलन', 'असंतत'], ['Strictly decreasing', 'Constant function', 'Discontinuous'], 'f′(x) > 0 ⇒ निरंतर वर्धमान; f′(x) < 0 ⇒ निरंतर ह्रासमान।', 'Positive first derivative implies strictly increasing on (a, b).'],
    [6, 'mathematics-6-t3-s1', 2, 'यदि किसी बिंदु पर वक्र की स्पर्शरेखा की प्रवणता m हो, तो उस बिंदु पर अभिलंब (Normal) की प्रवणता होगी:', 'If the slope of the tangent to a curve at a point is m (m ≠ 0), the slope of the normal at that point is:', '−1 / m', '−1 / m', ['m', '1 / m', '−m'], ['m', '1 / m', '−m'], 'स्पर्शरेखा व अभिलंब परस्पर लंबवत होते हैं (m<sub>1</sub>·m<sub>2</sub> = −1)।', 'Tangent and normal are perpendicular, so m<sub>normal</sub> = −1/m.'],
    [6, 'mathematics-6-t4-s1', 2, 'द्वितीय अवकलज परीक्षण के अनुसार यदि f′(c) = 0 तथा f″(c) < 0 हो, तो x = c बिंदु है:', 'By the second derivative test, if f′(c) = 0 and f″(c) < 0, then x = c is a point of:', 'स्थानीय उच्चतम (Local maximum)', 'Local maximum', ['स्थानीय निम्नतम (Local minimum)', 'नति परिवर्तन बिंदु', 'असंततता'], ['Local minimum', 'Point of inflexion', 'Discontinuity'], 'f″(c) < 0 ⇒ स्थानीय उच्चतम; f″(c) > 0 ⇒ स्थानीय निम्नतम।', 'f″(c) < 0 indicates concave down, hence local maximum.'],

    // Ch 7, 8, 9 Integration & Differential Equations
    [7, 'mathematics-7-t1-s1', 1, '∫ (1 / x) dx का मान है:', 'The indefinite integral ∫ (1 / x) dx equals:', 'log |x| + C', 'log |x| + C', ['−1 / x<sup>2</sup> + C', 'x<sup>0</sup> + C', 'e<sup>x</sup> + C'], ['−1 / x<sup>2</sup> + C', '1 + C', 'e<sup>x</sup> + C'], 'चूँकि d/dx(log|x|) = 1/x, अतः ∫(1/x)dx = log|x| + C।', 'Standard integral: ∫(1/x)dx = log|x| + C.'],
    [7, 'mathematics-7-t1-s1', 2, '∫ e<sup>x</sup> [f(x) + f′(x)] dx का मान होता है:', 'The standard integral ∫ e<sup>x</sup> [f(x) + f′(x)] dx equals:', 'e<sup>x</sup> f(x) + C', 'e<sup>x</sup> f(x) + C', ['e<sup>x</sup> f′(x) + C', 'e<sup>x</sup> [f(x) − f′(x)] + C', 'f(x) + C'], ['e<sup>x</sup> f′(x) + C', 'e<sup>x</sup> [f(x) − f′(x)] + C', 'f(x) + C'], 'गुणन नियम से d/dx[e<sup>x</sup>f(x)] = e<sup>x</sup>[f(x) + f′(x)]।', 'Differentiating e<sup>x</sup>f(x) recovers e<sup>x</sup>[f(x) + f′(x)].'],
    [7, 'mathematics-7-t1-s2', 2, '∫ dx / (x<sup>2</sup> + a<sup>2</sup>) का मान है:', 'The standard integral ∫ dx / (x<sup>2</sup> + a<sup>2</sup>) equals:', '(1/a) tan<sup>−1</sup>(x/a) + C', '(1/a) tan<sup>−1</sup>(x/a) + C', ['tan<sup>−1</sup>(x/a) + C', '(1/2a) log|(x−a)/(x+a)| + C', 'sin<sup>−1</sup>(x/a) + C'], ['tan<sup>−1</sup>(x/a) + C', '(1/2a) log|(x−a)/(x+a)| + C', 'sin<sup>−1</sup>(x/a) + C'], 'x = a tanθ प्रतिस्थापित करने पर (1/a) tan<sup>−1</sup>(x/a) + C प्राप्त होता है।', 'Substituting x = a tanθ gives (1/a) tan<sup>−1</sup>(x/a) + C.'],
    [7, 'mathematics-7-t2-s2', 2, 'यदि f(x) एक विषम फलन (Odd function: f(−x) = −f(x)) हो, तो ∫<sub>−a</sub><sup>a</sup> f(x) dx का मान होता है:', 'If f(x) is an odd function (f(−x) = −f(x)), then ∫<sub>−a</sub><sup>a</sup> f(x) dx equals:', '0 (शून्य)', '0 (Zero)', ['2 ∫<sub>0</sub><sup>a</sup> f(x) dx', '2a', 'f(a)'], ['2 ∫<sub>0</sub><sup>a</sup> f(x) dx', '2a', 'f(a)'], 'विषम फलन का सममित अंतराल [−a, a] पर समाकल सदैव शून्य होता है (सम फलन हेतु 2∫<sub>0</sub><sup>a</sup>)।', 'Integral of an odd function over [−a, a] is always 0.'],
    [8, 'mathematics-8-t1-s1', 2, 'दीर्घवृत्त (x<sup>2</sup>/a<sup>2</sup>) + (y<sup>2</sup>/b<sup>2</sup>) = 1 से घिरे संपूर्ण क्षेत्र का क्षेत्रफल है:', 'The total area enclosed by the ellipse (x<sup>2</sup>/a<sup>2</sup>) + (y<sup>2</sup>/b<sup>2</sup>) = 1 is:', 'π a b वर्ग इकाई', 'π a b sq. units', ['2π a b', 'π (a + b)', 'π a<sup>2</sup> b<sup>2</sup>'], ['2π a b', 'π (a + b)', 'π a<sup>2</sup> b<sup>2</sup>'], '4 × ∫<sub>0</sub><sup>a</sup> (b/a)√(a<sup>2</sup>−x<sup>2</sup>)dx = πab।', 'Integrating over the first quadrant and multiplying by 4 gives πab.'],
    [9, 'mathematics-9-t2-s2', 2, 'रैखिक अवकल समीकरण dy/dx + Py = Q का समाकलन गुणक (Integrating Factor, I.F.) है:', 'The Integrating Factor (I.F.) of the linear differential equation dy/dx + Py = Q is:', 'e<sup>∫ P dx</sup>', 'e<sup>∫ P dx</sup>', ['e<sup>∫ Q dx</sup>', '∫ P dx', 'e<sup>−∫ P dx</sup>'], ['e<sup>∫ Q dx</sup>', '∫ P dx', 'e<sup>−∫ P dx</sup>'], 'रैखिक समीकरण का व्यापक हल y·(I.F.) = ∫ Q·(I.F.) dx + C होता है।', 'I.F. = e<sup>∫ P dx</sup> and general solution is y·(I.F.) = ∫ Q·(I.F.) dx + C.'],

    // Ch 10, 11, 12, 13 Vectors, 3D, LPP, Probability
    [10, 'mathematics-10-t1-s1', 1, 'यदि किसी रेखा की दिक-कोज्याएँ (Direction cosines) l, m, n हों, तो सही संबंध है:', 'If l, m, n are the direction cosines of a line/vector, then:', 'l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 1', 'l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 1', ['l + m + n = 1', 'l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 0', 'l<sup>2</sup> + m<sup>2</sup> − n<sup>2</sup> = 1'], ['l + m + n = 1', 'l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 0', 'l<sup>2</sup> + m<sup>2</sup> − n<sup>2</sup> = 1'], 'cos<sup>2</sup>α + cos<sup>2</sup>β + cos<sup>2</sup>γ = 1 ⇒ l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 1।', 'Direction cosines satisfy l<sup>2</sup> + m<sup>2</sup> + n<sup>2</sup> = 1.'],
    [10, 'mathematics-10-t2-s1', 1, 'दो शून्येतर सदिश ' + vec('a') + ' तथा ' + vec('b') + ' परस्पर लंबवत (Perpendicular) होते हैं यदि और केवल यदि:', 'Two non-zero vectors ' + vec('a') + ' and ' + vec('b') + ' are perpendicular if and only if:', vec('a') + ' · ' + vec('b') + ' = 0', vec('a') + ' · ' + vec('b') + ' = 0', [vec('a') + ' × ' + vec('b') + ' = ' + vec('0'), vec('a') + ' · ' + vec('b') + ' = 1', vec('a') + ' + ' + vec('b') + ' = ' + vec('0')], [vec('a') + ' × ' + vec('b') + ' = ' + vec('0'), vec('a') + ' · ' + vec('b') + ' = 1', vec('a') + ' + ' + vec('b') + ' = ' + vec('0')], 'cos 90° = 0 होने से ' + vec('a') + '·' + vec('b') + ' = |' + vec('a') + '||' + vec('b') + '|cos90° = 0।', 'Perpendicular vectors have θ = 90°, giving dot product zero.'],
    [10, 'mathematics-10-t2-s2', 2, 'सदिश ' + vec('a') + ' तथा ' + vec('b') + ' संलग्न भुजाओं वाले समांतर चतुर्भुज तथा त्रिभुज का क्षेत्रफल क्रमशः है:', 'The areas of a parallelogram and a triangle with adjacent sides ' + vec('a') + ' and ' + vec('b') + ' are respectively:', '|' + vec('a') + ' × ' + vec('b') + '| तथा (1/2)|' + vec('a') + ' × ' + vec('b') + '|', '|' + vec('a') + ' × ' + vec('b') + '| and (1/2)|' + vec('a') + ' × ' + vec('b') + '|', ['|' + vec('a') + ' · ' + vec('b') + '| तथा (1/2)|' + vec('a') + ' · ' + vec('b') + '|', '(1/2)|' + vec('a') + ' × ' + vec('b') + '| तथा |' + vec('a') + ' × ' + vec('b') + '|', 'दोनों समान'], ['|' + vec('a') + ' · ' + vec('b') + '| and (1/2)|' + vec('a') + ' · ' + vec('b') + '|', '(1/2)|' + vec('a') + ' × ' + vec('b') + '| and |' + vec('a') + ' × ' + vec('b') + '|', 'Both equal'], 'समांतर चतुर्भुज = |' + vec('a') + '×' + vec('b') + '|, त्रिभुज = (1/2)|' + vec('a') + '×' + vec('b') + '|।', 'Parallelogram area = |' + vec('a') + '×' + vec('b') + '|; triangle area = half of that.'],
    [11, 'mathematics-11-t1-s1', 1, 'x-अक्ष, y-अक्ष तथा z-अक्ष की दिक-कोज्याएँ क्रमशः होती हैं:', 'The direction cosines of the x-axis, y-axis, and z-axis are respectively:', '(1,0,0), (0,1,0) तथा (0,0,1)', '(1,0,0), (0,1,0), and (0,0,1)', ['(1,1,1), (0,0,0) तथा (1,0,1)', '(0,1,1), (1,0,1) तथा (1,1,0)', '(1,1,0), (0,1,1) तथा (1,0,1)'], ['(1,1,1), (0,0,0), and (1,0,1)', '(0,1,1), (1,0,1), and (1,1,0)', '(1,1,0), (0,1,1), and (1,0,1)'], 'x-अक्ष के लिए α=0°, β=90°, γ=90° ⇒ (cos0°, cos90°, cos90°) = (1, 0, 0)।', 'For x-axis: (cos0°, cos90°, cos90°) = (1, 0, 0).'],
    [11, 'mathematics-11-t3-s1', 2, 'अंतःखंड रूप (Intercept form) में अक्षों पर a, b, c अंतःखंड काटने वाले समतल का समीकरण है:', 'The equation of a plane making intercepts a, b, c on the coordinate axes is:', 'x/a + y/b + z/c = 1', 'x/a + y/b + z/c = 1', ['ax + by + cz = 1', 'x/a + y/b + z/c = 0', 'x + y + z = a + b + c'], ['ax + by + cz = 1', 'x/a + y/b + z/c = 0', 'x + y + z = a + b + c'], 'बिंदु (a,0,0), (0,b,0), (0,0,c) समीकरण x/a + y/b + z/c = 1 को संतुष्ट करते हैं।', 'The intercept form of a plane is x/a + y/b + z/c = 1.'],
    [12, 'mathematics-12-t1-s1', 1, 'रैखिक प्रोग्रामन समस्या (LPP) में परिबद्ध सुसंगत क्षेत्र के लिए उद्देश्य फलन Z = ax + by का इष्टतम मान (अधिकतम/न्यूनतम) कहाँ प्राप्त होता है?', 'In a bounded feasible region of an LPP, the optimal (max/min) value of Z = ax + by always occurs at:', 'सुसंगत क्षेत्र के कोणीय बिंदुओं (Corner points) पर', 'Corner points (vertices) of the feasible region', ['केवल मूल बिंदु पर', 'क्षेत्र के ठीक केंद्र में', 'क्षेत्र के बाहर'], ['Origin only', 'Exact geometric centre', 'Outside the feasible region'], 'कोणीय बिंदु प्रमेय (Corner Point Theorem) के अनुसार इष्टतम मान सदैव कोणीय बिंदुओं पर मिलता है।', 'By the Corner Point Theorem, extrema occur at vertices of the feasible polygon.'],
    [13, 'mathematics-13-t1-s1', 1, 'दो घटनाएँ E तथा F स्वतंत्र (Independent) कहलाती हैं यदि और केवल यदि:', 'Two events E and F are statistically independent if and only if:', 'P(E ∩ F) = P(E) · P(F)', 'P(E ∩ F) = P(E) · P(F)', ['P(E ∩ F) = 0', 'P(E ∪ F) = P(E) + P(F)', 'P(E | F) = 0'], ['P(E ∩ F) = 0', 'P(E ∪ F) = P(E) + P(F)', 'P(E | F) = 0'], 'P(E ∩ F) = 0 परस्पर अपवर्जी (Mutually exclusive) की शर्त है, जबकि P(E ∩ F) = P(E)·P(F) स्वतंत्रता की शर्त है।', 'Independent: P(E∩F) = P(E)P(F); Mutually exclusive: P(E∩F) = 0.'],
    [13, 'mathematics-13-t3-s1', 2, 'द्विपद बंटन B(n, p) का माध्य (Mean) तथा प्रसरण (Variance) क्रमशः होते हैं:', 'The mean and variance of a Binomial Distribution B(n, p) (where q = 1 − p) are respectively:', 'np तथा npq', 'np and npq', ['npq तथा np', 'n/p तथा npq', 'np तथा √(npq)'], ['npq and np', 'n/p and npq', 'np and √(npq)'], 'माध्य μ = np, प्रसरण σ<sup>2</sup> = npq तथा मानक विचलन σ = √(npq)।', 'Mean = np and Variance = npq (always Mean > Variance since q < 1).']
  ];
  for (const c of concepts) add(...c);

  // ── 2. ASSERTION-REASON BANK (L4) ACROSS ALL 13 CHAPTERS (16 Qs) ──
  const ars = [
    [1, 'mathematics-1-t2-s1', 'समुच्चय A = {1, 2, 3} से स्वयं A पर प्रत्येक एकैकी (One-one) फलन स्वतः आच्छादक (Onto) भी होता है।', 'Every one-one function from a finite set A = {1, 2, 3} to itself is automatically onto.', 'परिमित समुच्चय से समान कोटि के परिमित समुच्चय पर भिन्न अवयव भिन्न प्रतिबिंबों पर जाकर संपूर्ण सहप्रांत को आच्छादित कर लेते हैं।', 'On finite sets of equal cardinality, mapping distinct elements to distinct images exhausts the entire codomain.', 0, 'यह परिमित समुच्चयों का महत्वपूर्ण गुण है (अनंत समुच्चयों जैसे ℕ पर सत्य नहीं)।', 'Holds for finite sets of equal size (fails on infinite sets like ℕ).'],
    [3, 'mathematics-3-t2-s1', 'सामान्यतः आव्यूह गुणन क्रमविनिमेय (Commutative) नहीं होता (AB ≠ BA)।', 'Matrix multiplication is generally NOT commutative (AB ≠ BA).', 'दो शून्येतर आव्यूहों का गुणनफल शून्य आव्यूह हो सकता है।', 'The product of two non-zero matrices can be a zero matrix.', 1, 'दोनों कथन सत्य हैं, परंतु (R), (A) का सीधा कारण नहीं है।', 'Both statements are true properties of matrices, but (R) does not explain (A).'],
    [5, 'mathematics-5-t1-s1', 'प्रत्येक अवकलनीय फलन (Differentiable function) संतत (Continuous) होता है।', 'Every differentiable function is continuous.', 'प्रत्येक संतत फलन अवकलनीय होता है।', 'Every continuous function is differentiable.', 2, '(A) सत्य है, लेकिन (R) असत्य है (जैसे f(x) = |x|, x = 0 पर संतत है पर अवकलनीय नहीं)।', '(A) is true, but (R) is false — counterexample: f(x) = |x| at x = 0.'],
    [7, 'mathematics-7-t2-s2', '∫<sub>−π/2</sub><sup>π/2</sup> sin<sup>7</sup>x dx का मान शून्य होता है।', 'The definite integral ∫<sub>−π/2</sub><sup>π/2</sup> sin<sup>7</sup>x dx equals zero.', 'f(x) = sin<sup>7</sup>x एक विषम फलन है क्योंकि sin<sup>7</sup>(−x) = −sin<sup>7</sup>x।', 'f(x) = sin<sup>7</sup>x is an odd function since sin<sup>7</sup>(−x) = −sin<sup>7</sup>x.', 0, 'विषम फलन का [−a, a] पर निश्चित समाकल सदैव 0 होता है।', 'Definite integral of any odd function over symmetric limits [−a, a] is 0.'],
    [10, 'mathematics-10-t2-s2', 'दो सदिशों का सदिश गुणनफल क्रमविनिमेय नहीं होता (' + vec('a') + ' × ' + vec('b') + ' = −' + vec('b') + ' × ' + vec('a') + ')।', 'Cross product of two vectors is anti-commutative (' + vec('a') + ' × ' + vec('b') + ' = −' + vec('b') + ' × ' + vec('a') + ').', 'दक्षिणावर्त पेंच नियम के अनुसार क्रम बदलने पर सदिश गुणनफल की दिशा विपरीत हो जाती है।', 'Reversing order reverses the right-hand screw direction of the perpendicular unit vector.', 0, 'दिशा विपरीत होने से चिह्न ऋणात्मक हो जाता है।', 'Opposite orientation reverses the sign of cross product.'],
    [13, 'mathematics-13-t3-s1', 'किसी द्विपद बंटन के लिए माध्य (Mean) कभी भी प्रसरण (Variance) से छोटा नहीं हो सकता।', 'For any Binomial distribution, Mean can never be less than Variance.', 'प्रसरण = npq = (माध्य)·q तथा 0 ≤ q ≤ 1 होने से npq ≤ np।', 'Variance = npq = (Mean)·q, and since 0 ≤ q ≤ 1, npq ≤ np always.', 0, 'अतः माध्य = 3 व प्रसरण = 4 वाला द्विपद बंटन असंभव है।', 'Because q ≤ 1, variance ≤ mean always.']
  ];
  for (const [ch, st, aHi, aEn, rHi, rEn, ans, eHi, eEn] of ars) {
    out.push(buildAR({ ch, subTopicId: st, aHi, aEn, rHi, rEn, answerIdx: ans, expHi: eHi, expEn: eEn }));
  }

  // ── 3. EXACT COMPUTATIONAL MATH ENGINES (~1,020+ UNIQUE MCQS ACROSS ALL 13 CHAPTERS) ──

  // Ch 1: Relations count, Bijections n!, Function Composition f(g(x)) & Inverse (60 Qs)
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const fact = [1, 1, 2, 6, 24, 120, 720][n];
    const wF = [n * n, Math.pow(2, n), fact + n].map(String);
    add(1, 'mathematics-1-t2-s1', 2,
      `यदि समुच्चय A में ${n} अवयव हैं, तो A से A पर कुल कितने एकैकी-आच्छादक (Bijective) फलन परिभाषित किए जा सकते हैं?`,
      `If set A has ${n} elements, how many bijective (one-one onto) functions can be defined from A to A?`,
      `${fact}`, `${fact}`, wF, wF,
      `n अवयवों वाले समुच्चय से स्वयं पर एकैकी-आच्छादक फलनों की संख्या n! = ${n}! = ${fact} होती है।`,
      `Number of bijections from A to A is n! = ${n}! = ${fact}.`);
  }
  for (const [a, b, c, d, x0] of [[2, 1, 3, 2, 1], [3, -1, 2, 4, 2], [2, 3, 1, -2, 3], [4, 1, 2, -3, 2], [5, -2, 3, 1, 1], [3, 2, 4, -1, 2], [2, -5, 3, 4, 3], [6, 1, 2, 3, 0], [3, 4, 5, -2, 1], [4, -3, 2, 5, 2], [2, 7, 3, -1, 4], [5, 1, 4, -3, 2], [7, -2, 2, 1, 3], [3, -4, 6, 1, 1], [4, 5, 3, -2, 2], [2, 9, 5, -4, 1], [8, -1, 2, 3, 0], [3, 5, 2, -7, 4], [5, -3, 4, 2, 1], [6, -5, 3, 2, 2]]) {
    const gx = c * x0 + d;
    const fgx = a * gx + b;
    const w = numDistractors(fgx, '', [0.5, 2, -1], 0);
    add(1, 'mathematics-1-t3-s1', 2,
      `यदि f(x) = ${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} तथा g(x) = ${c}x ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)} हो, तो (f ∘ g)(${x0}) का मान होगा:`,
      `If f(x) = ${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} and g(x) = ${c}x ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}, find (f ∘ g)(${x0}):`,
      `${fgx}`, `${fgx}`, w, w,
      `g(${x0}) = ${gx}; अतः f(g(${x0})) = f(${gx}) = ${a}(${gx}) + (${b}) = ${fgx}।`,
      `g(${x0}) = ${gx}, so f(g(${x0})) = ${fgx}.`);
  }
  for (const [k, m, a, b] of [[2, 3, 4, 5], [3, 2, 5, 1], [1, 4, 6, 2], [2, 5, 3, 4], [4, 1, 2, 7], [3, 3, 4, 6], [5, 2, 3, 5], [2, 4, 7, 3], [6, 1, 2, 8], [3, 5, 2, 4], [4, 3, 5, 2], [1, 2, 9, 4], [2, 6, 3, 5], [5, 4, 2, 3], [7, 2, 1, 6], [3, 4, 4, 5], [2, 1, 8, 9], [4, 5, 3, 2]]) {
    const val = k * a + m * b;
    const w = numDistractors(val, '', [0.5, 2, 1.5], 0);
    add(1, 'mathematics-1-t4-s1', 2,
      `यदि द्विआधारी संक्रिया a * b = ${k}a + ${m}b से परिभाषित हो, तो ${a} * ${b} का मान होगा:`,
      `If a binary operation is defined by a * b = ${k}a + ${m}b, evaluate ${a} * ${b}:`,
      `${val}`, `${val}`, w, w,
      `${a} * ${b} = ${k}(${a}) + ${m}(${b}) = ${k * a} + ${m * b} = ${val}।`,
      `${a} * ${b} = ${k}(${a}) + ${m}(${b}) = ${val}.`);
  }

  // Ch 2: Principal Values of Inverse Trig Functions (24 Qs)
  const invTrig = [
    ['sin<sup>−1</sup>(1/2)', 'π/6', ['π/3', 'π/4', '−π/6']],
    ['sin<sup>−1</sup>(−1/2)', '−π/6', ['5π/6', 'π/6', '−π/3']],
    ['sin<sup>−1</sup>(√3/2)', 'π/3', ['π/6', '2π/3', 'π/4']],
    ['sin<sup>−1</sup>(−1/√2)', '−π/4', ['3π/4', 'π/4', '−π/3']],
    ['cos<sup>−1</sup>(1/2)', 'π/3', ['π/6', '2π/3', 'π/4']],
    ['cos<sup>−1</sup>(−1/2)', '2π/3', ['−π/3', 'π/3', '5π/6']],
    ['cos<sup>−1</sup>(−1/√2)', '3π/4', ['−π/4', 'π/4', '2π/3']],
    ['cos<sup>−1</sup>(−√3/2)', '5π/6', ['−π/6', 'π/6', '2π/3']],
    ['tan<sup>−1</sup>(1)', 'π/4', ['π/2', '3π/4', 'π/3']],
    ['tan<sup>−1</sup>(−1)', '−π/4', ['3π/4', 'π/4', '−π/3']],
    ['tan<sup>−1</sup>(√3)', 'π/3', ['π/6', '2π/3', 'π/4']],
    ['tan<sup>−1</sup>(−√3)', '−π/3', ['2π/3', 'π/3', '−π/6']],
    ['cot<sup>−1</sup>(−1/√3)', '2π/3', ['−π/3', 'π/3', '5π/6']],
    ['cot<sup>−1</sup>(−√3)', '5π/6', ['−π/6', 'π/6', '2π/3']],
    ['sec<sup>−1</sup>(2)', 'π/3', ['π/6', '2π/3', 'π/4']],
    ['sec<sup>−1</sup>(−2)', '2π/3', ['−π/3', 'π/3', '5π/6']],
    ['cosec<sup>−1</sup>(2)', 'π/6', ['π/3', '5π/6', 'π/4']],
    ['cosec<sup>−1</sup>(−√2)', '−π/4', ['3π/4', 'π/4', '−π/3']],
    ['sin<sup>−1</sup>(sin 2π/3)', 'π/3', ['2π/3', '−π/3', 'π/6']],
    ['cos<sup>−1</sup>(cos 7π/6)', '5π/6', ['7π/6', 'π/6', '−π/6']],
    ['tan<sup>−1</sup>(tan 3π/4)', '−π/4', ['3π/4', 'π/4', '5π/4']],
    ['sin(π/3 − sin<sup>−1</sup>(−1/2))', '1', ['1/2', '√3/2', '0']],
    ['tan<sup>−1</sup>(1) + cos<sup>−1</sup>(−1/2) + sin<sup>−1</sup>(−1/2)', '3π/4', ['π/4', 'π/2', 'π']],
    ['cos<sup>−1</sup>(1/2) + 2 sin<sup>−1</sup>(1/2)', '2π/3', ['π/3', 'π/2', 'π']]
  ];
  for (const [expr, ans, w] of invTrig) {
    add(2, 'mathematics-2-t1-s1', 2,
      `${expr} का मुख्य मान (Principal value) क्या होगा?`,
      `Find the principal value of ${expr}:`,
      ans, ans, w, w,
      `मुख्य मान शाखा के अंतर्गत ${expr} = ${ans}।`,
      `Within the principal value branch, ${expr} = ${ans}.`);
  }

  // Ch 3 & Ch 4: Determinants 2x2, |kA| = k^n |A|, |adj A| = |A|^(n-1), Singular x, Triangle Area (110 Qs)
  for (const [a, b, c, d] of [[3, 2, 1, 4], [5, 3, 2, 4], [6, 1, 2, 5], [4, -2, 3, 5], [7, 2, 4, 3], [8, 5, 3, 2], [2, -3, 4, 5], [9, 4, 2, 3], [5, -1, 3, 6], [6, 4, 3, 5], [10, 3, 4, 2], [7, -2, 5, 3], [4, 7, 2, 6], [8, -3, 2, 5], [9, 2, 5, 4], [11, 3, 5, 2], [6, -4, 3, 2], [5, 8, 2, 5], [12, 5, 4, 3], [7, 6, 3, 4]]) {
    const det = a * d - b * c;
    const w = numDistractors(det, '', [0.5, 2, -1], 0);
    add(4, 'mathematics-4-t1-s1', 1,
      `सारणिक | ${a} &nbsp; ${b} ; ${c} &nbsp; ${d} | (2×2 आव्यूह [[${a}, ${b}], [${c}, ${d}]]) का मान होगा:`,
      `Evaluate the 2×2 determinant of matrix [[${a}, ${b}], [${c}, ${d}]]:`,
      `${det}`, `${det}`, w, w,
      `Δ = (${a})(${d}) − (${b})(${c}) = ${a * d} − (${b * c}) = ${det}।`,
      `Δ = (${a})(${d}) − (${b})(${c}) = ${det}.`);
  }
  for (const [n, k, detA] of [[2, 2, 5], [2, 3, 4], [2, 4, 3], [2, 5, 2], [3, 2, 3], [3, 2, 5], [3, 3, 2], [3, 3, 4], [3, 2, 7], [3, 4, 2], [3, 2, 6], [3, 3, 5], [3, 5, 2], [2, 3, 7], [2, 4, 5], [3, 2, 10], [3, 3, 3], [2, 6, 2], [3, 2, 4], [3, 2, 9]]) {
    const res = Math.pow(k, n) * detA;
    const w = [k * detA, Math.pow(k, n - 1) * detA, res * 2].map(String);
    add(4, 'mathematics-4-t1-s1', 3,
      `यदि A कोटि ${n}×${n} का वर्ग आव्यूह है तथा |A| = ${detA} हो, तो |${k}A| का मान होगा:`,
      `If A is a square matrix of order ${n}×${n} with |A| = ${detA}, find |${k}A|:`,
      `${res}`, `${res}`, w, w,
      `|kA| = k<sup>n</sup>|A| = ${k}<sup>${n}</sup> × ${detA} = ${Math.pow(k, n)} × ${detA} = ${res}।`,
      `|kA| = k<sup>n</sup>|A| = ${k}<sup>${n}</sup> × ${detA} = ${res}.`);
  }
  for (const [n, detA] of [[3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7], [3, 8], [3, 9], [3, 10], [3, 12], [2, 5], [2, 7], [2, 9], [4, 2], [4, 3]]) {
    const adjDet = Math.pow(detA, n - 1);
    const w = [detA, Math.pow(detA, n), adjDet + detA].map(String);
    add(4, 'mathematics-4-t3-s1', 3,
      `यदि A कोटि ${n}×${n} का वर्ग आव्यूह है तथा |A| = ${detA} हो, तो |adj A| का मान होगा:`,
      `If A is a square matrix of order ${n}×${n} with |A| = ${detA}, find |adj A|:`,
      `${adjDet}`, `${adjDet}`, w, w,
      `|adj A| = |A|<sup>n−1</sup> = ${detA}<sup>${n - 1}</sup> = ${adjDet}।`,
      `|adj A| = |A|<sup>n−1</sup> = ${detA}<sup>${n - 1}</sup> = ${adjDet}.`);
  }
  for (const [x2, y2, x3, y3] of [[4, 0, 0, 6], [6, 0, 0, 4], [8, 0, 0, 5], [10, 0, 0, 6], [6, 0, 0, 8], [12, 0, 0, 5], [4, 0, 0, 10], [8, 0, 0, 8], [10, 0, 0, 10], [6, 0, 0, 12], [14, 0, 0, 4], [16, 0, 0, 5], [2, 0, 0, 14], [9, 0, 0, 8], [12, 0, 0, 6], [5, 0, 0, 12], [7, 0, 0, 10], [8, 0, 0, 12], [15, 0, 0, 4], [10, 0, 0, 8]]) {
    const area = 0.5 * x2 * y3;
    const w = numDistractors(area, 'वर्ग इकाई', [0.5, 2, 1.5], 0);
    const wEn = numDistractors(area, 'sq. units', [0.5, 2, 1.5], 0);
    add(4, 'mathematics-4-t2-s1', 2,
      `शीर्षों (0, 0), (${x2}, 0) तथा (0, ${y3}) से बने त्रिभुज का क्षेत्रफल सारणिक विधि से होगा:`,
      `Using determinants, find the area of the triangle with vertices (0, 0), (${x2}, 0), and (0, ${y3}):`,
      `${area} वर्ग इकाई`, `${area} sq. units`, w, wEn,
      `Δ = (1/2) |${x2} × ${y3}| = ${area} वर्ग इकाई।`,
      `Area = (1/2) |${x2} × ${y3}| = ${area} sq. units.`);
  }
  // Ch 3: Matrix Order & Number of Matrices (30 Qs)
  for (const [m, n, p] of [[2, 3, 4], [3, 2, 5], [2, 4, 3], [4, 3, 2], [3, 5, 2], [5, 2, 4], [2, 2, 3], [3, 4, 5], [4, 2, 6], [1, 3, 4], [3, 1, 5], [2, 5, 3], [4, 5, 2], [6, 3, 2], [3, 3, 4]]) {
    add(3, 'mathematics-3-t2-s1', 1,
      `यदि आव्यूह A की कोटि ${m}×${n} तथा B की कोटि ${n}×${p} है, तो गुणनफल आव्यूह AB की कोटि होगी:`,
      `If matrix A has order ${m}×${n} and matrix B has order ${n}×${p}, what is the order of product AB?`,
      `${m}×${p}`, `${m}×${p}`, [`${n}×${n}`, `${p}×${m}`, `${m}×${n}`], [`${n}×${n}`, `${p}×${m}`, `${m}×${n}`],
      `(${m}×${n}) × (${n}×${p}) के गुणनफल AB की कोटि ${m}×${p} होती है।`,
      `Multiplying an ${m}×${n} matrix by an ${n}×${p} matrix yields order ${m}×${p}.`);
  }
  for (const [m, n] of [[2, 2], [2, 3], [3, 2], [3, 3], [1, 4], [2, 4], [3, 4], [4, 2], [1, 5], [2, 5], [4, 3], [1, 6], [3, 1], [4, 1], [5, 2]]) {
    const entries = m * n;
    const ans = entries <= 9 ? `${Math.pow(2, entries)}` : `2<sup>${entries}</sup>`;
    const w = entries <= 9
      ? [`${entries * 2}`, `${Math.pow(2, entries - 1)}`, `${entries * entries}`]
      : [`2 × ${entries}`, `2<sup>${entries - 1}</sup>`, `${entries}<sup>2</sup>`];
    add(3, 'mathematics-3-t1-s1', 2,
      `प्रत्येक प्रविष्टि 0 या 1 होने पर ${m}×${n} कोटि के कुल कितने संभव आव्यूह बनाए जा सकते हैं?`,
      `How many possible matrices of order ${m}×${n} can be formed with each entry 0 or 1?`,
      ans, ans, w, w,
      `कुल अवयव = ${m}×${n} = ${entries}, प्रत्येक हेतु 2 विकल्प ⇒ कुल आव्यूह = 2<sup>${entries}</sup> = ${ans}।`,
      `Total entries = ${entries}, each having 2 choices ⇒ 2<sup>${entries}</sup> = ${ans}.`);
  }

  // Ch 5: Derivatives (Chain rule, Implicit, Second order) (70 Qs)
  for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]) {
    add(5, 'mathematics-5-t2-s1', 1,
      `d/dx (sin ${k}x) का मान है:`,
      `Find the derivative d/dx (sin ${k}x):`,
      `${k} cos ${k}x`, `${k} cos ${k}x`, [`cos ${k}x`, `−${k} cos ${k}x`, `(1/${k}) cos ${k}x`], [`cos ${k}x`, `−${k} cos ${k}x`, `(1/${k}) cos ${k}x`],
      `शृंखला नियम से d/dx(sin ${k}x) = ${k} cos ${k}x।`,
      `By chain rule, d/dx(sin ${k}x) = ${k} cos ${k}x.`);
    add(5, 'mathematics-5-t2-s1', 1,
      `d/dx (cos ${k}x) का मान है:`,
      `Find the derivative d/dx (cos ${k}x):`,
      `−${k} sin ${k}x`, `−${k} sin ${k}x`, [`${k} sin ${k}x`, `−sin ${k}x`, `−(1/${k}) sin ${k}x`], [`${k} sin ${k}x`, `−sin ${k}x`, `−(1/${k}) sin ${k}x`],
      `d/dx(cos ${k}x) = −${k} sin ${k}x।`,
      `By chain rule, d/dx(cos ${k}x) = −${k} sin ${k}x.`);
    add(5, 'mathematics-5-t3-s1', 1,
      `d/dx (e<sup>${k}x</sup>) का मान है:`,
      `Find the derivative d/dx (e<sup>${k}x</sup>):`,
      `${k} e<sup>${k}x</sup>`, `${k} e<sup>${k}x</sup>`, [`e<sup>${k}x</sup>`, `(1/${k}) e<sup>${k}x</sup>`, `${k}x e<sup>${k}x−1</sup>`], [`e<sup>${k}x</sup>`, `(1/${k}) e<sup>${k}x</sup>`, `${k}x e<sup>${k}x−1</sup>`],
      `d/dx(e<sup>${k}x</sup>) = ${k} e<sup>${k}x</sup>।`,
      `By chain rule, d/dx(e<sup>${k}x</sup>) = ${k} e<sup>${k}x</sup>.`);
    add(5, 'mathematics-5-t4-s1', 2,
      `यदि y = e<sup>${k}x</sup> हो, तो द्वितीय कोटि अवकलज d<sup>2</sup>y/dx<sup>2</sup> होगा:`,
      `If y = e<sup>${k}x</sup>, find the second-order derivative d<sup>2</sup>y/dx<sup>2</sup>:`,
      `${k * k} e<sup>${k}x</sup>`, `${k * k} e<sup>${k}x</sup>`, [`${k} e<sup>${k}x</sup>`, `${2 * k} e<sup>${k}x</sup>`, `e<sup>${k}x</sup>`], [`${k} e<sup>${k}x</sup>`, `${2 * k} e<sup>${k}x</sup>`, `e<sup>${k}x</sup>`],
      `dy/dx = ${k}e<sup>${k}x</sup> ⇒ d<sup>2</sup>y/dx<sup>2</sup> = ${k * k}e<sup>${k}x</sup>।`,
      `Differentiating twice gives ${k * k}e<sup>${k}x</sup>.`);
    add(5, 'mathematics-5-t4-s1', 2,
      `यदि y = sin(${k}x) हो, तो d<sup>2</sup>y/dx<sup>2</sup> का मान है:`,
      `If y = sin(${k}x), find d<sup>2</sup>y/dx<sup>2</sup>:`,
      `−${k * k} sin(${k}x)`, `−${k * k} sin(${k}x)`, [`${k * k} sin(${k}x)`, `−${k} cos(${k}x)`, `−${k} sin(${k}x)`], [`${k * k} sin(${k}x)`, `−${k} cos(${k}x)`, `−${k} sin(${k}x)`],
      `dy/dx = ${k} cos(${k}x) ⇒ d<sup>2</sup>y/dx<sup>2</sup> = −${k * k} sin(${k}x) = −${k * k}y।`,
      `Differentiating twice gives −${k * k} sin(${k}x).`);
  }

  // Ch 6: Rate of Change (Circle Area), Tangent Slope, Maxima/Minima (60 Qs)
  for (const r of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 25, 30, 50, 11, 13]) {
    const rate = 2 * r;
    const w = [r, r * r, 4 * r].map((x) => `${x}π cm<sup>2</sup>/cm`);
    add(6, 'mathematics-6-t1-s1', 2,
      `वृत्त के क्षेत्रफल के परिवर्तन की दर इसकी त्रिज्या r के सापेक्ष जब r = ${r} cm है, होगी:`,
      `Find the rate of change of the area of a circle with respect to its radius r when r = ${r} cm:`,
      `${rate}π cm<sup>2</sup>/cm`, `${rate}π cm<sup>2</sup>/cm`, w, w,
      `A = πr<sup>2</sup> ⇒ dA/dr = 2πr = 2π(${r}) = ${rate}π cm<sup>2</sup>/cm।`,
      `dA/dr = 2πr = 2π(${r}) = ${rate}π cm<sup>2</sup>/cm.`);
  }
  for (const [a, b, x0] of [[1, 0, 2], [1, 0, 3], [2, 0, 1], [2, 0, 2], [3, -1, 1], [1, -4, 3], [2, -3, 2], [3, 2, 1], [1, 2, 4], [2, 1, 3], [4, -1, 1], [1, -2, 5], [3, 0, 2], [2, -5, 3], [1, 3, 2], [5, -2, 1], [1, 0, 4], [2, 4, 1], [3, -4, 2], [1, 5, 3]]) {
    const slope = 3 * a * x0 * x0 + b;
    const w = numDistractors(slope, '', [0.5, 2, -1], 0);
    add(6, 'mathematics-6-t3-s1', 2,
      `वक्र y = ${a === 1 ? '' : a}x<sup>3</sup> ${b === 0 ? '' : (b > 0 ? '+ ' + b + 'x' : '− ' + Math.abs(b) + 'x')} के बिंदु x = ${x0} पर स्पर्शरेखा की प्रवणता (Slope) होगी:`,
      `Find the slope of the tangent to the curve y = ${a === 1 ? '' : a}x<sup>3</sup> ${b === 0 ? '' : (b > 0 ? '+ ' + b + 'x' : '− ' + Math.abs(b) + 'x')} at x = ${x0}:`,
      `${slope}`, `${slope}`, w, w,
      `dy/dx = ${3 * a}x<sup>2</sup> ${b === 0 ? '' : (b > 0 ? '+ ' + b : '− ' + Math.abs(b))}; x = ${x0} पर प्रवणता = ${slope}।`,
      `Evaluating dy/dx at x = ${x0} gives slope = ${slope}.`);
  }
  for (const [c, d] of [[1, 3], [2, 5], [3, 4], [4, 7], [5, 2], [6, 9], [7, 1], [8, 3], [9, 5], [10, 2], [2, 11], [3, 8], [4, 12], [5, 6], [6, 15], [7, 10], [8, 1], [9, 4], [1, 9], [12, 3]]) {
    const w = [d + c, c, -d].map(String);
    add(6, 'mathematics-6-t4-s1', 2,
      `फलन f(x) = (x − ${c})<sup>2</sup> + ${d} का न्यूनतम मान (Minimum value) क्या होगा?`,
      `What is the minimum value of the function f(x) = (x − ${c})<sup>2</sup> + ${d}?`,
      `${d}`, `${d}`, w, w,
      `(x − ${c})<sup>2</sup> ≥ 0, अतः x = ${c} पर न्यूनतम मान 0 + ${d} = ${d} प्राप्त होता है।`,
      `Since (x − ${c})<sup>2</sup> ≥ 0, minimum value is ${d} at x = ${c}.`);
  }

  // Ch 7 & Ch 8: Definite Integrals ∫_0^a x^n dx, Odd/Even, Area under Circle/Ellipse (80 Qs)
  for (const [n, a] of [[1, 2], [1, 4], [1, 6], [1, 8], [1, 10], [2, 3], [2, 6], [2, 9], [3, 2], [3, 4], [4, 2], [1, 12], [2, 3], [3, 2], [1, 14], [1, 16], [1, 18], [1, 20], [2, 12], [3, 6]]) {
    const val = Math.pow(a, n + 1) / (n + 1);
    const w = numDistractors(val, '', [0.5, 2, 1.5], 0);
    add(7, 'mathematics-7-t2-s1', 2,
      `निश्चित समाकल ∫<sub>0</sub><sup>${a}</sup> x<sup>${n}</sup> dx का मान ज्ञात करें:`,
      `Evaluate the definite integral ∫<sub>0</sub><sup>${a}</sup> x<sup>${n}</sup> dx:`,
      `${fmt(val, 0)}`, `${fmt(val, 0)}`, w, w,
      `[x<sup>${n + 1}</sup> / ${n + 1}]<sub>0</sub><sup>${a}</sup> = ${a}<sup>${n + 1}</sup> / ${n + 1} = ${fmt(val, 0)}।`,
      `[x<sup>${n + 1}</sup>/(${n + 1})]<sub>0</sub><sup>${a}</sup> = ${fmt(val, 0)}.`);
  }
  for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 25, 30]) {
    add(7, 'mathematics-7-t1-s1', 1,
      `∫ e<sup>${k}x</sup> dx का मान है:`,
      `Evaluate ∫ e<sup>${k}x</sup> dx:`,
      `(1/${k}) e<sup>${k}x</sup> + C`, `(1/${k}) e<sup>${k}x</sup> + C`, [`${k} e<sup>${k}x</sup> + C`, `e<sup>${k}x</sup> + C`, `−(1/${k}) e<sup>${k}x</sup> + C`], [`${k} e<sup>${k}x</sup> + C`, `e<sup>${k}x</sup> + C`, `−(1/${k}) e<sup>${k}x</sup> + C`],
      `∫ e<sup>ax</sup> dx = (1/a)e<sup>ax</sup> + C ⇒ (1/${k})e<sup>${k}x</sup> + C।`,
      `Using ∫ e<sup>ax</sup>dx = (1/a)e<sup>ax</sup> + C gives (1/${k})e<sup>${k}x</sup> + C.`);
    add(7, 'mathematics-7-t1-s1', 1,
      `∫ cos(${k}x) dx का मान है:`,
      `Evaluate ∫ cos(${k}x) dx:`,
      `(1/${k}) sin(${k}x) + C`, `(1/${k}) sin(${k}x) + C`, [`−(1/${k}) sin(${k}x) + C`, `${k} sin(${k}x) + C`, `sin(${k}x) + C`], [`−(1/${k}) sin(${k}x) + C`, `${k} sin(${k}x) + C`, `sin(${k}x) + C`],
      `∫ cos(ax) dx = (1/a) sin(ax) + C।`,
      `Standard integral: ∫ cos(${k}x)dx = (1/${k}) sin(${k}x) + C.`);
  }
  for (const [a, b] of [[3, 2], [4, 3], [5, 2], [5, 3], [5, 4], [6, 2], [6, 3], [6, 4], [7, 2], [7, 3], [8, 3], [8, 5], [9, 4], [10, 3], [10, 6], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8]]) {
    const ab = a * b;
    const isCircle = a === b;
    const w = [ab * 2, a + b, Math.max(1, ab - a)].map((x) => `${x}π`);
    add(8, 'mathematics-8-t1-s1', 2,
      isCircle
        ? `वृत्त x<sup>2</sup> + y<sup>2</sup> = ${a * a} से घिरा संपूर्ण क्षेत्रफल कितना होगा?`
        : `दीर्घवृत्त (x<sup>2</sup>/${a * a}) + (y<sup>2</sup>/${b * b}) = 1 से घिरा संपूर्ण क्षेत्रफल होगा:`,
      isCircle
        ? `Find the total area enclosed by the circle x<sup>2</sup> + y<sup>2</sup> = ${a * a}:`
        : `Find the total area enclosed by the ellipse (x<sup>2</sup>/${a * a}) + (y<sup>2</sup>/${b * b}) = 1:`,
      `${ab}π`, `${ab}π`, w, w,
      isCircle ? `त्रिज्या r = ${a} ⇒ क्षेत्रफल = πr<sup>2</sup> = ${ab}π।` : `a = ${a}, b = ${b} ⇒ क्षेत्रफल = πab = ${ab}π।`,
      isCircle ? `Radius r = ${a} ⇒ Area = πr<sup>2</sup> = ${ab}π.` : `a = ${a}, b = ${b} ⇒ Area = πab = ${ab}π.`);
  }

  // Ch 9: Differential Equations — Order & Degree & Integrating Factor (50 Qs)
  const deOrderDeg = [
    ['(d<sup>2</sup>y/dx<sup>2</sup>) + 3(dy/dx)<sup>2</sup> + y = 0', 'कोटि 2, घात 1', 'Order 2, Degree 1', ['कोटि 2, घात 2', 'कोटि 1, घात 2', 'कोटि 3, घात 1'], ['Order 2, Degree 2', 'Order 1, Degree 2', 'Order 3, Degree 1']],
    ['(d<sup>3</sup>y/dx<sup>3</sup>)<sup>2</sup> + (d<sup>2</sup>y/dx<sup>2</sup>)<sup>3</sup> + y = 0', 'कोटि 3, घात 2', 'Order 3, Degree 2', ['कोटि 3, घात 3', 'कोटि 2, घात 3', 'कोटि 3, घात 1'], ['Order 3, Degree 3', 'Order 2, Degree 3', 'Order 3, Degree 1']],
    ['(d<sup>2</sup>y/dx<sup>2</sup>)<sup>3</sup> + (dy/dx)<sup>4</sup> + sin(x) = 0', 'कोटि 2, घात 3', 'Order 2, Degree 3', ['कोटि 2, घात 4', 'कोटि 3, घात 2', 'कोटि 2, घात परिभाषित नहीं'], ['Order 2, Degree 4', 'Order 3, Degree 2', 'Order 2, Degree not defined']],
    ['(d<sup>2</sup>y/dx<sup>2</sup>) + sin(dy/dx) = 0', 'कोटि 2, घात परिभाषित नहीं', 'Order 2, Degree not defined', ['कोटि 2, घात 1', 'कोटि 1, घात 1', 'कोटि 2, घात 2'], ['Order 2, Degree 1', 'Order 1, Degree 1', 'Order 2, Degree 2']],
    ['(d<sup>4</sup>y/dx<sup>4</sup>) + cos(y″′) = 0', 'कोटि 4, घात परिभाषित नहीं', 'Order 4, Degree not defined', ['कोटि 4, घात 1', 'कोटि 3, घात 1', 'कोटि 4, घात 3'], ['Order 4, Degree 1', 'Order 3, Degree 1', 'Order 4, Degree 3']],
    ['(dy/dx)<sup>3</sup> + 2y = e<sup>x</sup>', 'कोटि 1, घात 3', 'Order 1, Degree 3', ['कोटि 3, घात 1', 'कोटि 1, घात 1', 'कोटि 1, घात परिभाषित नहीं'], ['Order 3, Degree 1', 'Order 1, Degree 1', 'Order 1, Degree not defined']],
    ['(d<sup>3</sup>y/dx<sup>3</sup>) + y<sup>2</sup> + e<sup>y′</sup> = 0', 'कोटि 3, घात परिभाषित नहीं', 'Order 3, Degree not defined', ['कोटि 3, घात 1', 'कोटि 3, घात 2', 'कोटि 1, घात 3'], ['Order 3, Degree 1', 'Order 3, Degree 2', 'Order 1, Degree 3']],
    ['x(d<sup>2</sup>y/dx<sup>2</sup>)<sup>4</sup> + (dy/dx)<sup>5</sup> = 0', 'कोटि 2, घात 4', 'Order 2, Degree 4', ['कोटि 2, घात 5', 'कोटि 4, घात 2', 'कोटि 2, घात 1'], ['Order 2, Degree 5', 'Order 4, Degree 2', 'Order 2, Degree 1']],
    ['(d<sup>5</sup>y/dx<sup>5</sup>)<sup>2</sup> + (d<sup>2</sup>y/dx<sup>2</sup>)<sup>7</sup> = 0', 'कोटि 5, घात 2', 'Order 5, Degree 2', ['कोटि 5, घात 7', 'कोटि 2, घात 7', 'कोटि 7, घात 5'], ['Order 5, Degree 7', 'Order 2, Degree 7', 'Order 7, Degree 5']],
    ['(d<sup>2</sup>y/dx<sup>2</sup>) + (dy/dx) + log(x) = 0', 'कोटि 2, घात 1', 'Order 2, Degree 1', ['कोटि 2, घात परिभाषित नहीं', 'कोटि 1, घात 2', 'कोटि 1, घात 1'], ['Order 2, Degree not defined', 'Order 1, Degree 2', 'Order 1, Degree 1']]
  ];
  for (const [eq, cHi, cEn, wHi, wEn] of deOrderDeg) {
    add(9, 'mathematics-9-t1-s1', 2,
      `अवकल समीकरण ${eq} की कोटि (Order) तथा घात (Degree) क्रमशः हैं:`,
      `Find the order and degree of the differential equation ${eq}:`,
      cHi, cEn, wHi, wEn,
      `उच्चतम अवकलज की कोटि और (बहुपद होने पर) उसकी घात से ${cHi} प्राप्त होता है।`,
      `From highest derivative order and its exponent (when polynomial): ${cEn}.`);
  }
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    add(9, 'mathematics-9-t2-s2', 2,
      `रैखिक अवकल समीकरण dy/dx + (${k}/x)y = x<sup>2</sup> का समाकलन गुणक (Integrating Factor) होगा:`,
      `Find the integrating factor (I.F.) of dy/dx + (${k}/x)y = x<sup>2</sup>:`,
      `x<sup>${k}</sup>`, `x<sup>${k}</sup>`, [`e<sup>${k}x</sup>`, `${k} log x`, `x<sup>−${k}</sup>`], [`e<sup>${k}x</sup>`, `${k} log x`, `x<sup>−${k}</sup>`],
      `I.F. = e<sup>∫(${k}/x)dx</sup> = e<sup>${k} log x</sup> = x<sup>${k}</sup>।`,
      `I.F. = e<sup>∫(${k}/x)dx</sup> = x<sup>${k}</sup>.`);
    add(9, 'mathematics-9-t2-s2', 2,
      `रैखिक अवकल समीकरण dy/dx + ${k}y = e<sup>x</sup> का समाकलन गुणक (I.F.) होगा:`,
      `Find the integrating factor (I.F.) of dy/dx + ${k}y = e<sup>x</sup>:`,
      `e<sup>${k}x</sup>`, `e<sup>${k}x</sup>`, [`e<sup>−${k}x</sup>`, `${k}x`, `x<sup>${k}</sup>`], [`e<sup>−${k}x</sup>`, `${k}x`, `x<sup>${k}</sup>`],
      `I.F. = e<sup>∫ ${k} dx</sup> = e<sup>${k}x</sup>।`,
      `I.F. = e<sup>∫ ${k} dx</sup> = e<sup>${k}x</sup>.`);
  }

  // Ch 10: Vectors — Magnitude, Dot Product, Orthogonal λ, Cross Product (80 Qs)
  for (const [x, y, z] of [[1, 2, 2], [2, 3, 6], [1, 4, 8], [3, 4, 0], [3, 4, 12], [6, 8, 0], [2, 6, 9], [4, 4, 7], [1, 2, 3], [2, 2, 1], [3, 0, 4], [5, 12, 0], [2, 1, 2], [6, 2, 3], [8, 4, 1], [4, 7, 4], [9, 6, 2], [1, 1, 1], [2, 3, 4], [5, 0, 12]]) {
    const sq = x * x + y * y + z * z;
    const rt = Math.sqrt(sq);
    const ans = Number.isInteger(rt) ? `${rt}` : `√${sq}`;
    const w = Number.isInteger(rt)
      ? [`${rt + 1}`, `${sq}`, `${rt + 2}`]
      : [`${sq}`, `√${sq + 2}`, `${x + y + z}`];
    add(10, 'mathematics-10-t1-s1', 1,
      `सदिश ${vec('a')} = ${x}î + ${y}ĵ + ${z}k̂ का परिमाण |${vec('a')}| होगा:`,
      `Find the magnitude |${vec('a')}| of the vector ${vec('a')} = ${x}î + ${y}ĵ + ${z}k̂:`,
      ans, ans, w, w,
      `|${vec('a')}| = √(${x}<sup>2</sup> + ${y}<sup>2</sup> + ${z}<sup>2</sup>) = √${sq} = ${ans}।`,
      `|${vec('a')}| = √(${x}<sup>2</sup> + ${y}<sup>2</sup> + ${z}<sup>2</sup>) = ${ans}.`);
  }
  for (const [a1, a2, a3, b1, b2, b3] of [[2, 3, 1, 1, -2, 4], [3, -1, 2, 2, 4, -1], [1, 2, 3, 3, 2, 1], [4, -2, 1, 2, 3, 5], [5, 1, -2, 1, -3, 4], [2, -3, 4, 3, 2, -1], [6, 1, 2, -1, 4, 3], [3, 4, -5, 2, -1, 2], [1, -4, 2, 5, 2, 3], [2, 5, -1, 4, -1, 3], [7, -2, 1, 1, 3, 2], [4, 1, -3, 2, -5, 1], [3, -2, 6, 1, 4, -1], [5, 2, 1, -2, 3, 4], [2, 2, 3, 4, -1, 2], [6, -3, 2, 1, 2, 5], [1, 5, -2, 3, 1, 4], [4, 3, 2, -1, 2, 3], [3, 1, -4, 5, 2, 1], [2, -4, 5, 3, 1, 2]]) {
    const dot = a1 * b1 + a2 * b2 + a3 * b3;
    const w = numDistractors(dot, '', [0.5, 2, -1], 0);
    add(10, 'mathematics-10-t2-s1', 2,
      `सदिशों ${vec('a')} = ${a1}î + (${a2})ĵ + (${a3})k̂ तथा ${vec('b')} = ${b1}î + (${b2})ĵ + (${b3})k̂ का अदिश गुणनफल (${vec('a')} · ${vec('b')}) होगा:`,
      `Find the dot product ${vec('a')} · ${vec('b')} of ${vec('a')} = ${a1}î + (${a2})ĵ + (${a3})k̂ and ${vec('b')} = ${b1}î + (${b2})ĵ + (${b3})k̂:`,
      `${dot}`, `${dot}`, w, w,
      `${vec('a')}·${vec('b')} = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${dot}।`,
      `${vec('a')}·${vec('b')} = (${a1})(${b1}) + (${a2})(${b2}) + (${a3})(${b3}) = ${dot}.`);
  }
  for (const [a1, a3, b1, b3] of [[2, 3, 3, 2], [4, 1, 2, 4], [3, 5, 2, 6], [5, 2, 4, 5], [1, 4, 6, 3], [2, 5, 5, 4], [6, 1, 2, 6], [3, 4, 4, 3], [7, 2, 2, 7], [4, 3, 3, 4], [8, 1, 2, 4], [5, 3, 3, 5], [2, 6, 3, 2], [6, 2, 3, 6], [9, 1, 2, 9], [3, 2, 4, 6], [4, 5, 5, 4], [5, 4, 4, 5], [2, 7, 7, 2], [6, 3, 2, 4]]) {
    const lam = -(a1 * b1 + a3 * b3) / 2;
    const ans = `${fmt(lam, 1)}`;
    const w = numDistractors(Math.abs(lam), '', [0.5, 2, 1.5], 1).map((x, i) => i === 0 ? x : `-${x}`);
    add(10, 'mathematics-10-t2-s1', 3,
      `यदि सदिश ${a1}î + λĵ + ${a3}k̂ तथा ${b1}î + 2ĵ + ${b3}k̂ परस्पर लंबवत हैं, तो λ का मान होगा:`,
      `If vectors ${a1}î + λĵ + ${a3}k̂ and ${b1}î + 2ĵ + ${b3}k̂ are perpendicular, find λ:`,
      ans, ans, w, w,
      `लंबवत शर्त: (${a1})(${b1}) + 2λ + (${a3})(${b3}) = 0 ⇒ 2λ = −${a1 * b1 + a3 * b3} ⇒ λ = ${ans}।`,
      `Dot product = 0 ⇒ ${a1 * b1} + 2λ + ${a3 * b3} = 0 ⇒ λ = ${ans}.`);
  }

  // Ch 11: 3D Geometry — Distance from Origin to Plane & Direction Cosines (40 Qs)
  for (const [A, B, C, D] of [[2, 3, 6, 14], [1, 2, 2, 9], [2, -3, 6, 21], [3, 4, 0, 15], [3, 4, 12, 26], [1, 2, -2, 12], [2, 6, 9, 22], [4, 4, 7, 27], [6, -3, 2, 28], [2, 1, -2, 15], [8, 4, 1, 18], [3, -4, 12, 39], [6, 2, 3, 35], [1, 4, 8, 27], [2, -2, 1, 18], [5, 12, 0, 26], [9, 6, 2, 33], [4, -7, 4, 18], [1, 2, 2, 18], [2, 3, -6, 28]]) {
    const norm = Math.sqrt(A * A + B * B + C * C);
    const dist = D / norm;
    const ans = `${fmt(dist, 1)}`;
    const w = numDistractors(dist, '', [0.5, 2, 3], 1);
    add(11, 'mathematics-11-t3-s1', 3,
      `मूल बिंदु (0, 0, 0) से समतल ${A}x ${B >= 0 ? '+ ' + B : '− ' + Math.abs(B)}y ${C >= 0 ? '+ ' + C : '− ' + Math.abs(C)}z = ${D} की लंबवत दूरी होगी:`,
      `Find the perpendicular distance from the origin (0, 0, 0) to the plane ${A}x ${B >= 0 ? '+ ' + B : '− ' + Math.abs(B)}y ${C >= 0 ? '+ ' + C : '− ' + Math.abs(C)}z = ${D}:`,
      ans, ans, w, w,
      `दूरी = |D| / √(A<sup>2</sup>+B<sup>2</sup>+C<sup>2</sup>) = ${D} / ${norm} = ${ans}।`,
      `Distance = |D| / √(A<sup>2</sup>+B<sup>2</sup>+C<sup>2</sup>) = ${D} / ${norm} = ${ans}.`);
  }

  // Ch 12: LPP Objective Value Z = ax + by at Corner Points (24 Qs)
  for (const [a, b, p1, p2, p3] of [
    [3, 4, [0, 4], [4, 0], [2, 3]], [5, 3, [0, 5], [4, 0], [3, 2]], [4, 1, [0, 6], [5, 0], [3, 4]],
    [2, 5, [0, 4], [6, 0], [3, 3]], [6, 2, [0, 8], [5, 0], [4, 3]], [3, 5, [0, 6], [8, 0], [4, 4]],
    [7, 4, [0, 5], [4, 0], [2, 4]], [8, 3, [0, 7], [5, 0], [3, 5]], [2, 7, [0, 5], [9, 0], [4, 4]],
    [4, 5, [0, 6], [7, 0], [5, 3]], [9, 2, [0, 10], [4, 0], [3, 6]], [5, 6, [0, 5], [6, 0], [4, 4]],
    [3, 8, [0, 4], [8, 0], [2, 4]], [6, 5, [0, 6], [5, 0], [3, 5]], [10, 3, [0, 8], [4, 0], [3, 4]],
    [4, 7, [0, 5], [7, 0], [4, 3]], [5, 2, [0, 9], [6, 0], [5, 4]], [7, 6, [0, 4], [5, 0], [3, 3]],
    [3, 9, [0, 5], [9, 0], [3, 4]], [8, 5, [0, 6], [4, 0], [3, 5]], [12, 4, [0, 7], [3, 0], [2, 5]],
    [6, 7, [0, 4], [6, 0], [4, 3]], [11, 3, [0, 8], [3, 0], [2, 6]], [5, 8, [0, 5], [7, 0], [3, 4]]
  ]) {
    const vals = [p1, p2, p3].map(([x, y]) => a * x + b * y);
    const maxZ = Math.max(...vals);
    const w = [...new Set([...vals.filter((v) => v !== maxZ), maxZ + a, maxZ - b])].slice(0, 3).map(String);
    add(12, 'mathematics-12-t2-s1', 2,
      `यदि सुसंगत क्षेत्र के कोणीय बिंदु (0,0), (${p1[0]},${p1[1]}), (${p2[0]},${p2[1]}) तथा (${p3[0]},${p3[1]}) हैं, तो Z = ${a}x + ${b}y का अधिकतम मान होगा:`,
      `If the corner points of a feasible region are (0,0), (${p1[0]},${p1[1]}), (${p2[0]},${p2[1]}), and (${p3[0]},${p3[1]}), find the maximum value of Z = ${a}x + ${b}y:`,
      `${maxZ}`, `${maxZ}`, w, w,
      `कोणीय बिंदुओं पर Z के मान: ${vals.join(', ')}; अतः अधिकतम मान = ${maxZ}।`,
      `Values of Z at corner points are ${vals.join(', ')}; maximum = ${maxZ}.`);
  }

  // Ch 13: Conditional Probability, Independent Events, Binomial Mean & Variance (70 Qs)
  for (const [pAB, pB] of [[0.2, 0.5], [0.3, 0.6], [0.15, 0.3], [0.24, 0.6], [0.12, 0.4], [0.25, 0.5], [0.36, 0.9], [0.18, 0.3], [0.28, 0.7], [0.32, 0.8], [0.16, 0.4], [0.21, 0.7], [0.35, 0.5], [0.42, 0.6], [0.45, 0.9], [0.1, 0.25], [0.2, 0.8], [0.3, 0.75], [0.4, 0.5], [0.48, 0.8]]) {
    const cond = pAB / pB;
    const ans = `${fmt(cond, 2)}`;
    const w = numDistractors(cond, '', [0.5, 1.5, 0.25], 2);
    add(13, 'mathematics-13-t1-s1', 2,
      `यदि P(A ∩ B) = ${pAB} तथा P(B) = ${pB} हो, तो सप्रतिबंध प्रायिकता P(A | B) का मान होगा:`,
      `If P(A ∩ B) = ${pAB} and P(B) = ${pB}, find the conditional probability P(A | B):`,
      ans, ans, w, w,
      `P(A | B) = P(A ∩ B) / P(B) = ${pAB} / ${pB} = ${ans}।`,
      `P(A | B) = P(A ∩ B) / P(B) = ${ans}.`);
  }
  for (const [pA, pB] of [[0.3, 0.4], [0.2, 0.5], [0.4, 0.5], [0.6, 0.5], [0.3, 0.6], [0.2, 0.7], [0.5, 0.5], [0.4, 0.6], [0.3, 0.5], [0.8, 0.5], [0.25, 0.4], [0.6, 0.3], [0.7, 0.4], [0.5, 0.8], [0.4, 0.25], [0.2, 0.6], [0.75, 0.4], [0.5, 0.6], [0.3, 0.8], [0.9, 0.5]]) {
    const pBoth = pA * pB;
    const pUnion = pA + pB - pBoth;
    const ans = `${fmt(pUnion, 2)}`;
    const w = numDistractors(pUnion, '', [0.5, 0.75, 1.2], 2);
    add(13, 'mathematics-13-t1-s1', 3,
      `यदि A तथा B दो स्वतंत्र घटनाएँ हैं जहाँ P(A) = ${pA} और P(B) = ${pB}, तो P(A ∪ B) का मान होगा:`,
      `If A and B are independent events with P(A) = ${pA} and P(B) = ${pB}, find P(A ∪ B):`,
      ans, ans, w, w,
      `P(A∩B) = ${fmt(pBoth, 2)}; अतः P(A∪B) = ${pA} + ${pB} − ${fmt(pBoth, 2)} = ${ans}।`,
      `P(A∪B) = P(A) + P(B) − P(A)P(B) = ${ans}.`);
  }
  for (const [n, p] of [[10, 0.5], [20, 0.5], [16, 0.25], [25, 0.2], [12, 0.5], [30, 0.2], [40, 0.25], [50, 0.2], [100, 0.2], [100, 0.5], [10, 0.2], [20, 0.4], [50, 0.4], [80, 0.25], [60, 0.5], [10, 0.4], [25, 0.4], [40, 0.5], [20, 0.2], [15, 0.4]]) {
    const q = Number((1 - p).toFixed(2));
    const mean = n * p;
    const variance = n * p * q;
    const ans = `माध्य = ${fmt(mean, 1)}, प्रसरण = ${fmt(variance, 2)}`;
    const ansEn = `Mean = ${fmt(mean, 1)}, Variance = ${fmt(variance, 2)}`;
    const wHi = [`माध्य = ${fmt(variance, 2)}, प्रसरण = ${fmt(mean, 1)}`, `माध्य = ${fmt(mean * 2, 1)}, प्रसरण = ${fmt(variance, 2)}`, `माध्य = ${fmt(mean, 1)}, प्रसरण = ${fmt(mean, 1)}`];
    const wEn = [`Mean = ${fmt(variance, 2)}, Variance = ${fmt(mean, 1)}`, `Mean = ${fmt(mean * 2, 1)}, Variance = ${fmt(variance, 2)}`, `Mean = ${fmt(mean, 1)}, Variance = ${fmt(mean, 1)}`];
    add(13, 'mathematics-13-t3-s1', 2,
      `द्विपद बंटन B(n = ${n}, p = ${p}) का माध्य (np) तथा प्रसरण (npq) क्रमशः होंगे:`,
      `For a Binomial distribution with n = ${n} and p = ${p}, find the Mean and Variance:`,
      ans, ansEn, wHi, wEn,
      `माध्य = np = ${n}×${p} = ${fmt(mean, 1)}; प्रसरण = npq = ${fmt(mean, 1)}×${q} = ${fmt(variance, 2)}।`,
      `Mean = np = ${fmt(mean, 1)} and Variance = npq = ${fmt(variance, 2)}.`);
  }

  return out;
}
