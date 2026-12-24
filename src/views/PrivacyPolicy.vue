<script setup>
import { privacyPolicy } from '../privacy.js'
</script>

<template>
  <main class="wrap main-content privacy-page">
    <div class="page-heading">
      <div>
        <p class="section-label">YOUR INFORMATION</p>
        <h1>{{ privacyPolicy.title }}</h1>
        <p>Last updated <time :datetime="privacyPolicy.updated">{{ privacyPolicy.updatedLabel }}</time></p>
      </div>
    </div>
    <article class="privacy-copy" aria-label="Privacy policy details">
      <p class="privacy-intro">{{ privacyPolicy.intro }}</p>
      <section v-for="section in privacyPolicy.sections" :key="section.id" :aria-labelledby="section.id" class="privacy-section">
        <h2 :id="section.id" class="privacy-heading">{{ section.title }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph" class="privacy-paragraph">{{ paragraph }}</p>
        <ul v-if="section.links" class="privacy-links">
          <li v-for="link in section.links" :key="link.href"><a :href="link.href">{{ link.label }}</a></li>
        </ul>
      </section>
    </article>
  </main>
</template>

<style scoped>
.privacy-page { padding-bottom: 80px; }
.privacy-copy { max-width: 760px; font-size: 16px; line-height: 1.8; overflow-wrap: anywhere; }
.privacy-intro { font-size: 18px; }
.privacy-section { margin-top: 36px; }
.privacy-heading { font: 400 clamp(24px, 3vw, 30px)/1.3 'Lora', Georgia, serif; scroll-margin-top: 24px; }
.privacy-paragraph { margin-bottom: 16px; }
.privacy-links { padding-left: 22px; }
.privacy-links li { padding: 4px 0; }
.privacy-links a { text-decoration: underline; text-underline-offset: 3px; }
.privacy-links a:hover { color: #a65f43; }
:global([data-theme='dark']) .privacy-links a:hover { color: #e1a487; }
@media (max-width: 650px) { .privacy-page { padding-bottom: 48px; } }
</style>
