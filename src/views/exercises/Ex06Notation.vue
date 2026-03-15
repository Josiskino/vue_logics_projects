<script setup>
import { ref, computed, defineComponent } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 6,
  titre: 'Système de Notation par Étoiles',
  niveau: 2,
  concepts: ['defineEmits', 'emit', 'v-for', 'child→parent events'],
}

const enonce = `
<p>Tu vas créer un <strong>système de notation par étoiles</strong> illustrant la communication <strong>enfant → parent</strong>.</p>
<ul>
  <li>Le composant <code>NotationEtoiles</code> (enfant) affiche <strong>5 étoiles cliquables</strong></li>
  <li>Quand l'utilisateur clique sur une étoile, l'enfant <strong>émet</strong> la note choisie au parent</li>
  <li>Le parent <strong>reçoit</strong> la note et affiche : <code>Tu as noté X/5 étoiles</code></li>
  <li>Un <strong>commentaire</strong> s'affiche selon la note : 1-2 = "Peut mieux faire", 3 = "Correct", 4 = "Bien", 5 = "Excellent !"</li>
  <li>Les étoiles s'illuminent au survol et conservent l'état sélectionné</li>
</ul>
`

const savoir = [
  {
    titre: 'defineEmits() — déclarer et émettre des événements',
    texte: `<code>defineEmits()</code> déclare les événements qu'un composant peut envoyer à son parent. On appelle ensuite <code>emit('nom', valeur)</code> pour déclencher l'événement.`,
    code: `// Dans le composant enfant
const emit = defineEmits(['noter', 'fermer'])

function choisir(valeur) {
  emit('noter', valeur)   // envoie la valeur au parent
}

// Dans le composant parent
// <Enfant @noter="recevoirNote" />
function recevoirNote(valeur) {
  console.log('Note reçue :', valeur)
}`,
    lien: 'https://fr.vuejs.org/guide/components/events.html',
  },
  {
    titre: '@event — écouter les événements enfant dans le parent',
    texte: `Le parent écoute les événements de l'enfant avec <code>@nomEvenement</code> (raccourci de <code>v-on:nomEvenement</code>). La valeur émise est automatiquement passée en argument au handler.`,
    code: `<!-- Parent : écoute l'événement "noter" -->
<NotationEtoiles @noter="noteRecue = $event" />

<!-- Ou avec une méthode : -->
<NotationEtoiles @noter="traiterNote" />

// traiterNote reçoit automatiquement la valeur émise
function traiterNote(note) {
  noteRecue.value = note
}`,
  },
  {
    titre: ':class objet — classes dynamiques conditionnelles',
    texte: `La syntaxe <code>:class="{ nomClasse: condition }"</code> applique <code>nomClasse</code> uniquement si la condition est vraie. On peut combiner plusieurs classes dans le même objet.`,
    code: `// Étoile active si son index <= note sélectionnée
<span
  v-for="i in 5"
  :key="i"
  :class="{
    active: i <= noteSelectionnee,
    survol: i <= hoverNote
  }"
>
  ★
</span>

// CSS
.etoile.active { color: #f59e0b; }
.etoile.survol { color: #fcd34d; }`,
  },
]

const indices = [
  `Dans <code>NotationEtoiles</code>, déclare <code>const emit = defineEmits(['noter'])</code> puis appelle <code>emit('noter', i)</code> dans la fonction <code>cliquer(i)</code>.`,
  `Pour le hover, utilise une ref locale <code>hoverNote</code> dans l'enfant. Applique <code>@mouseenter="hoverNote = i"</code> et <code>@mouseleave="hoverNote = 0"</code> sur chaque étoile.`,
  `Dans le parent, écoute avec <code>@noter="noteParent = $event"</code>. Calcule le commentaire via une <code>computed</code> basée sur <code>noteParent</code>.`,
]

// ── Composant enfant simulé avec defineComponent ───────────────────────────

const NotationEtoiles = defineComponent({
  name: 'NotationEtoiles',

  // TODO enfant 1 : déclare les props (noteInitiale optionnelle)
  props: {
    noteInitiale: {
      type: Number,
      default: 0,
    },
  },

  // TODO enfant 2 : déclare l'événement 'noter' avec defineEmits
  emits: ['noter'],

  setup(props, { emit }) {
    // TODO enfant 3 : ref pour la note sélectionnée et pour le hover
    const noteSelectionnee = ref(props.noteInitiale)
    const hoverNote = ref(0)

    // TODO enfant 4 : fonction cliquer(i) qui émet la note
    function cliquer(i) {
      noteSelectionnee.value = i
      emit('noter', i)
    }

    return { noteSelectionnee, hoverNote, cliquer }
  },

  template: `
    <div class="etoiles-wrapper">
      <span
        v-for="i in 5"
        :key="i"
        class="etoile"
        :class="{
          active: i <= noteSelectionnee,
          survol: i <= hoverNote && hoverNote > 0
        }"
        @click="cliquer(i)"
        @mouseenter="hoverNote = i"
        @mouseleave="hoverNote = 0"
      >★</span>
    </div>
  `,
})

