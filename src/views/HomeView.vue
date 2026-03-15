<script setup>
import { exercises, niveaux } from '@/data/exercises.js'

const exercicesByNiveau = niveaux.map((n) => ({
  ...n,
  exercises: exercises.filter((e) => e.niveau === n.id),
}))
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">
          Maîtrise <span class="highlight">Vue.js</span><br />par la pratique
        </h1>
        <p class="hero-desc">
          20 exercices progressifs — des bases réactives jusqu'à la logique métier réelle.
          Chaque exercice inclut une mini-documentation, des exemples de code et des indices
          progressifs pour t'accompagner sans tout te donner.
        </p>
        <div class="hero-stats">
          <div class="stat">
            <span class="stat-num">20</span>
            <span class="stat-label">Exercices</span>
          </div>
          <div class="stat">
            <span class="stat-num">5</span>
            <span class="stat-label">Niveaux</span>
          </div>
          <div class="stat">
            <span class="stat-num">∞</span>
            <span class="stat-label">Logique</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Levels -->
    <div class="levels-container">
      <section v-for="niveau in exercicesByNiveau" :key="niveau.id" class="niveau-section">
        <div class="niveau-header">
          <div class="niveau-info">
            <span class="niveau-emoji">{{ niveau.emoji }}</span>
            <div>
              <h2 class="niveau-title">Niveau {{ niveau.id }} — {{ niveau.label }}</h2>
              <p class="niveau-desc">{{ niveau.description }}</p>
            </div>
          </div>
          <span
            class="niveau-count"
            :style="{ background: niveau.bg, color: niveau.couleur }"
          >
            {{ niveau.exercises.length }} exercices
          </span>
        </div>

        <div class="exercises-grid">
          <RouterLink
            v-for="ex in niveau.exercises"
            :key="ex.id"
            :to="ex.route"
            class="exercise-card"
          >
            <div class="card-num" :style="{ color: niveau.couleur }">
              {{ String(ex.id).padStart(2, '0') }}
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ ex.titre }}</h3>
              <p class="card-desc">{{ ex.description }}</p>
              <div class="card-concepts">
                <span
                  v-for="c in ex.concepts"
                  :key="c"
                  class="concept-pill"
                  :style="{ background: niveau.bg, color: niveau.couleur }"
                  >{{ c }}</span
                >
              </div>
            </div>
            <div class="card-arrow" :style="{ color: niveau.couleur }">→</div>
          </RouterLink>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home { padding-bottom: 4rem; }

/* Hero */
.hero {
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  padding: 4rem 2rem;
  text-align: center;
}
.hero-content { max-width: 700px; margin: 0 auto; }
.hero-title {
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 900;
  color: #f1f5f9;
  line-height: 1.1;
  margin-bottom: 1.25rem;
  letter-spacing: -0.03em;
}
.highlight {
  background: linear-gradient(135deg, #42d392, #647eff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-desc {
  font-size: 1rem;
  color: #94a3b8;
  line-height: 1.7;
  max-width: 560px;
  margin: 0 auto 2rem;
}
.hero-stats { display: flex; justify-content: center; gap: 3rem; }
.stat { display: flex; flex-direction: column; align-items: center; }
.stat-num { font-size: 2rem; font-weight: 900; color: #42d392; line-height: 1; }
.stat-label {
  font-size: 0.75rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-top: 0.25rem;
}

/* Levels */
.levels-container { max-width: 1100px; margin: 0 auto; padding: 2.5rem 1.5rem 0; }
.niveau-section { margin-bottom: 3rem; }
.niveau-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.niveau-info { display: flex; align-items: center; gap: 0.75rem; }
.niveau-emoji { font-size: 1.5rem; }
.niveau-title { font-size: 1.1rem; font-weight: 700; color: #1e293b; }
.niveau-desc { font-size: 0.85rem; color: #64748b; margin-top: 0.1rem; }
.niveau-count { font-size: 0.75rem; font-weight: 700; padding: 0.3rem 0.75rem; border-radius: 999px; }

/* Cards grid */
.exercises-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 0.75rem;
}
.exercise-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1.25rem;
  text-decoration: none;
  color: inherit;
  transition: all 0.15s;
}
.exercise-card:hover {
  border-color: #cbd5e1;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.07);
  transform: translateY(-1px);
}
.card-num { font-size: 1.75rem; font-weight: 900; line-height: 1; flex-shrink: 0; opacity: 0.35; min-width: 2rem; }
.card-body { flex: 1; min-width: 0; }
.card-title { font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 0.35rem; }
.card-desc { font-size: 0.8rem; color: #64748b; line-height: 1.5; margin-bottom: 0.6rem; }
.card-concepts { display: flex; flex-wrap: wrap; gap: 0.3rem; }
.concept-pill {
  font-size: 0.68rem;
  font-weight: 600;
  font-family: monospace;
  padding: 0.15rem 0.4rem;
  border-radius: 0.25rem;
}
.card-arrow { font-size: 1.1rem; flex-shrink: 0; opacity: 0; transition: opacity 0.15s; align-self: center; }
.exercise-card:hover .card-arrow { opacity: 1; }
</style>
