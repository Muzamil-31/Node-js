// Decorative vector artwork. All geometry lives locally so the login page needs no image requests.
export default function Campus() {
  return <svg className="campus-art" aria-hidden="true" viewBox="0 0 720 500" fill="none">
    <defs>
      <linearGradient id="stone" x2="0" y2="1">
        <stop stopColor="#aaa6fb" /><stop offset="1" stopColor="#4d4b98" />
      </linearGradient>
      <linearGradient id="roof" x2=".7" y2="1">
        <stop stopColor="#8986e6" /><stop offset="1" stopColor="#373270" />
      </linearGradient>
      <linearGradient id="shadow" x2="0" y2="1">
        <stop stopColor="#464284" /><stop offset="1" stopColor="#191943" />
      </linearGradient>
      <linearGradient id="glow" x2="0" y2="1">
        <stop stopColor="#ffe4b7" /><stop offset="1" stopColor="#ffae94" stopOpacity=".32" />
      </linearGradient>
      <radialGradient id="moon"><stop stopColor="#fff" stopOpacity=".36" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <g id="window">
        <path d="M0 48V12a12 12 0 0 1 24 0v36Z" fill="#252459" stroke="#bab6ff" strokeWidth="2" />
        <path d="M3 46V13a9 9 0 0 1 18 0v33Z" fill="currentColor" />
        <path d="M12 2v45M1 15h22M1 31h22" stroke="#383566" strokeWidth="2" />
        <path d="M-3 49h30" stroke="#c0bbff" strokeWidth="3" />
      </g>
      <g id="column">
        <path d="M-10 0h20l3 108h-26Z" fill="url(#stone)" />
        <path d="M-7 3l-2 102M0 3v102M7 3l2 102" stroke="#dad7ff" strokeOpacity=".5" strokeWidth="2.5" />
        <path d="M-15 0h30v6h-30zM-16 104h32v8h-32z" fill="#ccc9ff" />
      </g>
      <g id="pine"><path d="M0 0l-17 51h8l-17 32h10l-19 36h70L16 83h10L9 51h8Z" fill="currentColor" /></g>
    </defs>
    <circle cx="560" cy="108" r="104" fill="url(#moon)" />
    <circle cx="560" cy="108" r="34" fill="#f5edff" />
    <path d="M-10 256Q131 132 235 230T511 222T740 175V500H-10Z" fill="#9285e4" opacity=".58" />
    <path d="M-10 207Q124 184 261 280T611 231L730 205V500H-10Z" fill="#57539e" />
    <path d="M0 263Q92 210 212 287T519 270T720 255V500H0Z" fill="#343270" />
    <g fill="#fff" opacity=".8">
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 157) % 720} cy={(i * i * 37) % 195} r={i % 3 * .45 + .6} />)}
    </g>
    <path d="M360 128V52" stroke="#eeeaff" strokeWidth="3" />
    <path d="M362 52c23-11 33 11 57 0v27c-24 11-34-11-57 0Z" fill="#b4b0ff" />
    <path d="M313 195v-52h94v52" fill="url(#stone)" />
    <path d="M297 150Q322 98 360 94Q398 98 423 150Z" fill="url(#roof)" stroke="#cccbff" strokeWidth="2" />
    <path d="M332 150Q337 98 360 94Q383 98 388 150M293 151h134" stroke="#bcb7ff" strokeWidth="4" />
    <path d="M60 258l45-53h510l45 53Z" fill="url(#roof)" />
    <path d="M67 258h586v173H67Z" fill="url(#stone)" />
    <path d="M53 258h614M58 334h604" stroke="#b8b5ff" strokeWidth="9" />
    <path d="M60 266h600M65 342h590" stroke="#4e498d" strokeWidth="6" />
    {[89,137,185,511,559,607].map((x,i) => <g key={x}>
      <use href="#window" x={x} y="276" color={i%3 ? '#ffe1b2' : '#716fbf'} />
      <use href="#window" x={x} y="357" color={i%2 ? '#6963aa' : '#ffc399'} />
    </g>)}
    <path d="M222 237h276v196H222Z" fill="url(#shadow)" />
    <path d="M328 422v-67a32 32 0 0 1 64 0v67Z" fill="url(#glow)" stroke="#bbb6ff" strokeWidth="6" />
    <path d="M360 324v97m-33-62h66" stroke="#403970" strokeWidth="5" />
    <path d="M226 254h268v41H226Z" fill="url(#stone)" />
    <path d="M206 253l154-87 154 87Z" fill="#716fbe" stroke="#d4cfff" strokeLinejoin="round" strokeWidth="9" />
    <path d="M247 241l113-62 113 62Z" fill="#434280" />
    <circle cx="360" cy="216" r="20" fill="#fff1d1" stroke="#b4afff" strokeWidth="4" />
    <path d="M360 202v15l10 4" stroke="#373267" strokeWidth="3" strokeLinecap="round" />
    <path d="M211 295h298M210 414h300" stroke="#c7c3fe" strokeWidth="12" />
    {[240,278,316,404,442,480].map(x => <use href="#column" x={x} y="301" key={x} />)}
    {[0,1,2,3].map(i => <rect key={i} x={206-i*12} y={419+i*10} width={308+i*24} height="10" fill="url(#stone)" />)}
    {[0,1].map(i => <g key={i} transform={i ? 'translate(720) scale(-1 1)' : undefined}>
      <use href="#pine" transform="translate(36 196) scale(2)" color="#302e6a" />
      <use href="#pine" transform="translate(91 298) scale(1.4)" color="#202051" />
      <use href="#pine" transform="translate(146 357)" color="#2c2c64" />
      <path d="M0 370Q108 363 189 432L370 482V501H0Z" fill="#171740" />
    </g>)}
    <path d="M260 459h200l81 42H179Z" fill="#514e90" />
    <path d="M276 459h168l57 42H219Z" fill="#7770bb" />
  </svg>
}
