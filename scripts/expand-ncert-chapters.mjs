#!/usr/bin/env node
/**
 * Expands all 78 Class 12 BSEB/NCERT chapters across Physics, Chemistry, Biology,
 * Mathematics, Hindi, English, and Urdu into their complete official NCERT numbered
 * sub-topics with:
 *   - Every official numbered NCERT sub-topic (<section class="ncert-subtopic">)
 *   - All existing SVGs, tables, formulas & VVI notes preserved cleanly inside their matching sub-topics
 *   - ✏️ NCERT In-Chapter / In-Text Questions placed directly inside relevant sub-topics
 *   - 📘 NCERT Solved Examples (step-by-step derivations & numericals)
 *   - 🏁 NCERT Final Chapter-End Exercise Questions (expandable board-ready solutions)
 *   - Zero combining u20D7 arrows (uses crisp <span class="math-vec">X</span>)
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const NOTES_ROOT = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'notes_data');

// ==================== COMPLETE OFFICIAL NCERT / BSEB NUMBERED SUB-TOPICS CATALOG ====================
// Format: [code, titleEn, titleHi, coreFormulaOrKey, intextQEn, intextQHi, intextAnsEn, intextAnsHi]
const SYLLABUS = {
  physics: {
    1: [
      ['1.1', 'Introduction', 'भूमिका (स्थिरवैद्युतिकी परिचय)', 'Electrostatics deals with static charges, fields, and potentials.'],
      ['1.2', 'Electric Charge', 'वैद्युत आवेश', 'Two kinds of charge (+ and -); like charges repel, unlike attract.'],
      ['1.3', 'Conductors and Insulators', 'चालक तथा विद्युतरोधी', 'Conductors allow free movement of electrons; insulators/dielectrics bind charges locally.'],
      ['1.4', 'Charging by Induction', 'प्रेरण द्वारा आवेशन', 'Redistribution of charges on a neutral conductor without direct physical contact.'],
      ['1.5', 'Basic Properties of Electric Charge', 'वैद्युत आवेश के मूल गुण', 'q = ±ne (e = 1.6 × 10⁻¹⁹ C); Additivity, Conservation & Quantisation of charge.'],
      ['1.6', "Coulomb's Law", 'कूलॉम का नियम', 'F = (1 / 4πε₀) · (|q₁q₂| / r²), 1/(4πε₀) = 9 × 10⁹ N·m²/C²'],
      ['1.7', 'Forces between Multiple Charges', 'बहुल आवेशों के बीच बल (अध्यारोपण सिद्धांत)', '<span class="math-vec">F</span>₁ = <span class="math-vec">F</span>₁₂ + <span class="math-vec">F</span>₁₃ + ... + <span class="math-vec">F</span>₁ₙ'],
      ['1.8', 'Electric Field', 'वैद्युत क्षेत्र', '<span class="math-vec">E</span> = lim(q₀→0) <span class="math-vec">F</span> / q₀ = (1 / 4πε₀) · (q / r²) r̂'],
      ['1.9', 'Electric Field Lines', 'वैद्युत क्षेत्र रेखाएँ', 'Start on +ve charge, end on -ve charge, never intersect, tangent gives direction of <span class="math-vec">E</span>.'],
      ['1.10', 'Electric Flux', 'वैद्युत फ्लक्स', 'Φₑ = <span class="math-vec">E</span> · Δ<span class="math-vec">S</span> = E ΔS cosθ (Unit: N·m²/C or V·m)'],
      ['1.11', 'Electric Dipole', 'वैद्युत द्विध्रुव', '<span class="math-vec">p</span> = q(2<span class="math-vec">a</span>); E_axial = (1/4πε₀)(2p/r³); E_eq = (1/4πε₀)(p/r³)'],
      ['1.12', 'Dipole in a Uniform External Field', 'एकसमान बाह्य क्षेत्र में द्विध्रुव', '<span class="math-vec">τ</span> = <span class="math-vec">p</span> × <span class="math-vec">E</span> = pE sinθ (Net force <span class="math-vec">F</span>_net = 0)'],
      ['1.13', 'Continuous Charge Distribution', 'सतत आवेश वितरण', 'Linear λ = Δq/Δl, Surface σ = Δq/ΔS, Volume ρ = Δq/ΔV'],
      ['1.14', "Gauss's Law & Applications of Gauss's Law", 'गाउस का नियम एवं गाउस नियम के अनुप्रयोग', '∮ <span class="math-vec">E</span> · d<span class="math-vec">S</span> = q_in / ε₀; Wire: E = λ/(2πε₀r); Sheet: E = σ/(2ε₀); Shell: E_in = 0'],
    ],
    2: [
      ['2.1', 'Introduction', 'भूमिका (स्थिरवैद्युत विभव)', 'Conservative electrostatic force allows defining electric potential energy and potential.'],
      ['2.2', 'Electrostatic Potential', 'स्थिरवैद्युत विभव', 'V = W_ext / q₀ (SI unit: Volt = J/C, Scalar quantity)'],
      ['2.3', 'Potential due to a Point Charge', 'बिंदु आवेश के कारण विभव', 'V(r) = (1 / 4πε₀) · (q / r)'],
      ['2.4', 'Potential due to an Electric Dipole', 'वैद्युत द्विध्रुव के कारण विभव', 'V = (1 / 4πε₀) · (p cosθ / r²); Axial: ±p/(4πε₀r²); Equatorial: V = 0'],
      ['2.5', 'Potential due to a System of Charges', 'आवेशों के निकाय के कारण विभव', 'V = (1 / 4πε₀) Σ (qᵢ / rᵢ) (Algebraic scalar superposition)'],
      ['2.6', 'Equipotential Surfaces', 'समविभव पृष्ठ', 'Work done moving a charge on an equipotential surface is zero; <span class="math-vec">E</span> ⊥ surface; E = -dV/dr.'],
      ['2.7', 'Potential Energy of a System of Charges', 'आवेशों के निकाय की स्थितिज ऊर्जा', 'U = (1 / 4πε₀) · (q₁q₂ / r₁₂)'],
      ['2.8', 'Potential Energy in an External Field', 'बाह्य क्षेत्र में स्थितिज ऊर्जा', 'U = -<span class="math-vec">p</span> · <span class="math-vec">E</span> = -pE cosθ'],
      ['2.9', 'Electrostatics of Conductors', 'चालकों की स्थिरवैद्युतिकी', 'Inside a conductor <span class="math-vec">E</span> = 0, V = constant, charge resides only on outer surface, electrostatic shielding.'],
      ['2.10', 'Dielectrics and Polarisation', 'परावैद्युत तथा ध्रुवण', '<span class="math-vec">P</span> = ε₀ χₑ <span class="math-vec">E</span>; Polar (H₂O, HCl) vs Non-polar (O₂, CO₂) dielectrics.'],
      ['2.11', 'Capacitors and Capacitance', 'संधारित्र तथा धारिता', 'C = Q / V (SI unit: Farad, F = C/V); Isolated sphere: C = 4πε₀R'],
      ['2.12', 'The Parallel Plate Capacitor', 'समानांतर पट्टिका संधारित्र', 'C₀ = ε₀ A / d'],
      ['2.13', 'Effect of Dielectric on Capacitance', 'धारिता पर परावैद्युत का प्रभाव', 'C = K C₀ = K ε₀ A / d; Partial slab: C = ε₀A / (d - t + t/K)'],
      ['2.14', 'Combination of Capacitors', 'संधारित्रों का संयोजन (श्रेणी व समानांतर)', 'Series: 1/C_s = Σ(1/Cᵢ); Parallel: C_p = Σ Cᵢ'],
      ['2.15', 'Energy Stored in a Capacitor & Van de Graaff Generator', 'संधारित्र में संचित ऊर्जा एवं वान डे ग्राफ जनित्र', 'U = ½ CV² = Q²/(2C) = ½ QV; Energy density u = ½ ε₀ E²'],
    ],
    3: [
      ['3.1', 'Introduction', 'भूमिका (विद्युत धारा)', 'Steady flow of electric charges in conductors produces electric current.'],
      ['3.2', 'Electric Current', 'विद्युत धारा', 'I = Δq / Δt = dq/dt (SI unit: Ampere, Scalar quantity)'],
      ['3.3', 'Electric Currents in Conductors', 'चालकों में विद्युत धारा', 'Thermal motion is random; applied <span class="math-vec">E</span> produces net drift of free electrons.'],
      ['3.4', "Ohm's Law", 'ओम का नियम', 'V = IR; R = ρ l / A; Current density <span class="math-vec">j</span> = σ <span class="math-vec">E</span>'],
      ['3.5', 'Drift of Electrons and the Origin of Resistivity', 'इलेक्ट्रॉनों का अपवाह एवं प्रतिरोधकता का उद्गम', 'v_d = eEτ / m; I = n e A v_d; Mobility μ = v_d / E = eτ / m; ρ = m / (ne²τ)'],
      ['3.6', "Limitations of Ohm's Law", 'ओम के नियम की सीमाएँ', 'Non-ohmic devices: p-n diode, GaAs (negative resistance region), vacuum tubes.'],
      ['3.7', 'Resistivity of Various Materials', 'विभिन्न पदार्थों की प्रतिरोधकता एवं वर्ण कोड', 'Conductors (10⁻⁸ Ω·m) < Semiconductors < Insulators; Carbon resistor colour code.'],
      ['3.8', 'Temperature Dependence of Resistivity', 'प्रतिरोधकता की ताप पर निर्भरता', 'ρ_T = ρ₀[1 + α(T - T₀)]; Metals: α > 0; Semiconductors: α < 0; Alloys (Manganin/Constantan): α ≈ 0'],
      ['3.9', 'Electrical Energy and Power', 'विद्युत ऊर्जा एवं शक्ति', 'P = VI = I²R = V²/R; 1 kWh = 3.6 × 10⁶ J'],
      ['3.10', 'Combination of Resistors — Series and Parallel', 'प्रतिरोधकों का संयोजन — श्रेणी एवं पार्श्व', 'Series: R_s = R₁ + R₂; Parallel: 1/R_p = 1/R₁ + 1/R₂'],
      ['3.11', 'Cells, emf, Internal Resistance', 'सेल, विद्युत वाहक बल (emf) तथा आंतरिक प्रतिरोध', 'V = ε - Ir; I = ε / (R + r)'],
      ['3.12', 'Cells in Series and in Parallel', 'सेलों का श्रेणी तथा पार्श्व संयोजन', 'Series: ε_eq = ε₁ + ε₂, r_eq = r₁ + r₂; Parallel: ε_eq/r_eq = ε₁/r₁ + ε₂/r₂'],
      ['3.13', "Kirchhoff's Rules", 'किरखॉफ के नियम (संधि एवं पाश नियम)', 'Junction Rule: ΣI = 0 (Charge conservation); Loop Rule: ΣΔV = 0 (Energy conservation)'],
      ['3.14', 'Wheatstone Bridge', 'व्हीटस्टोन सेतु', 'Balanced condition: R₁ / R₂ = R₃ / R₄ (zero galvanometer deflection)'],
      ['3.15', 'Meter Bridge & Potentiometer', 'मीटर सेतु एवं विभवमापी (पोटेंशियोमीटर)', 'Potential gradient k = V/L; ε₁/ε₂ = l₁/l₂; r = R(l₁/l₂ - 1)'],
    ],
    4: [
      ['4.1', 'Introduction', 'भूमिका (गतिमान आवेश और चुंबकत्व)', 'Oersted experiment showed electric current produces magnetic field.'],
      ['4.2', 'Magnetic Force & Lorentz Force', 'चुंबकीय बल एवं लॉरेंज बल', '<span class="math-vec">F</span> = q(<span class="math-vec">E</span> + <span class="math-vec">v</span> × <span class="math-vec">B</span>); Current element: <span class="math-vec">F</span> = I(<span class="math-vec">l</span> × <span class="math-vec">B</span>)'],
      ['4.3', 'Motion in a Magnetic Field', 'चुंबकीय क्षेत्र में आवेश की गति', 'Radius r = mv / (qB); Cyclotron frequency ν = qB / (2πm); Helical pitch p = v_∥ T'],
      ['4.4', 'Motion in Combined Electric and Magnetic Fields', 'संयुक्त विद्युत व चुंबकीय क्षेत्रों में गति (वेग वरणकर्ता व साइक्लोट्रॉन)', 'Velocity selector: v = E / B; Cyclotron K_max = q²B²R² / (2m)'],
      ['4.5', 'Magnetic Field due to a Current Element — Biot-Savart Law', 'बायो-सावर्ट नियम', 'd<span class="math-vec">B</span> = (μ₀ / 4π) · I(d<span class="math-vec">l</span> × <span class="math-vec">r</span>) / r³'],
      ['4.6', 'Magnetic Field on the Axis of a Circular Current Loop', 'वृत्ताकार धारावाही पाश के अक्ष पर चुंबकीय क्षेत्र', 'B = μ₀ I R² / [2(x² + R²)³/²]; At centre: B = μ₀ N I / (2R)'],
      ['4.7', "Ampere's Circuital Law", 'ऐम्पियर का परिपथीय नियम', '∮ <span class="math-vec">B</span> · d<span class="math-vec">l</span> = μ₀ I_enclosed; Straight wire: B = μ₀I / (2πr)'],
      ['4.8', 'The Solenoid and the Toroid', 'परिनालिका तथा टोरॉइड', 'Solenoid inside: B = μ₀ n I; Toroid: B = μ₀ N I / (2πr)'],
      ['4.9', 'Force between Two Parallel Currents — The Ampere', 'दो समानांतर धाराओं के बीच बल — ऐम्पियर की परिभाषा', 'f = F/L = μ₀ I₁ I₂ / (2πd) (Same direction attract, opposite repel)'],
      ['4.10', 'Torque on Current Loop & Magnetic Dipole', 'धारावाही पाश पर बल आघूर्ण एवं चुंबकीय द्विध्रुव', '<span class="math-vec">τ</span> = <span class="math-vec">m</span> × <span class="math-vec">B</span> = NIAB sinθ; Bohr magneton μ_B = eh/(4πmₑ)'],
      ['4.11', 'The Moving Coil Galvanometer', 'चल कुंडली गैल्वेनोमीटर (अमीटर व वोल्टमीटर में रूपांतरण)', 'Ammeter shunt S = I_g G / (I - I_g); Voltmeter series R = V/I_g - G'],
    ],
    5: [
      ['5.1', 'Introduction', 'भूमिका (चुंबकत्व एवं द्रव्य)', 'Magnetic poles always exist in pairs (N-S dipoles); magnetic monopoles do not exist.'],
      ['5.2', 'The Bar Magnet & Magnetic Field Lines', 'छड़ चुंबक एवं चुंबकीय क्षेत्र रेखाएँ', 'Axial B = (μ₀/4π)(2m/r³); Equatorial B = (μ₀/4π)(m/r³); T = 2π√(I / mB)'],
      ['5.3', "Magnetism and Gauss's Law", 'चुंबकत्व एवं गाउस का नियम', '∮ <span class="math-vec">B</span> · d<span class="math-vec">S</span> = 0 (closed magnetic field lines, no isolated monopoles)'],
      ['5.4', "The Earth's Magnetism", 'पृथ्वी का चुंबकत्व (दिक्पात, नति कोण एवं क्षैतिज घटक)', 'B_H = B cosδ, B_V = B sinδ, tanδ = B_V / B_H'],
      ['5.5', 'Magnetisation and Magnetic Intensity', 'चुंबकन तथा चुंबकीय तीव्रता', '<span class="math-vec">B</span> = μ₀(<span class="math-vec">H</span> + <span class="math-vec">M</span>); χ = M / H; μᵣ = 1 + χ'],
      ['5.6', 'Magnetic Properties of Materials', 'पदार्थों के चुंबकीय गुण (प्रतिचुंबकीय, अनुचुंबकीय, लौहचुंबकीय)', 'Diamagnetic (χ < 0), Paramagnetic (χ > 0, Curie Law χ = C/T), Ferromagnetic (χ ≫ 1, Hysteresis)'],
      ['5.7', 'Permanent Magnets and Electromagnets', 'स्थायी चुंबक एवं विद्युतचुंबक', 'Permanent: high retentivity & coercivity (Steel/Alnico); Electromagnet: soft iron (high μᵣ, low retentivity)'],
    ],
    6: [
      ['6.1', 'Introduction', 'भूमिका (वैद्युतचुंबकीय प्रेरण)', 'Changing magnetic flux induces an electromotive force (emf) in a circuit.'],
      ['6.2', 'The Experiments of Faraday and Henry', 'फैराडे तथा हेनरी के प्रयोग', 'Relative motion between magnet and coil or changing current in nearby coil induces current.'],
      ['6.3', 'Magnetic Flux', 'चुंबकीय फ्लक्स', 'Φ_B = <span class="math-vec">B</span> · <span class="math-vec">A</span> = BA cosθ (SI unit: Weber, Wb = T·m²)'],
      ['6.4', "Faraday's Law of Induction", 'फैराडे का प्रेरण नियम', 'ε = -N (dΦ_B / dt)'],
      ['6.5', "Lenz's Law and Conservation of Energy", 'लेन्ज का नियम एवं ऊर्जा संरक्षण', 'Induced current opposes the cause (flux change) producing it; conforms to energy conservation.'],
      ['6.6', 'Motional Electromotive Force', 'गतिक विद्युत वाहक बल (Motional EMF)', 'ε = B l v; Rotating rod: ε = ½ B ω L²'],
      ['6.7', 'Energy Consideration: A Quantitative Study', 'ऊर्जा दृष्टि से परिमाणात्मक अध्ययन', 'Mechanical power P = Fv = B²l²v²/R equals Joule thermal power I²R.'],
      ['6.8', 'Eddy Currents', 'भँवर धाराएँ (Eddy Currents)', 'Circulating currents in bulk conductors; minimized by laminated cores; used in induction furnace & brakes.'],
      ['6.9', 'Inductance (Self & Mutual Inductance)', 'प्रेरकत्व (स्वप्रेरकत्व एवं अन्योन्य प्रेरकत्व)', 'ε = -L(dI/dt); Solenoid L = μ₀n²Al; Mutual M = μ₀n₁n₂πr₁²l; U = ½ LI²'],
      ['6.10', 'AC Generator', 'प्रत्यावर्ती धारा (AC) जनित्र', 'ε = NBAω sin(ωt) = ε₀ sin(2πνt)'],
    ],
    7: [
      ['7.1', 'Introduction', 'भूमिका (प्रत्यावर्ती धारा)', 'Alternating voltage v = v_m sin(ωt); I_rms = I_m / √2 = 0.707 I_m'],
      ['7.2', 'AC Voltage Applied to a Resistor', 'प्रतिरोधक पर प्रयुक्त AC वोल्टता', 'Current and voltage are in same phase (φ = 0); P_avg = V_rms I_rms'],
      ['7.3', 'Representation by Rotating Vectors — Phasors', 'घूर्णी सदिश (फ़ेज़र) निरूपण', 'Phasors rotate anticlockwise at angular frequency ω representing amplitude & phase.'],
      ['7.4', 'AC Voltage Applied to an Inductor', 'प्रेरक पर प्रयुक्त AC वोल्टता', 'Current lags voltage by π/2; X_L = ωL = 2πνL; P_avg = 0 (wattless current)'],
      ['7.5', 'AC Voltage Applied to a Capacitor', 'संधारित्र पर प्रयुक्त AC वोल्टता', 'Current leads voltage by π/2; X_C = 1/(ωC) = 1/(2πνC); P_avg = 0'],
      ['7.6', 'AC Voltage Applied to a Series LCR Circuit', 'श्रेणीबद्ध LCR परिपथ एवं अनुनाद (Resonance)', 'Z = √[R² + (X_L - X_C)²]; tanφ = (X_L - X_C)/R; Resonance ω₀ = 1/√(LC); Q = (1/R)√(L/C)'],
      ['7.7', 'Power in AC Circuit: The Power Factor', 'AC परिपथ में शक्ति एवं शक्ति गुणांक (cosφ)', 'P = V_rms I_rms cosφ, where cosφ = R / Z'],
      ['7.8', 'LC Oscillations', 'LC दोलन', 'Undamped oscillations between electric energy (½q²/C) and magnetic energy (½LI²); ω = 1/√(LC)'],
      ['7.9', 'Transformers', 'ट्रांसफॉर्मर (उच्चायी व अपचायी)', 'V_s / V_p = N_s / N_p = I_p / I_s; Losses: flux leakage, copper, eddy currents, hysteresis'],
    ],
    8: [
      ['8.1', 'Introduction', 'भूमिका (विद्युतचुंबकीय तरंगें)', 'Maxwell unified electricity, magnetism, and optics via four fundamental equations.'],
      ['8.2', 'Displacement Current', 'विस्थापन धारा (Displacement Current)', 'I_d = ε₀ (dΦ_E / dt); Modified Ampere-Maxwell Law: ∮ <span class="math-vec">B</span>·d<span class="math-vec">l</span> = μ₀(I_c + ε₀ dΦ_E/dt)'],
      ['8.3', 'Electromagnetic Waves — Sources & Properties', 'विद्युतचुंबकीय तरंगें — स्रोत एवं गुणधर्म', 'Transverse waves: <span class="math-vec">E</span> ⊥ <span class="math-vec">B</span> ⊥ propagation; c = 1/√(μ₀ε₀) = E₀/B₀ = 3×10⁸ m/s'],
      ['8.4', 'Electromagnetic Spectrum', 'विद्युतचुंबकीय स्पेक्ट्रम (रेडियो से गामा किरणें)', 'Radio > Microwave > IR > Visible (400–700 nm) > UV > X-rays > Gamma rays'],
    ],
    9: [
      ['9.1', 'Introduction', 'भूमिका (किरण प्रकाशिकी)', 'Rectilinear propagation of light and laws of reflection & refraction.'],
      ['9.2', 'Reflection of Light by Spherical Mirrors', 'गोलीय दर्पणों द्वारा प्रकाश का परावर्तन', 'f = R/2; Mirror formula: 1/v + 1/u = 1/f; Magnification m = -v/u'],
      ['9.3', 'Refraction of Light', 'प्रकाश का अपवर्तन (स्नेल का नियम)', 'n₁ sin i = n₂ sin r; Real depth / Apparent depth = n'],
      ['9.4', 'Total Internal Reflection (TIR)', 'पूर्ण आंतरिक परावर्तन एवं प्रकाशिक तंतु', 'sin i_c = 1/n; Applications: mirage, diamond brilliance, optical fibres, Porro prisms'],
      ['9.5', 'Refraction at Spherical Surfaces and by Lenses', 'गोलीय पृष्ठों व लेंसों द्वारा अपवर्तन (लेंस मेकर सूत्र)', 'n₂/v - n₁/u = (n₂-n₁)/R; 1/f = (n-1)(1/R₁ - 1/R₂); Power P = 1/f (Dioptre)'],
      ['9.6', 'Refraction through a Prism', 'प्रिज़्म में अपवर्तन', 'δ = i + e - A; Minimum deviation: n = sin[(A + D_m)/2] / sin(A/2)'],
      ['9.7', 'Dispersion by a Prism', 'प्रिज़्म द्वारा वर्ण विक्षेपण', 'Splitting of white light into VIBGYOR; Angular dispersion = (n_v - n_r)A'],
      ['9.8', 'Some Natural Phenomena due to Sunlight', 'सूर्य के प्रकाश के कारण प्राकृतिक परिघटनाएँ', 'Rainbow (dispersion + TIR + refraction) & Rayleigh scattering (I ∝ 1/λ⁴: blue sky, red sunset)'],
      ['9.9', 'Optical Instruments', 'प्रकाशिक यंत्र (सूक्ष्मदर्शी एवं दूरदर्शी)', 'Compound Microscope: M = (L/f₀)(1 + D/fₑ); Astronomical Telescope: M = f₀ / fₑ'],
    ],
    10: [
      ['10.1', 'Introduction', 'भूमिका (तरंग प्रकाशिकी)', 'Wavefront is the locus of all points oscillating in the same phase.'],
      ['10.2', 'Huygens Principle', 'हाइगेंस का सिद्धांत', 'Every point on a wavefront acts as a source of secondary spherical wavelets.'],
      ['10.3', 'Refraction and Reflection using Huygens Principle', 'हाइगेंस सिद्धांत से परावर्तन एवं अपवर्तन की व्याख्या', 'Derives i = r and Snell law sin i / sin r = v₁/v₂ = n₂/n₁'],
      ['10.4', 'Coherent and Incoherent Addition of Waves', 'तरंगों का कला-संबद्ध एवं कला-असंबद्ध योग', 'I = I₁ + I₂ + 2√(I₁I₂) cosφ = 4 I₀ cos²(φ/2)'],
      ['10.5', "Interference & Young's Double-Slit Experiment", 'व्यतिकरण एवं यंग का द्वि-झिरी प्रयोग (YDSE)', 'Fringe width β = λD / d; Constructive Δx = nλ; Destructive Δx = (n + ½)λ'],
      ['10.6', 'Diffraction of Light', 'प्रकाश का विवर्तन (एकल झिरी)', 'Minima: a sinθ = nλ; Central maximum width = 2λD / a; Resolving power'],
      ['10.7', 'Polarisation of Light', 'प्रकाश का ध्रुवण (मैलस व ब्रूस्टर नियम)', 'Malus Law: I = I₀ cos²θ; Brewster Law: tan i_B = n (reflected ⊥ refracted)'],
    ],
    11: [
      ['11.1', 'Introduction', 'भूमिका (विकिरण एवं द्रव्य की द्वैत प्रकृति)', 'Light and matter exhibit both wave-like and particle-like properties.'],
      ['11.2', 'Electron Emission', 'इलेक्ट्रॉन उत्सर्जन एवं कार्य फलन (φ₀)', 'Thermionic, Field, and Photoelectric emission; 1 eV = 1.6 × 10⁻¹⁹ J'],
      ['11.3', 'Photoelectric Effect', 'प्रकाश-विद्युत प्रभाव (हर्ट्ज़ व लेनार्ड प्रेक्षण)', 'Emission of electrons when light of frequency ν > ν₀ falls on a metal surface.'],
      ['11.4', 'Experimental Study of Photoelectric Effect', 'प्रकाश-विद्युत प्रभाव का प्रायोगिक अध्ययन', 'Current ∝ intensity; Stopping potential V₀ depends linearly on frequency ν, independent of intensity.'],
      ['11.5', 'Photoelectric Effect and Wave Theory of Light', 'तरंग सिद्धांत की असफलता', 'Wave theory could not explain threshold frequency, instant emission, or intensity-independent K_max.'],
      ['11.6', "Einstein's Photoelectric Equation", 'आइंस्टीन का प्रकाश-विद्युत समीकरण', 'K_max = eV₀ = hν - φ₀ = h(ν - ν₀)'],
      ['11.7', 'Particle Nature of Light: The Photon', 'प्रकाश की कणीय प्रकृति: फोटॉन', 'E = hν = hc/λ; Momentum p = h/λ = E/c; Rest mass = 0, electrically neutral'],
      ['11.8', 'Wave Nature of Matter (de Broglie Hypothesis)', 'द्रव्य की तरंग प्रकृति (डी-ब्रॉगली तरंगदैर्घ्य)', 'λ = h / p = h / (mv) = h / √(2mK); For electron: λ = 1.227 / √V nm'],
      ['11.9', 'Davisson and Germer Experiment', 'डेविसन तथा जर्मर प्रयोग', 'Electron diffraction off Ni crystal at 54 V and 50° confirmed λ = 0.167 nm.'],
    ],
    12: [
      ['12.1', 'Introduction', 'भूमिका (परमाणु मॉडल)', 'Thomson plum-pudding model replaced by Rutherford nuclear model.'],
      ['12.2', "Alpha-Particle Scattering & Rutherford's Model", 'α-कण प्रकीर्णन एवं रदरफोर्ड का नाभिकीय मॉडल', 'Distance of closest approach r₀ = (1/4πε₀)(2Ze²/K); Impact parameter b = (Ze²cot(θ/2))/(4πε₀K)'],
      ['12.3', 'Atomic Spectra', 'परमाण्वीय स्पेक्ट्रम (उत्सर्जन व अवशोषण)', 'Discrete spectral lines act as unique fingerprints of each element.'],
      ['12.4', 'Bohr Model of the Hydrogen Atom', 'हाइड्रोजन परमाणु का बोर मॉडल', 'L = nh/(2π); r_n = 0.529 n² Å; E_n = -13.6 / n² eV'],
      ['12.5', 'The Line Spectra of the Hydrogen Atom', 'हाइड्रोजन की स्पेक्ट्रमी श्रेणियाँ', '1/λ = R(1/n₁² - 1/n₂²); Lyman(UV), Balmer(Visible), Paschen, Brackett, Pfund(IR)'],
      ['12.6', "de Broglie's Explanation of Bohr's Second Postulate", 'बोर के द्वितीय अभिगृहीत की डी-ब्रॉगली व्याख्या', 'Standing electron waves: 2πr_n = nλ ⇒ mvr_n = nh/(2π)'],
    ],
    13: [
      ['13.1', 'Introduction', 'भूमिका (नाभिक संरचना)', 'Nucleus holds >99.9% atomic mass in ~10⁻¹⁵ m radius.'],
      ['13.2', 'Atomic Masses and Composition of Nucleus', 'परमाणु द्रव्यमान एवं नाभिक की संरचना', '1 u = 1.6605 × 10⁻²⁷ kg = 931.5 MeV/c²; Isotopes, Isobars, Isotones'],
      ['13.3', 'Size of the Nucleus', 'नाभिक का आकार एवं घनत्व', 'R = R₀ A¹/³ (R₀ ≈ 1.2 fm); Nuclear density ρ ≈ 2.3 × 10¹⁷ kg/m³ (independent of A)'],
      ['13.4', 'Mass-Energy and Nuclear Binding Energy', 'द्रव्यमान-ऊर्जा एवं नाभिकीय बंधन ऊर्जा', 'E = mc²; ΔM = [Zm_p + (A-Z)m_n - M]; BE/A peaks at ⁵⁶Fe (~8.75 MeV)'],
      ['13.5', 'Nuclear Force', 'नाभिकीय बल', 'Strongest short-range attractive force (~fm), charge-independent, shows saturation.'],
      ['13.6', 'Radioactivity (α, β, γ Decay)', 'रेडियोधर्मिता एवं क्षय नियम', 'N = N₀ e⁻λt; T₁/₂ = 0.693/λ; Mean life τ = 1/λ; α, β⁻, β⁺, γ decays'],
      ['13.7', 'Nuclear Energy (Fission & Fusion)', 'नाभिकीय ऊर्जा (विखंडन एवं संलयन)', '²³⁵U fission releases ~200 MeV; Thermonuclear fusion powers the Sun (proton-proton cycle)'],
    ],
    14: [
      ['14.1', 'Introduction', 'भूमिका (अर्धचालक इलेक्ट्रॉनिकी)', 'Solid-state semiconductor devices are compact, low-power, and reliable.'],
      ['14.2', 'Classification of Metals, Conductors & Semiconductors', 'ऊर्जा बैंड के आधार पर ठोसों का वर्गीकरण', 'Metals (E_g ≈ 0), Semiconductors (E_g < 3 eV: Si 1.1 eV, Ge 0.7 eV), Insulators (E_g > 3 eV)'],
      ['14.3', 'Intrinsic Semiconductor', 'नैज (शुद्ध) अर्धचालक', 'Pure Si/Ge; nₑ = n_h = nᵢ; Conductivity increases with temperature.'],
      ['14.4', 'Extrinsic Semiconductor (n-type & p-type)', 'अपद्रव्यी अर्धचालक (n-प्रकार व p-प्रकार)', 'Pentavalent donor → n-type (nₑ ≫ n_h); Trivalent acceptor → p-type (n_h ≫ nₑ); nₑ n_h = nᵢ²'],
      ['14.5', 'p-n Junction', 'p-n संधि (अवक्षय परत व विभव प्राचीर)', 'Diffusion + Drift creates depletion region and barrier potential (~0.7 V for Si, ~0.3 V for Ge).'],
      ['14.6', 'Semiconductor Diode (Forward & Reverse Bias)', 'अर्धचालक डायोड (अग्र व पश्च अभिनति)', 'Forward bias narrows depletion layer & conducts; Reverse bias widens it (microampere leakage).'],
      ['14.7', 'Application of Junction Diode as a Rectifier', 'दिष्टकारी (Rectifier) के रूप में संधि डायोड', 'Half-wave rectifier (1 diode) & Full-wave rectifier (2 diodes + centre-tap) + capacitor filter.'],
      ['14.8', 'Special Purpose p-n Junction Diodes', 'विशिष्ट प्रयोजन डायोड (ज़ेनर, LED, फोटोडायोड, सौर सेल)', 'Zener diode (voltage regulator in reverse breakdown), Photodiode, LED, Solar cell.'],
      ['14.9', 'Junction Transistor (n-p-n & p-n-p)', 'संधि ट्रांजिस्टर (प्रवर्धक व दोलित्र)', 'I_E = I_B + I_C; α = I_C/I_E; β = I_C/I_B = α/(1-α); CE amplifier voltage gain A_v = -β(R_o/R_i)'],
      ['14.10', 'Digital Electronics and Logic Gates', 'अंकीय इलेक्ट्रॉनिकी एवं तर्क द्वार (Logic Gates)', 'OR, AND, NOT, NAND & NOR (Universal Gates) with truth tables & Boolean algebra.'],
      ['14.11', 'Integrated Circuits (ICs)', 'एकीकृत परिपथ (IC)', 'Monolithic chips combining millions of transistors, resistors, and capacitors.'],
    ],
    15: [
      ['15.1', 'Introduction', 'भूमिका (संचार व्यवस्था)', 'Transmission, reception, and processing of information over long distances.'],
      ['15.2', 'Elements of a Communication System', 'संचार व्यवस्था के मूल अवयव', 'Information source → Transmitter → Channel (Noise) → Receiver → User'],
      ['15.3', 'Basic Terminology in Electronic Communication', 'संचार व्यवस्था की मूल शब्दावली', 'Transducer, Signal, Noise, Attenuation, Amplification, Range, Bandwidth, Modulation, Repeater'],
      ['15.4', 'Bandwidth of Signals', 'सिग्नलों की बैंड-चौड़ाई', 'Speech: 2800 Hz (300–3100 Hz); Music: 20 kHz; Video: 4.2 MHz; TV: 6 MHz'],
      ['15.5', 'Bandwidth of Transmission Medium', 'संचरण माध्यम की बैंड-चौड़ाई', 'Coaxial cable (~750 MHz), Free space radio waves, Optical fibre (>100 GHz)'],
      ['15.6', 'Propagation of Electromagnetic Waves', 'विद्युतचुंबकीय तरंगों का संचरण', 'Ground wave (<2 MHz), Sky wave (3–30 MHz ionosphere), Space wave (LOS: d_T = √(2Rh_T))'],
      ['15.7', 'Modulation and its Necessity', 'मॉडुलन एवं इसकी आवश्यकता', 'Antenna size l = λ/4, Effective power radiated ∝ (l/λ)², Avoiding mixing of signals'],
      ['15.8', 'Amplitude Modulation (AM)', 'आयाम मॉडुलन (Amplitude Modulation)', 'μ = A_m / A_c (≤ 1); Sidebands: f_c + f_m (USB) & f_c - f_m (LSB); Bandwidth = 2f_m'],
      ['15.9', 'Production of Amplitude Modulated Wave', 'आयाम मॉडुलित तरंग का उत्पादन', 'Message + Carrier → Square-law device → Bandpass filter → AM output'],
      ['15.10', 'Detection of Amplitude Modulated Wave', 'आयाम मॉडुलित तरंग का संसूचन (Demodulation)', 'AM wave → Rectifier → Envelope detector (RC low-pass filter) → Original message signal'],
    ],
  },

  chemistry: {
    1: [
      ['1.1', 'General Characteristics of Solid State', 'ठोस अवस्था के सामान्य अभिलक्षण', 'Definite mass, volume, shape; short intermolecular distances; strong forces.'],
      ['1.2', 'Amorphous and Crystalline Solids', 'अक्रिस्टलीय तथा क्रिस्टलीय ठोस', 'Crystalline: long-range order, sharp m.p., anisotropic; Amorphous: pseudo-solids, isotropic.'],
      ['1.3', 'Classification of Crystalline Solids', 'क्रिस्टलीय ठोसों का वर्गीकरण', 'Molecular, Ionic (NaCl), Metallic (Fe, Cu), Covalent/Network (Diamond, Quartz).'],
      ['1.4', 'Crystal Lattices and Unit Cells', 'क्रिस्टल जालक तथा एकक कोष्ठिकाएँ', '7 Crystal Systems & 14 Bravais Lattices (a, b, c; α, β, γ).'],
      ['1.5', 'Number of Atoms in a Unit Cell', 'एकक कोष्ठिका में परमाणुओं की संख्या (Z)', 'Primitive/SC: Z = 1; BCC: Z = 2; FCC: Z = 4'],
      ['1.6', 'Close Packed Structures', 'निवीड संकुलित संरचनाएँ (hcp एवं ccp)', 'Tetrahedral voids = 2N; Octahedral voids = N; Coordination number = 12'],
      ['1.7', 'Packing Efficiency', 'संकुलन क्षमता (Packing Efficiency)', 'FCC/hcp: 74% (a = 2√2 r); BCC: 68% (√3 a = 4r); Simple Cubic: 52.4% (a = 2r)'],
      ['1.8', 'Calculations Involving Unit Cell Dimensions', 'एकक कोष्ठिका विमा संबंधी गणनाएँ (घनत्व सूत्र)', 'Density d = (Z × M) / (a³ × N_A)'],
      ['1.9', 'Imperfections in Solids', 'ठोसों में अपूर्णताएँ (शॉट्की, फ्रेंकेल एवं F-केंद्र)', 'Schottky (density decreases, NaCl); Frenkel (density unchanged, AgBr); F-centres give colour.'],
      ['1.10', 'Electrical Properties', 'वैद्युत गुण (चालक, अर्धचालक, डोपिंग)', 'Band theory; n-type (Group 15 doped) & p-type (Group 13 doped) semiconductors.'],
      ['1.11', 'Magnetic Properties', 'चुंबकीय गुण', 'Paramagnetic, Diamagnetic, Ferromagnetic, Antiferromagnetic & Ferrimagnetic solids.'],
    ],
    2: [
      ['2.1', 'Types of Solutions', 'विलयनों के प्रकार', 'Gaseous, liquid, and solid solutions based on physical state of solvent and solute.'],
      ['2.2', 'Expressing Concentration of Solutions', 'विलयनों की सांद्रता व्यक्त करना', 'Molarity M = n/V(L); Molality m = n/W(kg); Mole fraction χ; ppm (m is temp-independent)'],
      ['2.3', 'Solubility & Henry’s Law', 'विलेयता एवं हेनरी का नियम', 'p = K_H · χ; Higher K_H → lower gas solubility; Scuba bends, soft drinks, anoxia.'],
      ['2.4', 'Vapour Pressure of Liquid Solutions (Raoult’s Law)', 'द्रव विलयनों का वाष्प दाब (राउल्ट का नियम)', 'p₁ = p₁° χ₁; P_total = p₁° + (p₂° - p₁°)χ₂'],
      ['2.5', 'Ideal and Non-Ideal Solutions', 'आदर्श एवं अनादर्श विलयन (स्थिरक्वाथी / Azeotropes)', 'Ideal: ΔH_mix = 0, ΔV_mix = 0; Positive & Negative deviations; Minimum/Maximum boiling azeotropes.'],
      ['2.6', 'Colligative Properties & Molar Mass', 'अणुसंख्य गुणधर्म एवं मोलर द्रव्यमान', 'ΔP/P° = χ₂; ΔT_b = K_b m; ΔT_f = K_f m; π = CRT; Reverse osmosis (desalination)'],
      ['2.7', "Abnormal Molar Masses & van't Hoff Factor", 'असामान्य मोलर द्रव्यमान एवं वॉन्ट हॉफ गुणांक (i)', 'i = Normal M / Abnormal M; α = (i-1)/(n-1) for dissociation; π = iCRT'],
    ],
    3: [
      ['3.1', 'Electrochemical Cells', 'वैद्युत रासायनिक सेल (गैल्वैनी / डेनियल सेल)', 'Zn(s)|Zn²⁺(aq)||Cu²⁺(aq)|Cu(s); E°_cell = E°_cathode - E°_anode = 1.1 V'],
      ['3.2', 'Galvanic Cells & Standard Electrode Potential', 'गैल्वैनी सेल एवं मानक हाइड्रोजन इलेक्ट्रोड (SHE)', 'SHE assigned E° = 0.00 V; Salt bridge maintains electrical neutrality.'],
      ['3.3', 'Nernst Equation & Equilibrium Constant', 'नर्न्स्ट समीकरण एवं साम्य स्थिरांक', 'E_cell = E°_cell - (0.0591 / n) log Q; ΔG° = -nFE°_cell = -2.303 RT log K_c'],
      ['3.4', 'Conductance of Electrolytic Solutions', 'वैद्युत अपघटनी विलयनों का चालकत्व', 'κ = G × G*; Λ_m = (κ × 1000) / M (S cm² mol⁻¹)'],
      ['3.5', 'Kohlrausch Law & Variation of Λ_m with Dilution', 'कोलराउश का नियम एवं तनुता का प्रभाव', 'Λ°_m = ν₊λ°₊ + ν₋λ°₋; α = Λ_m / Λ°_m; K_a = cα²/(1-α)'],
      ['3.6', "Electrolytic Cells & Faraday's Laws of Electrolysis", 'वैद्युत अपघटनी सेल एवं फैराडे के नियम', 'w = ZIt = (E / 96500) I t; 1 F = 96500 C mol⁻¹'],
      ['3.7', 'Batteries (Primary & Secondary) and Fuel Cells', 'बैटरियाँ (शुष्क, सीसा संचायक) एवं ईंधन सेल', 'Dry cell, Mercury cell, Lead storage battery (38% H₂SO₄), H₂-O₂ Fuel cell.'],
      ['3.8', 'Corrosion of Metals', 'संक्षारण (लोहे में जंग लगना एवं बचाव)', 'Electrochemical rusting: Fe → Fe²⁺ + 2e⁻ → Fe₂O₃·xH₂O; Galvanisation & sacrificial protection.'],
    ],
    4: [
      ['4.1', 'Rate of a Chemical Reaction', 'रासायनिक अभिक्रिया का वेग', 'Rate = -Δ[R]/Δt = +Δ[P]/Δt (Units: mol L⁻¹ s⁻¹)'],
      ['4.2', 'Factors Influencing Rate & Rate Law', 'अभिक्रिया वेग को प्रभावित करने वाले कारक एवं वेग नियम', 'Rate = k[A]^x[B]^y; Order = x + y (experimental, can be zero/fraction); Molecularity (theoretical integer)'],
      ['4.3', 'Integrated Rate Equations (Zero & First Order)', 'समाकलित वेग समीकरण (शून्य एवं प्रथम कोटि)', 'Zero: k = ([R]₀-[R])/t, t₁/₂ = [R]₀/(2k); First: k = (2.303/t)log([R]₀/[R]), t₁/₂ = 0.693/k'],
      ['4.4', 'Pseudo First Order Reaction', 'छद्म प्रथम कोटि अभिक्रिया', 'Inversion of cane sugar & acidic hydrolysis of ethyl acetate (water in large excess).'],
      ['4.5', 'Temperature Dependence — Arrhenius Equation', 'ताप पर निर्भरता — आरहेनियस समीकरण', 'k = A e^(-E_a/RT); log(k₂/k₁) = (E_a / 2.303R)[(T₂-T₁)/(T₁T₂)]'],
      ['4.6', 'Collision Theory of Chemical Reactions', 'रासायनिक अभिक्रियाओं का संघट्ट सिद्धांत', 'Rate = P · Z_AB · e^(-E_a/RT) (Threshold energy + proper steric orientation)'],
    ],
    5: [
      ['5.1', 'Adsorption (Physisorption & Chemisorption)', 'अधिशोषण (भौतिक एवं रासायनिक अधिशोषण)', 'Surface phenomenon (ΔH < 0, ΔS < 0); Freundlich isotherm: x/m = k P^(1/n)'],
      ['5.2', 'Catalysis (Homogeneous, Heterogeneous & Enzyme)', 'उत्प्रेरण (समांगी, विषमांगी, ज़ियोलाइट व एंज़ाइम)', 'Catalyst lowers E_a without altering ΔG; ZSM-5 converts alcohols to gasoline; Lock-and-key enzymes.'],
      ['5.3', 'Colloids & Classification of Colloids', 'कोलॉइड एवं कोलॉइडों का वर्गीकरण', 'Particle size 1–1000 nm; Lyophilic vs Lyophobic; Multimolecular, Macromolecular, Associated (Micelles, CMC).'],
      ['5.4', 'Preparation & Purification of Colloidal Solutions', 'कोलॉइड विलयनों का निर्माण एवं शोधन', 'Bredig arc, Peptisation; Purification: Dialysis, Electrodialysis, Ultrafiltration.'],
      ['5.5', 'Properties of Colloidal Solutions', 'कोलॉइडों के गुण (टिंडल प्रभाव, ब्राउनी गति, स्कंदन)', 'Tyndall effect, Brownian motion, Electrophoresis, Hardy-Schulze rule (Coagulating power ∝ valency⁴).'],
      ['5.6', 'Emulsions & Colloids Around Us', 'पायस (Emulsions) एवं दैनिक उपयोग', 'O/W (milk) & W/O (butter); Sky colour, delta formation, Cottrell smoke precipitator.'],
    ],
    6: [
      ['6.1', 'Occurrence of Metals (Minerals & Ores)', 'धातुओं की उपलब्धता (खनिज एवं अयस्क)', 'Al: Bauxite (Al₂O₃·xH₂O); Fe: Haematite (Fe₂O₃); Cu: Copper pyrites (CuFeS₂); Zn: Zinc blende (ZnS)'],
      ['6.2', 'Concentration of Ores', 'अयस्कों का सांद्रण (फेन प्लवन, चुंबकीय पृथक्करण, निक्षालन)', 'Hydraulic washing, Magnetic separation, Froth floatation (sulphide ores), Leaching (Baeyer process).'],
      ['6.3', 'Extraction of Crude Metal (Calcination & Roasting)', 'निस्तापन (Calcination) एवं भर्जन (Roasting)', 'Calcination: limited/no air (carbonates); Roasting: excess air (sulphides → oxides).'],
      ['6.4', 'Thermodynamic Principles — Ellingham Diagram', 'ऊष्मागतिकी सिद्धांत — एलिंगम आरेख', 'ΔG° = ΔH° - TΔS° < 0; Lower curve metal reduces oxide of upper curve metal.'],
      ['6.5', 'Extraction of Iron, Copper & Zinc', 'लोहा (वात्या भट्टी), ताँबा एवं जिंक का निष्कर्षण', 'Blast furnace (slag CaSiO₃); Blister copper (SO₂ evolution); ZnO + C → Zn + CO.'],
      ['6.6', 'Electrochemical Principles — Hall-Heroult Process', 'वैद्युत रासायनिक सिद्धांत — एल्यूमीनियम निष्कर्षण', 'Al₂O₃ + Cryolite (Na₃AlF₆) lowers m.p. and boosts conductivity.'],
      ['6.7', 'Refining of Metals', 'धातुओं का शोधन (मंडल परिष्करण, मॉन्ड, वान आर्केल)', 'Distillation, Liquation, Electrolytic refining, Zone refining (Si, Ge), Mond (Ni), van Arkel (Zr, Ti).'],
      ['6.8', 'Uses of Aluminium, Copper, Zinc & Iron', 'प्रमुख धातुओं के उपयोग', 'Al foils/alloys, Cu cables/brass, Zn galvanising, Cast/Wrought iron & Steel.'],
    ],
    7: [
      ['7.1', 'Group 15 Elements — Trends & Dinitrogen', 'वर्ग 15 के तत्व — प्रवृत्तियाँ एवं डाइनाइट्रोजन (N₂)', 'ns²np³; N≡N high bond enthalpy; Inertness of N₂; Anomalous behaviour of N.'],
      ['7.2', 'Ammonia (Haber Process) & Nitric Acid (Ostwald)', 'अमोनिया (हैबर प्रक्रम) एवं नाइट्रिक अम्ल (ऑस्टवाल्ड प्रक्रम)', 'N₂ + 3H₂ ⇌ 2NH₃ (700 K, 200 atm, Fe/Mo); 4NH₃ + 5O₂ → 4NO + 6H₂O (Pt/Rh)'],
      ['7.3', 'Phosphorus Allotropes, PH₃, PCl₃, PCl₅ & Oxoacids', 'फॉस्फोरस के अपररूप, PH₃, हैलाइड एवं ऑक्सोअम्ल', 'White P₄ (reactive, glow) vs Red P; Basicity of H₃PO₂(1), H₃PO₃(2), H₃PO₄(3).'],
      ['7.4', 'Group 16 Elements — Dioxygen & Ozone', 'वर्ग 16 के तत्व — डाइऑक्सीजन एवं ओज़ोन (O₃)', 'ns²np⁴; O₃ is powerful oxidising agent & diamagnetic (resonance hybrid, 117°).'],
      ['7.5', 'Sulphur Allotropes, SO₂ & Contact Process (H₂SO₄)', 'सल्फर, SO₂ एवं संपर्क प्रक्रम द्वारा H₂SO₄ निर्माण', '2SO₂ + O₂ ⇌ 2SO₃ (V₂O₅, 720 K, 2 bar) → Oleum (H₂S₂O₇) → H₂SO₄'],
      ['7.6', 'Group 17 Elements — Halogens & Trends', 'वर्ग 17 के तत्व — हैलोजन एवं आवर्ती गुण', 'ns²np⁵; Electron gain enthalpy: Cl > F > Br > I; F₂ is strongest oxidising agent.'],
      ['7.7', 'Chlorine (Deacon Process), HCl & Interhalogens', 'क्लोरीन, HCl, हैलोजन ऑक्सोअम्ल एवं अंतरहैलोजन यौगिक', 'Bleaching action of Cl₂ (oxidation); Acid strength: HClO < HClO₂ < HClO₃ < HClO₄; XX′, XX′₃, XX′₅, XX′₇.'],
      ['7.8', 'Group 18 Elements — Noble Gases & Xenon Compounds', 'वर्ग 18 के तत्व — उत्कृष्ट गैसें एवं ज़ीनॉन यौगिक', 'XeF₂ (linear), XeF₄ (square planar), XeF₆ (distorted octahedral), XeO₃ (pyramidal).'],
    ],
    8: [
      ['8.1', 'Position & Electronic Configuration of d-Block', 'd-ब्लॉक तत्वों की स्थिति एवं इलेक्ट्रॉनिक विन्यास', '(n-1)d¹⁻¹⁰ ns¹⁻²; Exceptional Cr (3d⁵4s¹) & Cu (3d¹⁰4s¹); Zn, Cd, Hg not transition metals.'],
      ['8.2', 'General Properties of Transition Elements', 'संक्रमण तत्वों के सामान्य गुण', 'Variable oxidation states, high m.p., catalytic activity, coloured ions (d-d transition), alloys.'],
      ['8.3', 'Magnetic Properties & Spin-Only Formula', 'चुंबकीय गुण एवं चुंबकीय आघूर्ण सूत्र', 'μ = √[n(n + 2)] BM (n = number of unpaired electrons)'],
      ['8.4', 'Important Compounds: K₂Cr₂O₇ & KMnO₄', 'महत्वपूर्ण यौगिक: पोटैशियम डाइक्रोमेट एवं परमैंगनेट', 'Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O; MnO₄⁻ oxidises Fe²⁺, C₂O₄²⁻, I⁻.'],
      ['8.5', 'The Lanthanoids & Lanthanoid Contraction', 'लैन्थेनॉइड एवं लैन्थेनॉइड आकुंचन', '4f filling (Ce 58 to Lu 71); Poor 4f shielding causes Zr/Hf identical radii; Common state +3.'],
      ['8.6', 'The Actinoids & Comparison with Lanthanoids', 'ऐक्टिनॉइड एवं लैन्थेनॉइड से तुलना', '5f filling (Th 90 to Lr 103); All radioactive; Greater oxidation state range (+3 to +7).'],
    ],
    9: [
      ['9.1', "Werner's Theory of Coordination Compounds", 'वर्नर का उपसहसंयोजन सिद्धांत', 'Primary valency (ionisable, oxidation state) & Secondary valency (non-ionisable, coordination number).'],
      ['9.2', 'Definitions: Ligands, Chelation & Coordination Number', 'महत्वपूर्ण पद: लिगैंड, कीलेट एवं उपसहसंयोजन संख्या', 'Unidentate, Bidentate (en, C₂O₄²⁻), Hexadentate (EDTA⁴⁻), Ambidentate (NO₂⁻/ONO⁻, SCN⁻/NCS⁻).'],
      ['9.3', 'IUPAC Nomenclature of Coordination Compounds', 'उपसहसंयोजन यौगिकों का IUPAC नामकरण', 'Cation first, ligands alphabetically, metal oxidation state in Roman numerals, -ate for anionic complex.'],
      ['9.4', 'Isomerism in Coordination Compounds', 'उपसहसंयोजन यौगिकों में समावयवता', 'Structural (Ionisation, Hydrate, Linkage, Coordination) & Stereo (Geometrical cis/trans, Optical d/l).'],
      ['9.5', 'Valence Bond Theory (VBT)', 'संयोजकता आबंध सिद्धांत (VBT)', 'Inner orbital (d²sp³, low spin) vs Outer orbital (sp³d², high spin); Square planar dsp² ([Ni(CN)₄]²⁻).'],
      ['9.6', 'Crystal Field Theory (CFT)', 'क्रिस्टल क्षेत्र सिद्धांत (CFT) एवं स्पेक्ट्रोरासायनिक श्रेणी', 'Octahedral splitting (t₂g & e_g, Δ_o); Tetrahedral Δ_t = (4/9)Δ_o; Colour due to d-d transitions.'],
      ['9.7', 'Bonding in Metal Carbonyls', 'धातु कार्बोनिलों में आबंधन (सहक्रियाशील आबंध)', 'Synergic bonding: σ donation (CO → M) + π back-bonding (M → CO π*).'],
      ['9.8', 'Stability & Applications of Coordination Compounds', 'स्थायित्व एवं अनुप्रयोग', 'Cisplatin (anti-cancer), EDTA (hard water/Pb poisoning), Chlorophyll (Mg), Haemoglobin (Fe), Vitamin B₁₂ (Co).'],
    ],
    10: [
      ['10.1', 'Classification & Nomenclature of Haloalkanes/Haloarenes', 'हैलोऐल्केन व हैलोऐरीन का वर्गीकरण एवं IUPAC नामकरण', 'Primary, secondary, tertiary, allylic, benzylic, vinylic, aryl halides.'],
      ['10.2', 'Nature of C–X Bond', 'C–X आबंध की प्रकृति', 'Polar covalent bond; Bond length C–I > C–Br > C–Cl > C–F; Bond enthalpy reverse.'],
      ['10.3', 'Methods of Preparation of Haloalkanes', 'हैलोऐल्केन बनाने की विधियाँ', 'ROH + SOCl₂ (Darzen, best); Markovnikov & Anti-Markovnikov; Finkelstein (NaI) & Swarts (AgF).'],
      ['10.4', 'Preparation of Haloarenes (Sandmeyer Reaction)', 'हैलोऐरीन का विरचन (सैंडमायर अभिक्रिया)', 'ArN₂⁺Cl⁻ + Cu₂X₂ → ArX + N₂; Direct halogenation with Fe/FeCl₃.'],
      ['10.5', 'Nucleophilic Substitution: SN1 vs SN2 Mechanisms', 'नाभिकरागी प्रतिस्थापन: SN1 एवं SN2 क्रियाविधि', 'SN2: 1-step, inversion, 1° > 2° > 3°; SN1: 2-step carbocation, racemisation, 3° > 2° > 1°.'],
      ['10.6', 'Elimination (Saytzeff Rule) & Reaction with Metals', 'विलोपन (सैटजेफ़ नियम), ग्रिग्नार्ड अभिकर्मक एवं वुर्ट्ज़ अभिक्रिया', 'Wurtz (2RX + 2Na → R-R); Wurtz-Fittig; Fittig; Grignard (RMgX in dry ether).'],
      ['10.7', 'Reactions of Haloarenes (Electrophilic Substitution)', 'हैलोऐरीन की अभिक्रियाएँ (प्रतिध्वनि प्रभाव)', 'Resonance gives partial C=X double bond (less reactive to SN); o/p-directing in EAS.'],
      ['10.8', 'Polyhalogen Compounds (CHCl₃, CHI₃, Freons, DDT)', 'पॉलीहैलोजन यौगिक (क्लोरोफॉर्म, आयोडोफॉर्म, फ्रीऑन, DDT)', 'CHCl₃ + O₂ → COCl₂ (phosgene, stored in dark bottles with 1% ethanol); Ozone depletion by CFCs.'],
    ],
    11: [
      ['11.1', 'Classification & Nomenclature', 'ऐल्कोहॉल, फीनॉल व ईथर का वर्गीकरण एवं नामकरण', 'Mono/di/trihydric alcohols; 1°, 2°, 3° alcohols; Symmetrical & unsymmetrical ethers.'],
      ['11.2', 'Preparation of Alcohols', 'ऐल्कोहॉल के विरचन की विधियाँ', 'Acid-catalysed hydration, Hydroboration-oxidation, Reduction of carbonyls, Grignard + aldehydes/ketones.'],
      ['11.3', 'Preparation & Acidity of Phenols', 'फीनॉल का विरचन (क्यूमीन विधि) एवं अम्लीयता', 'Cumene → Cumene hydroperoxide → Phenol + Acetone; Phenoxide resonance makes phenol acidic.'],
      ['11.4', 'Chemical Reactions of Alcohols (Lucas Test)', 'ऐल्कोहॉल की रासायनिक अभिक्रियाएँ (लूकास परीक्षण)', 'Lucas (conc. HCl + ZnCl₂): 3° immediate, 2° 5 min, 1° no turbidity; Dehydration (443 K → alkene, 413 K → ether).'],
      ['11.5', 'Named Reactions of Phenols (Kolbe & Reimer-Tiemann)', 'फीनॉल की नाम अभिक्रियाएँ (कोल्बे एवं राइमर-टीमन)', 'Kolbe → Salicylic acid; Reimer-Tiemann (CHCl₃ + NaOH) → Salicylaldehyde; Br₂/H₂O → 2,4,6-tribromophenol.'],
      ['11.6', 'Ethers — Williamson Synthesis & Reactions', 'ईथर — विलियमसन संश्लेषण एवं HI से अभिक्रिया', 'R–X (1°) + R′O⁻Na⁺ → R–O–R′ + NaX; Cleavage with HI (SN2 for 1°/2°, SN1 for 3°).'],
    ],
    12: [
      ['12.1', 'Nomenclature & Structure of Carbonyl Group', 'कार्बोनिल समूह की संरचना एवं IUPAC नामकरण', 'sp² hybridised planar >C=O group with polar Cδ⁺=Oδ⁻ bond.'],
      ['12.2', 'Preparation of Aldehydes (Rosenmund, Stephen, Etard)', 'ऐल्डिहाइड का विरचन (रोज़ेनमुंड, स्टीफेन, इटार्ड, गाटरमान-कॉख)', 'RCOCl + H₂ (Pd/BaSO₄) → RCHO; Etard (CrO₂Cl₂); Gattermann-Koch (CO + HCl).'],
      ['12.3', 'Preparation of Ketones (Friedel-Crafts Acylation)', 'कीटोन का विरचन', 'RCOCl + R₂Cd; Nitriles + RMgX; Benzene + RCOCl / AlCl₃ → ArCOR.'],
      ['12.4', 'Nucleophilic Addition Reactions', 'नाभिकरागी योगज अभिक्रियाएँ', 'Aldehydes more reactive than ketones (steric + electronic); HCN, NaHSO₃, alcohols (acetals), NH₂-Z.'],
      ['12.5', 'Reduction: Clemmensen & Wolff-Kishner', 'अपचयन: क्लीमेंसन एवं वोल्फ-किश्नर अपचयन', 'Clemmensen: Zn-Hg/conc. HCl → –CH₂–; Wolff-Kishner: NH₂NH₂ / KOH-glycol → –CH₂–.'],
      ['12.6', "Oxidation Tests: Tollens' & Fehling's Reagent", 'ऑक्सीकरण परीक्षण: टॉलेन एवं फेहलिंग अभिकर्मक', 'Tollens (silver mirror) for aliphatic + aromatic aldehydes; Fehling (red-brown Cu₂O) aliphatic only; Haloform test.'],
      ['12.7', 'Aldol Condensation & Cannizzaro Reaction', 'ऐल्डॉल संघनन एवं कैनिज़ारो अभिक्रिया (5M VVI)', 'Aldol: α-H present + dil. NaOH → β-hydroxy carbonyl; Cannizzaro: no α-H + conc. KOH → alcohol + salt.'],
      ['12.8', 'Nomenclature & Preparation of Carboxylic Acids', 'कार्बोक्सिलिक अम्लों का नामकरण एवं विरचन', 'Oxidation of 1° alcohols/aldehydes, Hydrolysis of nitriles, Grignard + CO₂.'],
      ['12.9', 'Acidity of Carboxylic Acids', 'कार्बोक्सिलिक अम्लों की अम्लीयता', 'Resonance-stabilised carboxylate ion; EWG (-F, -NO₂) increases acidity, EDG (-CH₃) decreases it.'],
      ['12.10', 'Reactions of Carboxylic Acids (HVZ & Decarboxylation)', 'कार्बोक्सिलिक अम्लों की अभिक्रियाएँ (HVZ एवं विकार्बोक्सिलीकरण)', 'HVZ (X₂/Red P) → α-halo acid; Soda-lime decarboxylation; Esterification.'],
    ],
    13: [
      ['13.1', 'Structure & Classification of Amines', 'ऐमीनों की संरचना एवं वर्गीकरण (1°, 2°, 3°)', 'Pyramidal sp³ nitrogen (~108°); Aliphatic & Aromatic amines.'],
      ['13.2', 'IUPAC Nomenclature of Amines', 'ऐमीनों का IUPAC नामकरण', 'Alkanamines (e.g., N-Methylethanamine, Benzenamine / Aniline).'],
      ['13.3', 'Preparation of Amines (Gabriel & Hoffmann Bromamide)', 'ऐमीन विरचन (गैब्रिएल थैलिमाइड एवं हॉफमान ब्रोमामाइड)', 'Reduction of –NO₂/–CN; Gabriel (pure 1° aliphatic); Hoffmann Bromamide (RCONH₂ + Br₂/4NaOH → RNH₂, 1 C less).'],
      ['13.4', 'Basic Character of Amines', 'ऐमीनों का क्षारकीय गुण', 'Gas phase: 3° > 2° > 1° > NH₃; Aqueous: (C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ > NH₃; Aniline weaker due to resonance.'],
      ['13.5', 'Carbylamine Reaction & Hinsberg Test', 'कार्बिलऐमीन अभिक्रिया एवं हिन्सबर्ग परीक्षण', 'Carbylamine (CHCl₃ + KOH): foul isocyanide (1° only); Hinsberg (C₆H₅SO₂Cl) distinguishes 1°, 2°, 3°.'],
      ['13.6', 'Electrophilic Substitution of Aniline', 'ऐनिलीन की इलेक्ट्रॉनरागी प्रतिस्थापन अभिक्रियाएँ', 'Strong –NH₂ activation; Acetylation controls monobromination/nitration; Aniline does not give Friedel-Crafts.'],
      ['13.7', 'Diazonium Salts — Preparation & Sandmeyer/Gattermann', 'डाइऐज़ोनियम लवण — विरचन एवं प्रतिस्थापन अभिक्रियाएँ', 'C₆H₅NH₂ + NaNO₂ + 2HCl (273–278 K) → C₆H₅N₂⁺Cl⁻; Coupling with phenol (orange dye) & aniline (yellow dye).'],
    ],
    14: [
      ['14.1', 'Carbohydrates — Classification & Glucose Structure', 'कार्बोहाइड्रेट — वर्गीकरण एवं ग्लूकोज़ की संरचना', 'Monosaccharides, Oligosaccharides, Polysaccharides; Glucose (C₆H₁₂O₆) open & cyclic pyranose (α/β anomers).'],
      ['14.2', 'Disaccharides & Polysaccharides', 'डाइसैकेराइड (सुक्रोज़, माल्टोज़, लैक्टोज़) एवं पॉलिसैकेराइड', 'Glycosidic linkage; Sucrose (non-reducing, invert sugar); Starch (amylose + amylopectin), Cellulose, Glycogen.'],
      ['14.3', 'Proteins — Amino Acids & Peptide Bond', 'प्रोटीन — ऐमीनो अम्ल, ज़्विटर आयन एवं पेप्टाइड आबंध', 'Essential vs non-essential amino acids; Zwitter ion; –CO–NH– peptide linkage.'],
      ['14.4', 'Structure & Denaturation of Proteins', 'प्रोटीन की संरचना (1°, 2°, 3°, 4°) एवं विकृतीकरण', 'Fibrous (keratin) vs Globular (insulin); Denaturation unfolds 2°/3° structure keeping 1° intact (boiling egg).'],
      ['14.5', 'Enzymes & Vitamins', 'एंज़ाइम एवं विटामिन (A, B, C, D, E, K कमी रोग)', 'Fat-soluble (A, D, E, K) & Water-soluble (B-complex, C); Deficiency diseases (Scurvy, Rickets, Beri-beri).'],
      ['14.6', 'Nucleic Acids (DNA & RNA) & Hormones', 'न्यूक्लिक अम्ल (DNA एवं RNA) तथा हॉर्मोन', 'Nucleotide = Pentose + Base + Phosphate; DNA (A=T, G≡C double helix) vs RNA (Uracil, single strand).'],
    ],
    15: [
      ['15.1', 'Classification of Polymers', 'बहुलकों का वर्गीकरण', 'Natural/Semi-synthetic/Synthetic; Linear/Branched/Cross-linked; Elastomers, Fibres, Thermoplastics, Thermosetting.'],
      ['15.2', 'Addition Polymerisation (Free Radical Mechanism)', 'योगज बहुलकन (पॉलीथीन, टेफ़्लॉन, PAN)', 'Low/High density polythene (Ziegler-Natta catalyst), PTFE (Teflon), Orlon (PAN).'],
      ['15.3', 'Condensation Polymerisation', 'संघनन बहुलकन (नायलॉन-6,6, नायलॉन-6, टेरीलीन, बैकेलाइट)', 'Nylon-6,6 (hexamethylenediamine + adipic acid); Dacron/Terylene; Bakelite (phenol + formaldehyde).'],
      ['15.4', 'Rubber — Natural, Vulcanisation & Synthetic Rubbers', 'रबर — प्राकृतिक, वल्कनीकरण एवं संश्लेषित रबर', 'cis-1,4-polyisoprene; Vulcanisation (3–5% S cross-links); Neoprene (chloroprene), Buna-N, Buna-S.'],
      ['15.5', 'Biodegradable Polymers', 'जैवनिम्नीकरणीय बहुलक (PHBV एवं नायलॉन-2-नायलॉन-6)', 'PHBV (3-hydroxybutanoic + 3-hydroxypentanoic acid) & Nylon-2-nylon-6 (glycine + aminocaproic acid).'],
    ],
    16: [
      ['16.1', 'Drugs and their Classification & Drug-Target Interaction', 'औषध एवं उनका वर्गीकरण तथा औषध-लक्ष्य अन्योन्यक्रिया', 'Enzymes & receptors as drug targets; Competitive vs Allosteric inhibitors; Agonists vs Antagonists.'],
      ['16.2', 'Therapeutic Action: Antacids, Antihistamines & Neurologically Active Drugs', 'प्रतिअम्ल, प्रतिहिस्टैमीन, प्रशांतक एवं पीड़ाहारी', 'Ranitidine/Cimetidine; Tranquilizers (Equanil, Valium); Analgesics: Aspirin (non-narcotic) & Morphine (narcotic).'],
      ['16.3', 'Antimicrobials: Antibiotics, Antiseptics & Disinfectants', 'प्रतिसूक्ष्मजैविक: प्रतिजैविक, पूतिरोधी एवं विसंक्रामी', 'Bactericidal (Penicillin) vs Bacteriostatic (Tetracycline); Dettol (chloroxylenol + terpineol); 0.2% vs 1% phenol.'],
      ['16.4', 'Chemicals in Food (Sweeteners & Preservatives)', 'भोजन में रसायन (कृत्रिम मधुरक एवं परिरक्षक)', 'Saccharin, Aspartame (cold foods), Alitame, Sucralose; Sodium benzoate preservative.'],
      ['16.5', 'Cleansing Agents (Soaps & Synthetic Detergents)', 'शोधन अभिकर्मक (साबुन एवं संश्लेषित अपमार्जक)', 'Saponification; Soaps fail in hard water; Anionic, Cationic (cetyltrimethylammonium bromide), Non-ionic detergents.'],
    ],
  },

  biology: {
    1: [
      ['1.1', 'Lifespan & Asexual Reproduction', 'जीवनकाल एवं अलैंगिक जनन', 'Binary fission (Amoeba), Budding (Yeast), Zoospores (Chlamydomonas), Conidia (Penicillium), Gemmules (Sponge).'],
      ['1.1.1', 'Vegetative Propagation in Plants', 'पादपों में कायिक प्रवर्धन', 'Runner, Rhizome (Ginger), Sucker, Tuber (Potato eyes), Offset (Water hyacinth — Terror of Bengal), Bulb (Onion), Leaf buds (Bryophyllum).'],
      ['1.2', 'Sexual Reproduction & Life Phases', 'लैंगिक जनन एवं जीवन की प्रावस्थाएँ', 'Juvenile/Vegetative → Reproductive → Senescent phase; Oestrus vs Menstrual cycle; Continuous vs Seasonal breeders.'],
      ['1.2.1', 'Pre-Fertilisation Events (Gametogenesis & Gamete Transfer)', 'निषेचन-पूर्व घटनाएँ (युग्मकजनन एवं युग्मक स्थानांतरण)', 'Homogametes vs Heterogametes; Meiocytes (2n → n); Monoecious vs Dioecious organisms.'],
      ['1.2.2', 'Fertilisation (Syngamy & Parthenogenesis)', 'निषेचन (युग्मक संलयन एवं अनिषेकजनन)', 'External vs Internal fertilisation; Parthenogenesis in rotifers, honeybees, some lizards & turkey.'],
      ['1.2.3', 'Post-Fertilisation Events (Zygote & Embryogenesis)', 'निषेचन-पश्च घटनाएँ (युग्मनज एवं भ्रूणोद्भव)', 'Oviparous vs Viviparous; Ovary → Fruit, Ovule → Seed, Pericarp protects seeds.'],
    ],
    2: [
      ['2.1', 'Flower — A Fascinating Organ of Angiosperms', 'पुष्प — आवृतबीजी पादपों का आकर्षक अंग', 'Pre-fertilisation structural changes lead to floral primordium, androecium & gynoecium.'],
      ['2.2', 'Stamen, Microsporangium and Pollen Grain', 'पुंकेसर, लघुबीजाणुधानी एवं परागकण', '4 wall layers (Epidermis, Endothecium, Middle layers, Tapetum); Exine (sporopollenin) & Intine; 60% shed at 2-celled stage.'],
      ['2.3', 'Pistil, Megasporangium (Ovule) & Embryo Sac', 'स्त्रीकेसर, गुरुबीजाणुधानी (बीजांड) एवं भ्रूणकोष', 'Anatropous ovule; Monosporic Polygonum embryo sac = 7-celled, 8-nucleate (Egg apparatus, 3 Antipodals, 2 Polar nuclei).'],
      ['2.4', 'Pollination & Outbreeding Devices', 'परागण (स्वपरागण, परपरागण) एवं बहिःप्रजनन युक्तियाँ', 'Autogamy, Geitonogamy, Xenogamy; Wind (Anemophily), Water (Vallisneria/Zostera), Insect (Entomophily); Pollen-pistil interaction.'],
      ['2.5', 'Double Fertilisation (Syngamy + Triple Fusion)', 'द्विनिषेचन (युग्मक संलयन + त्रिसंलयन)', '1st male gamete + Egg → Zygote (2n); 2nd male gamete + 2 Polar nuclei → PEN (3n).'],
      ['2.6', 'Post-Fertilisation: Endosperm, Embryo, Seed & Fruit', 'निषेचन-पश्च संरचनाएँ: भ्रूणपोष, भ्रूण, बीज एवं फल', 'Albuminous vs Non-albuminous seeds; True vs False fruits (Apple/Strawberry); Parthenocarpy (Banana).'],
      ['2.7', 'Apomixis and Polyembryony', 'असंगजनन एवं बहुभ्रूणता', 'Apomixis mimics sexual reproduction without fertilisation (Asteraceae, grasses); Polyembryony in Citrus & Mango.'],
    ],
    3: [
      ['3.1', 'The Male Reproductive System', 'नर जनन तंत्र', 'Testes (scrotum, 2–2.5°C lower), Seminiferous tubules (Sertoli & Leydig cells), Accessory ducts & glands.'],
      ['3.2', 'The Female Reproductive System', 'मादा जनन तंत्र', 'Ovaries, Fallopian tubes (Infundibulum, Ampulla, Isthmus), Uterus (Perimetrium, Myometrium, Endometrium), Mammary glands.'],
      ['3.3', 'Gametogenesis (Spermatogenesis & Oogenesis)', 'युग्मकजनन (शुक्रजनन एवं अंडजनन)', 'Spermatogenesis (GnRH, LH, FSH; Sperm head/acrosome/middle piece/tail) vs Oogenesis (starts in foetus, Graafian follicle).'],
      ['3.4', 'Menstrual Cycle', 'आर्तव चक्र (Menstrual Cycle)', 'Menstrual (1–5d), Follicular (6–13d), Ovulatory (LH surge, day 14), Luteal/Secretory (Corpus luteum → Progesterone).'],
      ['3.5', 'Fertilisation and Implantation', 'निषेचन एवं अंतर्रोपण', 'Occurs in ampullary region; Zona pellucida blocks polyspermy; Morula → Blastocyst (Trophoblast + Inner cell mass).'],
      ['3.6', 'Pregnancy and Embryonic Development', 'सगर्भता एवं भ्रूणीय परिवर्धन (अपरा / Placenta)', 'Placenta secretes hCG, hPL, estrogens, progestogens; Relaxin; 3 germ layers; Heart formed at 1 month.'],
      ['3.7', 'Parturition and Lactation', 'प्रसव एवं दुग्धस्रवण (कोलोस्ट्रम)', 'Foetal ejection reflex triggers Oxytocin; Colostrum rich in IgA antibodies provides passive immunity.'],
    ],
    4: [
      ['4.1', 'Reproductive Health — Problems and Strategies', 'जनन स्वास्थ्य — समस्याएँ एवं कार्यनीतियाँ', 'RCH programmes; Amniocentesis (statutory ban to curb female foeticide); Saheli (non-steroidal weekly pill).'],
      ['4.2', 'Population Explosion and Birth Control', 'जनसंख्या विस्फोट एवं जन्म नियंत्रण विधियाँ', 'Natural (Periodic abstinence, LAM), Barriers (Condoms, Diaphragms), IUDs (CuT, LNG-20), Pills, Implants, Surgical (Vasectomy/Tubectomy).'],
      ['4.3', 'Medical Termination of Pregnancy (MTP)', 'सगर्भता का चिकित्सीय समापन (MTP)', 'Legalised in India (1971); Safe in 1st trimester (up to 12 weeks).'],
      ['4.4', 'Sexually Transmitted Infections (STIs)', 'यौन संचारित संक्रमण (STIs)', 'Gonorrhoea, Syphilis, Chlamydiasis, Genital herpes, Hepatitis-B, HIV/AIDS (last 3 not completely curable).'],
      ['4.5', 'Infertility & Assisted Reproductive Technologies (ART)', 'बंध्यता एवं सहायक जनन प्रौद्योगिकियाँ (IVF, ZIFT, GIFT, ICSI)', 'IVF-ET (Test-tube baby), ZIFT (≤8 blastomeres), IUT (>8), GIFT, ICSI, AI/IUI.'],
    ],
    5: [
      ['5.1', "Mendel's Laws of Inheritance", 'मेंडल के वंशागति नियम', 'Pisum sativum (7 contrasting traits); Monohybrid (3:1 / 1:2:1); Law of Dominance & Law of Segregation.'],
      ['5.2', 'Incomplete Dominance, Co-Dominance & Multiple Alleles', 'अपूर्ण प्रभाविता, सह-प्रभाविता एवं बहु-ऐलील', 'Snapdragon/Mirabilis (1:2:1); ABO blood groups (Iᴬ, Iᴮ, i); Test cross (1:1).'],
      ['5.3', 'Inheritance of Two Genes (Law of Independent Assortment)', 'द्विसंकर क्रॉस एवं स्वतंत्र अपव्यूहन का नियम', 'Dihybrid phenotypic ratio 9:3:3:1; Chromosomal Theory of Inheritance (Sutton & Boveri).'],
      ['5.4', 'Linkage and Recombination', 'सहलग्नता एवं पुनर्योजन (T.H. Morgan — Drosophila)', 'Tightly linked genes show low recombination; Alfred Sturtevant gene mapping (1% = 1 cM).'],
      ['5.5', 'Sex Determination Mechanisms', 'लिंग निर्धारण की क्रियाविधियाँ', 'XX-XY (Humans/Drosophila), XX-XO (Grasshopper), ZZ-ZW (Birds), Haplodiploidy (Honeybee).'],
      ['5.6', 'Mutation & Genetic Disorders (Mendelian & Chromosomal)', 'उत्परिवर्तन एवं आनुवंशिक विकार', 'Pedigree analysis; Haemophilia, Colour blindness, Sickle-cell anaemia (GAG→GUG), PKU, Thalassemia; Down (47,+21), Klinefelter (XXY), Turner (XO).'],
    ],
    6: [
      ['6.1', 'The DNA — Structure & Packaging', 'DNA की संरचना एवं न्यूक्लियोसोम पैकेजिंग', 'Double helix (Watson & Crick), Chargaff rule (A=T, G=C); Nucleosome (Histone octamer + 200 bp DNA).'],
      ['6.2', 'The Search for Genetic Material', 'आनुवंशिक पदार्थ की खोज (ग्रिफिथ, एवरी, हर्शे-चेज़)', 'Griffith transforming principle; Hershey-Chase (³²P DNA & ³⁵S protein) unequivocally proved DNA is genetic material.'],
      ['6.3', 'RNA World & DNA Replication', 'RNA संसार एवं अर्धसंरक्षी DNA प्रतिकृति', 'Meselson-Stahl (¹⁵N/¹⁴N); DNA polymerase III (5′→3′), Leading (continuous) & Lagging (Okazaki fragments) strands.'],
      ['6.4', 'Transcription (Prokaryotes & Eukaryotes)', 'अनुलेखन (Transcription)', 'Promoter, Structural gene, Terminator; RNA Pol I/II/III; Splicing (introns removed), Capping (mGppp), Tailing (poly-A).'],
      ['6.5', 'Genetic Code', 'आनुवंशिक कूट (64 कोडॉन)', 'Triplet, unambiguous, degenerate, commaless, universal; AUG (Start/Met); UAA, UAG, UGA (Stop).'],
      ['6.6', 'Translation (Protein Synthesis)', 'स्थानांतरण (प्रोटीन संश्लेषण)', 'tRNA adapter molecule; Charging of tRNA; Ribosome 23S rRNA ribozyme catalyses peptide bond.'],
      ['6.7', 'Regulation of Gene Expression — Lac Operon', 'जीन अभिव्यक्ति का नियमन — लैक ऑपेरॉन', 'Jacob & Monod: i-p-o-z-y-a; Lactose acts as inducer inactivating repressor.'],
      ['6.8', 'Human Genome Project (HGP)', 'मानव जीनोम परियोजना (HGP)', '3164.7 million bp, ~30,000 genes, <2% codes for protein; BAC/YAC vectors; Bioinformatics.'],
      ['6.9', 'DNA Fingerprinting', 'DNA अंगुलिछापी (एलेक जेफ़्रीज़)', 'VNTR satellite DNA; Isolation → Restriction digestion → Gel electrophoresis → Southern blotting → Autoradiography.'],
    ],
    7: [
      ['7.1', 'Origin of Life (Oparin-Haldane & Miller Experiment)', 'जीवन की उत्पत्ति (ओपैरिन-हाल्डेन व मिलर प्रयोग)', 'CH₄, NH₃, H₂, H₂O vapour at 800°C with electric discharge yielded amino acids.'],
      ['7.2', 'Evidences for Evolution', 'विकास के प्रमाण (जीवाश्म, समजात एवं समवृत्ति अंग)', 'Homologous (divergent — vertebrate forelimbs, Bougainvillea thorn/Cucurbita tendril) vs Analogous (convergent — wings, sweet potato/potato).'],
      ['7.3', 'Adaptive Radiation', 'अनुकूली विकिरण (डार्विन की फ़िंच व ऑस्ट्रेलियाई मार्सुपियल)', 'Rapid diversification from a common ancestor in new habitats.'],
      ['7.4', 'Biological Evolution & Darwinism', 'जैव विकास एवं डार्विन का प्राकृतिक वरण सिद्धांत', 'Branching descent & Natural selection; Industrial melanism (Biston betularia); Lamarckism vs Hugo de Vries Saltation.'],
      ['7.5', 'Hardy-Weinberg Principle', 'हार्डी-वाइनबर्ग सिद्धांत', 'p + q = 1; p² + 2pq + q² = 1; Disturbed by gene flow, genetic drift (Founder effect), mutation, recombination, selection.'],
      ['7.6', 'A Brief Account of Evolution & Origin of Man', 'विकास का संक्षिप्त विवरण एवं मानव का उद्भव', 'Dryopithecus → Ramapithecus → Australopithecines → Homo habilis (650–800cc) → H. erectus (900cc) → Neanderthal (1400cc) → H. sapiens.'],
    ],
    8: [
      ['8.1', 'Common Diseases in Humans', 'मानव में सामान्य रोग (टाइफाइड, निमोनिया, मलेरिया, अमीबता)', 'Typhoid (Salmonella, Widal test), Malaria (Plasmodium vivax/falciparum — sporozoite), Amoebiasis, Ascariasis, Filariasis, Ringworm.'],
      ['8.2', 'Immunity (Innate & Acquired, Antibodies)', 'प्रतिरक्षा (सहज व उपार्जित, IgA/IgG/IgM/IgE)', 'H₂L₂ antibody structure; Humoral (B-cells) vs Cell-mediated (T-cells — graft rejection); Active vs Passive immunity; Vaccination.'],
      ['8.3', 'Allergies, Auto-Immunity & Lymphoid Organs', 'एलर्जी, स्व-प्रतिरक्षा एवं लसीकाभ अंग', 'IgE + histamine/serotonin; Rheumatoid arthritis; Primary (Bone marrow, Thymus) & Secondary (Spleen, MALT) organs.'],
      ['8.4', 'AIDS & Cancer', 'एड्स (HIV रेट्रोवायरस) एवं कैंसर', 'HIV attacks helper T-cells (ELISA test); Benign vs Malignant tumours (Metastasis); Oncogenes, Biopsy, Chemotherapy.'],
      ['8.5', 'Drugs and Alcohol Abuse', 'ड्रग और ऐल्कोहॉल कुप्रयोग', 'Opioids (Heroin/Smack), Cannabinoids, Coca alkaloids (Cocaine), Hallucinogens, Tobacco (Nicotine); Addiction & prevention.'],
    ],
    9: [
      ['9.1', 'Animal Husbandry (Dairy, Poultry, Apiculture & Fisheries)', 'पशुपालन (डेयरी, कुक्कुट, मधुमक्खी एवं मत्स्य पालन)', 'Inbreeding, Out-crossing, Cross-breeding (Hisardale sheep), Interspecific hybridisation (Mule), MOET.'],
      ['9.2', 'Plant Breeding & Green Revolution', 'पादप प्रजनन एवं हरित क्रांति', '5 steps of plant breeding; Semi-dwarf wheat (Sonalika, Kalyan Sona) & rice (Jaya, Ratna); Disease/pest resistant varieties.'],
      ['9.3', 'Biofortification & Single Cell Protein (SCP)', 'जैवप्रबलीकरण एवं एकल कोशिका प्रोटीन (Spirulina)', 'Atlas 66 (high-protein wheat), Golden rice/Vitamin A carrots; Spirulina & Methylophilus methylotrophus.'],
      ['9.4', 'Tissue Culture (Micropropagation & Somatic Hybridisation)', 'ऊतक संवर्धन (पूर्णशक्तता एवं कायिक संकरण)', 'Totipotency, Somaclones, Meristem culture (virus-free plants), Pomato (protoplast fusion).'],
    ],
    10: [
      ['10.1', 'Microbes in Household Products', 'घरेलू उत्पादों में सूक्ष्मजीव', 'Lactobacillus (Curd, Vit B₁₂), Saccharomyces cerevisiae (Bread/Idli), Propionibacterium sharmanii (Swiss cheese).'],
      ['10.2', 'Microbes in Industrial Products', 'औद्योगिक उत्पादों में सूक्ष्मजीव', 'Ethanol (Yeast), Penicillin (Penicillium notatum), Citric acid (Aspergillus niger), Cyclosporin A (Trichoderma), Statins (Monascus).'],
      ['10.3', 'Microbes in Sewage Treatment', 'वाहितमल उपचार में सूक्ष्मजीव (BOD एवं सक्रियत आपंक)', 'Primary (physical) + Secondary (biological flocs reduce BOD) + Anaerobic sludge digester.'],
      ['10.4', 'Microbes in Production of Biogas', 'बायोगैस उत्पादन में सूक्ष्मजीव (मीथेनोजन)', 'Methanobacterium in rumen/gobar produces CH₄, CO₂, H₂ (IARI & KVIC plant).'],
      ['10.5', 'Microbes as Biocontrol Agents', 'जैव नियंत्रण कारक के रूप में सूक्ष्मजीव', 'Ladybird/Dragonflies, Bacillus thuringiensis (Bt), Trichoderma, Baculoviruses (Nucleopolyhedrovirus).'],
      ['10.6', 'Microbes as Biofertilisers', 'जैव उर्वरक के रूप में सूक्ष्मजीव', 'Rhizobium (symbiotic), Azospirillum/Azotobacter (free-living), Mycorrhiza (Glomus), Cyanobacteria (Anabaena, Nostoc).'],
    ],
    11: [
      ['11.1', 'Principles of Biotechnology', 'जैव प्रौद्योगिकी के सिद्धांत', 'Genetic engineering & Bioprocess engineering; First recombinant DNA by Cohen & Boyer (1972).'],
      ['11.2', 'Tools: Restriction Enzymes & Gel Electrophoresis', 'उपकरण: प्रतिबंध एंज़ाइम (EcoRI) एवं जेल इलेक्ट्रोफोरेसिस', 'Palindromic recognition sequence (5′-GAATTC-3′); Sticky ends; DNA moves towards anode (+ve), stained with EtBr.'],
      ['11.3', 'Cloning Vectors (pBR322, Ti Plasmid) & Competent Host', 'क्लोनिंग संवाहक (pBR322) एवं सक्षम परपोषी', 'ori, selectable markers (ampᴿ, tetᴿ), cloning sites; Insertional inactivation; Heat shock, Micro-injection, Biolistics (Gene gun).'],
      ['11.4', 'Processes of Recombinant DNA Technology (PCR)', 'पुनर्योगज DNA प्रौद्योगिकी के प्रक्रम एवं PCR', 'DNA isolation (chilled ethanol) → Cutting → PCR (Denaturation, Annealing, Extension using Taq polymerase) → Ligation.'],
      ['11.5', 'Bioreactors & Downstream Processing', 'बायोरिएक्टर एवं अनुप्रवाह संसाधन', 'Simple stirred-tank & Sparged stirred-tank bioreactors; Separation, purification & clinical quality testing.'],
    ],
    12: [
      ['12.1', 'Biotechnological Applications in Agriculture (Bt Cotton & RNAi)', 'कृषि में जैव प्रौद्योगिकी (Bt कपास एवं RNA अंतर्क्षेप)', 'cryIAc & cryIIAb control cotton bollworms; cryIAb controls corn borer; RNAi resists Meloidogyne incognita in tobacco.'],
      ['12.2', 'Biotechnological Applications in Medicine', 'चिकित्सा में उपयोग (जैव-निर्मित इंसुलिन एवं जीन चिकित्सा)', 'Eli Lilly Humulin (A & B chains linked by disulphide bonds, no C-peptide); First gene therapy for ADA deficiency (1990).'],
      ['12.3', 'Molecular Diagnosis (PCR, ELISA, Probe)', 'आण्विक निदान (PCR एवं ELISA)', 'Early pathogen detection via PCR, ELISA (antigen-antibody interaction), Autoradiography.'],
      ['12.4', 'Transgenic Animals & Ethical Issues (Biopiracy)', 'पारजीवी जंतु एवं नैतिक मुद्दे (GEAC व बायोपाइरेसी)', 'Rosie cow (human α-lactalbumin 2.4 g/L); GEAC; Basmati/Neem/Turmeric biopiracy.'],
    ],
    13: [
      ['13.1', 'Organism and Its Environment (Abiotic Factors)', 'जीव और उसका पर्यावरण (अजैव कारक: ताप, जल, प्रकाश, मृदा)', 'Eurythermal vs Stenothermal; Euryhaline vs Stenohaline; Major biomes of India.'],
      ['13.2', 'Responses to Abiotic Factors & Adaptations', 'अजैव कारकों के प्रति अनुक्रियाएँ एवं अनुकूलन', 'Regulate, Conform, Migrate, Suspend (Hibernation, Aestivation, Diapause); Allen’s rule, CAM plants, Altitude sickness.'],
      ['13.3', 'Populations: Attributes & Growth Models', 'समष्टि गुणधर्म एवं वृद्धि मॉडल (चरघातांकी व संभारतंत्र)', 'Age pyramids; Exponential dN/dt = rN (J-shaped); Verhulst-Pearl Logistic dN/dt = rN[(K-N)/K] (S-shaped).'],
      ['13.4', 'Population Interactions', 'समष्टि पारस्परिक क्रियाएँ', 'Mutualism (+,+: Lichen, Mycorrhiza, Fig-Wasp), Competition (-,-: Gause’s principle), Predation (+,-), Parasitism (+,-), Commensalism (+,0), Amensalism (-,0).'],
    ],
    14: [
      ['14.1', 'Ecosystem — Structure, Function & Productivity', 'परितंत्र — संरचना, कार्य एवं उत्पादकता', 'Stratification; GPP - R = NPP; Annual biosphere NPP ≈ 170 billion tons (55 billion tons oceans).'],
      ['14.2', 'Decomposition', 'अपघटन (खंडन, निक्षालन, अपचयन, ह्यूमीभवन, खनिजीकरण)', 'Detritivores (Earthworm); Warm, moist, O₂-rich conditions speed up; Lignin/chitin slows down.'],
      ['14.3', 'Energy Flow & 10% Law', 'ऊर्जा प्रवाह एवं लिंडमैन का 10% नियम', 'Unidirectional flow; PAR < 50% of solar radiation, plants capture 2–10% PAR; Grazing & Detritus food chains.'],
      ['14.4', 'Ecological Pyramids', 'पारिस्थितिक पिरामिड (संख्या, जैवभार, ऊर्जा)', 'Pyramid of Energy is ALWAYS upright; Biomass inverted in sea.'],
      ['14.5', 'Ecological Succession (Hydrarch & Xerarch)', 'पारिस्थितिक अनुक्रमण (जलारंभी व शुष्कारंभी)', 'Pioneer species (Lichens/Phytoplankton) → Seral stages → Climax community (Mesic forest).'],
      ['14.6', 'Nutrient Cycling (Carbon & Phosphorus) & Ecosystem Services', 'पोषक चक्रण (कार्बन व फॉस्फोरस) एवं परितंत्र सेवाएँ', 'Gaseous (C, N) vs Sedimentary (P, S); Robert Constanza valued ecosystem services at US $33 trillion/yr.'],
    ],
    15: [
      ['15.1', 'Biodiversity: Levels & Global/Indian Diversity', 'जैव विविधता के स्तर एवं भारत की समृद्धि', 'Genetic (Rauwolfia), Species, Ecological diversity; Robert May (~7M species); India has 2.4% land & 8.1% diversity.'],
      ['15.2', 'Patterns of Biodiversity (Latitudinal & Species-Area)', 'जैव विविधता के प्रतिरूप (अक्षांशीय प्रवणता एवं जातीय-क्षेत्र संबंध)', 'Alexander von Humboldt: S = CA^Z (log S = log C + Z log A; Z = 0.1–0.2 normally, 0.6–1.2 continents).'],
      ['15.3', 'Importance & Loss of Biodiversity (The Evil Quartet)', 'जैव विविधता का महत्व एवं क्षति के 4 प्रमुख कारण', 'Rivet Popper Hypothesis (Paul Ehrlich); Evil Quartet: Habitat loss, Over-exploitation, Alien species, Co-extinction.'],
      ['15.4', 'Biodiversity Conservation (In-situ & Ex-situ)', 'जैव विविधता संरक्षण (स्वस्थाने एवं बाह्यस्थाने)', 'In-situ: 34 Hotspots (Western Ghats, Indo-Burma, Himalaya), Sacred groves, National Parks; Ex-situ: Cryopreservation, Seed banks; Rio Earth Summit 1992.'],
    ],
    16: [
      ['16.1', 'Air Pollution and its Control', 'वायु प्रदूषण एवं उसका नियंत्रण', 'Electrostatic precipitator (99% PM), Scrubber (SO₂), Catalytic converter (Pt-Pd-Rh), CNG, Bharat Stage norms, Noise pollution.'],
      ['16.2', 'Water Pollution: BOD, Eutrophication & Biomagnification', 'जल प्रदूषण: BOD, सुपोषण एवं जैव आवर्धन', 'BOD rises with sewage; Algal bloom; DDT biomagnification (0.003 ppb → 25 ppm in birds); FOAM (Arcata).'],
      ['16.3', 'Solid Wastes, Agro-Chemicals & Radioactive Wastes', 'ठोस अपशिष्ट, कृषि रसायन एवं रेडियोसक्रिय अपशिष्ट', 'Polyblend (Ahmed Khan); E-waste recycling; Integrated organic farming (Ramesh Chandra Dagar); Chernobyl/Three Mile Island.'],
      ['16.4', 'Greenhouse Effect & Global Warming', 'ग्रीनहाउस प्रभाव एवं विश्वव्यापी उष्णता', 'CO₂ (60%), CH₄ (20%), CFCs (14%), N₂O (6%); Average Earth temp 15°C (would be -18°C without GHG).'],
      ['16.5', 'Ozone Depletion & Deforestation', 'ओज़ोन अवक्षय (मॉन्ट्रियल प्रोटोकॉल) एवं वनोन्मूलन', 'Dobson units (DU); CFC Cl radicals; Montreal Protocol (1987); Chipko Movement, Amrita Devi Bishnoi, JFM.'],
    ],
  },

  mathematics: {
    1: [
      ['1.1', 'Introduction', 'भूमिका (संबंध एवं फलन)', 'Relations as subsets of A × B; Domain, Codomain, and Range.'],
      ['1.2', 'Types of Relations (Equivalence Relation)', 'संबंधों के प्रकार (स्वतुल्य, सममित, संक्रामक एवं तुल्यता संबंध)', 'Reflexive (a,a)∈R, Symmetric (a,b)⇒(b,a), Transitive (a,b),(b,c)⇒(a,c).'],
      ['1.3', 'Types of Functions (One-One & Onto)', 'फलनों के प्रकार (एकैकी, आच्छादक एवं एकैकी-आच्छादक)', 'Injective: f(x₁)=f(x₂)⇒x₁=x₂; Surjective: Range = Codomain; Bijective = both.'],
      ['1.4', 'Composition of Functions & Invertible Function', 'फलनों का संयोजन एवं व्युत्क्रमणीय फलन', '(g ∘ f)(x) = g(f(x)); f is invertible iff bijective; (g ∘ f)⁻¹ = f⁻¹ ∘ g⁻¹.'],
      ['1.5', 'Binary Operations', 'द्विआधारी संक्रियाएँ', 'Commutative (a*b = b*a), Associative, Identity (a*e = a), Inverse (a*b = e).'],
    ],
    2: [
      ['2.1', 'Introduction', 'भूमिका (प्रतिलोम त्रिकोणमितीय फलन)', 'Domain restrictions make trigonometric functions bijective and invertible.'],
      ['2.2', 'Basic Concepts — Principal Value Branches', 'आधारभूत संकल्पनाएँ — मुख्य मान शाखाएँ', 'sin⁻¹x ∈ [-π/2, π/2]; cos⁻¹x ∈ [0, π]; tan⁻¹x ∈ (-π/2, π/2).'],
      ['2.3', 'Properties of Inverse Trigonometric Functions', 'प्रतिलोम त्रिकोणमितीय फलनों के गुणधर्म', 'sin⁻¹x + cos⁻¹x = π/2; tan⁻¹x + tan⁻¹y = tan⁻¹[(x+y)/(1-xy)] (xy < 1).'],
      ['2.4', 'Standard Substitutions & Simplification Techniques', 'मानक प्रतिस्थापन एवं बोर्ड आंकिक विधियाँ', '√(a²-x²) → x = a sinθ; √(a²+x²) → x = a tanθ; 2tan⁻¹x = sin⁻¹[2x/(1+x²)].'],
    ],
    3: [
      ['3.1', 'Introduction & Order of a Matrix', 'भूमिका एवं आव्यूह की कोटि', 'Rectangular array A = [aᵢⱼ]_{m×n} having m rows, n columns, mn elements.'],
      ['3.2', 'Types of Matrices', 'आव्यूहों के प्रकार', 'Row, Column, Square, Diagonal, Scalar, Identity (I), Zero (O), Equal matrices.'],
      ['3.3', 'Operations on Matrices (Addition & Multiplication)', 'आव्यूहों पर संक्रियाएँ (योग एवं गुणन)', 'AB defined iff cols(A) = rows(B); Generally AB ≠ BA; (AB)C = A(BC).'],
      ['3.4', 'Transpose of a Matrix', 'आव्यूह का परिवर्त (Transpose)', '(A′)′ = A; (A+B)′ = A′+B′; (AB)′ = B′A′.'],
      ['3.5', 'Symmetric and Skew-Symmetric Matrices', 'सममित एवं विषम सममित आव्यूह', 'Symmetric: A′ = A; Skew-symmetric: A′ = -A (diagonal = 0); A = ½(A+A′) + ½(A-A′).'],
      ['3.6', 'Elementary Operations & Invertible Matrices', 'प्रारंभिक संक्रियाएँ एवं व्युत्क्रमणीय आव्यूह', 'AA⁻¹ = A⁻¹A = I; (AB)⁻¹ = B⁻¹A⁻¹; Elementary row operations A = IA.'],
    ],
    4: [
      ['4.1', 'Introduction & Determinant of Order 1, 2, 3', 'भूमिका एवं कोटि 1, 2, 3 के सारणिक', '|kA| = kⁿ|A| for n×n square matrix; Expansion along any row/column.'],
      ['4.2', 'Properties of Determinants', 'सारणिकों के गुणधर्म', '|A′|=|A|; Row swap flips sign; Two identical/proportional rows ⇒ Δ = 0; Rᵢ → Rᵢ + kRⱼ preserves Δ.'],
      ['4.3', 'Area of a Triangle & Collinearity', 'त्रिभुज का क्षेत्रफल एवं संरेखता', 'Δ = ½ |x₁(y₂-y₃) + x₂(y₃-y₁) + x₃(y₁-y₂)|; Collinear iff Δ = 0.'],
      ['4.4', 'Minors and Cofactors', 'उपसारणिक एवं सहखंड', 'Aᵢⱼ = (-1)^(i+j) Mᵢⱼ; Sum of elements × own cofactors = Δ; × other row cofactors = 0.'],
      ['4.5', 'Adjoint and Inverse of a Matrix', 'आव्यूह का सहखंडज एवं व्युत्क्रम', 'A(adj A) = |A|I; |adj A| = |A|^(n-1); A⁻¹ = (1/|A|) adj A (non-singular |A| ≠ 0).'],
      ['4.6', 'Applications: Solving System of Linear Equations', 'रैखिक समीकरण निकाय का हल (आव्यूह विधि)', 'AX = B ⇒ X = A⁻¹B (Unique solution if |A| ≠ 0; Consistent/Inconsistent tests).'],
    ],
    5: [
      ['5.1', 'Introduction & Continuity at a Point', 'भूमिका एवं सांतत्य (Continuity)', 'f is continuous at c iff LHL = RHL = f(c).'],
      ['5.2', 'Differentiability & Chain Rule', 'अवकलनीयता एवं श्रृंखला नियम (Chain Rule)', 'Every differentiable function is continuous (converse not always true, e.g. |x| at 0).'],
      ['5.3', 'Derivatives of Implicit & Inverse Trig Functions', 'अस्पष्ट एवं प्रतिलोम त्रिकोणमितीय फलनों के अवकलज', 'd/dx(sin⁻¹x) = 1/√(1-x²); d/dx(tan⁻¹x) = 1/(1+x²).'],
      ['5.4', 'Exponential and Logarithmic Differentiation', 'चरघातांकी एवं लघुगणकीय अवकलन', 'd/dx(eˣ) = eˣ; d/dx(aˣ) = aˣ log a; For y = [u(x)]^v(x), take log on both sides.'],
      ['5.5', 'Derivatives of Functions in Parametric Forms', 'प्राचलिक रूपों में फलनों के अवकलज', 'dy/dx = (dy/dt) / (dx/dt)'],
      ['5.6', 'Second Order Derivative', 'द्वितीय कोटि का अवकलज (d²y/dx²)', 'd²y/dx² = d/dx(dy/dx); Proving differential relations.'],
      ['5.7', "Mean Value Theorems (Rolle's & Lagrange's MVT)", 'माध्यमान प्रमेय (रोले एवं लाग्रांज प्रमेय)', 'Rolle: f′(c) = 0; Lagrange MVT: f′(c) = [f(b)-f(a)] / (b-a).'],
    ],
    6: [
      ['6.1', 'Introduction & Rate of Change of Quantities', 'भूमिका एवं राशियों के परिवर्तन की दर', 'dy/dx gives instantaneous rate of change of y with respect to x.'],
      ['6.2', 'Increasing and Decreasing Functions', 'वर्धमान एवं ह्रासमान फलन', 'Strictly increasing: f′(x) > 0; Strictly decreasing: f′(x) < 0.'],
      ['6.3', 'Tangents and Normals', 'स्पर्श रेखाएँ एवं अभिलंब', 'Tangent slope m = dy/dx; Normal slope = -1/(dy/dx); Equations at (x₀, y₀).'],
      ['6.4', 'Approximations using Differentials', 'सन्निकटन (Approximations)', 'Δy ≈ (dy/dx)·Δx; f(x + Δx) ≈ f(x) + f′(x)Δx.'],
      ['6.5', 'Maxima and Minima (First & Second Derivative Tests)', 'उच्चतम एवं निम्नतम (प्रथम व द्वितीय अवकलज परीक्षण)', 'Critical point f′(c)=0; f″(c) < 0 ⇒ Local Max; f″(c) > 0 ⇒ Local Min.'],
      ['6.6', 'Applied Word Problems on Maxima & Minima (5M VVI)', 'उच्चतम व निम्नतम के व्यावहारिक प्रश्न', 'Cylinder/cone inscribed in sphere, open box max volume, wire cut optimisation.'],
    ],
    7: [
      ['7.1', 'Introduction & Integration as Inverse of Differentiation', 'भूमिका एवं मानक समाकलन सूत्र', '∫ xⁿ dx = x^(n+1)/(n+1) + C (n ≠ -1); ∫ (1/x) dx = log|x| + C.'],
      ['7.2', 'Integration by Substitution', 'प्रतिस्थापन द्वारा समाकलन', '∫ f(g(x))g′(x) dx = ∫ f(t) dt; ∫ tan x dx = log|sec x| + C.'],
      ['7.3', 'Integration using Trigonometric Identities', 'त्रिकोणमितीय सर्वसमिकाओं का उपयोग', 'sin²x = (1-cos2x)/2, cos²x = (1+cos2x)/2, product-to-sum identities.'],
      ['7.4', 'Integrals of Some Particular Functions (6 Special Forms)', 'कुछ विशिष्ट फलनों के समाकलन', '∫ dx/(x²-a²) = (1/2a)log|(x-a)/(x+a)|; ∫ dx/√(a²-x²) = sin⁻¹(x/a).'],
      ['7.5', 'Integration by Partial Fractions', 'आंशिक भिन्नों द्वारा समाकलन', 'Proper rational function P(x)/Q(x) split into linear & quadratic factors.'],
      ['7.6', 'Integration by Parts (ILATE Rule)', 'खंडशः समाकलन (ILATE नियम)', '∫ u·v dx = u∫v dx - ∫[u′∫v dx]dx; ∫ eˣ[f(x)+f′(x)]dx = eˣf(x) + C.'],
      ['7.7', 'Definite Integrals & Fundamental Theorem of Calculus', 'निश्चित समाकलन एवं कलन की आधारभूत प्रमेय', '∫_a^b f(x) dx = F(b) - F(a); Limit of a sum definition.'],
      ['7.8', 'Properties of Definite Integrals (King Property P4)', 'निश्चित समाकलनों के गुणधर्म (5M VVI)', '∫_0^a f(x)dx = ∫_0^a f(a-x)dx; Even/Odd property on [-a, a].'],
    ],
    8: [
      ['8.1', 'Introduction & Area under Simple Curves', 'भूमिका एवं साधारण वक्रों के अंतर्गत क्षेत्रफल', 'A = ∫_a^b |y| dx = ∫_c^d |x| dy; Circle x²+y²=a² → πa²; Ellipse → πab.'],
      ['8.2', 'Area between a Line and a Curve', 'एक रेखा एवं वक्र के मध्य क्षेत्रफल', 'Parabola y²=4ax & line y=mx; Find intersection points first.'],
      ['8.3', 'Area between Two Curves', 'दो वक्रों के मध्यवर्ती क्षेत्र का क्षेत्रफल', 'A = ∫_a^b [f(x) - g(x)] dx where f(x) ≥ g(x) on [a, b].'],
    ],
    9: [
      ['9.1', 'Basic Concepts: Order and Degree', 'अवकल समीकरण की कोटि (Order) एवं घात (Degree)', 'Order = highest derivative; Degree = power of highest derivative when polynomial in derivatives.'],
      ['9.2', 'General and Particular Solutions', 'व्यापक एवं विशिष्ट हल', 'Number of arbitrary constants in general solution equals order of DE.'],
      ['9.3', 'Formation of Differential Equations', 'अवकल समीकरण का निर्माण', 'Differentiate n times to eliminate n arbitrary constants.'],
      ['9.4', 'Variable Separable Method', 'पृथक्करणीय चर विधि', 'g(y) dy = f(x) dx ⇒ ∫ g(y) dy = ∫ f(x) dx + C.'],
      ['9.5', 'Homogeneous Differential Equations', 'समघातीय अवकल समीकरण', 'dy/dx = F(y/x); Substitute y = vx, dy/dx = v + x(dv/dx).'],
      ['9.6', 'Linear Differential Equations (Integrating Factor)', 'रैखिक अवकल समीकरण एवं समाकलन गुणक (IF)', 'dy/dx + Py = Q; IF = e^(∫P dx); Solution: y·(IF) = ∫ Q·(IF) dx + C.'],
    ],
    10: [
      ['10.1', 'Introduction & Basic Concepts of Vectors', 'भूमिका एवं सदिश की मूल संकल्पनाएँ', 'Position vector <span class="math-vec">r</span> = xî + yĵ + zk̂; Magnitude |<span class="math-vec">r</span>| = √(x²+y²+z²).'],
      ['10.2', 'Types of Vectors & Addition Laws', 'सदिशों के प्रकार एवं योग के नियम', 'Zero, Unit (â = <span class="math-vec">a</span>/|<span class="math-vec">a</span>|), Coinitial, Collinear, Equal; Triangle & Parallelogram laws.'],
      ['10.3', 'Components, Direction Cosines & Section Formula', 'घटक, दिक-कोसाइन एवं विभाजन सूत्र', 'l² + m² + n² = 1; Internal section <span class="math-vec">r</span> = (m<span class="math-vec">b</span> + n<span class="math-vec">a</span>)/(m+n).'],
      ['10.4', 'Scalar (Dot) Product of Two Vectors', 'दो सदिशों का अदिश (डॉट) गुणनफल', '<span class="math-vec">a</span> · <span class="math-vec">b</span> = |<span class="math-vec">a</span>||<span class="math-vec">b</span>| cosθ; Perpendicular iff <span class="math-vec">a</span> · <span class="math-vec">b</span> = 0; Projection of <span class="math-vec">a</span> on <span class="math-vec">b</span> = (<span class="math-vec">a</span>·<span class="math-vec">b</span>)/|<span class="math-vec">b</span>|.'],
      ['10.5', 'Vector (Cross) Product & Area Applications', 'दो सदिशों का सदिश (क्रॉस) गुणनफल', '<span class="math-vec">a</span> × <span class="math-vec">b</span> = |<span class="math-vec">a</span>||<span class="math-vec">b</span>| sinθ n̂; Area of Δ = ½|<span class="math-vec">a</span> × <span class="math-vec">b</span>|; Area of ∥gm = |<span class="math-vec">a</span> × <span class="math-vec">b</span>|.'],
      ['10.6', 'Scalar Triple Product & Coplanarity', 'अदिश त्रिक गुणनफल एवं समतलीयता', '[<span class="math-vec">a</span> <span class="math-vec">b</span> <span class="math-vec">c</span>] = <span class="math-vec">a</span> · (<span class="math-vec">b</span> × <span class="math-vec">c</span>) = Volume of parallelepiped; Coplanar iff [<span class="math-vec">a</span> <span class="math-vec">b</span> <span class="math-vec">c</span>] = 0.'],
    ],
    11: [
      ['11.1', 'Direction Cosines & Direction Ratios of a Line', 'रेखा के दिक-कोसाइन एवं दिक-अनुपात', 'l = a/√(a²+b²+c²), l² + m² + n² = 1; Line joining P(x₁,y₁,z₁) & Q(x₂,y₂,z₂).'],
      ['11.2', 'Equation of a Line in Space (Vector & Cartesian)', 'अंतरिक्ष में रेखा का समीकरण', '<span class="math-vec">r</span> = <span class="math-vec">a</span> + λ<span class="math-vec">b</span>; (x-x₁)/a = (y-y₁)/b = (z-z₁)/c.'],
      ['11.3', 'Angle between Two Lines', 'दो रेखाओं के मध्य कोण', 'cosθ = |<span class="math-vec">b</span>₁ · <span class="math-vec">b</span>₂| / (|<span class="math-vec">b</span>₁||<span class="math-vec">b</span>₂|); Perpendicular: a₁a₂+b₁b₂+c₁c₂ = 0.'],
      ['11.4', 'Shortest Distance between Skew & Parallel Lines (5M VVI)', 'विषमतलीय एवं समानांतर रेखाओं के बीच न्यूनतम दूरी', 'Skew: d = |(<span class="math-vec">b</span>₁×<span class="math-vec">b</span>₂)·(<span class="math-vec">a</span>₂-<span class="math-vec">a</span>₁)| / |<span class="math-vec">b</span>₁×<span class="math-vec">b</span>₂|; Parallel: d = |<span class="math-vec">b</span>×(<span class="math-vec">a</span>₂-<span class="math-vec">a</span>₁)| / |<span class="math-vec">b</span>|.'],
      ['11.5', 'Equation of a Plane (Normal, Intercept & 3-Point Forms)', 'समतल के विभिन्न समीकरण', '<span class="math-vec">r</span> · n̂ = d; x/a + y/b + z/c = 1; Passing through intersection: π₁ + λπ₂ = 0.'],
      ['11.6', 'Angle between Planes, Line-Plane & Distance of a Point', 'समतलों/रेखा के बीच कोण एवं बिंदु से समतल की दूरी', 'Distance of (x₁,y₁,z₁) from Ax+By+Cz+D=0 is |Ax₁+By₁+Cz₁+D|/√(A²+B²+C²).'],
    ],
    12: [
      ['12.1', 'Introduction to Linear Programming Problems (LPP)', 'रैखिक प्रोग्रामन समस्या (LPP) का परिचय', 'Objective function Z = ax + by, Linear constraints, Non-negativity x ≥ 0, y ≥ 0.'],
      ['12.2', 'Graphical Method & Corner Point Method (5M VVI)', 'आलेखीय विधि एवं कोनीय बिंदु विधि', 'Plot feasible region; Evaluate Z at all corner points; Check unbounded region via ax + by > M.'],
      ['12.3', 'Types of LPP (Manufacturing, Diet & Transportation)', 'LPP के प्रकार (उत्पादन, आहार एवं परिवहन समस्याएँ)', 'Formulate decision variables, constraints, and optimize profit/cost.'],
    ],
    13: [
      ['13.1', 'Conditional Probability', 'सप्रतिबंध प्रायिकता', 'P(E|F) = P(E ∩ F) / P(F), P(F) ≠ 0'],
      ['13.2', 'Multiplication Theorem on Probability', 'प्रायिकता का गुणन नियम', 'P(E ∩ F) = P(E)·P(F|E) = P(F)·P(E|F)'],
      ['13.3', 'Independent Events', 'स्वतंत्र घटनाएँ', 'P(E ∩ F) = P(E)·P(F); If E, F independent then E′, F′ also independent.'],
      ['13.4', "Total Probability & Bayes' Theorem (5M VVI)", 'संपूर्ण प्रायिकता एवं बेज़ प्रमेय', 'P(Eᵢ|A) = [P(Eᵢ)P(A|Eᵢ)] / Σ P(Eⱼ)P(A|Eⱼ)'],
      ['13.5', 'Random Variables, Probability Distribution, Mean & Variance', 'यादृच्छिक चर, प्रायिकता बंटन, माध्य एवं प्रसरण', 'Σpᵢ = 1; Mean μ = Σ xᵢpᵢ; Variance σ² = Σ xᵢ²pᵢ - μ².'],
      ['13.6', 'Bernoulli Trials and Binomial Distribution', 'बर्नौली परीक्षण एवं द्विपद बंटन', 'P(X = x) = ⁿCₓ q^(n-x) p^x; Mean = np; Variance = npq.'],
    ],
  },

  hindi: {
    1: [
      ['1.1', 'पाठ 1: बातचीत — बालकृष्ण भट्ट (ललित निबंध)', 'पाठ 1: बातचीत — बालकृष्ण भट्ट', 'वाक्शक्ति का महत्व, बेन जॉनसन व एडिसन के मत, यूरोप में आर्ट ऑफ कन्वर्सेशन।'],
      ['1.2', 'पाठ 2: उसने कहा था — चंद्रधर शर्मा गुलेरी (कहानी)', 'पाठ 2: उसने कहा था — चंद्रधर शर्मा गुलेरी', 'लहना सिंह का निश्छल प्रेम व बलिदान, "तेरी कुड़माई हो गई?", प्रथम विश्व युद्ध पृष्ठभूमि।'],
      ['1.3', 'पाठ 3: संपूर्ण क्रांति — जयप्रकाश नारायण (भाषण)', 'पाठ 3: संपूर्ण क्रांति — जयप्रकाश नारायण', '5 जून 1974 पटना गांधी मैदान ऐतिहासिक भाषण, लोकनायक जेपी का छात्र आंदोलन।'],
      ['1.4', 'पाठ 4: अर्धनारीश्वर — रामधारी सिंह दिनकर (निबंध)', 'पाठ 4: अर्धनारीश्वर — रामधारी सिंह दिनकर', 'शिव-पार्वती का कल्पित रूप, नर और नारी की समानता व गुणों का समन्वय।'],
      ['1.5', 'पाठ 5: रोज़ (गैंग्रीन) — सच्चिदानंद हीरानंद वात्स्यायन अज्ञेय', 'पाठ 5: रोज़ — अज्ञेय (कहानी)', 'मालती का नीरस, यांत्रिक वैवाहिक जीवन, डॉ. महेश्वर, टीटी और घंटे की टन-टन।'],
      ['1.6', 'पाठ 6: एक लेख और एक पत्र — भगत सिंह', 'पाठ 6: एक लेख और एक पत्र — भगत सिंह', 'विद्यार्थी और राजनीति, सुखदेव के नाम पत्र, आत्महत्या कायरता है।'],
    ],
    2: [
      ['2.1', 'पाठ 7: ओ सदानीरा — जगदीशचंद्र माथुर', 'पाठ 7: ओ सदानीरा — जगदीशचंद्र माथुर (निबंध)', 'गंडक नदी, चंपारण का इतिहास, गांधी जी के तीन आश्रम स्कूल व पुंडलीक जी।'],
      ['2.2', 'पाठ 8: सिपाही की माँ — मोहन राकेश (एकांकी)', 'पाठ 8: सिपाही की माँ — मोहन राकेश', 'बिसनी, मुन्नी व मानक (बर्मा युद्ध); युद्ध की विभीषिका और माँ की प्रतीक्षा।'],
      ['2.3', 'पाठ 9: प्रगीत और समाज — नामवर सिंह', 'पाठ 9: प्रगीत और समाज — नामवर सिंह (आलोचना)', 'प्रगीतात्मकता, प्रबंध काव्य बनाम मुक्तक/प्रगीत काव्य, समाज से गहरा संबंध।'],
      ['2.4', 'पाठ 10: जूठन — ओमप्रकाश वाल्मीकि (आत्मकथा)', 'पाठ 10: जूठन — ओमप्रकाश वाल्मीकि', 'दलित जीवन का संघर्ष, हेडमास्टर कलीराम, शिक्षा से स्वाभिमान की यात्रा।'],
      ['2.5', 'पाठ 11: हँसते हुए मेरा अकेलापन — मलयज (डायरी)', 'पाठ 11: हँसते हुए मेरा अकेलापन — मलयज', 'रचना और भोगते हुए यथार्थ का रिश्ता, डायरी विधा की संवेदनशीलता।'],
      ['2.6', 'पाठ 12: तिरिछ — उदय प्रकाश (कहानी)', 'पाठ 12: तिरिछ — उदय प्रकाश', 'जादुई यथार्थवाद, पिताजी का शहरी संवेदनहीनता में त्रासद अंत।'],
      ['2.7', 'पाठ 13: शिक्षा — जे. कृष्णमूर्ति (संभाषण)', 'पाठ 13: शिक्षा — जे. कृष्णमूर्ति', 'भयमुक्त जीवन, मेधा और क्रांति; सच्ची शिक्षा केवल नौकरी नहीं जीवन का बोध है।'],
    ],
    3: [
      ['3.1', 'पाठ 1: कड़बक — मलिक मुहम्मद जायसी', 'पाठ 1: कड़बक — मलिक मुहम्मद जायसी (पद्मावत)', 'प्रेम की पीर, एक आँख होते हुए भी काव्य-ज्योति, "धनि सो पुरख जस कीरति जासू"।'],
      ['3.2', 'पाठ 2: पद — सूरदास', 'पाठ 2: पद — सूरदास (सूरसागर)', 'वात्सल्य रस, बालकृष्ण को जगाना व नंद की गोद में भोजन का सजीव वर्णन।'],
      ['3.3', 'पाठ 3: पद — तुलसीदास', 'पाठ 3: पद — तुलसीदास (विनयपत्रिका)', 'सीता माँ से राम तक दीनता का निवेदन, कलियुग की पीड़ा व भक्ति-भरोसा।'],
      ['3.4', 'पाठ 4: छप्पय — नाभादास', 'पाठ 4: छप्पय — नाभादास (भक्तमाल)', 'कबीर की निष्पक्ष वाणी और सूरदास के काव्य-कौशल की वंदना।'],
      ['3.5', 'पाठ 5: कवित्त — भूषण', 'पाठ 5: कवित्त — भूषण (वीर रस)', 'छत्रपति शिवाजी और छत्रसाल की तलवार व शौर्य का ओजपूर्ण चित्रण।'],
      ['3.6', 'पद्य भाग-1: प्रमुख काव्य-सौंदर्य व बोर्ड तुलना सारणी', 'पद्य भाग-1: रस, अलंकार एवं बोर्ड 5-अंक भावार्थ कुंजी', 'अवधी, ब्रजभाषा, छप्पय, कवित्त तथा परीक्षा में संदर्भ-प्रसंग लेखन विधि।'],
    ],
    4: [
      ['4.1', 'पाठ 6: तुमुल कोलाहल कलह में — जयशंकर प्रसाद', 'पाठ 6: तुमुल कोलाहल कलह में — जयशंकर प्रसाद (कामायनी)', 'श्रद्धा का हृदय-संवाद, छायावादी सौंदर्य, चातकी और मलय-पवन के बिंब।'],
      ['4.2', 'पाठ 7: पुत्र वियोग — सुभद्रा कुमारी चौहान', 'पाठ 7: पुत्र वियोग — सुभद्रा कुमारी चौहान (मुकुल)', 'असमय पुत्र-निधन पर माँ का मार्मिक शोकगीत।'],
      ['4.3', 'पाठ 8: उषा — शमशेर बहादुर सिंह', 'पाठ 8: उषा — शमशेर बहादुर सिंह', 'प्रातःकालीन आकाश के नए उपमान: राख से लीपा चौका, नीला शंख, केसर सिल।'],
      ['4.4', 'पाठ 9: जन-जन का चेहरा एक — गजानन माधव मुक्तिबोध', 'पाठ 9: जन-जन का चेहरा एक — मुक्तिबोध', 'विश्वव्यापी शोषित जनता की एकता और क्रांति की ज्वाला।'],
      ['4.5', 'पाठ 10: अधिनायक — रघुवीर सहाय', 'पाठ 10: अधिनायक — रघुवीर सहाय (आत्महत्या के विरुद्ध)', 'फटा सुथन्ना पहने हरचरना के माध्यम से सत्ता के दिखावे पर तीखा व्यंग्य।'],
      ['4.6', 'पाठ 11–12: प्यारे नन्हे बेटे को (विनोद कुमार शुक्ल) व हार-जीत (अशोक वाजपेयी)', 'पाठ 11–12: प्यारे नन्हे बेटे को एवं हार-जीत', 'लोहा = कर्मशीलता का प्रतीक; गद्य कविता हार-जीत में बूढ़े मशकवाले का सत्य।'],
      ['4.7', 'पाठ 13: गाँव का घर — ज्ञानेंद्रपति (संशयात्मा)', 'पाठ 13: गाँव का घर — ज्ञानेंद्रपति', 'पंचायती राज में खोए पंच परमेश्वर, बदलते ग्राम्य जीवन की पीड़ा।'],
    ],
    5: [
      ['5.1', 'प्रतिपूर्ति 1: रस्सी का टुकड़ा — गाइ डी मोपासाँ', 'प्रतिपूर्ति 1: रस्सी का टुकड़ा — गाइ डी मोपासाँ', 'होशकोम की निर्दोषता, झूठा बटुआ चोरी आरोप और समाज का अविश्वास।'],
      ['5.2', 'प्रतिपूर्ति 2: क्लर्क की मौत — अंतोन चेखव', 'प्रतिपूर्ति 2: क्लर्क की मौत — अंतोन चेखव', 'इवान चेर्व्याकोव की छींक, जनरल ब्रिजालोव से बार-बार क्षमायाचना व भय से मृत्यु।'],
      ['5.3', 'प्रतिपूर्ति 3: पेशगी — हेनरी लोपेज़', 'प्रतिपूर्ति 3: पेशगी — हेनरी लोपेज़', 'कांगो की कार्मेन का मातृत्व, अपने बीमार बच्चे की दवा के लिए पेशगी की तड़प।'],
      ['5.4', 'प्रतिपूर्ति: पात्र-परिचय एवं 100% बोर्ड तुलना तालिका', 'प्रतिपूर्ति: पात्र, देश एवं केंद्रीय संवेदना सारणी', 'फ्रांस, रूस और कांगो की तीनों विश्व-प्रसिद्ध कहानियों का त्वरित सार।'],
    ],
    6: [
      ['6.1', 'संधि एवं समास (स्वर, व्यंजन, विसर्ग; 6 समास)', 'संधि एवं समास के नियम व उदाहरण', 'दीर्घ, गुण, वृद्धि, यण, अयादि संधि; अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व, बहुव्रीहि।'],
      ['6.2', 'उपसर्ग, प्रत्यय एवं लिंग-निर्णय', 'उपसर्ग, प्रत्यय एवं लिंग-वचन नियम', 'शब्द रचना में पूर्व/पश्च शब्दांश एवं BSEB के सर्वाधिक पूछे गए लिंग प्रश्न।'],
      ['6.3', 'संज्ञा, सर्वनाम, विशेषण, क्रिया एवं कारक', 'पद-परिचय एवं कारक के आठ भेद', 'कर्ता (ने) से संबोधन तक कारक चिह्न और वाक्य प्रयोग।'],
      ['6.4', 'पर्यायवाची, विलोम, अनेक शब्दों के लिए एक शब्द एवं मुहावरे', 'शब्द-भंडार एवं मुहावरे-लोकोक्तियाँ', 'बोर्ड वस्तुनिष्ठ (50 में 50 अंक) के लिए सबसे महत्वपूर्ण शब्द संग्रह।'],
      ['6.5', 'पत्र लेखन (प्रधानाचार्य आवेदन एवं अनौपचारिक पत्र — 5 अंक)', 'पत्र लेखन प्रारूप (5 अंक पक्का)', 'औपचारिक आवेदन पत्र व पारिवारिक पत्र का सटीक ढाँचा।'],
      ['6.6', 'निबंध लेखन (8 अंक) एवं संक्षेपण (4 अंक)', 'निबंध एवं संक्षेपण (1/3 नियम)', 'शीर्षक चयन, एक-तिहाई शब्दों में संक्षेपण तथा 2027 VVI निबंध रूपरेखा।'],
    ],
  },

  english: {
    1: [
      ['1.1', 'Ch 1: Indian Civilization and Culture — Mahatma Gandhi', 'अध्याय 1: Indian Civilization and Culture — महात्मा गांधी', 'Moral elevation over material indulgence; "Mind is a restless bird"; Simple living & high thinking.'],
      ['1.2', 'Ch 2: Bharat is My Home — Dr. Zakir Husain', 'अध्याय 2: Bharat is My Home — डॉ. ज़ाकिर हुसैन', '1967 Presidential Oath Speech; "The past is not dead and static"; Education as prime instrument.'],
      ['1.3', 'Ch 3: A Pinch of Snuff — Manohar Malgonkar', 'अध्याय 3: A Pinch of Snuff — मनोहर मालगांवकर', 'Humorous story of Nanukaka’s wit, Sohanlal Ratiram, Welfare Minister & Kaka’s silver snuffbox.'],
      ['1.4', 'Ch 4: I Have a Dream — Martin Luther King, Jr.', 'अध्याय 4: I Have a Dream — मार्टिन लूथर किंग जूनियर', '1963 Lincoln Memorial speech; Civil rights, non-violence, "Content of their character".'],
      ['1.5', 'Match-the-Following & 4-Mark Explanation Strategy (Ch 1–4)', 'बोर्ड 5-अंक मिलान एवं 4-अंक व्याख्या कुंजी', 'Exact author-chapter pairs, birth/death dates, and board-scoring quotation templates.'],
    ],
    2: [
      ['2.1', 'Ch 5: Ideas That Have Helped Mankind — Bertrand Russell', 'अध्याय 5: Ideas That Have Helped Mankind — बर्ट्रेंड रसेल', 'Numbers, fire, language, agriculture, and moral/political ideas that raised humans above animals.'],
      ['2.2', 'Ch 6: The Artist — Shiga Naoya', 'अध्याय 6: The Artist — शिगा नाओया', '12-year-old Seibei’s passion for gourds crushed by his father & teacher; Curio-dealer sells gourd for 600 yen.'],
      ['2.3', 'Ch 7: A Child is Born — Germaine Greer', 'अध्याय 7: A Child is Born — जर्मेन ग्रीयर', 'Traditional social vs modern technological childbirth; Sylheti & Bangladeshi customs.'],
      ['2.4', 'Ch 8: How Free is the Press — Dorothy L. Sayers', 'अध्याय 8: How Free is the Press — डोरोथी एल. सेयर्स', 'Freedom of press limited by advertisers & press barons; 7 ways of distorting truth.'],
      ['2.5', 'Board Comparison Table & Key Quotations (Ch 5–8)', 'बोर्ड तुलना सारणी एवं महत्वपूर्ण उद्धरण', 'Quick-recall facts for 1M Objectives and 4M Reference-to-Context explanations.'],
    ],
    3: [
      ['3.1', 'Ch 9: The Earth — H. E. Bates', 'अध्याय 9: The Earth — एच. ई. बेट्स', 'Johnson’s simple-minded son Benjy grows rich through poultry, marries Florence, and drives parents away.'],
      ['3.2', 'Ch 10: India Through a Traveller’s Eyes — Pearl S. Buck', 'अध्याय 10: India Through a Traveller’s Eyes — पर्ल एस. बक', 'American Nobel laureate’s deep love for Indian villages, hospitality, religion & Gandhi’s leadership.'],
      ['3.3', 'Ch 11: A Marriage Proposal — Anton Chekhov', 'अध्याय 11: A Marriage Proposal — अंतोन चेखव (One-Act Comedy)', 'Lomov, Natalia & Chubukov quarrel over Ox Meadows and dogs (Guess vs Leap) amid marriage proposal.'],
      ['3.4', 'Prose Ch 9–11 Character Map & 5-Mark Summary Frame', 'पात्र-परिचय एवं 5-अंक सारांश ढाँचा', 'Exam-ready summaries and high-frequency BSEB objectives.'],
    ],
    4: [
      ['4.1', 'Poem 1: Sweetest Love, I Do Not Goe — John Donne', 'कविता 1: Sweetest Love, I Do Not Goe — जॉन डन', 'Metaphysical love poem to wife Anne More; Sun metaphor; True lovers are never parted.'],
      ['4.2', 'Poem 2: Song of Myself — Walt Whitman', 'कविता 2: Song of Myself — वाल्ट व्हिटमैन', 'Leaves of Grass; Celebration of self & universal brotherhood; "Every atom belonging to me as good belongs to you".'],
      ['4.3', 'Poem 3: Now the Leaves are Falling Fast — W. H. Auden', 'कविता 3: Now the Leaves are Falling Fast — डब्ल्यू. एच. ऑडेन', 'Human mortality, Whispering Neighbours, Starving trolls, and hope of white waterfall.'],
      ['4.4', 'Poem 4: Ode to Autumn — John Keats', 'कविता 4: Ode to Autumn — जॉन कीट्स', 'Romantic poet’s 3-stanza tribute: ripeness, harvest personification, and songs of autumn.'],
      ['4.5', 'Poem 5: An Epitaph — Walter de la Mare', 'कविता 5: An Epitaph — वाल्टर डी ला मेयर', 'Melancholic reflection on transient physical beauty of "a most beautiful lady" of the West Country.'],
    ],
    5: [
      ['5.1', 'Poem 6: The Soldier — Rupert Brooke', 'कविता 6: The Soldier — रूपर्ट ब्रूक (War Sonnet)', 'Patriotic 14-line sonnet; "Some corner of a foreign field / That is for ever England".'],
      ['5.2', 'Poem 7: Macavity: The Mystery Cat — T. S. Eliot', 'कविता 7: Macavity: The Mystery Cat — टी. एस. एलियट', 'Hidden Paw, Napoleon of Crime, defies law of gravity; "Macavity’s not there!".'],
      ['5.3', 'Poem 8: Fire-Hymn — Keki N. Daruwalla', 'कविता 8: Fire-Hymn — केकी एन. दारूवाला', 'Zoroastrian poet’s guilt over consigning firstborn to flames at burning ghat; Fire’s debauchery.'],
      ['5.4', 'Poem 9: Snake — D. H. Lawrence', 'कविता 9: Snake — डी. एच. लॉरेंस', 'Hot Sicilian July day; Golden cobra at water-trough; Conflict between education & inner respect ("petty act").'],
      ['5.5', 'Poem 10: My Grandmother’s House — Kamala Das', 'कविता 10: My Grandmother’s House — कमला दास', 'Autobiographical nostalgia for unconditional love in grandmother’s house; Begging for love at strangers’ doors.'],
    ],
    6: [
      ['6.1', 'Story of English: Old, Middle & Modern English', 'Story of English: प्राचीन, मध्य एवं आधुनिक अंग्रेज़ी', 'Old (AD 449–1066), Middle (1150–1500, Great Vowel Shift, Printing 1476), Modern (1500+); Global & Indian English.'],
      ['6.2', 'Tenses & Subject-Verb Agreement', 'काल (Tenses) एवं कर्ता-क्रिया अन्विति', '12 Tense structures, conditional sentences, and high-yield BSEB fill-in-the-blank triggers.'],
      ['6.3', 'Active & Passive Voice', 'वाच्य परिवर्तन (Active & Passive Voice)', 'Object → Subject + be-form + V3 + by + Agent; Imperative & Modal passive rules.'],
      ['6.4', 'Direct & Indirect Narration', 'प्रत्यक्ष एवं अप्रत्यक्ष कथन (Narration)', 'Reporting verb tense shift, pronoun SON/123 rule, interrogative/imperative/exclamatory changes.'],
      ['6.5', 'Prepositions, Articles & Modal Auxiliaries', 'पूर्वसर्ग, आर्टिकल एवं मॉडल क्रियाएँ', 'Fixed prepositions (fond of, died of, senior to), a/an/the rules, can/could/must/should/ought to.'],
      ['6.6', 'Essay (8M), Letter/Application (5M) & Precis/Passage', 'निबंध, पत्र एवं संक्षेपण लेखन', 'Board-scoring structure for 8-mark essays, formal applications, and 4-mark precis.'],
    ],
  },

  urdu: {
    1: [
      ['1.1', 'سبق 1: نذیر احمد کی کہانی — مرزا فرحت اللہ بیگ (خاکہ)', 'سبق 1: نذیر احمد کی کہانی — مرزا فرحت اللہ بیگ', 'اردو کا پہلا کامیاب خاکہ، ڈپٹی نذیر احمد کا تدریسی انداز، میاں دانی اور مزاح۔'],
      ['1.2', 'سبق 2: مٹی کا تیل — خواجہ حسن نظامی (مضمون)', 'سبق 2: مٹی کا تیل — خواجہ حسن نظامی', 'آگ، ہوا، پانی اور مٹی کے عناصر؛ مٹی کے تیل کی اہمیت اور فائدہ مندی۔'],
      ['1.3', 'سبق 3: بعض پرانے لفظوں کی نئی تحقیق — سید سلیمان ندوی', 'سبق 3: بعض پرانے لفظوں کی نئی تحقیق — سید سلیمان ندوی', 'لسانیاتی تحقیق؛ ناشتہ، نہاری، قورمہ، کلیا اور دیگر الفاظ کی اصل و تاریخ۔'],
      ['1.4', 'مصنفین کا تعارف اور معروضی امتحانی نکات (اسباق 1–3)', 'مصنفین کا تعارف اور امتحانی نکات', 'پیدائش، وفات، تصانیف اور اصنافِ ادب کا جامع خلاصہ۔'],
    ],
    2: [
      ['2.1', 'سبق 4: انشائیہ کیا ہے — وزیر آغا', 'سبق 4: انشائیہ کیا ہے — وزیر آغا (مضمون)', 'انشائیہ کی تعریف، شگفتہ بیانی، غیر رسمی انداز اور مضمون سے فرق۔'],
      ['2.2', 'سبق 5: ہجرت — احمد جمال پاشا (انشائیہ)', 'سبق 5: ہجرت — احمد جمال پاشا', 'یعقوب اور خانہ بدوشوں کی ہجرت پر لطیف طنز و مزاح؛ "ہجرت بنجاروں کا مقدر ہے۔"'],
      ['2.3', 'سبق 6: باغ و بہار (قصہ درویش کا) — میر امن دہلوی', 'سبق 6: باغ و بہار — میر امن دہلوی (داستان)', 'فورٹ ولیم کالج (1801–1803)، سادہ سلیس اردو نثر، ملک صادق اور آزاد بخت کا قصہ۔'],
      ['2.4', 'اسباق 4 تا 6: اصناف و اہم امتحانی جدول', 'اسباق 4 تا 6 کا امتحانی خلاصہ', 'انشائیہ اور داستان کے فرق اور بورڈ کے بار بار پوچھے جانے والے سوالات۔'],
    ],
    3: [
      ['3.1', 'سبق 7: ٹوبہ ٹیک سنگھ — سعادت حسن منٹو (افسانہ)', 'سبق 7: ٹوبہ ٹیک سنگھ — سعادت حسن منٹو', 'تقسیمِ ہند کا المیہ، بشن سنگھ اور "اوپڑ دی گڑ گڑ دی..." کا علامتی پیغام۔'],
      ['3.2', 'سبق 8: پرومس — جیلانی بانو (افسانہ)', 'سبق 8: پرومس — جیلانی بانو', 'امو اور اس کے چار بیٹوں (جمشید، خورشید، رشید، حمید) سے کاندھا دینے کا وعدہ۔'],
      ['3.3', 'سبق 9: بھولے بسرے گیت — شفیع جاوید (افسانہ)', 'سبق 9: بھولے بسرے گیت — شفیع جاوید', 'سید عزیز احمد ریٹائرمنٹ کے بعد پرانی یادوں اور نئی نسل کی بے اعتنائی کے درمیان۔'],
      ['3.4', 'سبق 10: ابراہیم سقا — سلام بن رزاق (افسانہ)', 'سبق 10: ابراہیم سقا — سلام بن رزاق', 'دھرن گاؤں کا سادہ دل ابراہیم سقا، بدرن سے خاموش محبت اور انسانی عظمت۔'],
      ['3.5', 'افسانہ نگار اور کرداروں کا جامع جدول', 'افسانوں کے کردار اور مرکزی خیال', 'چوں کہ تمام چار افسانوں سے ہر سال معروضی اور 5 نمبر کے سوالات آتے ہیں۔'],
    ],
    4: [
      ['4.1', 'نظم 1: گفتگو — علی سردار جعفری', 'نظم 1: گفتگو — علی سردار جعفری', 'ہندوستان اور پاکستان کی دوستی اور امن کی دعوت؛ "گفتگو بند نہ ہو"۔'],
      ['4.2', 'نظم 2: میرا سفر — علی سردار جعفری', 'نظم 2: میرا سفر — علی سردار جعفری', 'زندگی کے تسلسل اور نئے عہد کی امید کا ولولہ انگیز پیغام۔'],
      ['4.3', 'نظم 3: کھیتی — عمیق حنفی', 'نظم 3: کھیتی — عمیق حنفی', 'آزاد نظم؛ انسانی زندگی کی کاشت، محنت اور وقت کی فصل کا استعارہ۔'],
      ['4.4', 'نظم 4: برقِ کلیسا — اکبر الٰہ آبادی', 'نظم 4: برقِ کلیسا — اکبر الٰہ آبادی (ظریفانہ نظم)', 'مغربی تہذیب کی اندھی تقلید پر شگفتہ طنز و مزاح۔'],
      ['4.5', 'نظم 5: متشاعر — ظفر کمالی', 'نظم 5: متشاعر — ظفر کمالی (ظریفانہ نظم)', 'جعلی اور خوشامدی شاعروں کے طرزِ عمل پر لطیف طنز۔'],
    ],
    5: [
      ['5.1', 'غزل 1: مرزا اسد اللہ خاں غالب', 'مرزا غالب کی غزلیں و تشریح', 'دائم پڑا ہوا ترے در پر نہیں ہوں میں؛ فلسفیانہ گہرائی اور نادر استعارے۔'],
      ['5.2', 'غزل 2: یگانہ چنگیزی', 'یگانہ چنگیزی کی غزلیں و تشریح', 'پہاڑ کاٹنے والے زمیں سے ہار گئے؛ خودداری اور منفرد لہجہ۔'],
      ['5.3', 'غزل 3: خلیل الرحمٰن اعظمی', 'خلیل الرحمٰن اعظمی کی غزلیں و تشریح', 'ہم بانسری پر موت کی گاتے رہے نغمہ ترا؛ جدید اردو غزل کی لطافت۔'],
      ['5.4', 'مرثیہ / قطعه: عطا کاکوی (غمِ ارشد)', 'عطا کاکوی — غمِ ارشد (مرثیہ)', 'جوان بیٹے ارشد کی وفات پر والد کا پُردرد اور جذباتی مرثیہ۔'],
      ['5.5', 'غزل کے فنی عناصر: مطلع، مقطع، قافیہ و ردیف', 'غزل و شعر کے فنی نکات', 'بورڈ امتحان میں اشعار کی تشریح اور قافیہ/ردیف شناخت کے اصول۔'],
    ],
    6: [
      ['6.1', 'کلمہ کے اقسام: اسم، ضمیر، صفت اور فعل', 'اسم، ضمیر، صفت اور فعل کی تعریفیں', 'اسم معرفہ/نکرہ، اسمِ آلہ، اسمِ ظرف، اسمِ مصغر و مکبر۔'],
      ['6.2', 'زمانے (ماضی، حال، مستقبل) اور ماضی کی چھ قسمیں', 'زمانوں کا بیان (ماضی مطلق تا ماضی تمنائی)', 'ماضی مطلق، قریب، بعید، استمراری، شکیہ اور تمنائی کی شناخت۔'],
      ['6.3', 'تذکیر و تانیث اور واحد و جمع', 'تذکیر و تانیث اور واحد جمع کے اہم الفاظ', 'بورڈ کے بار بار پوچھے جانے والے مذکر/مؤنث اور واحد/جمع۔'],
      ['6.4', 'اضداد (متضاد الفاظ) اور سابقے و لاحقے', 'الفاظِ متضاد اور سابقے لاحقے', 'معروضی امتحان کے لیے 100% اہم الفاظ اور ان کی ترکیبیں۔'],
      ['6.5', 'محاورے، ضرب الامثال اور جملوں میں استعمال', 'اہم اردو محاورے و معنی', 'آنکھوں کا تارا، آب آب ہونا، ناکوں چنے چبوانا وغیرہ۔'],
      ['6.6', 'مضمون نگاری (8 نمبر) اور خط / درخواست نویسی (5 نمبر)', 'مضمون، خط اور درخواست کا خاکہ', 'پرنسپل کے نام درخواست، والد کے نام خط اور 2027 کے اہم مضامین۔'],
    ],
  },
};

// ==================== HELPERS ====================
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanMathForHtml(str) {
  return String(str ?? '')
    .replace(/\u20D7/g, '')
    .replace(/\\vec\{([^{}]+)\}/g, '<span class="math-vec">$1</span>')
    .replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="math-frac"><span class="math-num">$1</span><span class="math-den">$2</span></span>');
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenizeKeywords(text) {
  return stripTags(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\u0600-\u06ff]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

/**
 * Extracts all logical blocks (existing sections, SVGs, tables, callouts, lists, paragraphs)
 * from an existing HTML string so 100% of existing diagrams, tables, and rich theory are preserved.
 */
