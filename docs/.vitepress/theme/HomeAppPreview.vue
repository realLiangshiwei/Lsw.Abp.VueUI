<template>
  <svg
    class="app-layers"
    viewBox="0 0 560 445"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <pattern id="layer-grid" width="64" height="32" patternUnits="userSpaceOnUse">
        <path d="M0 16 32 0 64 16 32 32Z" fill="none" stroke="#78a5e5" stroke-width=".7" />
      </pattern>
      <radialGradient id="layer-fade">
        <stop offset=".35" stop-color="white" />
        <stop offset="1" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="layer-mask"><rect width="560" height="445" fill="url(#layer-fade)" /></mask>
      <linearGradient id="layer-core" x2="1" y2="1">
        <stop stop-color="#d6eeff" />
        <stop offset=".6" stop-color="#8fb8ff" />
        <stop offset="1" stop-color="#878ef6" />
      </linearGradient>
      <linearGradient id="layer-module" x2=".82" y2="1">
        <stop stop-color="#d4fff6" />
        <stop offset=".4" stop-color="#76edcc" />
        <stop offset="1" stop-color="#38cbb1" />
      </linearGradient>
      <linearGradient id="layer-module-blue" x2=".8" y2="1">
        <stop stop-color="#c9f8ff" />
        <stop offset=".6" stop-color="#63dbf8" />
        <stop offset="1" stop-color="#57b9fc" />
      </linearGradient>
      <linearGradient id="layer-ui" x2="1" y2=".85">
        <stop stop-color="#fff" />
        <stop offset="1" stop-color="#eef7ff" />
      </linearGradient>
      <linearGradient id="layer-menu" x2="1" y2="1">
        <stop stop-color="#52dfa2" />
        <stop offset=".58" stop-color="#39bfa7" />
        <stop offset="1" stop-color="#5b9fe3" />
      </linearGradient>
      <filter id="layer-blur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="13" />
      </filter>
      <rect id="layer-plate" width="224" height="224" rx="19" />
      <rect id="layer-block" width="105" height="105" rx="15" />
      <g id="layer-stack">
        <use href="#layer-block" x="10" y="10" />
        <use href="#layer-block" x="7" y="7" />
        <use href="#layer-block" x="4" y="4" />
        <use href="#layer-block" x="2" y="2" stroke="#fff" stroke-opacity=".6" />
      </g>
      <g id="layer-item">
        <rect width="136" height="35" rx="7" fill="white" stroke="#d7e7f4" />
        <circle cx="17" cy="17.5" r="9" />
        <rect x="33" y="12" width="47" height="4" rx="2" fill="#7890b1" />
        <rect x="33" y="21" width="32" height="3" rx="1.5" fill="#c7d9ee" />
        <rect x="98" y="13" width="25" height="9" rx="4.5" opacity=".58" />
      </g>
    </defs>
    <rect width="560" height="445" fill="url(#layer-grid)" mask="url(#layer-mask)" opacity=".42" />
    <g fill="none" stroke="#80aae3">
      <path d="M71 91h12m-6-6v12m368 252h12m-6-6v12M461 70h12m-6-6v12M93 349h12m-6-6v12" />
      <path d="M85 139v149m390-149v149M280 214v168" stroke-dasharray="4 5" />
    </g>
    <g transform="matrix(.9 .45 -.9 .45 280 43)">
      <use
        href="#layer-plate"
        x="192"
        y="192"
        fill="#5478e5"
        opacity=".29"
        filter="url(#layer-blur)"
      />
      <g transform="translate(164 164)">
        <use href="#layer-plate" x="10" y="10" fill="#7597ec" />
        <use href="#layer-plate" x="6" y="6" fill="#9dbcff" stroke="#cbdfff" stroke-width="2" />
        <use href="#layer-plate" fill="url(#layer-core)" stroke="#e3f1ff" stroke-width="3" />
        <rect x="10" y="10" width="204" height="204" rx="11" stroke="#ffffff8f" fill="none" />
        <path
          d="M40 207h19m4 0h3m4 0h3m132-38v3m0 5v3m0 5v3"
          stroke="white"
          stroke-width="3"
          stroke-linecap="round"
        />
      </g>
      <g transform="translate(82 82)">
        <use
          href="#layer-plate"
          x="26"
          y="26"
          filter="url(#layer-blur)"
          fill="#426bbd"
          opacity=".3"
        />
        <use href="#layer-stack" fill="#249e98" />
        <use href="#layer-block" fill="url(#layer-module)" stroke="#d5fff6" stroke-width="2" />
        <g transform="translate(119 0)">
          <use href="#layer-stack" fill="#378ed5" />
          <use
            href="#layer-block"
            fill="url(#layer-module-blue)"
            stroke="#dbffff"
            stroke-width="2"
          />
        </g>
        <g transform="translate(0 119)">
          <use href="#layer-stack" fill="#27baa3" />
          <use href="#layer-block" fill="url(#layer-module)" stroke="#e0fff7" stroke-width="2" />
        </g>
        <g transform="translate(119 119)">
          <use href="#layer-stack" fill="#4396d7" />
          <use
            href="#layer-block"
            fill="url(#layer-module-blue)"
            stroke="#dbffff"
            stroke-width="2"
          />
        </g>
      </g>
      <g class="application-layer">
        <use
          href="#layer-plate"
          x="32"
          y="32"
          fill="#2274b3"
          opacity=".24"
          filter="url(#layer-blur)"
        />
        <use href="#layer-plate" x="9" y="9" fill="#abcced" />
        <use href="#layer-plate" x="5" y="5" fill="#d8eefa" stroke="#ecffff" stroke-width="2" />
        <use href="#layer-plate" fill="url(#layer-ui)" stroke="#dceaff" stroke-width="2" />
        <g transform="translate(0 224) rotate(-90)">
          <g fill="#abc5e0">
            <circle cx="20" cy="17" r="3.2" />
            <circle cx="31" cy="17" r="3.2" />
            <circle cx="42" cy="17" r="3.2" />
          </g>
          <path d="M10 33h204" stroke="#d1e4f9" />
          <rect x="11" y="44" width="54" height="168" rx="9" fill="url(#layer-menu)" />
          <rect x="19" y="75" width="38" height="14" rx="4" fill="#ffffff4d" />
          <path
            d="M23 59h15m-15 23h30m-30 18h21m-21 18h26m-26 18h17"
            stroke="white"
            opacity=".93"
            stroke-linecap="round"
            stroke-width="4"
          />
          <rect x="76" y="52" width="61" height="10" rx="4" fill="#637fa8" />
          <rect x="169" y="48" width="43" height="18" rx="5" fill="#47cea1" />
          <use href="#layer-item" x="76" y="80" fill="#56d4ab" />
          <use href="#layer-item" x="76" y="124" fill="#71adff" />
          <use href="#layer-item" x="76" y="168" fill="#979af7" />
        </g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.app-layers {
  display: block;
  width: 100%;
  max-width: 570px;
  margin: auto;
  background: radial-gradient(ellipse closest-side, #6cb5ff12, transparent);
}
</style>
