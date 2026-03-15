<script setup>
import { ref, computed, defineComponent, h } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 5,
  titre: 'Composant CarteProduit avec Props',
  niveau: 2,
  concepts: ['defineProps', 'props', ':prop', 'composant enfant'],
}

const enonce = `
<p>Tu vas créer un composant enfant réutilisable <strong>CarteProduit</strong> et l'utiliser dans le composant parent pour afficher un catalogue.</p>
<ul>
  <li>Le composant <code>CarteProduit</code> accepte les props : <code>nom</code>, <code>prix</code>, <code>description</code>, <code>enStock</code> et <code>reduction</code></li>
  <li>Si <code>reduction > 0</code> : affiche le prix d'origine <strong>barré</strong> et calcule le prix final via une computed</li>
  <li>Si <code>enStock === false</code> : affiche un badge « Rupture de stock » et <strong>désactive</strong> le bouton d'ajout</li>
  <li>Dans le parent, passe les props dynamiquement avec <code>:</code> pour chaque produit du catalogue</li>
</ul>
<p>Dans cet exercice, <code>CarteProduit</code> est défini <strong>dans le même fichier</strong> via <code>defineComponent()</code> — une technique utile pour comprendre les props sans créer de fichier séparé.</p>
`

const savoir = [
  {
    titre: 'defineProps() — déclarer les props',
    texte: `<code>defineProps()</code> déclare les propriétés qu'un composant enfant accepte depuis son parent. On peut spécifier le <strong>type</strong>, si la prop est <strong>required</strong>, et une valeur <strong>default</strong>.`,
    code: `// Dans CarteProduit (enfant) :
const props = defineProps({
  nom: {
    type: String,
    required: true,
  },
  prix: {
    type: Number,
    required: true,
  },
  enStock: {
    type: Boolean,
    default: true,
  },
  reduction: {
    type: Number,
    default: 0,
  },
})

// Accès : props.nom, props.prix...`,
    lien: 'https://fr.vuejs.org/guide/components/props.html',
  },
  {
    titre: 'computed() depuis les props',
    texte: `À l'intérieur du composant enfant, on peut créer des <code>computed</code> qui dépendent des props, exactement comme avec des refs.`,
    code: `const prixFinal = computed(() => {
  if (props.reduction > 0) {
    return props.prix * (1 - props.reduction / 100)
  }
  return props.prix
})

// Si prix = 100 et reduction = 20
// prixFinal.value → 80`,
  },
  {
    titre: 'Passer les props avec : (binding dynamique)',
    texte: `Pour passer une valeur <strong>dynamique</strong> (variable JS), utilise le préfixe <code>:</code>. Pour passer une <strong>chaîne littérale</strong>, pas de <code>:</code> nécessaire.`,
    code: `// Valeur dynamique (variable JS) → avec :
<CarteProduit
  :nom="produit.nom"
  :prix="produit.prix"
  :reduction="produit.reduction"
  :en-stock="produit.enStock"
/>

// Valeur littérale (texte fixe) → sans :
<CarteProduit
  nom="Produit fixe"
  :prix="49.99"
/>`,
    lien: 'https://fr.vuejs.org/guide/components/props.html#passing-different-value-types',
  },
]

const indices = [
  `Dans <code>CarteProduit</code>, déclare : <code>const props = defineProps({ nom: { type: String, required: true }, prix: { type: Number, required: true }, description: { type: String, default: '' }, enStock: { type: Boolean, default: true }, reduction: { type: Number, default: 0 } })</code>`,
  `Pour le prix avec réduction : <code>const prixFinal = computed(() => props.reduction > 0 ? props.prix * (1 - props.reduction / 100) : props.prix)</code>`,
  `Dans le parent, passe les props dynamiques avec <code>:</code> : <code>&lt;CarteProduit :nom="produit.nom" :prix="produit.prix" :reduction="produit.reduction" :en-stock="produit.enStock" /&gt;</code>`,
]

