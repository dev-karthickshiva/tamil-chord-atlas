<template>
  <div class="music-loader" role="status" data-nosnippet>
    <svg viewBox="0 0 180 72" aria-hidden="true">
      <g fill="none" stroke="currentColor" opacity=".24">
        <path v-for="i in 5" :key="i" :transform="`translate(0 ${i * 6})`"
          d="M0 25 C55 54 125 0 180 29" />
      </g>
      <g v-for="([x, y], i) in [[58, 50], [88, 40], [118, 33]]" :key="x"
        :transform="`translate(${x} ${y})`">
        <g class="note" :class="{ accent: i === 1 }" :style="{ animationDelay: `${i * 180}ms` }">
          <ellipse rx="7" ry="5" transform="rotate(-24)" />
          <path d="M5 -2v-21h2.5v21Q7.5 0 5 2Z" />
        </g>
      </g>
      <path class="spark" d="M39 17q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7M141 49q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5"/>
    </svg>
    <span><slot /></span>
  </div>
</template>

<style scoped>
.music-loader {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 10px;
  min-height: 220px;
  color: #304e3c;
  font: 500 14px/1.5 'DM Sans', sans-serif;
}
[data-theme='dark'] .music-loader { color: #d2ddce; }
svg {
  width: min(180px, 100%);
  fill: currentColor;
  mask-image: linear-gradient(90deg, transparent, black 24% 76%, transparent);
}
.note { transform-origin: center; transform-box: fill-box; }
.accent { fill: #ae593f; }
[data-theme='dark'] .accent { fill: #e1a487; }
.spark { fill: #d49a3e; }

@media (prefers-reduced-motion: no-preference) {
  .note { animation: play 1.65s ease-in-out infinite; }
  @keyframes play {
    0%, 44%, 100% { transform: translateY(0); }
    20% { transform: translateY(-7px) rotate(6deg); }
  }
}
</style>