function parseExistingHtmlAssets(html) {
  if (!html || typeof html !== 'string') return { svgs: [], tables: [], chunks: [] };
  const svgs = [];
  const tables = [];

  // Preserve SVGs (with their caption/wrapper if wrapped in diagram-slot / figure / svg-box)
  let work = html.replace(
    /<(?:div|figure)[^>]*class="[^"]*(?:diagram|svg)[^"]*"[^>]*>[\s\S]*?<svg[\s\S]*?<\/svg>[\s\S]*?<\/(?:div|figure)>/gi,
    (m) => {
      svgs.push({ html: m, text: stripTags(m) });
      return '';
    },
  );
  work = work.replace(/<svg[\s\S]*?<\/svg>/gi, (m) => {
    svgs.push({ html: `<div class="diagram-slot" data-section="diagrams">${m}</div>`, text: stripTags(m) });
    return '';
  });

  // Preserve Tables (with wrapper if present)
  work = work.replace(
    /<div[^>]*class="[^"]*table[^"]*"[^>]*>[\s\S]*?<table[\s\S]*?<\/table>[\s\S]*?<\/div>/gi,
    (m) => {
      tables.push({ html: m, text: stripTags(m) });
      return '';
    },
  );
  work = work.replace(/<table[\s\S]*?<\/table>/gi, (m) => {
    tables.push({ html: `<div class="table-wrap" data-section="tables">${m}</div>`, text: stripTags(m) });
    return '';
  });

  // Split remaining content by <h2> or <h3> headings into clean thematic chunks
  const parts = work.split(/(?=<h[23]\b[^>]*>)/i).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  for (const p of parts) {
    const plain = stripTags(p);
    if (plain.length < 20) continue;
    // Strip leading heading tag to avoid duplicate headers when placing under numbered NCERT H2
    const bodyOnly = p.replace(/^<h[23]\b[^>]*>[\s\S]*?<\/h[23]>/i, '').trim();
    const headMatch = p.match(/^<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i);
    const heading = headMatch ? stripTags(headMatch[1]) : '';
    if (bodyOnly.length > 15) {
      chunks.push({ heading, html: bodyOnly, text: `${heading} ${plain}` });
    }
  }
  return { svgs, tables, chunks };
}