// ── Code de l'étudiant (composant parent) ─────────────────────────────────

// TODO parent 1 : déclare une ref "noteParent" initialisée à 0
const noteParent = ref(0)

// TODO parent 2 : crée une computed "commentaire" selon la note
const commentaire = computed(() => {
  if (noteParent.value === 0) return ''
  if (noteParent.value <= 2) return 'Peut mieux faire'
  if (noteParent.value === 3) return 'Correct'
  if (noteParent.value === 4) return 'Bien'
  return 'Excellent !'
})

// TODO parent 3 : crée une computed "couleurCommentaire" pour varier la couleur
const couleurCommentaire = computed(() => {
  if (noteParent.value <= 2) return '#ef4444'
  if (noteParent.value === 3) return '#f59e0b'
  if (noteParent.value === 4) return '#3b82f6'
  return '#22c55e'
})

// TODO parent 4 : écoute @noter sur <NotationEtoiles> et mets noteParent à jour
function recevoirNote(note) {
  noteParent.value = note
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <p class="instruction-parent">
        Clique sur une étoile ci-dessous — le composant enfant émet la note au parent :
      </p>

      <!-- Composant enfant — écoute l'événement @noter -->
      <NotationEtoiles @noter="recevoirNote" />

      <!-- Résultat affiché par le parent -->
      <div v-if="noteParent > 0" class="resultat">
        <div class="note-affichee">
          Tu as noté <strong>{{ noteParent }}/5</strong> étoiles
        </div>
        <div class="commentaire" :style="{ color: couleurCommentaire }">
          {{ commentaire }}
        </div>
      </div>

      <div v-else class="invite">
        Aucune note sélectionnée — clique sur les étoiles !
      </div>

      <!-- Schéma pédagogique -->
      <div class="schema">
        <div class="schema-box enfant-box">
          <span class="schema-label">Composant Enfant</span>
          <code>emit('noter', valeur)</code>
        </div>
        <div class="schema-arrow">→</div>
        <div class="schema-box parent-box">
          <span class="schema-label">Composant Parent</span>
          <code>@noter="recevoirNote"</code>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.75rem;
  padding: 2rem;
}

.instruction-parent {
  color: #64748b;
  font-size: 0.9rem;
  margin: 0;
}

/* Les styles des étoiles sont en global car le template du defineComponent
   n'est pas dans le scope scoped. On utilise :deep() pour les cibler. */
:deep(.etoiles-wrapper) {
  display: flex;
  gap: 0.5rem;
}

:deep(.etoile) {
  font-size: 3rem;
  cursor: pointer;
  color: #cbd5e1;
  transition: color 0.15s ease, transform 0.1s ease;
  user-select: none;
  line-height: 1;
}

:deep(.etoile.survol) {
  color: #fcd34d;
  transform: scale(1.15);
}

:deep(.etoile.active) {
  color: #f59e0b;
  transform: scale(1.1);
}

:deep(.etoile.active.survol) {
  color: #fbbf24;
  transform: scale(1.2);
}

.resultat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.note-affichee {
  font-size: 1.15rem;
  color: #1e293b;
}

.note-affichee strong {
  font-size: 1.4rem;
  color: #f59e0b;
}

.commentaire {
  font-size: 1.2rem;
  font-weight: 700;
  transition: color 0.3s ease;
}

.invite {
  color: #94a3b8;
  font-style: italic;
  font-size: 0.9rem;
}

/* Schéma pédagogique */
.schema {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.schema-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  padding: 0.75rem 1.25rem;
  border-radius: 0.5rem;
  font-size: 0.78rem;
}

.enfant-box {
  background: #eff6ff;
  border: 1.5px solid #bfdbfe;
}

.parent-box {
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
}

.schema-label {
  font-weight: 700;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #475569;
}

.schema-box code {
  background: rgba(0, 0, 0, 0.06);
  padding: 0.15em 0.4em;
  border-radius: 0.25rem;
  font-family: monospace;
  color: #1e293b;
}

.schema-arrow {
  font-size: 1.5rem;
  color: #10b981;
  font-weight: 700;
}
</style>
