<script setup>
import { ref } from 'vue'

const props = defineProps({
  meta: { type: Object, required: true },
  enonce: { type: String, required: true },
  savoir: { type: Array, default: () => [] },
  indices: { type: Array, default: () => [] },
})

const indicesReveles = ref(0)
const revelerSuivant = () => {
  if (indicesReveles.value < props.indices.length) indicesReveles.value++
}

const niveauCouleurs = {
  1: { couleur: '#3B82F6', bg: '#EFF6FF', label: 'Fondamentaux' },
  2: { couleur: '#10B981', bg: '#ECFDF5', label: 'Composants' },
  3: { couleur: '#8B5CF6', bg: '#F5F3FF', label: 'État & Router' },
  4: { couleur: '#F59E0B', bg: '#FFFBEB', label: 'Async & API' },
  5: { couleur: '#EF4444', bg: '#FEF2F2', label: 'Logique Métier' },
}

const niveauInfo = niveauCouleurs[props.meta.niveau] ?? niveauCouleurs[1]

const savoirOuvert = ref(null)
const toggleSavoir = (index) => {
  savoirOuvert.value = savoirOuvert.value === index ? null : index
}
</script>

<template>
  <div class="exercise-page">
    <!-- ── Header ─────────────────────────────────────────────────────────── -->
    <header class="ex-header" :style="{ borderColor: niveauInfo.couleur }">
      <RouterLink to="/" class="back-btn">← Accueil</RouterLink>

      <div class="ex-header-center">
        <span
          class="niveau-badge"
          :style="{ background: niveauInfo.bg, color: niveauInfo.couleur }"
        >
          Niveau {{ meta.niveau }} — {{ niveauInfo.label }}
        </span>
        <h1 class="ex-title">
          <span class="ex-num" :style="{ color: niveauInfo.couleur }">{{ String(meta.numero).padStart(2, '0') }}</span>
          {{ meta.titre }}
        </h1>
      </div>

      <div class="concepts-list">
        <span
          v-for="c in meta.concepts"
          :key="c"
          class="concept-tag"
          :style="{ borderColor: niveauInfo.couleur, color: niveauInfo.couleur }"
        >{{ c }}</span>
      </div>
    </header>

    <!-- ── Body ──────────────────────────────────────────────────────────── -->
    <div class="ex-body">
      <!-- Instructions panel (left) -->
      <aside class="instructions-panel">
        <!-- Énoncé -->
        <section class="panel-section">
          <h2 class="section-title">🎯 Énoncé</h2>
          <div class="enonce-text" v-html="enonce"></div>
        </section>

        <!-- À savoir -->
        <section v-if="savoir.length" class="panel-section">
          <h2 class="section-title">📚 À savoir</h2>
          <div
            v-for="(item, i) in savoir"
            :key="i"
            class="savoir-item"
            :class="{ open: savoirOuvert === i }"
          >
            <button class="savoir-toggle" @click="toggleSavoir(i)">
              <span>{{ item.titre }}</span>
              <span class="chevron">{{ savoirOuvert === i ? '▲' : '▼' }}</span>
            </button>
            <div v-if="savoirOuvert === i" class="savoir-body">
              <p class="savoir-texte" v-html="item.texte"></p>
              <pre v-if="item.code" class="code-block"><code>{{ item.code }}</code></pre>
              <p v-if="item.lien" class="savoir-lien">
                📖 <a :href="item.lien" target="_blank" rel="noopener">Documentation officielle</a>
              </p>
            </div>
          </div>
        </section>

        <!-- Indices progressifs -->
        <section v-if="indices.length" class="panel-section">
          <h2 class="section-title">💡 Indices</h2>
          <div class="indices-container">
            <div
              v-for="(indice, i) in indices"
              :key="i"
              class="indice-item"
              :class="{ revealed: i < indicesReveles }"
            >
              <div v-if="i < indicesReveles" class="indice-revealed">
                <span class="indice-num" :style="{ background: niveauInfo.couleur }">{{ i + 1 }}</span>
                <span v-html="indice"></span>
              </div>
              <div v-else class="indice-hidden">
                🔒 Indice {{ i + 1 }} — pas encore révélé
              </div>
            </div>

            <button
              v-if="indicesReveles < indices.length"
              class="reveal-btn"
              :style="{ background: niveauInfo.couleur }"
              @click="revelerSuivant"
            >
              Révéler l'indice {{ indicesReveles + 1 }} / {{ indices.length }}
            </button>
            <p v-else class="all-revealed">✅ Tous les indices ont été révélés</p>
          </div>
        </section>
      </aside>

      <!-- Exercise area (right) -->
      <main class="exercise-area">
        <div class="exercise-area-header">
          <span class="area-label">⚡ Zone d'exercice</span>
          <span class="area-hint">Modifie le fichier <code>.vue</code> dans VS Code — le résultat s'actualise ici</span>
        </div>
        <div class="exercise-content">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.exercise-page {
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* Header */
.ex-header {
  background: #fff;
  border-bottom: 3px solid;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.back-btn {
  color: #64748b;
  text-decoration: none;
  font-size: 0.875rem;
  white-space: nowrap;
  padding: 0.35rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  transition: all 0.15s;
}
.back-btn:hover { background: #f1f5f9; color: #1e293b; }

.ex-header-center { flex: 1; }

.niveau-badge {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  margin-bottom: 0.3rem;
}

.ex-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.ex-num {
  font-size: 1.5rem;
  font-weight: 900;
  line-height: 1;
}

.concepts-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.concept-tag {
  font-size: 0.7rem;
  font-weight: 600;
  font-family: monospace;
  padding: 0.2rem 0.5rem;
  border: 1.5px solid;
  border-radius: 0.25rem;
  white-space: nowrap;
}

/* Body layout */
.ex-body {
  flex: 1;
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 0;
  align-items: start;
}

/* Instructions panel */
.instructions-panel {
  background: #1e293b;
  color: #e2e8f0;
  min-height: calc(100vh - 80px);
  padding: 1.5rem;
  overflow-y: auto;
  position: sticky;
  top: 80px;
  max-height: calc(100vh - 80px);
}

.panel-section { margin-bottom: 2rem; }

.section-title {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
  margin: 0 0 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #334155;
}

.enonce-text {
  font-size: 0.9rem;
  line-height: 1.7;
  color: #cbd5e1;
}

.enonce-text ul {
  padding-left: 1.2rem;
  margin: 0.5rem 0;
}
.enonce-text li { margin-bottom: 0.3rem; }
.enonce-text strong { color: #f1f5f9; }
.enonce-text code {
  background: #334155;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.85em;
  color: #93c5fd;
}

/* À savoir */
.savoir-item { margin-bottom: 0.5rem; border-radius: 0.5rem; overflow: hidden; }

.savoir-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #334155;
  border: none;
  color: #e2e8f0;
  padding: 0.7rem 1rem;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  text-align: left;
  transition: background 0.15s;
}
.savoir-toggle:hover { background: #3d5068; }
.savoir-item.open .savoir-toggle { background: #3d5068; }

.chevron { font-size: 0.75rem; color: #94a3b8; }

.savoir-body { background: #263044; padding: 1rem; }

.savoir-texte {
  font-size: 0.85rem;
  line-height: 1.6;
  color: #cbd5e1;
  margin: 0 0 0.75rem;
}

.code-block {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  font-size: 0.78rem;
  line-height: 1.6;
  color: #a5f3fc;
  overflow-x: auto;
  margin: 0 0 0.5rem;
  white-space: pre;
}

.savoir-lien { font-size: 0.8rem; margin: 0; }
.savoir-lien a { color: #93c5fd; }

/* Indices */
.indices-container { display: flex; flex-direction: column; gap: 0.5rem; }

.indice-item { border-radius: 0.5rem; overflow: hidden; }

.indice-revealed {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  background: #263044;
  padding: 0.75rem;
  font-size: 0.85rem;
  color: #cbd5e1;
  line-height: 1.5;
}

.indice-num {
  color: white;
  font-size: 0.7rem;
  font-weight: 700;
  min-width: 1.4rem;
  height: 1.4rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.indice-hidden {
  background: #1a2840;
  border: 1px dashed #334155;
  padding: 0.6rem 0.75rem;
  font-size: 0.8rem;
  color: #475569;
  border-radius: 0.375rem;
}

.reveal-btn {
  margin-top: 0.5rem;
  border: none;
  color: white;
  padding: 0.6rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  width: 100%;
  transition: opacity 0.15s;
}
.reveal-btn:hover { opacity: 0.85; }

.all-revealed {
  text-align: center;
  font-size: 0.8rem;
  color: #10b981;
  margin: 0.5rem 0 0;
}

/* Exercise area */
.exercise-area { padding: 2rem; }

.exercise-area-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.area-label {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.area-hint {
  font-size: 0.78rem;
  color: #94a3b8;
}

.area-hint code {
  background: #e2e8f0;
  padding: 0.1em 0.4em;
  border-radius: 0.25rem;
  font-family: monospace;
}

.exercise-content {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 2rem;
  min-height: 400px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* Responsive */
@media (max-width: 900px) {
  .ex-body { grid-template-columns: 1fr; }
  .instructions-panel {
    position: static;
    max-height: none;
    min-height: auto;
  }
}
</style>