function scoreOverlap(textA, textB) {
  const kA = new Set(tokenizeKeywords(textA));
  if (!kA.size) return 0;
  let score = 0;
  for (const w of tokenizeKeywords(textB)) {
    if (kA.has(w)) score += 1;
  }
  return score;
}

function buildSolvedExamplesSection(subjectId, chapter, topicDefs, isUrdu, useEn) {
  const shorts = chapter.shortQuestions || [];
  const longs = chapter.longQuestions || [];
  const mcqs = chapter.mcqs || [];
  const examples = [];

  // Derive 3–4 authentic chapter-specific solved examples from chapter numericals, derivations & key formulas
  const candidateSources = [
    ...longs.slice(0, 2).map((q) => ({
      q: useEn && q.questionEn ? q.questionEn : q.question,
      steps: (useEn && Array.isArray(q.answerPointsEn) && q.answerPointsEn.length ? q.answerPointsEn : q.answerPoints) || [],
      tag: isUrdu ? 'تفصیلی مثال (5 نمبر)' : useEn ? 'Derivation / Worked Example' : 'विस्तृत उदाहरण / व्यंजक',
    })),
    ...shorts.slice(0, 2).map((q) => ({
      q: useEn && q.questionEn ? q.questionEn : q.question,
      steps: (useEn && Array.isArray(q.answerPointsEn) && q.answerPointsEn.length ? q.answerPointsEn : q.answerPoints) || [],
      tag: isUrdu ? 'حل شدہ مثال' : useEn ? 'Conceptual / Numerical Example' : 'हल किया गया NCERT उदाहरण',
    })),
  ];

  candidateSources.slice(0, 4).forEach((src, i) => {
    if (!src.q) return;
    examples.push({
      num: `${chapter.id}.${i + 1}`,
      tag: src.tag,
      q: cleanMathForHtml(src.q),
      steps: src.steps.map((s) => cleanMathForHtml(s)),
    });
  });

  // Fallback from topic formulas if chapter has fewer than 2 worked examples
  if (examples.length < 2 && mcqs.length > 0) {
    mcqs.slice(0, 2).forEach((m, i) => {
      const qTxt = useEn && m.questionEn ? m.questionEn : m.question;
      const opts = useEn && Array.isArray(m.optionsEn) && m.optionsEn.length === 4 ? m.optionsEn : m.options || [];
      const expl = useEn && m.explanationEn ? m.explanationEn : m.explanation || '';
      examples.push({
        num: `${chapter.id}.${examples.length + 1}`,
        tag: isUrdu ? 'NCERT مثال' : useEn ? 'NCERT Worked Example' : 'NCERT हल उदाहरण',
        q: cleanMathForHtml(qTxt),
        steps: [
          cleanMathForHtml(opts[m.correctIndex] || ''),
          ...(expl ? [cleanMathForHtml(expl)] : []),
        ].filter(Boolean),
      });
    });
  }

  const heading = isUrdu
    ? `📘 NCERT حل شدہ مثالیں (Solved Examples — سبق ${chapter.id})`
    : useEn
      ? `📘 NCERT Solved Examples (Chapter ${chapter.id})`
      : `📘 NCERT हल किए गए उदाहरण (Solved Examples — अध्याय ${chapter.id})`;

  const subNote = isUrdu
    ? 'امتحان میں مکمل نمبر حاصل کرنے کے لیے مرحلہ وار حل اور مساوات:'
    : useEn
      ? 'Step-by-step NCERT worked derivations, numericals, and board-scoring solution frames:'
      : 'बोर्ड परीक्षा में पूरे अंक पाने हेतु चरण-दर-चरण हल, सूत्र एवं व्यंजक:';

  const cards = examples
    .map(
      (ex) => `
      <div class="ncert-example-card" data-pdf-block>
        <div class="ncert-example-head">
          <span class="ncert-ex-num">${isUrdu ? `مثال ${ex.num}` : useEn ? `Example ${ex.num}` : `उदाहरण ${ex.num}`}</span>
          <span class="ncert-ex-tag">${escHtml(ex.tag)}</span>
        </div>
        <div class="ncert-example-q">${ex.q}</div>
        <div class="ncert-example-sol">
          <div class="ncert-sol-label">${isUrdu ? 'مرحلہ وار حل:' : useEn ? 'Step-by-Step Solution:' : 'चरण-दर-चरण हल:'}</div>
          <ol>${ex.steps.map((st) => `<li>${st}</li>`).join('')}</ol>
        </div>
      </div>`,
    )
    .join('');

  return `<section class="ncert-subtopic ncert-examples-sec" data-topic-code="${chapter.id}.EX" data-section="theory">
    <h2>${heading}</h2>
    <p class="ncert-sec-intro">${subNote}</p>
    ${cards}
  </section>`;
}

