<script setup>
import { ref, provide, inject, defineComponent, h } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 8,
  titre: 'Accordéon avec provide / inject',
  niveau: 2,
  concepts: ['provide', 'inject', 'Symbol', 'nested components'],
}

const enonce = `
<p>Tu vas construire un <strong>accordéon</strong> où une seule section peut être ouverte à la fois, grâce à <code>provide</code> et <code>inject</code>.</p>
<ul>
  <li>Le composant <strong>AccordeonGroupe</strong> (parent) <code>provide</code> l'identifiant de la section ouverte et une fonction pour le modifier</li>
  <li>Chaque <strong>AccordeonItem</strong> (enfant) <code>inject</code> ces valeurs sans passer par des props</li>
  <li>Quand tu cliques sur un en-tête, la section s'ouvre — et la précédemment ouverte se <strong>ferme automatiquement</strong></li>
  <li>Crée <strong>4 sections</strong> : fonctionnalités de Vue, écosystème Vue, bonnes pratiques, ressources</li>
</ul>
`

const savoir = [
  {
    titre: 'provide() — partager des données vers les descendants',
    texte: `<code>provide(clé, valeur)</code> rend une valeur disponible pour <strong>tous les composants descendants</strong>, quelle que soit leur profondeur. La clé peut être une chaîne ou un <code>Symbol</code>. Pour rester réactif, on fournit la ref elle-même (pas <code>.value</code>).`,
    code: `// Dans le composant parent (AccordeonGroupe)
import { ref, provide } from 'vue'

const ouvertId = ref(null)

provide('accordeon-ouvert', ouvertId)
provide('accordeon-setter', (id) => {
  ouvertId.value = ouvertId.value === id ? null : id
})`,
    lien: 'https://fr.vuejs.org/guide/components/provide-inject.html',
  },
  {
    titre: 'inject() — consommer les données fournies',
    texte: `<code>inject(clé)</code> récupère la valeur fournie par un ancêtre. On peut fournir une <strong>valeur par défaut</strong> en second argument. La valeur reste réactive si c'est une ref.`,
    code: `// Dans le composant enfant (AccordeonItem)
import { inject } from 'vue'

const ouvertId = inject('accordeon-ouvert')
const setOuvert = inject('accordeon-setter')

// Détecter si cet item est ouvert
const estOuvert = computed(() => ouvertId.value === props.id)

// Ouvrir/fermer cet item
function basculer() {
  setOuvert(props.id)
}`,
  },
  {
    titre: 'Symbol — clé d\'injection sans collision',
    texte: `En JavaScript, un <code>Symbol()</code> est toujours <strong>unique</strong>. Utiliser un Symbol comme clé d'injection évite les conflits de noms entre bibliothèques ou composants. On l'exporte depuis un fichier partagé.`,
    code: `// keys.js — fichier partagé
export const ACCORDEON_KEY = Symbol('accordeon')
export const ACCORDEON_SETTER_KEY = Symbol('accordeon-setter')

// Dans le parent
import { ACCORDEON_KEY, ACCORDEON_SETTER_KEY } from './keys.js'
provide(ACCORDEON_KEY, ouvertId)
provide(ACCORDEON_SETTER_KEY, setter)

// Dans l'enfant
const ouvertId = inject(ACCORDEON_KEY)`,
  },
]

const indices = [
  `Dans <code>AccordeonGroupe</code>, crée <code>const ouvertId = ref(null)</code> et appelle <code>provide(CLE_ACCORDEON, ouvertId)</code> + <code>provide(CLE_SETTER, fn)</code> avant de retourner quoi que ce soit.`,
  `Dans <code>AccordeonItem</code>, utilise <code>const ouvertId = inject(CLE_ACCORDEON)</code>. L'item est ouvert si <code>ouvertId.value === props.id</code> — crée une computed <code>estOuvert</code> pour ça.`,
  `La fonction setter doit <strong>basculer</strong> : si l'id cliqué est déjà ouvert, le fermer (<code>null</code>), sinon l'ouvrir. Pattern : <code>ouvertId.value = ouvertId.value === id ? null : id</code>`,
]

// ── Clés Symbol pour provide/inject ───────────────────────────────────────

