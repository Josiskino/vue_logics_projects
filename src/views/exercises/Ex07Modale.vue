<script setup>
import { ref, defineComponent, h, Teleport, Transition } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 7,
  titre: 'Composant Modal Réutilisable',
  niveau: 2,
  concepts: ['slots', 'Teleport', 'v-if', 'named slots'],
}

const enonce = `
<p>Tu vas créer un <strong>composant Modal réutilisable</strong> en maîtrisant les slots et Teleport.</p>
<ul>
  <li>La modal utilise un <strong>slot nommé <code>titre</code></strong> pour l'en-tête</li>
  <li>Le <strong>slot par défaut</strong> reçoit le contenu du corps</li>
  <li>Un <strong>slot nommé <code>actions</code></strong> accueille les boutons du pied de page</li>
  <li><code>Teleport</code> rend la modal directement dans <code>document.body</code> (hors de l'arbre Vue normal)</li>
  <li>Le parent affiche <strong>2 modals différentes</strong> pour démontrer la réutilisabilité</li>
  <li>Clique sur le <strong>fond sombre</strong> pour fermer la modal</li>
</ul>
`

const savoir = [
  {
    titre: 'Slots nommés — <slot name="x" /> et #x',
    texte: `Les <strong>slots nommés</strong> permettent au parent de fournir plusieurs zones de contenu distinctes. Dans le composant, on déclare <code>&lt;slot name="titre" /&gt;</code>. Dans le parent, on utilise <code>&lt;template #titre&gt;...&lt;/template&gt;</code>.`,
    code: `<!-- Composant Modal.vue -->
<div class="modal">
  <header>
    <slot name="titre">Titre par défaut</slot>
  </header>
  <main>
    <slot />          <!-- slot par défaut -->
  </main>
  <footer>
    <slot name="actions" />
  </footer>
</div>

<!-- Utilisation dans le parent -->
<Modal>
  <template #titre>Confirmer la suppression</template>
  <p>Êtes-vous sûr ?</p>
  <template #actions>
    <button @click="fermer">Annuler</button>
    <button @click="confirmer">Supprimer</button>
  </template>
</Modal>`,
    lien: 'https://fr.vuejs.org/guide/components/slots.html',
  },
  {
    titre: 'Teleport — rendre ailleurs dans le DOM',
    texte: `<code>&lt;Teleport to="body"&gt;</code> déplace le rendu du composant vers un autre élément DOM (ici <code>body</code>). Utile pour les modals, tooltips, notifications — ils échappent aux <code>overflow: hidden</code> et aux <code>z-index</code> parents.`,
    code: `<template>
  <Teleport to="body">
    <div v-if="visible" class="overlay">
      <div class="modal-card">
        <slot />
      </div>
    </div>
  </Teleport>
</template>

<!-- La modal est rendue dans <body>,
     pas dans le composant parent -->`,
    lien: 'https://fr.vuejs.org/guide/built-ins/teleport.html',
  },
  {
    titre: 'v-if vs v-show — afficher/masquer conditionnellement',
    texte: `<code>v-if</code> <strong>ajoute ou retire</strong> l'élément du DOM. <code>v-show</code> le laisse dans le DOM mais change son <code>display</code>. Pour les modals, <code>v-if</code> est préférable car la modal n'est pas montée tant qu'elle est fermée.`,
    code: `<!-- v-if : le composant est monté/démonté -->
<Modal v-if="estOuverte" @fermer="estOuverte = false" />

<!-- v-show : toujours dans le DOM, juste caché -->
<Modal v-show="estOuverte" />

// Règle : v-if pour les éléments rarement affichés (modal)
//         v-show pour les éléments qui basculent souvent`,
  },
]