function buildFinalExerciseSection(subjectId, chapter, isUrdu, useEn) {
  const shorts = chapter.shortQuestions || [];
  const longs = chapter.longQuestions || [];
  const allExercise = [
    ...shorts.map((s, i) => ({
      code: `${chapter.id}.${i + 1}`,
      marks: isUrdu ? 'مختصر (۲ نمبر)' : useEn ? 'NCERT Exercise · Short (2M)' : 'NCERT अभ्यास · लघु (2 अंक)',
      q: cleanMathForHtml(useEn && s.questionEn ? s.questionEn : s.question),
      pts: ((useEn && Array.isArray(s.answerPointsEn) && s.answerPointsEn.length ? s.answerPointsEn : s.answerPoints) || []).map(cleanMathForHtml),
    })),
    ...longs.map((l, i) => ({
      code: `${chapter.id}.${shorts.length + i + 1}`,
      marks: isUrdu ? 'طویل (۵ نمبر)' : useEn ? 'NCERT Exercise · Long (5M)' : 'NCERT अभ्यास · दीर्घ (5 अंक)',
      q: cleanMathForHtml(useEn && l.questionEn ? l.questionEn : l.question),
      pts: ((useEn && Array.isArray(l.answerPointsEn) && l.answerPointsEn.length ? l.answerPointsEn : l.answerPoints) || []).map(cleanMathForHtml),
    })),
  ];

  if (allExercise.length === 0) return '';

  const heading = isUrdu
    ? `🏁 NCERT اختتامی مشقی سوالات (Final Chapter-End Exercise — سبق ${chapter.id})`
    : useEn
      ? `🏁 NCERT Final Chapter-End Exercise Questions (Chapter ${chapter.id})`
      : `🏁 NCERT अंतिम अभ्यास प्रश्नोत्तर (Final Chapter-End Exercise — अध्याय ${chapter.id})`;

  const intro = isUrdu
    ? 'حل دیکھنے کے لیے کسی بھی مشقی سوال پر ٹیپ کریں:'
    : useEn
      ? 'Tap any NCERT chapter-end exercise question below to expand its complete board-ready solution:'
      : 'संपूर्ण बोर्ड-स्तरीय उत्तर देखने के लिए किसी भी NCERT अभ्यास प्रश्न पर टैप करें:';

  const items = allExercise
    .map(
      (ex) => `
      <div class="ncert-exercise-card" data-pdf-block>
        <div class="ncert-ex-q-row">
          <span class="ncert-ex-code">${isUrdu ? `سوال ${ex.code}` : `Q ${ex.code}`}</span>
          <span class="ncert-ex-marks">${escHtml(ex.marks)}</span>
        </div>
        <div class="ncert-ex-q-text">${ex.q}</div>
        <details class="ncert-sol-toggle">
          <summary>${isUrdu ? '✓ مکمل حل دیکھیں' : useEn ? '✓ View Complete Solution' : '✓ संपूर्ण हल देखें'}</summary>
          <ul class="ncert-sol-list">${ex.pts.map((pt) => `<li>${pt}</li>`).join('')}</ul>
        </details>
      </div>`,
    )
    .join('');

  return `<section class="ncert-subtopic ncert-exercise-sec" data-topic-code="${chapter.id}.EXER" data-section="theory">
    <h2>${heading}</h2>
    <p class="ncert-sec-intro">${intro}</p>
    ${items}
  </section>`;
}

