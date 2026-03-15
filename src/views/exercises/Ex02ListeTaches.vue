<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 2,
  titre: 'La Liste de Tâches',
  niveau: 1,
  concepts: ['v-for', 'v-model', 'v-if', 'methods'],
}

const enonce = `
<p>Tu vas construire une <strong>liste de tâches</strong> (todo list) complète.</p>
<ul>
  <li><strong>Ajouter</strong> une tâche en tapant dans le champ et en appuyant sur <code>Entrée</code> ou en cliquant sur « Ajouter »</li>
  <li><strong>Cocher</strong> une tâche pour la marquer comme faite (texte barré + opacité réduite)</li>
  <li><strong>Supprimer</strong> une tâche avec le bouton ✕</li>
  <li>Afficher le <strong>nombre de tâches restantes</strong> via une computed</li>
  <li>Afficher un message « Aucune tâche » si la liste est vide</li>
</ul>
`

const savoir = [
  {
    titre: 'v-for — itérer sur un tableau',
    texte: `<code>v-for</code> répète un élément pour chaque item d'un tableau. Toujours fournir un <code>:key</code> unique pour que Vue puisse identifier chaque élément efficacement.`,
    code: `const fruits = ref(['pomme', 'banane', 'cerise'])

// Template :
// <li v-for="fruit in fruits" :key="fruit">
//   {{ fruit }}
// </li>

// Avec index :
// <li v-for="(fruit, index) in fruits" :key="index">
//   {{ index + 1 }}. {{ fruit }}
// </li>`,
    lien: 'https://fr.vuejs.org/guide/essentials/list.html',
  },
  {
    titre: 'v-model — liaison bidirectionnelle',
    texte: `<code>v-model</code> synchronise automatiquement la valeur d'un <code>&lt;input&gt;</code> avec une ref. C'est un raccourci pour <code>:value</code> + <code>@input</code>.`,
    code: `const nom = ref('')

// <input v-model="nom" placeholder="Ton nom" />
// <p>Bonjour {{ nom }} !</p>

// Équivalent long :
// <input :value="nom" @input="nom = $event.target.value" />`,
    lien: 'https://fr.vuejs.org/guide/essentials/forms.html',
  },
  {
    titre: 'v-if / v-else — rendu conditionnel',
    texte: `<code>v-if</code> ajoute ou retire vraiment l'élément du DOM. <code>v-show</code> le cache avec CSS. Pour des affichages qui changent souvent, préfère <code>v-show</code>. Pour des blocs rarement affichés, utilise <code>v-if</code>.`,
    code: `// v-if / v-else
// <p v-if="taches.length === 0">Aucune tâche !</p>
// <ul v-else> ... </ul>

// v-show (reste dans le DOM)
// <div v-show="estVisible">Visible</div>`,
    lien: 'https://fr.vuejs.org/guide/essentials/conditional.html',
  },
  {
    titre: 'Méthodes — manipuler les tableaux',
    texte: `Pour modifier un tableau réactif, on mute directement <code>.value</code>. Les méthodes <code>push</code>, <code>filter</code> et <code>splice</code> sont les plus utiles.`,
    code: `// Ajouter
taches.value.push({ id: Date.now(), texte: 'Nouvelle', faite: false })

// Supprimer par id
taches.value = taches.value.filter(t => t.id !== id)

// Basculer une propriété
const tache = taches.value.find(t => t.id === id)
tache.faite = !tache.faite`,
  },
]

const indices = [
  `Déclare : <code>const taches = ref([...])</code> avec quelques tâches initiales, et <code>const nouvelleTache = ref('')</code>`,
  `Pour ajouter : <code>if (nouvelleTache.value.trim()) { taches.value.push({ id: Date.now(), texte: nouvelleTache.value.trim(), faite: false }); nouvelleTache.value = '' }</code>`,
  `Pour supprimer : <code>taches.value = taches.value.filter(t => t.id !== id)</code>. Pour le compteur : <code>computed(() => taches.value.filter(t => !t.faite).length)</code>`,
]

// ── Code de l'étudiant ────────────────────────────────────────────────────

// TODO 1 : Déclare "nouvelleTache" comme ref vide
const nouvelleTache = ref('')