// TODO 1 : déclare deux Symbols comme clés d'injection
const CLE_ACCORDEON = Symbol('accordeon-ouvert')
const CLE_SETTER = Symbol('accordeon-setter')

// ── Composant AccordeonItem ────────────────────────────────────────────────

const AccordeonItem = defineComponent({
  name: 'AccordeonItem',

  // TODO enfant 1 : déclare les props 'id' (String) et 'titre' (String)
  props: {
    id: { type: String, required: true },
    titre: { type: String, required: true },
  },

  setup(props, { slots }) {
    // TODO enfant 2 : inject la ref ouvertId et la fonction setter
    const ouvertId = inject(CLE_ACCORDEON, ref(null))
    const setOuvert = inject(CLE_SETTER, () => {})

    // TODO enfant 3 : l'état ouvert est calculé dans la fonction de rendu
    // (ouvertId.value === props.id) — réactif car ouvertId est une ref injectée

    function basculer() {
      setOuvert(props.id)
    }

    return () => {
      // Recalcul reactif à chaque render
      const ouvert = ouvertId.value === props.id

      return h('div', { class: ['accordeon-item', ouvert ? 'ouvert' : ''] }, [
        h(
          'button',
          {
            class: 'accordeon-header',
            onClick: basculer,
            'aria-expanded': ouvert,
          },
          [
            h('span', { class: 'accordeon-titre' }, props.titre),
            h('span', { class: ['accordeon-chevron', ouvert ? 'tourne' : ''] }, '▼'),
          ],
        ),
        ouvert
          ? h('div', { class: 'accordeon-corps' }, slots.default ? slots.default() : [])
          : null,
      ])
    }
  },
})

// ── Composant AccordeonGroupe ──────────────────────────────────────────────

const AccordeonGroupe = defineComponent({
  name: 'AccordeonGroupe',

  setup(_, { slots }) {
    // TODO parent 1 : crée la ref ouvertId (null par défaut)
    const ouvertId = ref(null)

    // TODO parent 2 : crée la fonction setter qui bascule l'id
    function setOuvert(id) {
      ouvertId.value = ouvertId.value === id ? null : id
    }

    // TODO parent 3 : provide la ref et la fonction avec les clés Symbol
    provide(CLE_ACCORDEON, ouvertId)
    provide(CLE_SETTER, setOuvert)

    return () => h('div', { class: 'accordeon-groupe' }, slots.default ? slots.default() : [])
  },
})

// ── Données des sections ───────────────────────────────────────────────────

const sections = [
  {
    id: 'fonctionnalites',
    titre: '⚙️ Fonctionnalités de Vue 3',
    contenu:
      'Vue 3 introduit la <strong>Composition API</strong>, <strong>Teleport</strong>, les <strong>Fragments</strong> (plusieurs racines), les <strong>Suspense</strong> et une meilleure performance via le Virtual DOM amélioré.',
  },
  {
    id: 'ecosysteme',
    titre: '🌐 Écosystème Vue',
    contenu:
      'L\'écosystème Vue comprend : <strong>Vue Router</strong> (navigation), <strong>Pinia</strong> (état global), <strong>Nuxt</strong> (SSR/SSG), <strong>Vite</strong> (bundler), <strong>Vitest</strong> (tests) et <strong>VueUse</strong> (composables utilitaires).',
  },
  {
    id: 'bonnes-pratiques',
    titre: '✅ Bonnes pratiques',
    contenu:
      'Quelques règles d\'or : nommer les composants en PascalCase, éviter le prop drilling avec <code>provide/inject</code> ou Pinia, préférer la Composition API, décomposer les composants volumineux, toujours typer ses props.',
  },
  {
    id: 'ressources',
    titre: '📚 Ressources pour apprendre',
    contenu:
      'La <strong>documentation officielle</strong> (fr.vuejs.org) est excellente. Rejoins aussi la communauté sur <strong>Discord Vue Land</strong>, explore <strong>Vue School</strong>, et pratique avec des exercices comme celui-ci !',
  },
]
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <p class="intro-text">
        Clique sur un en-tête — la section s'ouvre et l'autre se ferme automatiquement.
        <br />
        <em>L'état est géré par <code>provide/inject</code>, sans props entre AccordeonGroupe et AccordeonItem.</em>
      </p>

      <!-- AccordeonGroupe provide l'état — AccordeonItem l'inject -->
      <AccordeonGroupe>
        <AccordeonItem
          v-for="section in sections"
          :key="section.id"
          :id="section.id"
          :titre="section.titre"
        >
          <!-- Contenu de chaque section -->
          <p class="section-contenu" v-html="section.contenu" />
        </AccordeonItem>
      </AccordeonGroupe>

      <!-- Schéma pédagogique provide/inject -->
      <div class="schema-provide">
        <div class="schema-parent">
          <span class="schema-composant">AccordeonGroupe</span>
          <div class="schema-provide-calls">
            <code>provide(CLE_ACCORDEON, ouvertId)</code>
            <code>provide(CLE_SETTER, setOuvert)</code>
          </div>
          <div class="schema-fleche-bas">↓ ↓ ↓ (sans props)</div>
          <div class="schema-enfants">
            <div class="schema-composant schema-child">AccordeonItem</div>
            <div class="schema-composant schema-child">AccordeonItem</div>
            <div class="schema-composant schema-child">AccordeonItem</div>
          </div>
          <div class="schema-inject-calls">
            <code>inject(CLE_ACCORDEON)</code>
            <code>inject(CLE_SETTER)</code>
          </div>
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
  gap: 2rem;
  padding: 2rem;
}

