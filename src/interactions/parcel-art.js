// Separate groups let the silk, lid and lining move independently.
export function parcelArt(day) {
  return `<svg viewBox="0 0 360 248" class="parcel-object" aria-hidden="true">
    <defs>
      <linearGradient id="paper-front" x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#eef1de"/><stop offset=".5" stop-color="#b4baa3"/><stop offset="1" stop-color="#959c84"/></linearGradient>
      <linearGradient id="paper-side" x2="1" y2=".4"><stop stop-color="#616953"/><stop offset="1" stop-color="#919881"/></linearGradient>
      <linearGradient id="silk"><stop stop-color="#4b1426"/><stop offset=".18" stop-color="#ab6577"/><stop offset=".44" stop-color="#81364c"/><stop offset=".85" stop-color="#5a2134"/><stop offset="1" stop-color="#9e5d6d"/></linearGradient>
      <linearGradient id="gold-tag" x2=".7" y2="1"><stop stop-color="#fff2d8"/><stop offset="1" stop-color="#dbbc85"/></linearGradient>
      <pattern id="box-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(13)"><path d="M0 0v8" stroke="#546449" stroke-opacity=".13" stroke-width="1.4"/></pattern>
    </defs>
    <g class="parcel-base">
      <path fill="url(#paper-front)" d="m64 132 156 24v75L64 205Z"/>
      <path fill="url(#box-stripe)" d="m64 132 156 24v75L64 205Z"/>
      <path fill="url(#paper-side)" d="m220 156 73-34v75l-73 34Z"/>
      <path fill="#523d34" d="m64 132 73-34 156 24-73 34Z"/>
      <path fill="#e6c4ba" d="m71 132 66-29 147 20-65 28Z"/>
      <path fill="url(#silk)" d="m130 142 26 4v74l-26-4Z"/>
    </g>
    <g class="parcel-lid">
      <path fill="#cad0b9" stroke="#a9b098" d="m58 118 75-36 166 25-76 38Z"/>
      <path fill="url(#box-stripe)" d="m58 118 75-36 166 25-76 38Z"/>
      <path fill="#b8bea6" stroke="#929982" d="m58 118 165 27v18L58 136Z"/>
      <path fill="#7e886e" d="m223 145 76-38v18l-76 38Z"/>
      <path fill="url(#silk)" d="m128 129 25 4 77-37-26-4Z M128 129l25 4v18l-25-4Z"/>
      <path fill="none" stroke="#907043" stroke-width="1.3" d="M178 106q22 23 19 43t-2 12"/>
      <g transform="rotate(12 194 179)">
        <path d="m185 156 7-6 11 5 4 37-22 2Z" fill="url(#gold-tag)" stroke="#baa075"/>
        <circle cx="194" cy="156" r="1.9" fill="#947344"/>
        <text x="196" y="181" fill="#603344" text-anchor="middle" font-family="Georgia,serif" font-size="12">${String(day).padStart(2,"0")}</text>
      </g>
    </g>
    <g class="wrap-ribbon">
      <rect x="119" y="59" width="118" height="69" fill="transparent"/>
      <g fill="url(#silk)" stroke="#62273c" stroke-width=".85">
        <path d="M177 106C142 105 100 84 112 65c15-18 54 10 68 38-27-26-48-34-54-30-8 6 17 27 51 33Z"/>
        <path d="M180 104c9-33 43-60 59-48 19 15-18 45-56 51 26-11 50-31 42-37-8-5-32 10-45 34Z"/>
        <path d="M176 103c-15 13-46 15-67 8l4 11-11 5c31 9 67-5 82-21Z"/>
        <path d="M178 105c7 14 24 20 35 29l10-2-3 9c-22-6-37-18-44-33Z"/>
        <path d="M174 98q8-4 15 3l-4 11q-7 2-13-4Z"/>
      </g>
    </g>
  </svg>`;
}
