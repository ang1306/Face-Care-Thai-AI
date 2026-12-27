export function FireworksOverlay() {
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 360 260"
      aria-hidden="true"
    >
      {/* Left Cute Burst */}
      <g className="fw-pop">
        <circle cx="52" cy="54" r="4" fill="#F59E0B" />
        <line x1="52" y1="30" x2="52" y2="42" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <line x1="52" y1="66" x2="52" y2="78" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <line x1="28" y1="54" x2="40" y2="54" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        <line x1="64" y1="54" x2="76" y2="54" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        <line x1="35" y1="37" x2="43" y2="45" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="61" y1="63" x2="69" y2="71" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="69" y1="37" x2="61" y2="45" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="43" y1="63" x2="35" y2="71" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Right Cute Burst */}
      <g className="fw-float">
        <circle cx="308" cy="64" r="4.5" fill="#FB7185" />
        <line x1="308" y1="40" x2="308" y2="52" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
        <line x1="308" y1="76" x2="308" y2="88" stroke="#FB7185" strokeWidth="3" strokeLinecap="round" />
        <line x1="284" y1="64" x2="296" y2="64" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <line x1="320" y1="64" x2="332" y2="64" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <line x1="291" y1="47" x2="299" y2="55" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="317" y1="73" x2="325" y2="81" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="325" y1="47" x2="317" y2="55" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="299" y1="73" x2="291" y2="81" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Floating Cute Stars & Confetti Dots */}
      <path
        className="fw-pop"
        d="M96 30 L99 37 L106 37 L100 41 L102 48 L96 44 L90 48 L92 41 L86 37 L93 37 Z"
        fill="#FBBF24"
      />
      <path
        className="fw-float"
        d="M262 34 L264 39 L270 39 L265 42 L267 48 L262 45 L257 48 L259 42 L254 39 L260 39 Z"
        fill="#34D399"
      />
      <circle cx="40" cy="122" r="4" fill="#FBBF24" />
      <circle cx="322" cy="134" r="4" fill="#38BDF8" />
      <circle cx="72" cy="156" r="3" fill="#FB7185" />
      <circle cx="290" cy="162" r="3" fill="#34D399" />
    </svg>
  );
}

export function MiniFireworkIcon() {
  return (
    <svg className="w-9 h-9 shrink-0 fw-pop" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="4" fill="#15803D" />
      <line x1="20" y1="4" x2="20" y2="12" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="20" y1="28" x2="20" y2="36" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="4" y1="20" x2="12" y2="20" stroke="#005A71" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="28" y1="20" x2="36" y2="20" stroke="#005A71" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="9" y1="9" x2="14" y2="14" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
      <line x1="26" y1="26" x2="31" y2="31" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
      <line x1="31" y1="9" x2="26" y2="14" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="26" x2="9" y2="31" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