const indices = [
  `Le composant <code>Modal</code> reçoit une prop <code>visible</code> (Boolean) et émet un événement <code>'fermer'</code>. Enveloppe tout dans <code>&lt;Teleport to="body"&gt;</code>.`,
  `Pour le fond sombre (overlay), ajoute <code>@click.self="emit('fermer')"</code> — <code>.self</code> garantit que le clic ne se déclenche que sur l'overlay lui-même, pas sur la carte modale.`,
  `Pour animer l'apparition, enveloppe le contenu dans <code>&lt;Transition name="modal"&gt;</code> et définis les classes CSS <code>.modal-enter-active</code>, <code>.modal-leave-active</code>, etc.`,
]

// ── Composant Modal simulé avec defineComponent ────────────────────────────

const Modal = defineComponent({
  name: 'Modal',

  // TODO 1 : déclare la prop 'visible' (Boolean, default false)
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },

  // TODO 2 : déclare l'événement 'fermer'
  emits: ['fermer'],

  setup(props, { emit, slots }) {
    // TODO 3 : utilise Teleport to="body" avec v-if sur visible
    // TODO 4 : le fond sombre ferme la modal au clic (@click.self)
    // TODO 5 : trois zones de slots : titre, default, actions

    return () =>
      h(Teleport, { to: 'body' }, () => [
        props.visible
          ? h(
              Transition,
              { name: 'modal' },
              () =>
                h(
                  'div',
                  {
                    class: 'modal-overlay',
                    onClick: (e) => {
                      if (e.target === e.currentTarget) emit('fermer')
                    },
                  },
                  [
                    h('div', { class: 'modal-card' }, [
                      h('div', { class: 'modal-header' }, [
                        slots.titre ? slots.titre() : h('span', 'Modal'),
                        h(
                          'button',
                          {
                            class: 'modal-close',
                            onClick: () => emit('fermer'),
                          },
                          '✕',
                        ),
                      ]),
                      h('div', { class: 'modal-body' }, slots.default ? slots.default() : []),
                      slots.actions
                        ? h('div', { class: 'modal-footer' }, slots.actions())
                        : null,
                    ]),
                  ],
                ),
            )
          : null,
      ])
  },
})

// ── Code de l'étudiant (composant parent) ─────────────────────────────────

// TODO parent 1 : déclare deux refs booléennes pour chaque modal
const modalSuppression = ref(false)
const modalProduit = ref(false)

// TODO parent 2 : état du formulaire de la modal "Ajouter un produit"
const nouveauProduit = ref({ nom: '', prix: '' })
const produitAjoute = ref(null)

// TODO parent 3 : fonctions pour ouvrir/fermer chaque modal
function ouvrirSuppression() {
  modalSuppression.value = true
}

function ouvrirProduit() {
  modalProduit.value = true
  nouveauProduit.value = { nom: '', prix: '' }
}

function confirmerSuppression() {
  modalSuppression.value = false
}