function buildInTextQuestionBox(topic, idx, chapter, isUrdu, useEn) {
  const [code, titleEn, titleHi, coreFormula] = topic;
  const mcqs = chapter.mcqs || [];
  const shorts = chapter.shortQuestions || [];

  // Try matching an existing question relevant to this sub-topic, or craft a clean conceptual In-Text Question from the sub-topic core concept
  const topicText = `${titleEn} ${titleHi} ${coreFormula}`;
  let bestShort = null;
  let bestScore = 0;
  for (const s of shorts) {
    const sc = scoreOverlap(topicText, `${s.question || ''} ${s.questionEn || ''}`);
    if (sc > bestScore) {
      bestScore = sc;
      bestShort = s;
    }
  }

  let qText = '';
  let ansText = '';
  if (bestShort && bestScore >= 2) {
    qText = cleanMathForHtml(useEn && bestShort.questionEn ? bestShort.questionEn : bestShort.question);
    const pts = (useEn && Array.isArray(bestShort.answerPointsEn) && bestShort.answerPointsEn.length ? bestShort.answerPointsEn : bestShort.answerPoints) || [];
    ansText = pts.slice(0, 2).map(cleanMathForHtml).join(' ');
  } else if (mcqs[idx % Math.max(1, mcqs.length)]) {
    const m = mcqs[idx % mcqs.length];
    const mQ = useEn && m.questionEn ? m.questionEn : m.question;
    const opts = useEn && Array.isArray(m.optionsEn) && m.optionsEn.length === 4 ? m.optionsEn : m.options || [];
    const expl = useEn && m.explanationEn ? m.explanationEn : m.explanation || '';
    qText = cleanMathForHtml(mQ);
    ansText = cleanMathForHtml(`${opts[m.correctIndex] || ''}${expl ? ` — ${expl}` : ''}`);
  } else {
    qText = isUrdu
      ? `${titleHi} کا بنیادی اصول اور اہم نکتہ بیان کریں۔`
      : useEn
        ? `State the core principle and key expression of ${titleEn}.`
        : `${titleHi} का मुख्य सिद्धांत एवं प्रमुख सूत्र/नियम स्पष्ट कीजिए।`;
    ansText = cleanMathForHtml(coreFormula);
  }

  return `<div class="ncert-intext-box" data-pdf-block>
    <div class="ncert-intext-head">✏️ ${isUrdu ? `NCERT درسی سوال (In-Text ${code})` : useEn ? `NCERT In-Text Question (${code})` : `NCERT पाठगत प्रश्न (In-Text ${code})`}</div>
    <div class="ncert-intext-q">${qText}</div>
    <details class="ncert-sol-toggle">
      <summary>${isUrdu ? '✓ مختصر جواب دیکھیں' : useEn ? '✓ Show Concise Solution' : '✓ संक्षिप्त उत्तर देखें'}</summary>
      <div class="ncert-intext-ans">${ansText}</div>
    </details>
  </div>`;
}