// TODO 2 : Déclare "taches" avec 2 tâches d'exemple
// Chaque tâche : { id: Number, texte: String, faite: Boolean }
const taches = ref([
  { id: 1, texte: 'Apprendre Vue.js', faite: false },
  { id: 2, texte: 'Créer un projet', faite: true },
])

// TODO 3 : Computed "tachesRestantes" — nombre de tâches non faites
const tachesRestantes = computed(() => taches.value.filter(t => !t.faite).length)

// TODO 4 : Fonction ajouterTache()
function ajouterTache() {
  if (nouvelleTache.value.trim()) {
    taches.value.push({
      id: Date.now(),
      texte: nouvelleTache.value.trim(),
      faite: false,
    })
    nouvelleTache.value = ''
  }
}

// TODO 5 : Fonction supprimerTache(id)
function supprimerTache(id) {
  taches.value = taches.value.filter(t => t.id !== id)
}

// TODO 6 : Fonction basculerTache(id) — inverse tache.faite
function basculerTache(id) {
  const tache = taches.value.find(t => t.id === id)
  if (tache) tache.faite = !tache.faite
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- Champ d'ajout — ajoute v-model et @keyup.enter -->
      <div class="saisie">
        <input
          v-model="nouvelleTache"
          @keyup.enter="ajouterTache"
          class="champ"
          placeholder="Nouvelle tâche…"
          type="text"
        />
        <button class="btn-ajouter" @click="ajouterTache">Ajouter</button>
      </div>

      <!-- Compteur — ajoute l'interpolation -->
      <p class="compteur">
        <span class="badge">{{ tachesRestantes }}</span>
        tâche{{ tachesRestantes !== 1 ? 's' : '' }} restante{{ tachesRestantes !== 1 ? 's' : '' }}
      </p>

      <!-- Liste vide — ajoute v-if/v-else -->
      <p v-if="taches.length === 0" class="vide">
        🎉 Aucune tâche — profites-en !
      </p>

      <!-- Liste — ajoute v-for et :key -->
      <ul v-else class="liste">
        <li
          v-for="tache in taches"
          :key="tache.id"
          class="tache"
          :class="{ faite: tache.faite }"
        >
          <!-- Checkbox — ajoute @change -->
          <input
            type="checkbox"
            class="checkbox"
            :checked="tache.faite"
            @change="basculerTache(tache.id)"
          />

          <!-- Texte de la tâche -->
          <span class="texte">{{ tache.texte }}</span>

          <!-- Bouton supprimer — ajoute @click -->
          <button class="btn-suppr" @click="supprimerTache(tache.id)" title="Supprimer">✕</button>
        </li>
      </ul>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  max-width: 480px;
  margin: 0 auto;
}

.saisie {
  display: flex;
  gap: 0.5rem;
}

.champ {
  flex: 1;
  padding: 0.6rem 0.9rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

.champ:focus {
  border-color: #6366f1;
}

.btn-ajouter {
  padding: 0.6rem 1.2rem;
  background-color: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.btn-ajouter:hover {
  background-color: #4f46e5;
}

.compteur {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  font-size: 0.9rem;
  margin: 0;
}

.badge {
  background-color: #6366f1;
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
  padding: 0.1rem 0.55rem;
  border-radius: 999px;
  min-width: 1.5rem;
  text-align: center;
}

.vide {
  text-align: center;
  color: #94a3b8;
  font-size: 1rem;
  padding: 2rem;
  background: #f8fafc;
  border-radius: 10px;
  margin: 0;
}

.liste {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.tache {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  transition: opacity 0.25s, background-color 0.2s;
}

.tache.faite {
  opacity: 0.5;
  background: #f8fafc;
}

.tache.faite .texte {
  text-decoration: line-through;
  color: #94a3b8;
}

.checkbox {
  width: 1.1rem;
  height: 1.1rem;
  cursor: pointer;
  accent-color: #6366f1;
  flex-shrink: 0;
}

.texte {
  flex: 1;
  font-size: 0.95rem;
  color: #1e293b;
}

.btn-suppr {
  background: none;
  border: none;
  color: #cbd5e1;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  transition: color 0.2s, background-color 0.2s;
  flex-shrink: 0;
}

.btn-suppr:hover {
  color: #ef4444;
  background-color: #fee2e2;
}
</style>