function ajouterProduit() {
  if (nouveauProduit.value.nom && nouveauProduit.value.prix) {
    produitAjoute.value = { ...nouveauProduit.value }
    modalProduit.value = false
  }
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <p class="intro-text">
        Deux boutons, un même composant <code>Modal</code> — contenu différent grâce aux <strong>slots</strong>.
      </p>

      <!-- Boutons d'ouverture -->
      <div class="boutons-demo">
        <button class="btn btn-danger" @click="ouvrirSuppression">
          🗑️ Supprimer l'article
        </button>
        <button class="btn btn-primary" @click="ouvrirProduit">
          ➕ Ajouter un produit
        </button>
      </div>

      <!-- Résultat produit ajouté -->
      <div v-if="produitAjoute" class="produit-confirme">
        ✅ Produit ajouté : <strong>{{ produitAjoute.nom }}</strong> — {{ produitAjoute.prix }} €
      </div>

      <!-- ── Modal 1 : Confirmer suppression ──────────────────────────── -->
      <Modal :visible="modalSuppression" @fermer="modalSuppression = false">

        <template #titre>
          🗑️ Confirmer la suppression
        </template>

        <!-- Slot par défaut : corps de la modal -->
        <p class="modal-message">
          Êtes-vous sûr de vouloir supprimer cet article ? Cette action est <strong>irréversible</strong>.
        </p>

        <template #actions>
          <button class="btn btn-ghost" @click="modalSuppression = false">Annuler</button>
          <button class="btn btn-danger" @click="confirmerSuppression">Supprimer</button>
        </template>

      </Modal>

      <!-- ── Modal 2 : Ajouter un produit ─────────────────────────────── -->
      <Modal :visible="modalProduit" @fermer="modalProduit = false">

        <template #titre>
          ➕ Ajouter un produit
        </template>

        <!-- Slot par défaut : formulaire -->
        <div class="form-groupe">
          <label>Nom du produit</label>
          <input v-model="nouveauProduit.nom" type="text" placeholder="Ex : Clavier mécanique" />
        </div>
        <div class="form-groupe">
          <label>Prix (€)</label>
          <input v-model="nouveauProduit.prix" type="number" placeholder="Ex : 79.99" min="0" />
        </div>

        <template #actions>
          <button class="btn btn-ghost" @click="modalProduit = false">Annuler</button>
          <button
            class="btn btn-primary"
            :disabled="!nouveauProduit.nom || !nouveauProduit.prix"
            @click="ajouterProduit"
          >
            Ajouter
          </button>
        </template>

      </Modal>

      <!-- Schéma pédagogique -->
      <div class="schema-slots">
        <div class="schema-title">Anatomie du composant Modal</div>
        <div class="schema-grid">
          <div class="schema-zone zone-titre">#titre — slot nommé</div>
          <div class="schema-zone zone-default">slot par défaut (corps)</div>
          <div class="schema-zone zone-actions">#actions — slot nommé</div>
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
  font-size: 0.9rem;
  margin: 0;
  text-align: center;
}

.intro-text code {
  background: #e2e8f0;
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  font-family: monospace;
}

.boutons-demo {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  justify-content: center;
}

.btn {
  padding: 0.65rem 1.4rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}

.btn:hover { opacity: 0.88; }
.btn:active { transform: scale(0.97); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }

.btn-primary { background: #3b82f6; color: #fff; }
.btn-danger  { background: #ef4444; color: #fff; }
.btn-ghost   { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }

.produit-confirme {
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  color: #15803d;
  padding: 0.75rem 1.25rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Contenu des modals (dans les slots) */
.modal-message {
  color: #475569;
  line-height: 1.6;
  margin: 0;
}

.modal-message strong { color: #ef4444; }

.form-groupe {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 1rem;
}

.form-groupe label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.form-groupe input {
  padding: 0.55rem 0.75rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  transition: border-color 0.15s;
  outline: none;
}

.form-groupe input:focus { border-color: #3b82f6; }

/* Schéma pédagogique */
.schema-slots {
  width: 100%;
  max-width: 380px;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.75rem;
  overflow: hidden;
  margin-top: 0.5rem;
}

.schema-title {
  background: #f8fafc;
  padding: 0.5rem 1rem;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  border-bottom: 1px solid #e2e8f0;
  text-align: center;
}

.schema-grid {
  display: flex;
  flex-direction: column;
}

.schema-zone {
  padding: 0.6rem 1rem;
  font-size: 0.78rem;
  font-family: monospace;
  font-weight: 600;
  text-align: center;
}

.zone-titre   { background: #eff6ff; color: #2563eb; border-bottom: 1px solid #e2e8f0; }
.zone-default { background: #fafafa; color: #475569; border-bottom: 1px solid #e2e8f0; }
.zone-actions { background: #f0fdf4; color: #16a34a; }
</style>

<!-- Styles globaux pour le composant Modal (Teleport échappe au scoped) -->
<style>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 1rem;
  backdrop-filter: blur(2px);
}

.modal-card {
  background: #fff;
  border-radius: 0.875rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 460px;
  overflow: hidden;
  animation: modalIn 0.2s ease;
}

@keyframes modalIn {
  from { opacity: 0; transform: scale(0.95) translateY(-10px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
}

.modal-close {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  color: #94a3b8;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  transition: background 0.15s, color 0.15s;
  line-height: 1;
}
.modal-close:hover { background: #f1f5f9; color: #475569; }

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}

/* Transition Vue */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