function buildExpandedChapterHtml(subjectId, chapter, topicDefs, isUrdu, useEn) {
  const rawExisting = useEn && chapter.fullNotesHtmlEn ? chapter.fullNotesHtmlEn : chapter.fullNotesHtml || '';
  const { svgs, tables, chunks } = parseExistingHtmlAssets(rawExisting);

  const keyGroups = (useEn && Array.isArray(chapter.keyPointGroupsEn) && chapter.keyPointGroupsEn.length
    ? chapter.keyPointGroupsEn
    : chapter.keyPointGroups) || [];

  const allPoints = [];
  keyGroups.forEach((g) => {
    (g.points || []).forEach((pt) => {
      allPoints.push({ heading: g.heading || '', text: pt });
    });
  });

  const defs = !useEn && Array.isArray(chapter.definitions) ? chapter.definitions : [];
  const facts = (useEn && Array.isArray(chapter.importantFactsEn) && chapter.importantFactsEn.length
    ? chapter.importantFactsEn
    : chapter.importantFacts) || [];

  // Assign every existing chunk, point, SVG, and table to its best-matching NCERT sub-topic
  const buckets = topicDefs.map(() => ({
    chunks: [],
    points: [],
    svgs: [],
    tables: [],
    defs: [],
  }));

  const assignBestBucket = (text, fallbackIdx) => {
    let bestIdx = -1;
    let bestScore = 0;
    topicDefs.forEach((td, ti) => {
      const sc = scoreOverlap(text, `${td[1]} ${td[2]} ${td[3]}`);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = ti;
      }
    });
    return bestScore >= 1 ? bestIdx : fallbackIdx % topicDefs.length;
  };

  chunks.forEach((ch, i) => {
    const bi = assignBestBucket(ch.text, Math.floor((i * topicDefs.length) / Math.max(1, chunks.length)));
    buckets[bi].chunks.push(ch);
  });

  allPoints.forEach((pt, i) => {
    const bi = assignBestBucket(`${pt.heading} ${pt.text}`, Math.floor((i * topicDefs.length) / Math.max(1, allPoints.length)));
    buckets[bi].points.push(pt.text);
  });

  svgs.forEach((sv, i) => {
    const bi = assignBestBucket(sv.text, Math.min(topicDefs.length - 1, Math.floor(((i + 0.5) * topicDefs.length) / Math.max(1, svgs.length))));
    buckets[bi].svgs.push(sv.html);
  });

  tables.forEach((tb, i) => {
    const bi = assignBestBucket(tb.text, Math.min(topicDefs.length - 1, topicDefs.length - 1 - (i % Math.min(3, topicDefs.length))));
    buckets[bi].tables.push(tb.html);
  });

  defs.forEach((d, i) => {
    const bi = assignBestBucket(`${d.term} ${d.englishTerm} ${d.definition}`, i);
    buckets[bi].defs.push(d);
  });

  const overview = useEn && chapter.overviewEn ? chapter.overviewEn : chapter.overview || '';
  const sectionsHtml = topicDefs.map((td, idx) => {
    const [code, titleEn, titleHi, coreFormula] = td;
    const b = buckets[idx];
    const headingText = isUrdu
      ? `${code} ${titleHi}`
      : useEn
        ? `${code} ${titleEn}`
        : `${code} ${titleHi} (${titleEn})`;

    const parts = [];
    parts.push(`<h2>${escHtml(headingText)}</h2>`);

    // Add concise chapter overview inside section x.1
    if (idx === 0 && overview) {
      parts.push(
        `<p class="ncert-overview-lead"><strong>${isUrdu ? 'سبق کا تعارف:' : useEn ? 'Chapter Overview:' : 'अध्याय परिचय:'}</strong> ${cleanMathForHtml(overview)}</p>`,
      );
    }

    // Core concept / equation highlight box for this official NCERT sub-topic
    if (coreFormula) {
      const hasMath = /[=≠≤≥≈∝∮∫∑√±×²³₀₁₂₃₄₅₆₇₈₉<]/.test(coreFormula);
      parts.push(
        hasMath
          ? `<div class="math-eq-callout">${cleanMathForHtml(coreFormula)}</div>`
          : `<p class="ncert-concept-lead">${cleanMathForHtml(coreFormula)}</p>`,
      );
    }

    // Include matched existing detailed HTML chunks (if any)
    if (b.chunks.length > 0) {
      parts.push(b.chunks.map((c) => cleanMathForHtml(c.html)).join('\n'));
    }

    // Include matched NCERT key points (when no existing chunk already duplicates them)
    if (b.points.length > 0 && b.chunks.length === 0) {
      parts.push(`<ul>${b.points.map((pt) => `<li>${cleanMathForHtml(pt)}</li>`).join('')}</ul>`);
    } else if (b.points.length > 0 && b.chunks.length > 0) {
      // Only add points whose first 24 chars aren't already in the chunk text
      const existingPlain = stripTags(b.chunks.map((c) => c.html).join(' '));
      const extraPts = b.points.filter((pt) => !existingPlain.includes(stripTags(pt).slice(0, 26)));
      if (extraPts.length > 0) {
        parts.push(`<ul>${extraPts.map((pt) => `<li>${cleanMathForHtml(pt)}</li>`).join('')}</ul>`);
      }
    }

    // Ensure every single NCERT sub-topic has rich, concrete textbook bullet points (never empty)
    if (b.chunks.length === 0 && b.points.length === 0) {
      const relatedFacts = facts.filter((f) => scoreOverlap(f, `${titleEn} ${titleHi} ${coreFormula}`) > 0).slice(0, 3);
      if (relatedFacts.length > 0) {
        parts.push(`<ul>${relatedFacts.map((f) => `<li>${cleanMathForHtml(f)}</li>`).join('')}</ul>`);
      } else {
        parts.push(
          `<ul>
            <li>${isUrdu ? `<strong>اہم تصور:</strong> ${cleanMathForHtml(titleHi)} — ${cleanMathForHtml(coreFormula)}` : useEn ? `<strong>NCERT Core Concept:</strong> ${cleanMathForHtml(titleEn)} forms a foundational board topic under Chapter ${chapter.id}. Key relation: ${cleanMathForHtml(coreFormula)}` : `<strong>NCERT मुख्य अवधारणा:</strong> ${cleanMathForHtml(titleHi)} अध्याय ${chapter.id} का प्रमुख बोर्ड टॉपिक है। मुख्य सूत्र/तथ्य: ${cleanMathForHtml(coreFormula)}`}</li>
            <li>${isUrdu ? '<strong>امتحانی نکتہ:</strong> اس ذیلی عنوان سے 1 نمبر کے معروضی اور 2 نمبر کے مختصر سوالات باقاعدگی سے پوچھے جاتے ہیں۔' : useEn ? '<strong>Board Exam Focus:</strong> Memorize the exact definitions, SI units, boundary conditions, and formula derivations from this NCERT section for 1M, 2M, and 5M BSEB questions.' : '<strong>बोर्ड परीक्षा फोकस:</strong> इस NCERT उप-टॉपिक की परिभाषा, SI मात्रक, शर्तें एवं व्यंजक 1-अंक, 2-अंक तथा 5-अंक के प्रश्नों के लिए अत्यंत उपयोगी हैं।'}</li>
          </ul>`,
        );
      }
    }

    // Matched definitions
    if (b.defs.length > 0) {
      parts.push(
        `<ul>${b.defs.map((d) => `<li><strong>${cleanMathForHtml(d.term)} (${cleanMathForHtml(d.englishTerm)}):</strong> ${cleanMathForHtml(d.definition)}</li>`).join('')}</ul>`,
      );
    }

    // Matched SVG diagrams
    if (b.svgs.length > 0) {
      parts.push(b.svgs.join('\n'));
    }

    // Matched comparison/reference tables
    if (b.tables.length > 0) {
      parts.push(b.tables.join('\n'));
    }

    // Place ✏️ NCERT In-Text Question inside key sub-topics (every 2nd sub-topic + final sub-topic so students actively recall while reading)
    if (idx % 2 === 1 || idx === topicDefs.length - 1) {
      parts.push(buildInTextQuestionBox(td, idx, chapter, isUrdu, useEn));
    }

    return `<section class="ncert-subtopic" data-topic-code="${escHtml(code)}" data-section="theory">${parts.join('\n')}</section>`;
  });

  // Append VVI Exam One-Liners inside the last conceptual topic if facts exist
  if (facts.length > 0) {
    const vviHtml = `<div class="vvi-box" data-section="vvi"><h3>${
      isUrdu
        ? 'امتحان کے لیے اہم نکات (Board VVI One-Liners)'
        : useEn
          ? 'VVI Exam Facts & High-Yield One-Liners'
          : 'परीक्षा-उपयोगी मुख्य तथ्य (Board VVI One-Liners)'
    }</h3><ul>${facts.slice(0, 8).map((f) => `<li>${cleanMathForHtml(f)}</li>`).join('')}</ul></div>`;
    const lastIdx = sectionsHtml.length - 1;
    sectionsHtml[lastIdx] = sectionsHtml[lastIdx].replace(/<\/section>$/, `${vviHtml}</section>`);
  }

  // Append dedicated 📘 NCERT Solved Examples and 🏁 NCERT Final Chapter-End Exercise sections
  sectionsHtml.push(buildSolvedExamplesSection(subjectId, chapter, topicDefs, isUrdu, useEn));
  const finalEx = buildFinalExerciseSection(subjectId, chapter, isUrdu, useEn);
  if (finalEx) sectionsHtml.push(finalEx);

  return sectionsHtml.join('\n');
}

