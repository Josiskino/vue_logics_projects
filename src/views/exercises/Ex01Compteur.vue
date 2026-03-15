<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 1,
  titre: 'Le Compteur Interactif',
  niveau: 1,
  concepts: ['ref', 'computed', '@click', '{{ }}'],
}

const enonce = `
<p>Tu vas construire un <strong>compteur interactif</strong> qui réagit aux clics de l'utilisateur.</p>
<ul>
  <li>Affiche la valeur actuelle du compteur dans un <strong>cercle coloré</strong></li>
  <li>Ajoute trois boutons : <code>−</code>, <code>Reset</code> et <code>+</code></li>
  <li>Crée une <strong>computed</strong> <code>statut</code> qui retourne <code>'positif'</code>, <code>'négatif'</code> ou <code>'zero'</code></li>
  <li>La couleur du cercle et du label doit changer dynamiquement selon le statut</li>
</ul>
`

const savoir = [
  {
    titre: 'ref() — valeurs réactives',
    texte: `<code>ref()</code> crée une valeur réactive. Dans le <strong>script</strong>, on accède à la valeur via <code>.value</code>. Dans le <strong>template</strong>, Vue retire automatiquement le <code>.value</code>.`,
    code: `const compteur = ref(0)

// Dans le script :
compteur.value++        // ✓ avec .value
console.log(compteur.value)  // 1

// Dans le template :
// {{ compteur }}       ← pas besoin de .value`,
    lien: 'https://fr.vuejs.org/guide/essentials/reactivity-fundamentals.html',
  },
  {
    titre: 'computed() — valeurs calculées',
    texte: `<code>computed()</code> dérive automatiquement une valeur depuis d'autres réfs. Elle se <strong>recalcule uniquement</strong> quand ses dépendances changent — très efficace.`,
    code: `const prix = ref(100)
const tva = ref(0.2)

const prixTTC = computed(() => {
  return prix.value * (1 + tva.value)
})

// prixTTC.value → 120
// Si prix change → prixTTC se met à jour seul`,
    lien: 'https://fr.vuejs.org/guide/essentials/computed.html',
  },
  {
    titre: '@click — gestion des événements',
    texte: `<code>@click</code> est le raccourci de <code>v-on:click</code>. On peut passer une <strong>référence de méthode</strong> ou une <strong>expression inline</strong> directement.`,
    code: `// Référence de méthode
<button @click="incrementer">+</button>

// Expression inline
<button @click="compteur++">+</button>

// Avec argument
<button @click="changerDe(5)">+5</button>`,
  },
]

const indices = [
  `Importe <code>ref</code> et <code>computed</code> depuis <code>'vue'</code>. Déclare ensuite : <code>const compteur = ref(0)</code>`,
  `La computed <code>statut</code> : si <code>compteur.value > 0</code> retourne <code>'positif'</code>, si <code>< 0</code> retourne <code>'negatif'</code>, sinon <code>'zero'</code>`,
  `Pour la couleur dynamique, utilise <code>:class="statut"</code> sur le cercle et définis des classes CSS <code>.positif</code>, <code>.negatif</code> et <code>.zero</code> avec des couleurs différentes`,
]

// ── Code de l'étudiant ────────────────────────────────────────────────────

// TODO 1 : Déclare une ref "compteur" initialisée à 0
const compteur = ref(0)

// TODO 2 : Crée une computed "statut" qui retourne 'positif', 'negatif' ou 'zero'
const statut = computed(() => {
  if (compteur.value > 0) return 'positif'
  if (compteur.value < 0) return 'negatif'
  return 'zero'
})

// TODO 3 : Crée une computed "labelStatut" pour l'affichage (avec accent)
const labelStatut = computed(() => {
  if (compteur.value > 0) return 'positif'
  if (compteur.value < 0) return 'négatif'
  return 'zéro'
})

// TODO 4 : Écris les fonctions incrementer(), decrementer() et reinitialiser()
function incrementer() {
  compteur.value++
}

function decrementer() {
  compteur.value--
}

function reinitialiser() {
  compteur.value = 0
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- Cercle affichant la valeur — ajoute :class="statut" -->
      <div class="cercle" :class="statut">
        <span class="valeur">{{ compteur }}</span>
      </div>

      <!-- Label statut — ajoute :class="statut" -->
      <div class="label-statut" :class="statut">
        {{ labelStatut }}
      </div>

      <!-- Boutons — ajoute @click sur chacun -->
      <div class="boutons">
        <button class="btn btn-moins" @click="decrementer">−</button>
        <button class="btn btn-reset" @click="reinitialiser">Reset</button>
        <button class="btn btn-plus" @click="incrementer">+</button>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 2rem;
}

.cercle {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s ease, border-color 0.3s ease;
  border: 4px solid transparent;
}

.cercle .valeur {
  font-size: 3rem;
  font-weight: 700;
  color: #fff;
}

.label-statut {
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 0.25rem 1rem;
  border-radius: 999px;
  transition: background-color 0.3s ease, color 0.3s ease;
}

/* Classes dynamiques selon le statut */
.cercle.positif { background-color: #22c55e; border-color: #16a34a; }
.cercle.negatif { background-color: #ef4444; border-color: #dc2626; }
.cercle.zero    { background-color: #94a3b8; border-color: #64748b; }

.label-statut.positif { background-color: #dcfce7; color: #15803d; }
.label-statut.negatif { background-color: #fee2e2; color: #b91c1c; }
.label-statut.zero    { background-color: #f1f5f9; color: #475569; }

.boutons {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.btn {
  padding: 0.6rem 1.4rem;
  border: none;
  border-radius: 8px;
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.1s ease, opacity 0.2s;
}

.btn:active {
  transform: scale(0.95);
}

.btn-moins  { background-color: #fee2e2; color: #b91c1c; }
.btn-plus   { background-color: #dcfce7; color: #15803d; }
.btn-reset  { background-color: #f1f5f9; color: #475569; font-size: 0.9rem; padding: 0.6rem 1.2rem; }

.btn:hover  { opacity: 0.85; }
</style>
