<script setup>
defineProps({ page: { type: Object, required: true } })
</script>
<template>
  <main class="wrap main-content editorial-page">
    <div class="page-heading"><div><p class="section-label">{{ page.label }}</p><h1>{{ page.title }}</h1><p>{{ page.summary }}</p></div></div>
    <article class="editorial-copy">
      <section v-for="section in page.sections" :key="section.title">
        <h2>{{ section.title }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
        <ul v-if="section.links"><li v-for="link in section.links" :key="link.href"><a :href="link.href">{{ link.label }}</a></li></ul>
      </section>
      <p><a href="/learn/">All learning guides</a> · <a href="/catalog/">Browse the catalog</a></p>
    </article>
  </main>
</template>
<style scoped>
.editorial-page { padding-bottom: 64px; }
.editorial-copy { max-width: 760px; font-size: 16px; line-height: 1.8; overflow-wrap: anywhere; }
.editorial-copy section { margin-bottom: 32px; }
.editorial-copy h2 { font: 400 clamp(22px,3vw,30px)/1.3 'Lora',Georgia,serif; margin-bottom: 12px; }
.editorial-copy p { margin-bottom: 16px; }
.editorial-copy ul { padding-left: 24px; }
.editorial-copy a { text-decoration: underline; text-underline-offset: 3px; }
</style>
