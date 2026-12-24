<template>
  <svg class="stamp" viewBox="0 0 520 454" fill="none" aria-hidden="true">
    <defs>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="3" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
        <circle cx="2" cy="2" r="1.35" fill="#090909"/>
      </pattern>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <path stroke="#090909" stroke-width="2" d="M1 0v5"/>
      </pattern>
      <pattern id="screen" width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="6" r="1" fill="#625754"/>
      </pattern>
      <radialGradient id="fade">
        <stop offset=".4" stop-color="white"/>
        <stop offset="1" stop-color="black"/>
      </radialGradient>
      <mask id="field"><ellipse cx="260" cy="228" rx="260" ry="220" fill="url(#fade)"/></mask>
      <filter id="press" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="3" seed="11" result="grain"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="print"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  13 0 0 0 -3.25"/>
        <feComposite in="print" operator="in"/>
      </filter>
    </defs>
    <path fill="url(#screen)" mask="url(#field)" d="M0 0h520v454H0z"/>
    <g stroke="#817973">
      <path d="M50 78h16m-8-8v16m392-8h16m-8-8v16M50 368h16m-8-8v16m392-8h16m-8-8v16"/>
      <path stroke-dasharray="3 6" d="M92 217v95m344-121v65M198 282v77"/>
    </g>
    <g filter="url(#press)">
      <g transform="matrix(1 -.29 1 .48 88 350)" fill="#e8324c">
        <rect x="0" y="0" width="244" height="116" rx="8" stroke="#e8324c" stroke-width="7" fill="none"/>
        <rect x="8" y="8" width="228" height="100" rx="3" stroke="#e8324c" stroke-width="2" fill="none"/>
        <path d="M81 21H69Q46 21 46 40V45Q46 52 33 52V64Q46 64 46 71V76Q46 95 69 95H81V82H70Q62 82 62 74V69Q62 60 52 58Q62 56 62 47V42Q62 34 70 34H81Z" id="brace"/>
        <use href="#brace" transform="translate(244) scale(-1 1)"/>
        <path d="M82 57L95 46L113 63L150 28L162 39L113 89Z"/>
      </g>
      <g transform="rotate(-6 261 187)" stroke-linejoin="round" stroke="#090909">
        <path d="M88 214L193 262L434 192V220L193 291L88 241Z" fill="#090909" stroke="#e8324c" stroke-width="3"/>
        <path d="M88 230L193 279L434 208M193 262V291" stroke="#e8324c" stroke-width="3"/>
        <path d="M90 232L191 279V288L90 240Z" fill="#e8324c"/>
        <path d="M80 198L192 247L442 174V199L433 211L193 281L83 230Z" fill="#dc1f3a" stroke-width="4"/>
        <path d="M83 202L191 250V278L84 228Z" fill="url(#dots)"/>
        <path d="M192 251L440 177V198L432 209L192 278Z" fill="url(#hatch)"/>
        <path d="M194 254L440 181V194L194 267Z" fill="#090909"/>
        <path d="M84 220L192 268L438 195M192 248V278" stroke-width="3"/>
        <path d="M80 198L330 125L442 174L192 247Z" fill="#e8324c" stroke-width="4"/>
        <path d="M96 199L330 131L427 173L193 241Z" fill="url(#dots)"/>
        <path d="M94 197L192 241L426 173M87 204L189 249" stroke="#ff776e" stroke-width="2.5"/>
        <path d="M188 195L286 161L393 165L406 172L290 208L217 213Z" fill="#090909"/>
        <ellipse cx="260" cy="185" rx="79" ry="28" fill="#090909" stroke="#e8324c" stroke-width="2"/>
        <path d="M184 183V171Q185 145 260 145Q335 145 336 171V183C330 217 190 217 184 183Z" fill="#e8324c" stroke-width="4"/>
        <path d="M187 177Q207 197 267 195Q321 193 334 173V184C324 212 197 214 187 183Z" fill="#090909"/>
        <path d="M201 169C236 145 229 119 207 98C164 59 203 14 260 14C319 14 356 59 313 98C291 119 284 145 319 169C317 194 203 194 201 169Z" fill="#e8324c" stroke-width="5"/>
        <path d="M208 169C242 141 231 116 210 96C188 74 187 53 215 33C190 60 210 88 233 109C249 124 246 148 230 179L212 174Z" fill="url(#hatch)"/>
        <path d="M246 182C259 147 257 127 240 105C291 124 342 60 286 21C320 30 348 64 311 96C286 119 281 145 316 168Q307 186 246 182Z" fill="#090909"/>
        <path d="M207 81C246 119 310 76 292 32C340 85 239 140 207 81Z" fill="url(#dots)"/>
        <path d="M205 62Q213 30 254 26Q217 39 205 62ZM210 70Q225 38 253 37Q226 51 210 70ZM219 172Q236 152 235 131Q243 155 219 172Z" fill="#ffb09b" stroke="none"/>
        <path d="M322 69C319 98 277 98 285 141M282 161Q285 172 299 175M192 175Q199 190 236 191" stroke="#e8324c" stroke-width="3"/>
      </g>
    </g>
  </svg>
</template>