.intro-text {
  color: #64748b;
  font-size: 0.875rem;
  margin: 0;
  text-align: center;
  line-height: 1.6;
}

.intro-text code {
  background: #e2e8f0;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.85em;
}

/* Styles de l'accordéon — via :deep() car les composants defineComponent
   génèrent leurs éléments hors du scope scoped */
:deep(.accordeon-groupe) {
  width: 100%;
  max-width: 560px;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.75rem;
  overflow: hidden;
}

:deep(.accordeon-item) {
  border-bottom: 1px solid #e2e8f0;
}

:deep(.accordeon-item:last-child) {
  border-bottom: none;
}

:deep(.accordeon-header) {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  background: #fff;
  border: none;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
  text-align: left;
  transition: background 0.15s;
}

:deep(.accordeon-header:hover) {
  background: #f8fafc;
}

:deep(.accordeon-item.ouvert .accordeon-header) {
  background: #eff6ff;
  color: #2563eb;
}

:deep(.accordeon-titre) {
  flex: 1;
}

:deep(.accordeon-chevron) {
  font-size: 0.8rem;
  color: #94a3b8;
  transition: transform 0.25s ease;
  margin-left: 0.75rem;
}

:deep(.accordeon-chevron.tourne) {
  transform: rotate(180deg);
  color: #3b82f6;
}

:deep(.accordeon-corps) {
  padding: 1rem 1.25rem 1.25rem;
  background: #f8fafc;
  font-size: 0.88rem;
  color: #475569;
  line-height: 1.7;
  animation: slideDown 0.2s ease;
}

:deep(.accordeon-corps strong) {
  color: #1e293b;
}

:deep(.accordeon-corps code) {
  background: #e2e8f0;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.85em;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Contenu des sections */
.section-contenu {
  margin: 0;
}

/* Schéma pédagogique */
.schema-provide {
  width: 100%;
  max-width: 480px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1.25rem;
}

.schema-parent {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}

.schema-composant {
  background: #eff6ff;
  border: 1.5px solid #bfdbfe;
  color: #2563eb;
  font-family: monospace;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.35rem 0.9rem;
  border-radius: 0.375rem;
}

.schema-child {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;
}

.schema-provide-calls,
.schema-inject-calls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
}

.schema-provide-calls code,
.schema-inject-calls code {
  font-size: 0.72rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  padding: 0.15em 0.5em;
  border-radius: 0.25rem;
  color: #475569;
  font-family: monospace;
}

.schema-fleche-bas {
  font-size: 0.85rem;
  color: #8b5cf6;
  font-weight: 700;
  letter-spacing: 0.15em;
}

.schema-enfants {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: center;
}
</style>