// ── Composant enfant : CarteProduit ───────────────────────────────────────
//
// Dans un vrai projet, ce composant serait dans son propre fichier :
//   src/components/CarteProduit.vue
//
// Ici, on le définit inline avec defineComponent() pour l'exercice.
// L'étudiant doit compléter les props et les computed dans ce bloc.
//
const CarteProduit = defineComponent({
  name: 'CarteProduit',

  // TODO A : Déclare les props (nom, prix, description, enStock, reduction)
  props: {
    nom: {
      type: String,
      required: true,
    },
    prix: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    enStock: {
      type: Boolean,
      default: true,
    },
    reduction: {
      type: Number,
      default: 0,
    },
  },

  setup(props) {
    // TODO B : Computed prixFinal (applique la réduction si > 0)
    const prixFinal = computed(() => {
      if (props.reduction > 0) {
        return props.prix * (1 - props.reduction / 100)
      }
      return props.prix
    })

    // Formateur de prix
    const formatPrix = (valeur) =>
      valeur.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

    return { prixFinal, formatPrix }
  },

  // Template du composant enfant
  template: `
    <div class="carte-produit" :class="{ 'hors-stock': !enStock }">

      <!-- Badge rupture de stock -->
      <div v-if="!enStock" class="badge-rupture">Rupture de stock</div>

      <!-- Badge réduction -->
      <div v-if="reduction > 0" class="badge-reduction">-{{ reduction }}%</div>

      <!-- Corps -->
      <div class="carte-entete">
        <h3 class="carte-nom">{{ nom }}</h3>
        <p v-if="description" class="carte-desc">{{ description }}</p>
      </div>

      <!-- Prix -->
      <div class="carte-prix">
        <span v-if="reduction > 0" class="prix-barre">{{ formatPrix(prix) }}</span>
        <span class="prix-final" :class="{ 'prix-reduit': reduction > 0 }">
          {{ formatPrix(prixFinal) }}
        </span>
      </div>

      <!-- Bouton -->
      <button
        class="btn-panier"
        :disabled="!enStock"
        :class="{ desactive: !enStock }"
      >
        {{ enStock ? 'Ajouter au panier' : 'Indisponible' }}
      </button>

    </div>
  `,
})

// ── Données du catalogue parent ───────────────────────────────────────────
// TODO C : Utilise CarteProduit dans le template parent avec ces données
const catalogue = ref([
  {
    id: 1,
    nom: 'Casque Audio Pro',
    prix: 199.99,
    description: 'Son immersif, autonomie 30h, pliable.',
    enStock: true,
    reduction: 20,
  },
  {
    id: 2,
    nom: 'Clavier Mécanique RGB',
    prix: 129.00,
    description: 'Switches tactiles, rétroéclairage personnalisable.',
    enStock: true,
    reduction: 0,
  },
  {
    id: 3,
    nom: 'Souris Ergonomique',
    prix: 79.50,
    description: 'Design vertical, 6 boutons programmables.',
    enStock: false,
    reduction: 0,
  },
  {
    id: 4,
    nom: 'Webcam 4K Ultra',
    prix: 149.00,
    description: 'Mise au point auto, grand angle 90°.',
    enStock: true,
    reduction: 15,
  },
])
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <p class="intro-catalogue">
        {{ catalogue.length }} produits dans le catalogue —
        {{ catalogue.filter(p => p.enStock).length }} en stock
      </p>

      <!-- Grille de produits
           TODO : Ajoute v-for sur catalogue et passe les props à CarteProduit -->
      <div class="grille-catalogue">
        <CarteProduit
          v-for="produit in catalogue"
          :key="produit.id"
          :nom="produit.nom"
          :prix="produit.prix"
          :description="produit.description"
          :en-stock="produit.enStock"
          :reduction="produit.reduction"
        />
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  padding: 1.5rem;
}

.intro-catalogue {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0 0 1.25rem;
}

.grille-catalogue {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.25rem;
}
</style>

<!-- Styles globaux pour CarteProduit (non scopés car template est une string) -->
<style>
.carte-produit {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.25rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  transition: box-shadow 0.2s, opacity 0.2s;
  overflow: hidden;
}

.carte-produit:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.carte-produit.hors-stock {
  opacity: 0.65;
}

.badge-rupture {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  background: #ef4444;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  text-align: center;
  padding: 0.2rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.badge-reduction {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  background: #f59e0b;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
}

.carte-entete {
  margin-top: 0.5rem;
}

.carte-produit.hors-stock .carte-entete {
  margin-top: 1.4rem;
}

.carte-nom {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.25rem;
}

.carte-desc {
  font-size: 0.82rem;
  color: #64748b;
  margin: 0;
  line-height: 1.4;
}

.carte-prix {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.prix-barre {
  font-size: 0.85rem;
  color: #94a3b8;
  text-decoration: line-through;
}

.prix-final {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
}

.prix-final.prix-reduit {
  color: #16a34a;
}

.btn-panier {
  padding: 0.6rem;
  background-color: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  width: 100%;
}

.btn-panier:hover:not(:disabled) {
  background-color: #4f46e5;
}

.btn-panier.desactive,
.btn-panier:disabled {
  background-color: #e2e8f0;
  color: #94a3b8;
  cursor: not-allowed;
}
</style>
