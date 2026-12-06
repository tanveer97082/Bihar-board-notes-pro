import React from 'react';

interface DiagramProps {
  chapterId: number;
  activeLabelId: string | null;
}

const hi = (active: boolean) =>
  active ? { strokeWidth: 2.6, filter: 'drop-shadow(0 0 3px rgba(15,118,110,0.35))' } : {};

export const DiagramsPart1: React.FC<DiagramProps> = ({ chapterId, activeLabelId }) => {
  switch (chapterId) {
    case 1:
      // Ch 1: NCERT 4 Asexual Structures: Amoeba Binary Fission, Yeast Budding, Bryophyllum Leaf Buds, Penicillium Conidia
      return (
        <svg viewBox="0 0 720 190" className="bio-svg w-full h-auto" role="img" aria-label="NCERT प्रमुख अलैंगिक संरचनाएँ">
          <rect x="0" y="0" width="720" height="190" fill="#FFFFFF" />

          {/* Panel 1: Amoeba Binary Fission */}
          <g style={hi(activeLabelId === 'fission')}>
            <text x="128" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1b5e20">1. अमीबा में द्विविखण्डन</text>
            <ellipse cx="44" cy="92" rx="24" ry="17" fill="#a5d6a7" stroke="#1b5e20" strokeWidth="2" />
            <circle cx="44" cy="92" r="5.5" fill="#1b5e20" />
            <text x="44" y="138" textAnchor="middle" fontSize="10.5" fill="#111">जनक अमीबा</text>

            <path d="M74,92 L96,92" stroke="#111" strokeWidth="1.6" />
            <polygon points="94,88 102,92 94,96" fill="#111" />

            <path d="M106,80 Q128,92 150,80 Q162,92 150,104 Q128,92 106,104 Z" fill="#a5d6a7" stroke="#1b5e20" strokeWidth="2" />
            <circle cx="119" cy="92" r="4.5" fill="#1b5e20" />
            <circle cx="139" cy="92" r="4.5" fill="#1b5e20" />
            <text x="128" y="138" textAnchor="middle" fontSize="10.5" fill="#111">केन्द्रक विभाजन</text>

            <path d="M164,92 L184,92" stroke="#111" strokeWidth="1.6" />
            <polygon points="182,88 190,92 182,96" fill="#111" />

            <circle cx="212" cy="76" r="13" fill="#a5d6a7" stroke="#1b5e20" strokeWidth="1.8" />
            <circle cx="212" cy="76" r="4" fill="#1b5e20" />
            <circle cx="212" cy="108" r="13" fill="#a5d6a7" stroke="#1b5e20" strokeWidth="1.8" />
            <circle cx="212" cy="108" r="4" fill="#1b5e20" />
            <text x="212" y="138" textAnchor="middle" fontSize="10.5" fill="#111">2 पुत्री कोशिका</text>
            <text x="128" y="166" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1b5e20">(समान क्लोन संतति)</text>
          </g>

          <line x1="258" y1="16" x2="258" y2="174" stroke="#cbd5e1" strokeDasharray="4 4" />

          {/* Panel 2: Yeast Budding */}
          <g style={hi(activeLabelId === 'budding')}>
            <text x="330" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#e65100">2. यीस्ट में मुकुलन</text>
            <ellipse cx="330" cy="108" rx="22" ry="26" fill="#ffe082" stroke="#e65100" strokeWidth="2" />
            <circle cx="330" cy="114" r="6" fill="#e65100" />
            <circle cx="330" cy="72" r="11" fill="#ffe082" stroke="#e65100" strokeWidth="1.8" />
            <circle cx="330" cy="72" r="3.5" fill="#e65100" />
            <circle cx="330" cy="52" r="7.5" fill="#ffe082" stroke="#e65100" strokeWidth="1.5" />
            <line x1="342" y1="72" x2="366" y2="66" stroke="#475569" strokeWidth="1" />
            <text x="369" y="69" fontSize="10" fill="#111">मुकुल</text>
            <text x="330" y="160" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e65100">यीस्ट में मुकुलन (Bud)</text>
          </g>

          <line x1="406" y1="16" x2="406" y2="174" stroke="#cbd5e1" strokeDasharray="4 4" />

          {/* Panel 3: Bryophyllum Leaf */}
          <g style={hi(activeLabelId === 'bryophyllum')}>
            <text x="488" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#2e7d32">3. पत्थरचट्टा पत्ती</text>
            <path d="M436,96 Q488,46 540,96 Q488,146 436,96 Z" fill="#81c784" stroke="#2e7d32" strokeWidth="2" />
            <line x1="436" y1="96" x2="540" y2="96" stroke="#1b5e20" strokeWidth="1.5" />
            <circle cx="464" cy="72" r="5" fill="#d32f2f" />
            <circle cx="512" cy="72" r="5" fill="#d32f2f" />
            <circle cx="464" cy="120" r="5" fill="#d32f2f" />
            <circle cx="512" cy="120" r="5" fill="#d32f2f" />
            <text x="488" y="160" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2e7d32">अपस्थानिक कलिकाएँ</text>
          </g>

          <line x1="566" y1="16" x2="566" y2="174" stroke="#cbd5e1" strokeDasharray="4 4" />

          {/* Panel 4: Penicillium Conidia */}
          <g style={hi(activeLabelId === 'conidia')}>
            <text x="642" y="24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0d47a1">4. पेनिसिलियम</text>
            <line x1="642" y1="138" x2="642" y2="94" stroke="#4e342e" strokeWidth="3" />
            <line x1="642" y1="94" x2="622" y2="76" stroke="#4e342e" strokeWidth="2.2" />
            <line x1="642" y1="94" x2="642" y2="76" stroke="#4e342e" strokeWidth="2.2" />
            <line x1="642" y1="94" x2="662" y2="76" stroke="#4e342e" strokeWidth="2.2" />
            {[622, 642, 662].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="66" r="5" fill="#90caf9" stroke="#0d47a1" strokeWidth="1.2" />
                <circle cx={cx} cy="54" r="5" fill="#90caf9" stroke="#0d47a1" strokeWidth="1.2" />
                <circle cx={cx} cy="42" r="5" fill="#90caf9" stroke="#0d47a1" strokeWidth="1.2" />
              </g>
            ))}
            <text x="642" y="160" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0d47a1">कोनिडिया (Conidia)</text>
          </g>
        </svg>
      );

    case 2:
      // Ch 2: Anatropous Ovule & Mature 7-celled, 8-nucleate Embryo Sac
      return (
        <svg viewBox="0 0 720 300" className="bio-svg w-full h-auto" role="img" aria-label="प्रतीप बीजांड एवं परिपक्व भ्रूणकोष">
          <rect x="0" y="0" width="720" height="300" fill="#FFFFFF" />
          {/* Left: Anatropous Ovule */}
          <text x="195" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(अ) प्रतीप बीजांड (Anatropous Ovule)</text>
          {/* Funicle & Hilum */}
          <path d="M126,264 L126,120 C126,64 166,46 210,46 C260,46 290,90 290,145 C290,200 264,234 224,244" fill="none" stroke="#0F766E" strokeWidth="2.4" />
          {/* Outer Integument */}
          <path d="M150,242 C142,205 144,120 156,88 C170,56 244,56 264,88 C280,118 282,198 250,242" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.8" />
          {/* Inner Integument */}
          <path d="M166,240 C158,200 160,126 172,98 C184,74 236,74 248,98 C260,126 260,198 234,240" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
          {/* Nucellus */}
          <ellipse cx="206" cy="158" rx="34" ry="58" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
          {/* Embryo sac inside */}
          <ellipse cx="206" cy="160" rx="18" ry="38" fill="#FFFFFF" stroke="#1E3A5F" strokeWidth="1.4" />
          {/* Antipodals inside ovule */}
          <circle cx="199" cy="132" r="3" fill="#1E3A5F" />
          <circle cx="206" cy="129" r="3" fill="#1E3A5F" />
          <circle cx="213" cy="132" r="3" fill="#1E3A5F" />
          {/* Polar nuclei */}
          <circle cx="203" cy="160" r="3.5" fill="#B45309" />
          <circle cx="209" cy="160" r="3.5" fill="#B45309" />
          {/* Egg apparatus */}
          <circle cx="206" cy="184" r="4" fill="#BE123C" />
          <circle cx="199" cy="189" r="3" fill="#0F766E" />
          <circle cx="213" cy="189" r="3" fill="#0F766E" />

          {/* Labels Left */}
          <g style={hi(activeLabelId === 'chalaza')}>
            <line x1="206" y1="54" x2="296" y2="54" stroke="#334155" strokeWidth="1" />
            <text x="301" y="58" fontSize="11" fontWeight="600" fill="#0F172A">निभाग (Chalaza)</text>
          </g>
          <line x1="268" y1="104" x2="296" y2="104" stroke="#334155" strokeWidth="1" />
          <text x="301" y="108" fontSize="10.5" fill="#334155">अध्यावरण (Integuments)</text>
          <line x1="238" y1="146" x2="296" y2="146" stroke="#334155" strokeWidth="1" />
          <text x="301" y="150" fontSize="10.5" fill="#334155">बीजांडकाय (Nucellus)</text>
          <line x1="224" y1="180" x2="296" y2="180" stroke="#334155" strokeWidth="1" />
          <text x="301" y="184" fontSize="10.5" fill="#334155">भ्रूणकोष (Embryo sac)</text>
          <g style={hi(activeLabelId === 'micropyle')}>
            <line x1="196" y1="244" x2="296" y2="244" stroke="#334155" strokeWidth="1" />
            <text x="301" y="248" fontSize="11" fontWeight="600" fill="#0F766E">बीजांडद्वार (Micropyle)</text>
          </g>
          <line x1="126" y1="215" x2="96" y2="215" stroke="#334155" strokeWidth="1" />
          <text x="90" y="219" textAnchor="end" fontSize="10.5" fill="#334155">बीजांडवृंत</text>
          <line x1="138" y1="172" x2="96" y2="172" stroke="#334155" strokeWidth="1" />
          <text x="90" y="176" textAnchor="end" fontSize="10.5" fill="#334155">नाभिका</text>

          {/* Divider */}
          <line x1="436" y1="26" x2="436" y2="280" stroke="#E2E8F0" strokeDasharray="4 4" />

          {/* Right: Mature Embryo Sac */}
          <text x="578" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">(ब) परिपक्व भ्रूणकोष (7-कोशिकीय, 8-केंद्रकीय)</text>
          <text x="530" y="48" textAnchor="middle" fontSize="10" fill="#64748B">निभागीय छोर</text>
          <ellipse cx="530" cy="162" rx="46" ry="96" fill="#F8FAFC" stroke="#1E3A5F" strokeWidth="2" />

          {/* 3 Antipodal cells */}
          <g style={hi(activeLabelId === 'antipodals')}>
            <ellipse cx="512" cy="96" rx="12" ry="16" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.4" />
            <circle cx="512" cy="96" r="3.5" fill="#1E3A5F" />
            <ellipse cx="530" cy="90" rx="12" ry="16" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.4" />
            <circle cx="530" cy="90" r="3.5" fill="#1E3A5F" />
            <ellipse cx="548" cy="96" rx="12" ry="16" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.4" />
            <circle cx="548" cy="96" r="3.5" fill="#1E3A5F" />
            <line x1="560" y1="94" x2="594" y2="94" stroke="#334155" strokeWidth="1" />
            <text x="598" y="98" fontSize="10.5" fontWeight="600" fill="#1E3A5F">प्रतिव्यासांत (3)</text>
          </g>

          {/* Central Cell & 2 Polar Nuclei */}
          <g style={hi(activeLabelId === 'polar')}>
            <circle cx="523" cy="158" r="7" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
            <circle cx="537" cy="158" r="7" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
            <line x1="546" y1="158" x2="594" y2="158" stroke="#334155" strokeWidth="1" />
            <text x="598" y="155" fontSize="10.5" fontWeight="600" fill="#B45309">केंद्रीय कोशिका</text>
            <text x="598" y="169" fontSize="9.5" fill="#475569">(2 ध्रुवीय केंद्रक)</text>
          </g>

          {/* Egg Apparatus */}
          <g style={hi(activeLabelId === 'egg')}>
            <ellipse cx="530" cy="212" rx="13" ry="16" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.5" />
            <circle cx="530" cy="210" r="4" fill="#BE123C" />
            <ellipse cx="510" cy="226" rx="11" ry="16" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.4" />
            <circle cx="510" cy="223" r="3.5" fill="#0F766E" />
            <ellipse cx="550" cy="226" rx="11" ry="16" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.4" />
            <circle cx="550" cy="223" r="3.5" fill="#0F766E" />
            {/* Filiform apparatus lines */}
            <path d="M506,238 L508,244 M510,238 L510,245 M514,238 L512,244" stroke="#0F766E" strokeWidth="1.2" />
            <path d="M546,238 L548,244 M550,238 L550,245 M554,238 L552,244" stroke="#0F766E" strokeWidth="1.2" />
            <line x1="544" y1="210" x2="594" y2="206" stroke="#334155" strokeWidth="1" />
            <text x="598" y="210" fontSize="10.5" fontWeight="600" fill="#BE123C">अंड कोशिका (1)</text>
            <line x1="561" y1="228" x2="594" y2="230" stroke="#334155" strokeWidth="1" />
            <text x="598" y="234" fontSize="10.5" fontWeight="600" fill="#0F766E">सहायक कोशिकाएँ (2)</text>
            <line x1="554" y1="244" x2="594" y2="254" stroke="#334155" strokeWidth="1" />
            <text x="598" y="257" fontSize="10" fill="#475569">तंतुरूप समुच्चय</text>
          </g>
          <text x="530" y="278" textAnchor="middle" fontSize="10" fill="#64748B">बीजांडद्वारी छोर</text>
        </svg>
      );

    case 3:
      // Ch 3: Human Sperm Structure
      return (
        <svg viewBox="0 0 720 270" className="bio-svg w-full h-auto" role="img" aria-label="मानव शुक्राणु की संरचना">
          <rect x="0" y="0" width="720" height="270" fill="#FFFFFF" />
          <text x="360" y="26" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">परिपक्व मानव शुक्राणु (Human Sperm) की संरचना</text>

          {/* Plasma membrane outline of sperm */}
          <path d="M88,136 C88,104 148,96 196,114 L232,118 L340,118 L340,129 L630,132 L630,140 L340,143 L340,154 L232,154 L196,158 C148,176 88,168 88,136 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="1.8" />

          {/* Acrosome */}
          <g style={hi(activeLabelId === 'acrosome')}>
            <path d="M90,136 C90,112 128,104 146,110 C134,122 134,150 146,162 C128,168 90,160 90,136 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
            <line x1="112" y1="110" x2="112" y2="66" stroke="#334155" strokeWidth="1" />
            <text x="112" y="56" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B45309">अग्रपिंडक (Acrosome)</text>
          </g>

          {/* Nucleus */}
          <g style={hi(activeLabelId === 'nucleus')}>
            <ellipse cx="168" cy="136" rx="28" ry="20" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.8" />
            <text x="168" y="140" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A5F">n = 23</text>
            <line x1="172" y1="156" x2="172" y2="198" stroke="#334155" strokeWidth="1" />
            <text x="172" y="213" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1E3A5F">गुणसूत्र युक्त केंद्रक</text>
          </g>

          {/* Neck & Centrioles */}
          <g style={hi(activeLabelId === 'neck')}>
            <rect x="206" y="128" width="8" height="16" rx="2" fill="#0F766E" />
            <rect x="218" y="132" width="12" height="8" rx="2" fill="#0F766E" />
            <line x1="214" y1="126" x2="226" y2="74" stroke="#334155" strokeWidth="1" />
            <text x="234" y="64" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0F766E">ग्रीवा व तारककेंद्र</text>
          </g>

          {/* Middle Piece with Spiral Mitochondria */}
          <g style={hi(activeLabelId === 'mitochondria')}>
            <line x1="230" y1="136" x2="626" y2="136" stroke="#64748B" strokeWidth="1.4" strokeDasharray="4 2" />
            {[242, 256, 270, 284, 298, 312, 326].map((x) => (
              <ellipse key={x} cx={x} cy="136" rx="5.5" ry="13" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.5" />
            ))}
            <line x1="286" y1="154" x2="296" y2="198" stroke="#334155" strokeWidth="1" />
            <text x="304" y="213" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F766E">माइटोकॉन्ड्रिया (तैरने हेतु ऊर्जा स्रोत)</text>
          </g>

          {/* Tail */}
          <g style={hi(activeLabelId === 'tail')}>
            <path d="M342,136 Q420,126 490,136 T650,136" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <line x1="510" y1="130" x2="510" y2="74" stroke="#334155" strokeWidth="1" />
            <text x="510" y="64" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#0F172A">पूँछ (गतिशीलता हेतु)</text>
          </g>

          {/* Region Brackets at Bottom */}
          <path d="M88,236 L88,244 L200,244 L200,236" fill="none" stroke="#64748B" strokeWidth="1.2" />
          <text x="144" y="260" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">शीर्ष (Head)</text>

          <path d="M204,236 L204,244 L232,244 L232,236" fill="none" stroke="#64748B" strokeWidth="1.2" />
          <text x="218" y="260" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">ग्रीवा</text>

          <path d="M236,236 L236,244 L340,244 L340,236" fill="none" stroke="#64748B" strokeWidth="1.2" />
          <text x="288" y="260" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">मध्य खंड (Middle Piece)</text>

          <path d="M346,236 L346,244 L650,244 L650,236" fill="none" stroke="#64748B" strokeWidth="1.2" />
          <text x="498" y="260" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">पूँछ (Tail)</text>
        </svg>
      );

    case 4:
      // Ch 4: Vasectomy, Tubectomy, Copper-T IUD & ART flow
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="गर्भनिरोधक विधियाँ: वैसेक्टॉमी व ट्यूबेक्टॉमी">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          {/* Left: Vasectomy */}
          <rect x="12" y="14" width="224" height="262" rx="6" fill="#F8FAF9" stroke="#CBD5E1" />
          <text x="124" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">1. वैसेक्टॉमी (नर बंध्याकरण)</text>
          <g style={hi(activeLabelId === 'vasectomy')}>
            {/* Testes */}
            <ellipse cx="86" cy="186" rx="22" ry="30" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.6" />
            <ellipse cx="162" cy="186" rx="22" ry="30" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.6" />
            <text x="86" y="190" textAnchor="middle" fontSize="10" fill="#1E3A5F">वृषण</text>
            <text x="162" y="190" textAnchor="middle" fontSize="10" fill="#1E3A5F">वृषण</text>
            {/* Vas deferens cut and tied */}
            <path d="M86,156 L86,124 M86,104 L86,70 L124,70" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <path d="M162,156 L162,124 M162,104 L162,70 L124,70" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            {/* Cut & tie marks */}
            <line x1="78" y1="124" x2="94" y2="124" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="78" y1="104" x2="94" y2="104" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="154" y1="124" x2="170" y2="124" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="154" y1="104" x2="170" y2="104" stroke="#BE123C" strokeWidth="2.4" />
            <text x="124" y="118" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#BE123C">काटकर बाँधा गया</text>
            <text x="124" y="246" textAnchor="middle" fontSize="11" fill="#334155">शुक्रवाहक (Vas deferens) अवरुद्ध</text>
          </g>

          {/* Center: Tubectomy */}
          <rect x="248" y="14" width="224" height="262" rx="6" fill="#F8FAF9" stroke="#CBD5E1" />
          <text x="360" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">2. ट्यूबेक्टॉमी (मादा बंध्याकरण)</text>
          <g style={hi(activeLabelId === 'tubectomy')}>
            {/* Uterus */}
            <path d="M334,114 C334,92 386,92 386,114 L374,186 L346,186 Z" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.6" />
            <text x="360" y="146" textAnchor="middle" fontSize="10.5" fill="#BE123C">गर्भाशय</text>
            {/* Fallopian tubes cut */}
            <path d="M334,110 L312,102 M296,102 C282,104 274,118 278,136" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            <path d="M386,110 L408,102 M424,102 C438,104 446,118 442,136" fill="none" stroke="#0F766E" strokeWidth="2.4" />
            {/* Tie marks */}
            <line x1="312" y1="95" x2="312" y2="110" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="296" y1="95" x2="296" y2="110" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="408" y1="95" x2="408" y2="110" stroke="#BE123C" strokeWidth="2.4" />
            <line x1="424" y1="95" x2="424" y2="110" stroke="#BE123C" strokeWidth="2.4" />
            {/* Ovaries */}
            <ellipse cx="290" cy="144" rx="12" ry="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
            <ellipse cx="430" cy="144" rx="12" ry="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.4" />
            <text x="360" y="76" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#BE123C">फैलोपियन नलिका काटकर बाँधी गई</text>
            <text x="360" y="246" textAnchor="middle" fontSize="11" fill="#334155">अंडाणु का परिवहन स्थायी रूप से बंद</text>
          </g>

          {/* Right: IUD & ART */}
          <rect x="484" y="14" width="224" height="262" rx="6" fill="#F8FAF9" stroke="#CBD5E1" />
          <text x="596" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F172A">3. कॉपर-T एवं ART मार्ग</text>
          {/* Copper T */}
          <g style={hi(activeLabelId === 'iud')}>
            <path d="M558,68 L634,68 M596,68 L596,126" stroke="#0F766E" strokeWidth="4" strokeLinecap="round" />
            <rect x="592" y="84" width="8" height="28" fill="#B45309" />
            <text x="596" y="146" textAnchor="middle" fontSize="11" fontWeight="600" fill="#B45309">CuT (Cu²⁺ आयन स्राव)</text>
          </g>
          <line x1="504" y1="160" x2="688" y2="160" stroke="#CBD5E1" strokeDasharray="3 3" />
          {/* ART summary */}
          <g style={hi(activeLabelId === 'art')}>
            <text x="596" y="182" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A5F">IVF (परखनली शिशु)</text>
            <rect x="504" y="194" width="86" height="44" rx="4" fill="#ECFDF5" stroke="#0F766E" />
            <text x="547" y="213" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F766E">ZIFT</text>
            <text x="547" y="229" textAnchor="middle" fontSize="9.5" fill="#334155">≤8 कोशिका (नलिका)</text>
            <rect x="602" y="194" width="86" height="44" rx="4" fill="#DBEAFE" stroke="#1E3A5F" />
            <text x="645" y="213" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A5F">IUT</text>
            <text x="645" y="229" textAnchor="middle" fontSize="9.5" fill="#334155">&gt;8 कोशिका (गर्भाशय)</text>
            <text x="596" y="260" textAnchor="middle" fontSize="10" fill="#475569">GIFT: दाता अंडाणु स्थानांतरण</text>
          </g>
        </svg>
      );

    case 5:
      // Ch 5: Mendel's Monohybrid Cross & Punnett Square
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="मेंडल का एकसंकर क्रॉस एवं पुनेट वर्ग">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">मेंडल का एकसंकर संकरण (Monohybrid Cross) एवं पुनेट वर्ग</text>

          {/* Left side: P -> F1 */}
          <g style={hi(activeLabelId === 'parent')}>
            <rect x="28" y="48" width="110" height="44" rx="6" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.6" />
            <text x="83" y="67" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F766E">लंबा (TT)</text>
            <text x="83" y="83" textAnchor="middle" fontSize="10" fill="#475569">समयुग्मजी प्रभावी</text>

            <text x="164" y="75" textAnchor="middle" fontSize="16" fontWeight="700" fill="#334155">×</text>

            <rect x="190" y="48" width="110" height="44" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
            <text x="245" y="67" textAnchor="middle" fontSize="12" fontWeight="700" fill="#B45309">बौना (tt)</text>
            <text x="245" y="83" textAnchor="middle" fontSize="10" fill="#475569">समयुग्मजी अप्रभावी</text>
          </g>

          {/* Gametes */}
          <line x1="83" y1="92" x2="83" y2="118" stroke="#64748B" strokeWidth="1.4" />
          <line x1="245" y1="92" x2="245" y2="118" stroke="#64748B" strokeWidth="1.4" />
          <circle cx="83" cy="134" r="16" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.6" />
          <text x="83" y="139" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F766E">T</text>
          <circle cx="245" cy="134" r="16" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.6" />
          <text x="245" y="139" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">t</text>
          <text x="164" y="138" textAnchor="middle" fontSize="10.5" fill="#64748B">युग्मक</text>

          {/* F1 */}
          <line x1="96" y1="146" x2="148" y2="180" stroke="#64748B" strokeWidth="1.4" />
          <line x1="232" y1="146" x2="180" y2="180" stroke="#64748B" strokeWidth="1.4" />
          <g style={hi(activeLabelId === 'f1')}>
            <rect x="94" y="182" width="140" height="48" rx="6" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.8" />
            <text x="164" y="203" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F766E">F₁ पीढ़ी: सभी लंबे (Tt)</text>
            <text x="164" y="220" textAnchor="middle" fontSize="10.5" fill="#334155">विषमयुग्मजी (स्वपरागण: Tt × Tt)</text>
          </g>

          {/* Arrow to Punnett Square */}
          <path d="M244,206 L338,144" stroke="#0F766E" strokeWidth="1.8" strokeDasharray="5 3" />

          {/* Right side: Punnett Square */}
          <g style={hi(activeLabelId === 'punnett')}>
            <text x="488" y="54" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1E3A5F">F₂ पीढ़ी — पुनेट वर्ग (Punnett Square)</text>
            {/* Headers */}
            <text x="446" y="80" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F766E">T</text>
            <text x="536" y="80" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">t</text>
            <text x="382" y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0F766E">T</text>
            <text x="382" y="184" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">t</text>
            {/* 2x2 Grid */}
            <rect x="400" y="90" width="90" height="60" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.5" />
            <text x="445" y="118" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F766E">TT</text>
            <text x="445" y="136" textAnchor="middle" fontSize="10.5" fill="#334155">लंबा</text>

            <rect x="490" y="90" width="90" height="60" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.5" />
            <text x="535" y="118" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F766E">Tt</text>
            <text x="535" y="136" textAnchor="middle" fontSize="10.5" fill="#334155">लंबा</text>

            <rect x="400" y="150" width="90" height="60" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.5" />
            <text x="445" y="178" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F766E">Tt</text>
            <text x="445" y="196" textAnchor="middle" fontSize="10.5" fill="#334155">लंबा</text>

            <rect x="490" y="150" width="90" height="60" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" />
            <text x="535" y="178" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">tt</text>
            <text x="535" y="196" textAnchor="middle" fontSize="10.5" fill="#334155">बौना</text>
          </g>

          {/* Ratio Box */}
          <g style={hi(activeLabelId === 'ratio')}>
            <rect x="366" y="226" width="328" height="48" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.4" />
            <text x="530" y="247" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0F172A">लक्षणप्ररूप (Phenotype): 3 लंबे : 1 बौना (3 : 1)</text>
            <text x="530" y="265" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E3A5F">जीनप्ररूप (Genotype): 1 TT : 2 Tt : 1 tt (1 : 2 : 1)</text>
          </g>
        </svg>
      );

    case 6:
      // Ch 6: DNA Double Helix & Central Dogma
      return (
        <svg viewBox="0 0 720 295" className="bio-svg w-full h-auto" role="img" aria-label="DNA द्विकुंडलिनी एवं केंद्रीय सिद्धांत">
          <rect x="0" y="0" width="720" height="295" fill="#FFFFFF" />
          {/* Top: DNA Double Helix */}
          <text x="360" y="22" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F172A">वाटसन-क्रिक DNA द्विकुंडलिनी संरचना एवं केंद्रीय सिद्धांत</text>

          <g style={hi(activeLabelId === 'backbone')}>
            <text x="34" y="64" fontSize="12" fontWeight="700" fill="#0F766E">5'</text>
            <text x="34" y="136" fontSize="12" fontWeight="700" fill="#1E3A5F">3'</text>
            <text x="674" y="64" fontSize="12" fontWeight="700" fill="#0F766E">3'</text>
            <text x="674" y="136" fontSize="12" fontWeight="700" fill="#1E3A5F">5'</text>
            {/* Sinusoidal Strands */}
            <path d="M56,64 C116,64 136,134 196,134 C256,134 276,64 336,64 C396,64 416,134 476,134 C536,134 556,64 616,64 L662,64" fill="none" stroke="#0F766E" strokeWidth="3.5" />
            <path d="M56,134 C116,134 136,64 196,64 C256,64 276,134 336,134 C396,134 416,64 476,64 C536,64 556,134 616,134 L662,134" fill="none" stroke="#1E3A5F" strokeWidth="3.5" />
          </g>

          {/* Base pairs */}
          <g style={hi(activeLabelId === 'basepairs')}>
            {[
              { x: 86, y1: 68, y2: 130, lbl: 'A=T', c: '#B45309' },
              { x: 166, y1: 72, y2: 126, lbl: 'G≡C', c: '#BE123C' },
              { x: 226, y1: 72, y2: 126, lbl: 'T=A', c: '#B45309' },
              { x: 306, y1: 68, y2: 130, lbl: 'C≡G', c: '#BE123C' },
              { x: 366, y1: 68, y2: 130, lbl: 'A=T', c: '#B45309' },
              { x: 446, y1: 72, y2: 126, lbl: 'G≡C', c: '#BE123C' },
              { x: 506, y1: 72, y2: 126, lbl: 'T=A', c: '#B45309' },
              { x: 586, y1: 68, y2: 130, lbl: 'C≡G', c: '#BE123C' },
            ].map((bp) => (
              <g key={bp.x}>
                <line x1={bp.x} y1={bp.y1} x2={bp.x} y2={bp.y2} stroke={bp.c} strokeWidth="2" />
                <rect x={bp.x - 14} y="91" width="28" height="16" rx="3" fill="#FFFFFF" stroke={bp.c} strokeWidth="1" />
                <text x={bp.x} y="103" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={bp.c}>{bp.lbl}</text>
              </g>
            ))}
          </g>

          {/* Pitch Dimension */}
          <g style={hi(activeLabelId === 'pitch')}>
            <line x1="196" y1="154" x2="476" y2="154" stroke="#334155" strokeWidth="1.3" />
            <line x1="196" y1="148" x2="196" y2="160" stroke="#334155" strokeWidth="1.3" />
            <line x1="476" y1="148" x2="476" y2="160" stroke="#334155" strokeWidth="1.3" />
            <text x="336" y="170" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">एक पूर्ण कुंडल पिच = 3.4 nm (10 क्षार युग्म; दूरी 0.34 nm)</text>
          </g>

          {/* Bottom: Central Dogma */}
          <line x1="28" y1="186" x2="692" y2="186" stroke="#E2E8F0" />
          <g style={hi(activeLabelId === 'dogma')}>
            <text x="360" y="206" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E3A5F">केंद्रीय सिद्धांत (Central Dogma — फ्रांसिस क्रिक)</text>
            {/* Self replication loop */}
            <path d="M98,226 C86,204 148,204 136,226" fill="none" stroke="#0F766E" strokeWidth="1.6" />
            <text x="117" y="218" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F766E">प्रतिकृति</text>
            <rect x="64" y="230" width="106" height="44" rx="6" fill="#ECFDF5" stroke="#0F766E" strokeWidth="1.8" />
            <text x="117" y="257" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0F766E">DNA</text>

            {/* Arrow 1 */}
            <line x1="176" y1="252" x2="294" y2="252" stroke="#334155" strokeWidth="1.8" />
            <polygon points="292,247 302,252 292,257" fill="#334155" />
            <text x="236" y="244" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#1E3A5F">अनुलेखन</text>
            <text x="236" y="268" textAnchor="middle" fontSize="9.5" fill="#64748B">(Transcription)</text>

            <rect x="306" y="230" width="106" height="44" rx="6" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="1.8" />
            <text x="359" y="257" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1E3A5F">mRNA</text>

            {/* Arrow 2 */}
            <line x1="418" y1="252" x2="536" y2="252" stroke="#334155" strokeWidth="1.8" />
            <polygon points="534,247 544,252 534,257" fill="#334155" />
            <text x="478" y="244" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#B45309">अनुवादन</text>
            <text x="478" y="268" textAnchor="middle" fontSize="9.5" fill="#64748B">(Translation)</text>

            <rect x="548" y="230" width="108" height="44" rx="6" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.8" />
            <text x="602" y="257" textAnchor="middle" fontSize="13" fontWeight="700" fill="#B45309">प्रोटीन</text>
          </g>
        </svg>
      );

    case 7:
      // Ch 7: Stanley Miller's Experiment
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="स्टेनले मिलर का प्रयोग">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">स्टेनले मिलर का विद्युत विसर्जन प्रयोग (1953) — रासायनिक विकास</text>

          {/* Closed Glass Loop */}
          <path d="M168,178 L168,74 L300,74" fill="none" stroke="#334155" strokeWidth="2.4" />
          <path d="M352,130 L352,232 C352,254 276,254 276,232 L276,204 L208,204" fill="none" stroke="#334155" strokeWidth="2.4" />

          {/* Boiling Water Flask */}
          <circle cx="168" cy="204" r="34" fill="#DBEAFE" stroke="#1E3A5F" strokeWidth="2" />
          <path d="M138,214 Q168,208 198,214 A34,34 0 0 1 138,214 Z" fill="#93C5FD" />
          <text x="168" y="210" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E3A5F">उबलता जल</text>
          {/* Heat flames */}
          <path d="M154,252 Q160,240 166,252 Q172,240 178,252" fill="none" stroke="#BE123C" strokeWidth="2" />
          <text x="168" y="268" textAnchor="middle" fontSize="10" fill="#BE123C">ऊष्मा स्रोत (जलवाष्प)</text>

          {/* Spark Chamber */}
          <g style={hi(activeLabelId === 'gases')}>
            <circle cx="352" cy="96" r="46" fill="#FEF9C3" stroke="#B45309" strokeWidth="2" />
            <text x="352" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400E">CH₄ + H₂ + NH₃</text>
            <text x="352" y="128" textAnchor="middle" fontSize="9.5" fill="#92400E">+ जलवाष्प (800°C)</text>
          </g>

          {/* Electrodes */}
          <g style={hi(activeLabelId === 'electrodes')}>
            <line x1="298" y1="74" x2="340" y2="86" stroke="#0F172A" strokeWidth="3" />
            <line x1="406" y1="74" x2="364" y2="86" stroke="#0F172A" strokeWidth="3" />
            {/* Spark bolt */}
            <polyline points="342,86 350,80 354,92 362,86" fill="none" stroke="#DC2626" strokeWidth="2.2" />
            <line x1="406" y1="74" x2="458" y2="62" stroke="#64748B" strokeWidth="1" />
            <text x="464" y="66" fontSize="11" fontWeight="700" fill="#DC2626">विद्युत विसर्जन (इलेक्ट्रोड)</text>
          </g>

          {/* Condenser */}
          <g style={hi(activeLabelId === 'condenser')}>
            <rect x="334" y="156" width="36" height="54" rx="4" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.8" />
            <line x1="352" y1="156" x2="352" y2="210" stroke="#334155" strokeWidth="2.2" />
            <line x1="370" y1="170" x2="458" y2="170" stroke="#64748B" strokeWidth="1" />
            <text x="464" y="174" fontSize="11" fontWeight="600" fill="#0F766E">संघनित्र (शीतल जल प्रवाह)</text>
          </g>

          {/* Organic compound trap */}
          <g style={hi(activeLabelId === 'trap')}>
            <path d="M276,226 C276,252 352,252 352,226" fill="none" stroke="#BE123C" strokeWidth="4" />
            <line x1="344" y1="244" x2="458" y2="244" stroke="#64748B" strokeWidth="1" />
            <text x="464" y="240" fontSize="11" fontWeight="700" fill="#BE123C">कार्बनिक यौगिक युक्त जल</text>
            <text x="464" y="256" fontSize="10" fill="#475569">(अमीनो अम्ल: ग्लाइसीन, ऐलेनीन)</text>
          </g>

          {/* Summary Box on Right */}
          <rect x="464" y="92" width="234" height="58" rx="6" fill="#F8FAF9" stroke="#CBD5E1" />
          <text x="476" y="112" fontSize="10.5" fontWeight="700" fill="#0F172A">निष्कर्ष (ओपैरिन-हाल्डेन पुष्टि):</text>
          <text x="476" y="128" fontSize="10" fill="#334155">• आदिम पृथ्वी का वातावरण अपचायक था।</text>
          <text x="476" y="143" fontSize="10" fill="#334155">• अकार्बनिक गैसों से अमीनो अम्ल बने।</text>
        </svg>
      );

    case 8:
      // Ch 8: Antibody Molecule (H2L2)
      return (
        <svg viewBox="0 0 720 290" className="bio-svg w-full h-auto" role="img" aria-label="प्रतिरक्षी अणु H2L2 की संरचना">
          <rect x="0" y="0" width="720" height="290" fill="#FFFFFF" />
          <text x="360" y="24" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F172A">प्रतिरक्षी अणु (Antibody — H₂L₂) की संरचना</text>

          {/* Heavy Chains */}
          <g style={hi(activeLabelId === 'heavy_chain')}>
            {/* Left Heavy */}
            <path d="M294,256 L294,148 L226,80" fill="none" stroke="#0F766E" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            {/* Right Heavy */}
            <path d="M326,256 L326,148 L394,80" fill="none" stroke="#0F766E" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="334" y1="216" x2="442" y2="216" stroke="#334155" strokeWidth="1" />
            <text x="448" y="220" fontSize="11.5" fontWeight="700" fill="#0F766E">भारी शृंखला (Heavy Chain — H)</text>
          </g>

          {/* Light Chains */}
          <g style={hi(activeLabelId === 'light_chain')}>
            {/* Left Light */}
            <line x1="258" y1="152" x2="202" y2="96" stroke="#1E3A5F" strokeWidth="12" strokeLinecap="round" />
            {/* Right Light */}
            <line x1="362" y1="152" x2="418" y2="96" stroke="#1E3A5F" strokeWidth="12" strokeLinecap="round" />
            <line x1="382" y1="142" x2="442" y2="142" stroke="#334155" strokeWidth="1" />
            <text x="448" y="146" fontSize="11.5" fontWeight="700" fill="#1E3A5F">हल्की शृंखला (Light Chain — L)</text>
          </g>

          {/* Disulfide Bonds */}
          <g style={hi(activeLabelId === 'disulfide')}>
            {/* Between heavy chains */}
            <line x1="301" y1="164" x2="319" y2="164" stroke="#B45309" strokeWidth="3" />
            <line x1="301" y1="176" x2="319" y2="176" stroke="#B45309" strokeWidth="3" />
            {/* Between heavy and light */}
            <line x1="254" y1="138" x2="269" y2="124" stroke="#B45309" strokeWidth="3" />
            <line x1="366" y1="138" x2="351" y2="124" stroke="#B45309" strokeWidth="3" />
            <line x1="319" y1="176" x2="442" y2="180" stroke="#334155" strokeWidth="1" />
            <text x="448" y="184" fontSize="11" fontWeight="600" fill="#B45309">डाइसल्फाइड बंध (-S-S-)</text>
          </g>

          {/* Antigen Binding Sites */}
          <g style={hi(activeLabelId === 'antigen_site')}>
            <polygon points="186,66 218,62 204,88" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.6" />
            <polygon points="434,66 402,62 416,88" fill="#FFE4E6" stroke="#BE123C" strokeWidth="1.6" />
            <line x1="422" y1="74" x2="448" y2="74" stroke="#334155" strokeWidth="1" />
            <text x="452" y="70" fontSize="11.5" fontWeight="700" fill="#BE123C">प्रतिजन बंधन स्थल</text>
            <text x="452" y="86" fontSize="10" fill="#475569">(Antigen Binding Site / Paratope)</text>
          </g>

          {/* Termini */}
          <text x="190" y="106" fontSize="10" fontWeight="700" fill="#475569">N</text>
          <text x="234" y="66" fontSize="10" fontWeight="700" fill="#475569">N</text>
          <text x="294" y="274" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">C</text>
          <text x="326" y="274" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">C</text>

          {/* Left Info Card */}
          <rect x="20" y="168" width="174" height="92" rx="6" fill="#F8FAF9" stroke="#CBD5E1" />
          <text x="32" y="188" fontSize="11" fontWeight="700" fill="#0F172A">मुख्य प्रतिरक्षी प्रकार:</text>
          <text x="32" y="206" fontSize="10" fill="#334155">• IgA — माँ का दूध (कोलोस्ट्रम)</text>
          <text x="32" y="222" fontSize="10" fill="#334155">• IgE — एलर्जी अनुक्रिया</text>
          <text x="32" y="238" fontSize="10" fill="#334155">• IgG — अपरा पार करती है</text>
          <text x="32" y="254" fontSize="10" fill="#334155">• IgM — प्राथमिक अनुक्रिया</text>
        </svg>
      );

    default:
      return null;
  }
};