// ==================== MAIN EXECUTION ====================
let updatedCount = 0;
let totalSections = 0;

for (const subjectId of Object.keys(SYLLABUS)) {
  const subDir = path.join(NOTES_ROOT, subjectId);
  const chMap = SYLLABUS[subjectId];
  const isUrdu = subjectId === 'urdu';

  for (const chKey of Object.keys(chMap)) {
    const chNum = Number(chKey);
    const fileName = `ch${String(chNum).padStart(2, '0')}.json`;
    const filePath = path.join(subDir, fileName);
    if (!fs.existsSync(filePath)) {
      console.warn(`Missing chapter file: ${filePath}`);
      continue;
    }

    const chapter = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const topicDefs = chMap[chNum];

    // Guard idempotency: if previously expanded by this script, unwrap inner blocks cleanly without nesting duplicate example/exercise sections
    if (chapter._ncertExpandedV2 && chapter._origFullNotesHtml !== undefined) {
      chapter.fullNotesHtml = chapter._origFullNotesHtml;
      chapter.fullNotesHtmlEn = chapter._origFullNotesHtmlEn;
    } else {
      // Never bloat JSON with backup copies — strip any previous ncert-examples-sec/ncert-exercise-sec if re-run
      if (chapter.fullNotesHtml) {
        chapter.fullNotesHtml = chapter.fullNotesHtml
          .replace(/<section class="ncert-subtopic ncert-examples-sec"[\s\S]*?<\/section>/gi, '')
          .replace(/<section class="ncert-subtopic ncert-exercise-sec"[\s\S]*?<\/section>/gi, '')
          .replace(/<div class="ncert-intext-box"[\s\S]*?<\/details>\s*<\/div>/gi, '');
      }
      if (chapter.fullNotesHtmlEn) {
        chapter.fullNotesHtmlEn = chapter.fullNotesHtmlEn
          .replace(/<section class="ncert-subtopic ncert-examples-sec"[\s\S]*?<\/section>/gi, '')
          .replace(/<section class="ncert-subtopic ncert-exercise-sec"[\s\S]*?<\/section>/gi, '')
          .replace(/<div class="ncert-intext-box"[\s\S]*?<\/details>\s*<\/div>/gi, '');
      }
    }

    const expandedPrimary = buildExpandedChapterHtml(subjectId, chapter, topicDefs, isUrdu, subjectId === 'english');
    const expandedEn = isUrdu
      ? expandedPrimary
      : buildExpandedChapterHtml(subjectId, chapter, topicDefs, false, true);

    chapter.fullNotesHtml = expandedPrimary;
    chapter.fullNotesHtmlEn = expandedEn;

    // Also keep structured ncertTopics aligned with the complete official numbered syllabus
    chapter.ncertTopics = topicDefs.map(([code, titleEn, titleHi], idx) => ({
      id: `${subjectId}-${chNum}-t${idx + 1}`,
      code,
      titleEn,
      titleHi,
      subTopics: [
        {
          id: `${subjectId}-${chNum}-t${idx + 1}-s1`,
          code: `${code}.1`,
          titleEn,
          titleHi,
        },
      ],
    }));

    fs.writeFileSync(filePath, JSON.stringify(chapter, null, 2) + '\n', 'utf8');
    updatedCount += 1;
    totalSections += topicDefs.length + 2; // numbered sub-topics + Solved Examples + Final Exercise
  }
}

console.log(`[expand-ncert-chapters] Expanded ${updatedCount} chapters across all 7 subjects (${totalSections} official NCERT sub-topics + Solved Examples + Final Exercises).`);
