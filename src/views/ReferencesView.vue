<script setup>
import { ref } from 'vue'
import { sections } from '@/data/referencesData.js'


const ouvert = ref(null)
const toggle = (id) => {
  ouvert.value = ouvert.value === id ? null : id
}
</script>

<template>
  <div class="references-page">
    <header class="ref-header">
      <div class="ref-header-content">
        <h1>📖 Références Vue.js</h1>
        <p>Un mémo rapide des concepts essentiels. Consulte cette page à tout moment pendant tes exercices.</p>
      </div>
    </header>

    <div class="ref-body">
      <!-- Table des matières -->
      <nav class="toc">
        <h2 class="toc-title">Sommaire</h2>
        <ul class="toc-list">
          <li v-for="s in sections" :key="s.id">
            <a :href="'#' + s.id" class="toc-link">
              {{ s.emoji }} {{ s.titre }}
            </a>
          </li>
        </ul>
      </nav>

      <!-- Sections -->
      <main class="ref-content">
        <section
          v-for="section in sections"
          :key="section.id"
          :id="section.id"
          class="ref-section"
        >
          <button class="section-header" @click="toggle(section.id)">
            <span class="section-emoji">{{ section.emoji }}</span>
            <h2 class="section-titre">{{ section.titre }}</h2>
            <span class="section-chevron">{{ ouvert === section.id ? '▲' : '▼' }}</span>
          </button>

          <div v-if="ouvert === section.id" class="section-body">
            <div v-for="(bloc, i) in section.contenu" :key="i" class="bloc">
              <h3 class="bloc-titre">{{ bloc.sous_titre }}</h3>
              <p class="bloc-texte" v-html="bloc.texte"></p>
              <pre v-if="bloc.code" class="code-block"><code>{{ bloc.code }}</code></pre>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.references-page { min-height: 100vh; background: #f8fafc; }

.ref-header {
  background: linear-gradient(135deg, #0f172a, #1e293b);
  padding: 3rem 2rem;
}
.ref-header-content { max-width: 900px; margin: 0 auto; }
.ref-header h1 { font-size: 2rem; font-weight: 800; color: #f1f5f9; margin-bottom: 0.5rem; }
.ref-header p { color: #94a3b8; font-size: 0.95rem; }

.ref-body {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 2rem;
  align-items: start;
}

/* TOC */
.toc {
  position: sticky;
  top: 80px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1.25rem;
}
.toc-title { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 0.75rem; }
.toc-list { list-style: none; }
.toc-link {
  display: block;
  font-size: 0.82rem;
  color: #475569;
  text-decoration: none;
  padding: 0.3rem 0.5rem;
  border-radius: 0.375rem;
  transition: all 0.12s;
  line-height: 1.4;
  margin-bottom: 0.1rem;
}
.toc-link:hover { background: #f1f5f9; color: #1e293b; }

/* Sections */
.ref-section {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  margin-bottom: 0.75rem;
  overflow: hidden;
}
.section-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: none;
  border: none;
  padding: 1.25rem;
  cursor: pointer;
  text-align: left;
  transition: background 0.12s;
}
.section-header:hover { background: #f8fafc; }
.section-emoji { font-size: 1.25rem; flex-shrink: 0; }
.section-titre { flex: 1; font-size: 1rem; font-weight: 700; color: #1e293b; }
.section-chevron { color: #94a3b8; font-size: 0.75rem; }

.section-body { padding: 0 1.25rem 1.25rem; border-top: 1px solid #f1f5f9; }

.bloc { margin-top: 1.5rem; }
.bloc-titre { font-size: 0.875rem; font-weight: 700; color: #374151; margin-bottom: 0.5rem; }
.bloc-texte {
  font-size: 0.875rem;
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 0.75rem;
}
.bloc-texte :deep(code) {
  background: #f1f5f9;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.85em;
  color: #3b82f6;
}
.bloc-texte :deep(strong) { color: #1e293b; }

.code-block {
  background: #0f172a;
  border-radius: 0.5rem;
  padding: 1rem 1.25rem;
  font-size: 0.8rem;
  line-height: 1.6;
  color: #a5f3fc;
  overflow-x: auto;
  white-space: pre;
}

@media (max-width: 700px) {
  .ref-body { grid-template-columns: 1fr; }
  .toc { position: static; }
}
</style>
