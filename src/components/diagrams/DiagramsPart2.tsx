import React from 'react';

interface DiagramProps {
  chapterId: number;
  activeLabelId: string | null;
}

const hi = (active: boolean) =>
  active ? { strokeWidth: 2.6, filter: 'drop-shadow(0 0 3px rgba(15,118,110,0.35))' } : {};

export const DiagramsPart2: React.FC<DiagramProps> = ({ chapterId, activeLabelId }) => {
  switch (chapterId) {
    case 9:
      // Ch 9: Plant Tissue Culture (Micropropagation) & Somatic Hybridisation
      return (
        <svg viewBox="0 0 720 280" className="bio-svg w-full h-auto" role="img" aria-label="पादप ऊतक संवर्धन एवं कायिक संकरण">
          <rect x="0" y="0" width="720" height="280" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">पादप ऊतक संवर्धन (सूक्ष्मप्रवर्धन) एवं कायिक संकरण</text>

          {/* Step 1: Explant */}
          <g style={hi(activeLabelId === 'explant')}>
            <rect x="20" y="48" width="136" height="114" rx="6" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.5" />
            <text x="88" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F766E">1. कर्तोतक (Explant)</text>
            <path d="M88,128 L88,90 M88,108 C72,100 68,86 84,94 M88,104 C104,96 108,82 92,90" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <circle cx="88" cy="86" r="5" fill="#B45309" />
            <text x="88" y="148" textAnchor="middle" fontSize="10" fill="#334155">विभज्योतक / पत्ती खंड</text>
          </g>

          <line x1="160" y1="104" x2="188" y2="104" stroke="#64748B" strokeWidth="1.8" />
          <polygon points="186,99 196,104 186,109" fill="#64748B" />

          {/* Step 2: Callus in Nutrient Medium */}
          <g style={hi(activeLabelId === 'callus')}>
            <rect x="200" y="48" width="146" height="114" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
            <text x="273" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">2. कैलस निर्माण</text>
            {/* Conical flask */}
            <path d="M262,80 L262,96 L246,128 L300,128 L284,96 L284,80 Z" fill="#FFFFFF" stroke="#334155" strokeWidth="1.5" />
            <rect x="252" y="114" width="42" height="12" fill="#CCFBF1" />
            <circle cx="270" cy="112" r="5" fill="#16A34A" />
            <circle cx="277" cy="110" r="5" fill="#15803D" />
            <circle cx="273" cy="105" r="4.5" fill="#22C55E" />
            <text x="273" y="148" textAnchor="middle" fontSize="10" fill="#334155">ऑक्सिन + साइटोकाइनिन माध्यम</text>
          </g>

          <line x1="350" y1="104" x2="378" y2="104" stroke="#64748B" strokeWidth="1.8" />
          <polygon points="376,99 386,104 376,109" fill="#64748B" />

          {/* Step 3: Plantlets (Somaclones) */}
          <g style={hi(activeLabelId === 'plantlet')}>
            <rect x="390" y="48" width="146" height="114" rx="6" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.5" />
            <text x="463" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A5F">3. अंगजनन (नवपादप)</text>
            <path d="M463,124 L463,86 M463,104 C446,96 446,84 460,94 M463,100 C480,92 480,80 466,90" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <path d="M463,124 L455,134 M463,124 L463,136 M463,124 L471,134" stroke="#B45309" strokeWidth="1.5" />
            <text x="463" y="150" textAnchor="middle" fontSize="10" fill="#334155">हजारों सोमाक्लोन पादप</text>
          </g>

          <line x1="540" y1="104" x2="564" y2="104" stroke="#64748B" strokeWidth="1.8" />
          <polygon points="562,99 572,104 562,109" fill="#64748B" />

          {/* Step 4: Field */}
          <rect x="576" y="48" width="124" height="114" rx="6" fill="#F8FAF9" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="638" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">4. मृदा रोपण</text>
          <rect x="616" y="114" width="44" height="22" rx="3" fill="#B45309" />
          <path d="M638,114 L638,86 M638,98 C625,92 625,84 636,92 M638,96 C651,90 651,82 640,90" fill="none" stroke="#15803D" strokeWidth="2.4" />
          <text x="638" y="150" textAnchor="middle" fontSize="10" fill="#334155">विषाणु-मुक्त फसल</text>

          {/* Bottom Strip: Somatic Hybridisation */}
          <g style={hi(activeLabelId === 'somatic')}>
            <rect x="20" y="182" width="680" height="82" rx="6" fill="#F8FAF9" stroke="#CBD5E1" strokeWidth="1.4" />
            <text x="360" y="203" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A5F">कायिक संकरण (Somatic Hybridisation — प्रोटोप्लास्ट संलयन)</text>
            <circle cx="136" cy="236" r="18" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
            <text x="136" y="240" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">आलू</text>
            <text x="180" y="241" fontSize="16" fontWeight="700" fill="#334155">+</text>
            <circle cx="226" cy="236" r="18" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.6" />
            <text x="226" y="240" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#BE123C">टमाटर</text>
            <line x1="256" y1="236" x2="366" y2="236" stroke="#334155" strokeWidth="1.6" />
            <polygon points="364,231 374,236 364,241" fill="#334155" />
            <text x="312" y="229" textAnchor="middle" fontSize="9.5" fill="#475569">भित्ति पाचन + संलयन</text>
            <rect x="382" y="216" width="290" height="38" rx="6" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.6" />
            <text x="527" y="233" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F766E">कायिक संकर: पोमैटो (Pomato)</text>
            <text x="527" y="248" textAnchor="middle" fontSize="9.5" fill="#334155">दोनों जातियों के संयुक्त गुणधर्म वाला संकर पादप</text>
          </g>
        </svg>
      );

    case 10:
      // Ch 10: Typical Biogas Plant
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="बायोगैस संयंत्र की संरचना">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">प्रारूपी बायोगैस संयंत्र (Biogas Plant — IARI एवं KVIC)</text>

          {/* Ground level line */}
          <line x1="24" y1="138" x2="696" y2="138" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="64" y="132" fontSize="10" fill="#64748B">भूमि तल</text>

          {/* Slurry Inlet Tank */}
          <g style={hi(activeLabelId === 'slurry')}>
            <rect x="92" y="96" width="90" height="42" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
            <text x="137" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400E">गोबर + जल</text>
            <text x="137" y="129" textAnchor="middle" fontSize="9.5" fill="#92400E">(कर्दम टैंक)</text>
            {/* Inlet pipe */}
            <path d="M137,138 L137,204 L244,204" fill="none" stroke="#64748B" strokeWidth="10" />
            <path d="M137,138 L137,204 L244,204" fill="none" stroke="#FEF3C7" strokeWidth="6" />
          </g>

          {/* Digester Tank */}
          <g style={hi(activeLabelId === 'digester')}>
            <rect x="244" y="138" width="220" height="128" fill="#E2E8F0" stroke="#334155" strokeWidth="2.4" />
            <rect x="252" y="156" width="204" height="102" fill="#CBD5E1" />
            <text x="354" y="200" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">पाचक टैंक (Digester)</text>
            <text x="354" y="218" textAnchor="middle" fontSize="10.5" fill="#334155">अवायवीय किण्वन (मीथेनोजेन जीवाणु)</text>
            <text x="354" y="236" textAnchor="middle" fontSize="10" fill="#475569">गहराई: 10–15 फीट (कंक्रीट)</text>
          </g>

          {/* Floating Gas Holder */}
          <g style={hi(activeLabelId === 'gasholder')}>
            <rect x="264" y="68" width="180" height="86" rx="4" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.2" />
            <text x="354" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F766E">प्लवमान गैस धारक</text>
            <text x="354" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">CH₄ + CO₂ + H₂</text>
            <text x="354" y="136" textAnchor="middle" fontSize="9.5" fill="#0F766E">(मीथेन 50–70%)</text>
            {/* Gas Outlet Pipe */}
            <path d="M354,68 L354,46 L486,46" fill="none" stroke="#0F766E" strokeWidth="3.5" />
            <rect x="404" y="38" width="16" height="16" fill="#0F766E" />
            <text x="540" y="50" fontSize="11" fontWeight="700" fill="#0F766E">गैस निर्गम (रसोई/प्रकाश)</text>
          </g>

          {/* Sludge Outlet Tank */}
          <g style={hi(activeLabelId === 'sludge')}>
            <path d="M464,204 L574,204 L574,138" fill="none" stroke="#64748B" strokeWidth="10" />
            <path d="M464,204 L574,204 L574,138" fill="none" stroke="#DCFCE7" strokeWidth="6" />
            <rect x="526" y="96" width="110" height="42" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.8" />
            <text x="581" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803D">व्ययित कर्दम</text>
            <text x="581" y="129" textAnchor="middle" fontSize="9.5" fill="#166534">(उत्तम जैविक खाद)</text>
          </g>
        </svg>
      );

    case 11:
      // Ch 11: pBR322 Cloning Vector & PCR 3 Steps
      return (
        <svg viewBox="0 0 720 295" className="bio-svg w-full h-auto" role="img" aria-label="pBR322 क्लोनिंग संवाहक एवं PCR चरण">
          <rect x="0" y="0" width="720" height="295" fill="#FFFFFF" />
          {/* Left: pBR322 Plasmid */}
          <text x="176" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(अ) ई. कोलाई क्लोनिंग संवाहक pBR322</text>

          {/* Outer circle */}
          <circle cx="176" cy="158" r="82" fill="none" stroke="#CBD5E1" strokeWidth="14" />

          {/* ampR arc */}
          <g style={hi(activeLabelId === 'markers')}>
            <path d="M104,118 A82,82 0 0 0 112,208" fill="none" stroke="#0F766E" strokeWidth="14" />
            <text x="72" y="164" textAnchor="end" fontSize="11" fontWeight="700" fill="#0F766E">ampᴿ</text>
            {/* tetR arc */}
            <path d="M242,110 A82,82 0 0 1 248,200" fill="none" stroke="#1E3A5F" strokeWidth="14" />
            <text x="278" y="158" fontSize="11" fontWeight="700" fill="#1E3A5F">tetᴿ</text>
          </g>

          {/* ori arc */}
          <g style={hi(activeLabelId === 'ori')}>
            <path d="M138,231 A82,82 0 0 0 198,237" fill="none" stroke="#B45309" strokeWidth="14" />
            <text x="166" y="264" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">ori (प्रतिकृति उत्पत्ति)</text>
          </g>

          {/* rop arc */}
          <path d="M214,230 A82,82 0 0 0 238,212" fill="none" stroke="#BE123C" strokeWidth="14" />
          <text x="252" y="236" fontSize="10.5" fontWeight="700" fill="#BE123C">rop</text>

          {/* Restriction Sites */}
          <g style={hi(activeLabelId === 'sites')}>
            <line x1="176" y1="68" x2="176" y2="50" stroke="#334155" strokeWidth="1.4" />
            <text x="176" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">EcoRI / ClaI / HindIII</text>
            <line x1="248" y1="112" x2="274" y2="96" stroke="#334155" strokeWidth="1.2" />
            <text x="278" y="98" fontSize="10" fontWeight="600" fill="#1E3A5F">BamHI</text>
            <line x1="258" y1="186" x2="282" y2="196" stroke="#334155" strokeWidth="1.2" />
            <text x="286" y="200" fontSize="10" fontWeight="600" fill="#1E3A5F">SalI</text>
            <line x1="100" y1="118" x2="74" y2="106" stroke="#334155" strokeWidth="1.2" />
            <text x="70" y="108" textAnchor="end" fontSize="10" fontWeight="600" fill="#0F766E">PstI / PvuI</text>
          </g>

          <text x="176" y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">pBR322</text>
          <text x="176" y="172" textAnchor="middle" fontSize="9.5" fill="#64748B">क्लोनिंग प्लाज्मिड</text>

          {/* Divider */}
          <line x1="350" y1="24" x2="350" y2="276" stroke="#E2E8F0" strokeDasharray="4 4" />

          {/* Right: PCR 3 Steps */}
          <g style={hi(activeLabelId === 'pcr')}>
            <text x="536" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(ब) PCR के तीन चरण (जीन प्रवर्धन)</text>

            {/* Step 1 */}
            <rect x="374" y="44" width="324" height="62" rx="6" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.4" />
            <text x="388" y="64" fontSize="11.5" fontWeight="700" fill="#BE123C">1. निष्क्रियकरण (Denaturation · 94°C)</text>
            <line x1="392" y1="82" x2="546" y2="82" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="392" y1="94" x2="546" y2="94" stroke="#1E3A5F" strokeWidth="2.4" />
            <text x="560" y="92" fontSize="10" fill="#334155">दोनों रज्जुक पृथक</text>

            {/* Arrow */}
            <path d="M536,108 L536,124" stroke="#64748B" strokeWidth="1.6" />

            {/* Step 2 */}
            <rect x="374" y="126" width="324" height="62" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
            <text x="388" y="146" fontSize="11.5" fontWeight="700" fill="#B45309">2. तापानुशीलन (Annealing · 55°C)</text>
            <line x1="392" y1="162" x2="546" y2="162" stroke="#BE123C" strokeWidth="2" />
            <rect x="392" y="166" width="34" height="5" fill="#0F766E" />
            <rect x="512" y="172" width="34" height="5" fill="#0F766E" />
            <line x1="392" y1="180" x2="546" y2="180" stroke="#1E3A5F" strokeWidth="2" />
            <text x="560" y="174" fontSize="10" fill="#334155">प्राइमर का जुड़ना</text>

            {/* Arrow */}
            <path d="M536,190 L536,206" stroke="#64748B" strokeWidth="1.6" />

            {/* Step 3 */}
            <rect x="374" y="208" width="324" height="68" rx="6" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.5" />
            <text x="388" y="228" fontSize="11.5" fontWeight="700" fill="#0F766E">3. प्रसार (Extension · 72°C · Taq पॉलीमरेज़)</text>
            <line x1="392" y1="242" x2="546" y2="242" stroke="#BE123C" strokeWidth="2" />
            <line x1="392" y1="248" x2="546" y2="248" stroke="#0F766E" strokeWidth="2" strokeDasharray="4 2" />
            <line x1="392" y1="258" x2="546" y2="258" stroke="#0F766E" strokeWidth="2" strokeDasharray="4 2" />
            <line x1="392" y1="264" x2="546" y2="264" stroke="#1E3A5F" strokeWidth="2" />
            <text x="558" y="256" fontSize="10" fontWeight="600" fill="#0F766E">30 चक्र → 1 बिलियन प्रतियाँ</text>
          </g>
        </svg>
      );

    case 12:
      // Ch 12: Maturation of Pro-insulin into Human Insulin
      return (
        <svg viewBox="0 0 720 275" className="bio-svg w-full h-auto" role="img" aria-label="प्राक्-इंसुलिन का परिपक्व इंसुलिन में रूपांतरण">
          <rect x="0" y="0" width="720" height="275" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">प्राक्-इंसुलिन (Pro-insulin) से परिपक्व मानव इंसुलिन का निर्माण</text>

          {/* Left: Pro-insulin */}
          <g style={hi(activeLabelId === 'proinsulin')}>
            <rect x="24" y="48" width="268" height="206" rx="8" fill="#F8FAF9" stroke="#CBD5E1" strokeWidth="1.4" />
            <text x="158" y="72" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F172A">1. प्राक्-इंसुलिन (निष्क्रिय रूप)</text>
            {/* A peptide */}
            <path d="M84,116 L220,116" stroke="#0F766E" strokeWidth="10" strokeLinecap="round" />
            <text x="152" y="104" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">A-पेप्टाइड (21 AA)</text>
            {/* B peptide */}
            <path d="M84,174 L220,174" stroke="#1E3A5F" strokeWidth="10" strokeLinecap="round" />
            <text x="152" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A5F">B-पेप्टाइड (30 AA)</text>
            {/* C peptide connecting loop */}
            <path d="M220,116 C268,116 268,174 220,174" fill="none" stroke="#B45309" strokeWidth="8" strokeDasharray="6 3" />
            <text x="252" y="149" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">C</text>
            {/* S-S bonds */}
            <line x1="118" y1="121" x2="118" y2="169" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="184" y1="121" x2="184" y2="169" stroke="#BE123C" strokeWidth="2.4" />
            <text x="118" y="149" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#BE123C">S-S</text>
            <text x="184" y="149" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#BE123C">S-S</text>
            <text x="158" y="232" textAnchor="middle" fontSize="10.5" fill="#475569">A + B + अतिरिक्त C-पेप्टाइड</text>
          </g>

          {/* Processing Arrow */}
          <line x1="302" y1="150" x2="386" y2="150" stroke="#0F766E" strokeWidth="2.4" />
          <polygon points="384,144 396,150 384,156" fill="#0F766E" />
          <text x="348" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">परिपक्वन</text>
          <text x="348" y="168" textAnchor="middle" fontSize="9.5" fill="#64748B">(C-पेप्टाइड पृथक)</text>

          {/* Right Top: Mature Active Insulin */}
          <g style={hi(activeLabelId === 'chains' || activeLabelId === 'ss_bonds')}>
            <rect x="404" y="48" width="292" height="128" rx="8" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.6" />
            <text x="550" y="70" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0F766E">2. परिपक्व सक्रिय इंसुलिन (ह्यूमूलिन)</text>
            <path d="M466,104 L634,104" stroke="#0F766E" strokeWidth="10" strokeLinecap="round" />
            <text x="550" y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">A-पेप्टाइड</text>
            <path d="M466,150 L634,150" stroke="#1E3A5F" strokeWidth="10" strokeLinecap="round" />
            <text x="550" y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A5F">B-पेप्टाइड</text>
            <line x1="506" y1="109" x2="506" y2="145" stroke="#BE123C" strokeWidth="2.6" />
            <line x1="594" y1="109" x2="594" y2="145" stroke="#BE123C" strokeWidth="2.6" />
            <text x="550" y="131" textAnchor="middle" fontSize="10" fontWeight="700" fill="#BE123C">डाइसल्फाइड सेतु (-S-S-)</text>
          </g>

          {/* Right Bottom: Free C-peptide */}
          <g style={hi(activeLabelId === 'c_peptide')}>
            <rect x="404" y="190" width="292" height="64" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
            <text x="550" y="212" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">+ मुक्त C-पेप्टाइड (निष्कासित)</text>
            <path d="M480,234 Q550,220 620,234" fill="none" stroke="#B45309" strokeWidth="6" strokeDasharray="6 3" />
            <text x="550" y="248" textAnchor="middle" fontSize="9.5" fill="#78350F">एली लिली (1983) ने ई. कोलाई में A व B को अलग-अलग बनाया</text>
          </g>
        </svg>
      );

    case 13:
      // Ch 13: Population Growth Curves (J vs S) & Age Pyramids
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="समष्टि वृद्धि वक्र एवं आयु पिरामिड">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          {/* Left: Growth Curve */}
          <text x="200" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(अ) समष्टि वृद्धि वक्र (J-आकार बनाम S-आकार)</text>
          {/* Axes */}
          <line x1="56" y1="242" x2="366" y2="242" stroke="#334155" strokeWidth="1.8" />
          <line x1="56" y1="242" x2="56" y2="46" stroke="#334155" strokeWidth="1.8" />
          <text x="210" y="264" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">समय (t)</text>
          <text x="26" y="144" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155" transform="rotate(-90 26 144)">समष्टि घनत्व (N)</text>

          {/* Carrying Capacity Line K */}
          <g style={hi(activeLabelId === 'carrying_k')}>
            <line x1="56" y1="96" x2="358" y2="96" stroke="#B45309" strokeWidth="1.6" strokeDasharray="6 4" />
            <text x="358" y="88" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#B45309">पोषण क्षमता (K)</text>
          </g>

          {/* J-shaped Exponential Curve */}
          <g style={hi(activeLabelId === 'exp_curve')}>
            <path d="M56,238 Q138,234 176,170 T216,54" fill="none" stroke="#BE123C" strokeWidth="2.8" />
            <text x="224" y="64" fontSize="10.5" fontWeight="700" fill="#BE123C">वक्र A (J-आकार)</text>
            <text x="224" y="78" fontSize="10" fill="#BE123C">dN/dt = rN</text>
          </g>

          {/* S-shaped Logistic Curve */}
          <g style={hi(activeLabelId === 'log_curve')}>
            <path d="M56,238 C144,238 176,178 230,126 C268,98 310,98 356,98" fill="none" stroke="#0F766E" strokeWidth="3" />
            <text x="234" y="156" fontSize="10.5" fontWeight="700" fill="#0F766E">वक्र B (S-आकार / संभार तंत्र)</text>
            <text x="234" y="172" fontSize="10" fill="#0F766E">dN/dt = rN[(K−N)/K]</text>
          </g>

          {/* Divider */}
          <line x1="392" y1="24" x2="392" y2="274" stroke="#E2E8F0" strokeDasharray="4 4" />

          {/* Right: 3 Age Pyramids */}
          <g style={hi(activeLabelId === 'pyramids')}>
            <text x="556" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(ब) मानव समष्टि के आयु पिरामिड</text>
            {/* Expanding */}
            <polygon points="452,70 434,108 470,108" fill="#FEF3C7" stroke="#B45309" />
            <polygon points="434,108 420,152 484,152 470,108" fill="#DBEAFE" stroke="#1E3A5F" />
            <polygon points="420,152 406,196 498,196 484,152" fill="#CCFBF1" stroke="#0F766E" />
            <text x="452" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">बढ़ती हुई</text>

            {/* Stable */}
            <polygon points="558,70 536,108 580,108" fill="#FEF3C7" stroke="#B45309" />
            <rect x="524" y="108" width="68" height="44" fill="#DBEAFE" stroke="#1E3A5F" />
            <rect x="522" y="152" width="72" height="44" fill="#CCFBF1" stroke="#0F766E" />
            <text x="558" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A5F">स्थायी</text>

            {/* Declining */}
            <polygon points="662,70 638,108 686,108" fill="#FEF3C7" stroke="#B45309" />
            <polygon points="638,108 628,152 696,152 686,108" fill="#DBEAFE" stroke="#1E3A5F" />
            <polygon points="628,152 642,196 682,196 696,152" fill="#CCFBF1" stroke="#0F766E" />
            <text x="662" y="216" textAnchor="middle" fontSize="11" fontWeight="700" fill="#BE123C">घटती हुई</text>

            {/* Legend */}
            <rect x="412" y="236" width="12" height="12" fill="#FEF3C7" stroke="#B45309" />
            <text x="428" y="246" fontSize="10" fill="#334155">जनन-पश्च</text>
            <rect x="502" y="236" width="12" height="12" fill="#DBEAFE" stroke="#1E3A5F" />
            <text x="518" y="246" fontSize="10" fill="#334155">जननक्षम</text>
            <rect x="594" y="236" width="12" height="12" fill="#CCFBF1" stroke="#0F766E" />
            <text x="610" y="246" fontSize="10" fill="#334155">जनन-पूर्व</text>
          </g>
        </svg>
      );

    case 14:
      // Ch 14: Ecological Pyramid of Energy (10% Law)
      return (
        <svg viewBox="0 0 720 285" className="bio-svg w-full h-auto" role="img" aria-label="ऊर्जा का पिरामिड एवं 10% नियम">
          <rect x="0" y="0" width="720" height="285" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">ऊर्जा का आदर्श पिरामिड (सदैव सीधा) एवं लिंडमान का 10% नियम</text>

          {/* T4: Tertiary Consumer */}
          <g style={hi(activeLabelId === 't4')}>
            <rect x="272" y="48" width="120" height="44" rx="4" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.6" />
            <text x="332" y="68" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#BE123C">तृतीयक उपभोक्ता (T₄)</text>
            <text x="332" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">10 J</text>
          </g>

          {/* T3: Secondary Consumer */}
          <g style={hi(activeLabelId === 't3')}>
            <rect x="222" y="98" width="220" height="44" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
            <text x="332" y="118" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">द्वितीयक उपभोक्ता — मांसाहारी (T₃)</text>
            <text x="332" y="134" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">100 J</text>
          </g>

          {/* T2: Primary Consumer */}
          <g style={hi(activeLabelId === 't2')}>
            <rect x="162" y="148" width="340" height="44" rx="4" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.6" />
            <text x="332" y="168" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A5F">प्राथमिक उपभोक्ता — शाकाहारी (T₂)</text>
            <text x="332" y="184" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">1,000 J</text>
          </g>

          {/* T1: Producers */}
          <g style={hi(activeLabelId === 't1')}>
            <rect x="92" y="198" width="480" height="46" rx="4" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.8" />
            <text x="332" y="218" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F766E">प्राथमिक उत्पादक — हरे पादप (T₁)</text>
            <text x="332" y="236" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">10,000 J (सौर ऊर्जा 10,00,000 J का ~1%)</text>
          </g>

          {/* Left side: 10% Transfer Arrows */}
          <text x="48" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">केवल 10%</text>
          <text x="48" y="144" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">ऊर्जा प्रवाह</text>
          <path d="M74,210 L74,74" stroke="#0F766E" strokeWidth="2.2" />
          <polygon points="69,76 74,64 79,76" fill="#0F766E" />

          {/* Right side: 90% Heat Loss */}
          <text x="646" y="110" textAnchor="middle" fontSize="11" fontWeight="700" fill="#BE123C">90% ऊर्जा हानि</text>
          <text x="646" y="126" textAnchor="middle" fontSize="10" fill="#475569">(श्वसन एवं ऊष्मा रूप में)</text>
          <path d="M510,168 L586,144" stroke="#BE123C" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M450,118 L586,118" stroke="#BE123C" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M402,68 L586,96" stroke="#BE123C" strokeWidth="1.5" strokeDasharray="4 3" />

          {/* Bottom Note */}
          <text x="360" y="268" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">सूर्य का प्रकाश (10,00,000 J) → उत्पादक (10,000 J) → शाकाहारी (1,000 J) → मांसाहारी (100 J) → शीर्ष उपभोक्ता (10 J)</text>
        </svg>
      );

    case 15:
      // Ch 15: Species-Area Relationship & Conservation Overview
      return (
        <svg viewBox="0 0 720 285" className="bio-svg w-full h-auto" role="img" aria-label="जाति-क्षेत्र संबंध एवं जैव विविधता संरक्षण">
          <rect x="0" y="0" width="720" height="285" fill="#FFFFFF" />
          {/* Left: Species-Area Graph */}
          <text x="200" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(अ) हम्बोल्ट का जाति-क्षेत्र संबंध ग्राफ</text>
          <line x1="58" y1="234" x2="366" y2="234" stroke="#334155" strokeWidth="1.8" />
          <line x1="58" y1="234" x2="58" y2="48" stroke="#334155" strokeWidth="1.8" />
          <text x="212" y="256" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">क्षेत्रफल (Area — A)</text>
          <text x="24" y="142" textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155" transform="rotate(-90 24 142)">जातीय समृद्धि (Species Richness — S)</text>

          {/* Rectangular Hyperbola */}
          <g style={hi(activeLabelId === 'curve')}>
            <path d="M58,234 C72,130 144,80 356,70" fill="none" stroke="#0F766E" strokeWidth="2.8" />
            <text x="246" y="64" fontSize="11.5" fontWeight="700" fill="#0F766E">S = CA^Z (अतिपरवलय)</text>
          </g>

          {/* Log-log Straight Line */}
          <g style={hi(activeLabelId === 'log_line' || activeLabelId === 'z_val')}>
            <line x1="58" y1="234" x2="346" y2="112" stroke="#1E3A5F" strokeWidth="2.4" strokeDasharray="6 3" />
            <text x="196" y="198" fontSize="11" fontWeight="700" fill="#1E3A5F">log S = log C + Z log A</text>
            <text x="196" y="214" fontSize="10" fill="#475569">Z = 0.1–0.2 (छोटा क्षेत्र); 0.6–1.2 (महाद्वीप)</text>
          </g>

          {/* Divider */}
          <line x1="392" y1="24" x2="392" y2="270" stroke="#E2E8F0" strokeDasharray="4 4" />

          {/* Right: Conservation Structure */}
          <g style={hi(activeLabelId === 'conservation')}>
            <text x="556" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(ब) जैव विविधता संरक्षण के दो स्तंभ</text>

            {/* In-situ */}
            <rect x="412" y="46" width="288" height="102" rx="6" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.6" />
            <text x="426" y="68" fontSize="12" fontWeight="700" fill="#0F766E">1. स्वस्थाने संरक्षण (In-situ — प्राकृतिक आवास)</text>
            <text x="426" y="88" fontSize="10.5" fill="#334155">• जैव विविधता हॉटस्पॉट (विश्व: 34 · भारत: 3)</text>
            <text x="426" y="106" fontSize="10.5" fill="#334155">• जीवमंडल आरक्षित क्षेत्र (14) व राष्ट्रीय उद्यान (90)</text>
            <text x="426" y="124" fontSize="10.5" fill="#334155">• वन्यजीव अभयारण्य (448) व पवित्र उपवन</text>
            <text x="426" y="140" fontSize="9.5" fill="#0F766E">भारत के हॉटस्पॉट: पश्चिमी घाट, हिमालय, इंडो-बर्मा</text>

            {/* Ex-situ */}
            <rect x="412" y="162" width="288" height="98" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
            <text x="426" y="184" fontSize="12" fontWeight="700" fill="#B45309">2. बाह्यस्थाने संरक्षण (Ex-situ — आवास से बाहर)</text>
            <text x="426" y="204" fontSize="10.5" fill="#334155">• चिड़ियाघर, वनस्पति उद्यान, वन्यजीव सफारी</text>
            <text x="426" y="222" fontSize="10.5" fill="#334155">• बीज बैंक, ऊतक संवर्धन व पात्रे निषेचन</text>
            <text x="426" y="240" fontSize="10.5" fontWeight="700" fill="#92400E">• निम्नताप परिरक्षण: −196°C (द्रव नाइट्रोजन)</text>
          </g>
        </svg>
      );

    case 16:
      // Ch 16: Electrostatic Precipitator & Greenhouse Gas Contribution
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="स्थिरवैद्युत अवक्षेपित्र एवं हरितगृह गैस योगदान">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          {/* Left: Electrostatic Precipitator */}
          <text x="206" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(अ) स्थिरवैद्युत अवक्षेपित्र (99% कण निष्कासन)</text>

          {/* Chamber Housing */}
          <path d="M26,118 L92,82 L316,82 L382,118 L382,172 L316,208 L92,208 L26,172 Z" fill="#F8FAF9" stroke="#334155" strokeWidth="1.8" />

          {/* Dirty air in */}
          <text x="58" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#BE123C">अशुद्ध</text>
          <text x="58" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#BE123C">वायु →</text>

          {/* Clean air out */}
          <text x="350" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F766E">→ स्वच्छ</text>
          <text x="350" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F766E">वायु</text>

          {/* Collection Plates */}
          <g style={hi(activeLabelId === 'plates')}>
            <line x1="112" y1="98" x2="296" y2="98" stroke="#0F766E" strokeWidth="4" />
            <line x1="112" y1="192" x2="296" y2="192" stroke="#0F766E" strokeWidth="4" />
            <text x="204" y="72" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">भू-संपर्कित संग्रहण प्लेटें (+)</text>
          </g>

          {/* Negatively charged wires & corona */}
          <g style={hi(activeLabelId === 'corona')}>
            {[138, 182, 226, 270].map((x) => (
              <g key={x}>
                <circle cx={x} cy="145" r="14" fill="#FEF3C7" opacity="0.85" />
                <circle cx={x} cy="145" r="4.5" fill="#B45309" />
                <text x={x} y="148" textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">−</text>
              </g>
            ))}
            <text x="204" y="232" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#B45309">ऋणावेशित तार (इलेक्ट्रॉन कोरोना)</text>
            <text x="204" y="248" textAnchor="middle" fontSize="9.5" fill="#475569">धूल कण ऋणावेशित होकर प्लेटों पर चिपक जाते हैं</text>
          </g>

          {/* Divider */}
          <line x1="404" y1="24" x2="404" y2="274" stroke="#E2E8F0" strokeDasharray="4 4" />

          {/* Right: Greenhouse Gas Contribution Pie/Bar Chart */}
          <text x="562" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(ब) हरितगृह गैसों का सापेक्ष योगदान</text>

          <g style={hi(activeLabelId === 'ghg_co2')}>
            <text x="424" y="76" fontSize="11.5" fontWeight="700" fill="#0F172A">CO₂ (कार्बन डाइऑक्साइड)</text>
            <rect x="424" y="84" width="222" height="24" rx="4" fill="#0F766E" />
            <text x="654" y="101" fontSize="12" fontWeight="700" fill="#0F766E">60%</text>

            <text x="424" y="132" fontSize="11.5" fontWeight="700" fill="#0F172A">CH₄ (मीथेन)</text>
            <rect x="424" y="140" width="74" height="24" rx="4" fill="#1E3A5F" />
            <text x="506" y="157" fontSize="12" fontWeight="700" fill="#1E3A5F">20%</text>
          </g>

          <g style={hi(activeLabelId === 'ghg_cfc')}>
            <text x="424" y="188" fontSize="11.5" fontWeight="700" fill="#0F172A">CFC (क्लोरोफ्लोरोकार्बन)</text>
            <rect x="424" y="196" width="52" height="24" rx="4" fill="#B45309" />
            <text x="484" y="213" fontSize="12" fontWeight="700" fill="#B45309">14%</text>

            <text x="424" y="244" fontSize="11.5" fontWeight="700" fill="#0F172A">N₂O (नाइट्रस ऑक्साइड)</text>
            <rect x="424" y="252" width="24" height="22" rx="4" fill="#BE123C" />
            <text x="456" y="268" fontSize="12" fontWeight="700" fill="#BE123C">6%</text>
          </g>
        </svg>
      );

    default:
      return null;
  }
};
