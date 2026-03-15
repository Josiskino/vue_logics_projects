<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import ExerciseLayout from '@/components/ExerciseLayout.vue'
import { usePanierStore } from '@/stores/panier'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 9,
  titre: 'Mini Boutique avec Pinia',
  niveau: 3,
  concepts: ['Pinia', 'defineStore', 'storeToRefs', 'getters', 'actions'],
}

const enonce = `
<p>Tu vas construire une <strong>mini boutique en ligne</strong> avec un panier géré par <strong>Pinia</strong>.</p>
<ul>
  <li>Un catalogue de <strong>6 produits</strong> s'affiche avec nom, prix et emoji</li>
  <li>Le bouton <strong>"Ajouter au panier"</strong> appelle une action du store</li>
  <li>Un <strong>panier latéral</strong> affiche les articles, quantités et prix</li>
  <li>Chaque article a des boutons <code>−</code> et <code>+</code> pour gérer la quantité</li>
  <li>Si la quantité descend à 0, l'article est <strong>retiré du panier</strong></li>
  <li>Le <strong>total articles</strong> et le <strong>prix total</strong> se calculent automatiquement</li>
</ul>
<p>⚠️ Le store est dans <code>src/stores/panier.js</code> — tu dois y compléter les TODOs !</p>
`

const savoir = [
  {
    titre: 'defineStore() — créer un store Pinia',
    texte: `<code>defineStore('nom', setup)</code> crée un store réutilisable. Dans le style Composition API, on écrit comme dans un <code>setup()</code> normal : <code>ref</code>, <code>computed</code>, fonctions. On <strong>retourne</strong> tout ce qui doit être public.`,
    code: `// src/stores/monStore.js
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useMonStore = defineStore('mon-store', () => {
  const items = ref([])

  const total = computed(() =>
    items.value.reduce((s, i) => s + i.prix, 0)
  )

  function ajouter(item) {
    items.value.push(item)
  }

  return { items, total, ajouter }
})`,
    lien: 'https://pinia.vuejs.org/core-concepts/',
  },
  {
    titre: 'storeToRefs() — réactivité des propriétés du store',
    texte: `Pour destructurer un store <strong>sans perdre la réactivité</strong>, utilise <code>storeToRefs()</code> pour les state/getters, et extrait les actions directement (elles ne sont pas réactives).`,
    code: `import { storeToRefs } from 'pinia'
import { usePanierStore } from '@/stores/panier'

const store = usePanierStore()

// ✓ storeToRefs pour les données réactives
const { articles, nombreArticles, prixTotal } = storeToRefs(store)

// ✓ Actions extraites directement (pas besoin de storeToRefs)
const { ajouterAuPanier, retirerDuPanier } = store

// ✗ À éviter — perd la réactivité
const { articles } = store  // articles n'est plus réactif !`,
  },
  {
    titre: 'Getters — computed dans les stores',
    texte: `Les getters sont des <code>computed()</code> dans un store Pinia. Ils se recalculent automatiquement quand leurs dépendances changent. Parfait pour dériver des valeurs depuis le state (totaux, filtres, transformations).`,
    code: `// Dans le store
const nombreArticles = computed(() =>
  articles.value.reduce((total, a) => total + a.quantite, 0)
)

const prixTotal = computed(() =>
  articles.value
    .reduce((total, a) => total + a.prix * a.quantite, 0)
    .toFixed(2)
)

// Dans le composant — ils se lisent comme des refs
console.log(nombreArticles.value)  // 5
console.log(prixTotal.value)       // "12.50"`,
  },
  {
    titre: 'Actions — modifier le state',
    texte: `Les actions sont de simples <strong>fonctions</strong> dans un store Pinia. Elles peuvent être synchrones ou asynchrones. Elles accèdent directement aux refs du store (pas besoin de <code>.value</code> depuis l'extérieur du store).`,
    code: `// Action dans le store
function ajouterAuPanier(produit) {
  const existant = articles.value.find(a => a.id === produit.id)
  if (existant) {
    existant.quantite++
  } else {
    articles.value.push({ ...produit, quantite: 1 })
  }
}

// Appel depuis un composant
const { ajouterAuPanier } = store
ajouterAuPanier({ id: 1, nom: 'Pomme', prix: 0.5 })`,
  },
]

const indices = [
  `Dans <code>panier.js</code>, commence par <code>nombreArticles</code> : <code>articles.value.reduce((total, a) => total + a.quantite, 0)</code>. Puis fais pareil pour <code>prixTotal</code> avec <code>a.prix * a.quantite</code>.`,
  `Pour <code>ajouterAuPanier</code> : <code>const existant = articles.value.find(a => a.id === produit.id)</code>. Si <code>existant</code> est truthy → <code>existant.quantite++</code>, sinon <code>articles.value.push({ ...produit, quantite: 1 })</code>.`,
  `Pour <code>decrementerQuantite</code> : si <code>article.quantite > 1</code> → décrémenter, sinon appelle <code>retirerDuPanier(id)</code>. Pour <code>retirerDuPanier</code> : <code>articles.value = articles.value.filter(a => a.id !== id)</code>.`,
]

// ── Catalogue de produits (reste local dans le composant) ─────────────────

const produits = [
  { id: 1, nom: 'Pommes bio',     prix: 2.99,  emoji: '🍎' },
  { id: 2, nom: 'Pain de campagne', prix: 3.50, emoji: '🍞' },
  { id: 3, nom: 'Fromage AOP',    prix: 7.90,  emoji: '🧀' },
  { id: 4, nom: 'Café arabica',   prix: 9.50,  emoji: '☕' },
  { id: 5, nom: 'Chocolat noir',  prix: 4.20,  emoji: '🍫' },
  { id: 6, nom: 'Miel de lavande', prix: 8.00, emoji: '🍯' },
]

// ── Utilisation du store ───────────────────────────────────────────────────

// TODO composant 1 : initialise le store
const store = usePanierStore()

// TODO composant 2 : extrais les données réactives avec storeToRefs()
const { articles, nombreArticles, prixTotal } = storeToRefs(store)

// TODO composant 3 : extrais les actions directement depuis store
const { ajouterAuPanier, incrementerQuantite, decrementerQuantite, retirerDuPanier, viderPanier } = store

// ── État local de l'interface ──────────────────────────────────────────────

const panierOuvert = ref(false)

function togglePanier() {
  panierOuvert.value = !panierOuvert.value
}

// Feedback visuel quand on ajoute au panier
const dernierAjoute = ref(null)
function ajouterAvecFeedback(produit) {
  ajouterAuPanier(produit)
  dernierAjoute.value = produit.id
  setTimeout(() => {
    dernierAjoute.value = null
  }, 1000)
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- ── Barre supérieure ──────────────────────────────────────────── -->
      <div class="boutique-header">
        <h2 class="boutique-titre">🛒 Ma Boutique</h2>
        <button class="panier-btn" @click="togglePanier">
          🛒 Panier
          <span v-if="nombreArticles > 0" class="badge">{{ nombreArticles }}</span>
        </button>
      </div>

      <!-- ── Grille de produits ────────────────────────────────────────── -->
      <div class="catalogue">
        <div
          v-for="produit in produits"
          :key="produit.id"
          class="produit-card"
          :class="{ 'ajoute': dernierAjoute === produit.id }"
        >
          <div class="produit-emoji">{{ produit.emoji }}</div>
          <div class="produit-info">
            <span class="produit-nom">{{ produit.nom }}</span>
            <span class="produit-prix">{{ produit.prix.toFixed(2) }} €</span>
          </div>
          <button
            class="btn-ajouter"
            @click="ajouterAvecFeedback(produit)"
          >
            {{ dernierAjoute === produit.id ? '✓ Ajouté !' : '+ Ajouter' }}
          </button>
        </div>
      </div>

      <!-- ── Panneau panier (latéral simulé) ──────────────────────────── -->
      <Transition name="panier">
        <div v-if="panierOuvert" class="panier-panel">

          <div class="panier-header">
            <h3>Mon Panier</h3>
            <button class="fermer-btn" @click="panierOuvert = false">✕</button>
          </div>

          <!-- Liste vide -->
          <div v-if="articles.length === 0" class="panier-vide">
            🛒 Ton panier est vide.<br />
            <small>Ajoute des produits depuis le catalogue !</small>
          </div>

          <!-- Articles dans le panier -->
          <div v-else class="panier-liste">
            <div
              v-for="article in articles"
              :key="article.id"
              class="panier-item"
            >
              <span class="panier-emoji">{{ article.emoji }}</span>
              <div class="panier-item-info">
                <span class="panier-item-nom">{{ article.nom }}</span>
                <span class="panier-item-prix">{{ (article.prix * article.quantite).toFixed(2) }} €</span>
              </div>
              <div class="quantite-ctrl">
                <button class="qty-btn" @click="decrementerQuantite(article.id)">−</button>
                <span class="qty-val">{{ article.quantite }}</span>
                <button class="qty-btn" @click="incrementerQuantite(article.id)">+</button>
              </div>
              <button class="suppr-btn" @click="retirerDuPanier(article.id)" title="Supprimer">🗑️</button>
            </div>
          </div>

          <!-- Récapitulatif -->
          <div v-if="articles.length > 0" class="panier-recap">
            <div class="recap-ligne">
              <span>Articles</span>
              <span>{{ nombreArticles }}</span>
            </div>
            <div class="recap-ligne total">
              <span>Total</span>
              <span>{{ Number(prixTotal).toFixed(2) }} €</span>
            </div>
            <button class="btn-commander">Commander →</button>
            <button class="btn-vider" @click="viderPanier">Vider le panier</button>
          </div>

        </div>
      </Transition>

      <!-- Overlay panier -->
      <div
        v-if="panierOuvert"
        class="panier-overlay"
        @click="panierOuvert = false"
      />

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  padding: 1.5rem;
  position: relative;
  min-height: 480px;
}

/* ── Header boutique ──────────────────────────────────────────────────── */
.boutique-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.boutique-titre {
  font-size: 1.2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.panier-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #1e293b;
  color: #fff;
  border: none;
  padding: 0.55rem 1.1rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  position: relative;
}

.panier-btn:hover { background: #334155; }

.badge {
  background: #ef4444;
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  min-width: 1.3rem;
  height: 1.3rem;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.25rem;
}

/* ── Catalogue ────────────────────────────────────────────────────────── */
.catalogue {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1rem;
}

.produit-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  transition: box-shadow 0.15s, border-color 0.2s;
}

.produit-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: #bfdbfe;
}

.produit-card.ajoute {
  border-color: #22c55e;
  background: #f0fdf4;
}

.produit-emoji {
  font-size: 2.5rem;
  line-height: 1;
}

.produit-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}

.produit-nom {
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e293b;
  text-align: center;
}

.produit-prix {
  font-size: 1rem;
  font-weight: 700;
  color: #16a34a;
}

.btn-ajouter {
  width: 100%;
  padding: 0.45rem 0;
  background: #eff6ff;
  color: #2563eb;
  border: 1.5px solid #bfdbfe;
  border-radius: 0.375rem;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.btn-ajouter:hover {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.produit-card.ajoute .btn-ajouter {
  background: #dcfce7;
  color: #16a34a;
  border-color: #86efac;
}

/* ── Panneau panier ───────────────────────────────────────────────────── */
.panier-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  z-index: 40;
  backdrop-filter: blur(2px);
}

.panier-panel {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: 340px;
  background: #fff;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
  z-index: 50;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panier-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  background: #1e293b;
  color: #fff;
}

.panier-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}

.fermer-btn {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 0.25rem;
  transition: color 0.15s;
}

.fermer-btn:hover { color: #fff; }

.panier-vide {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #94a3b8;
  font-size: 0.95rem;
  gap: 0.4rem;
  padding: 2rem;
}

.panier-liste {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.panier-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.6rem 0.75rem;
}

.panier-emoji { font-size: 1.5rem; line-height: 1; }

.panier-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.panier-item-nom {
  font-size: 0.82rem;
  font-weight: 600;
  color: #1e293b;
}

.panier-item-prix {
  font-size: 0.8rem;
  color: #16a34a;
  font-weight: 700;
}

.quantite-ctrl {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.qty-btn {
  width: 1.6rem;
  height: 1.6rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 0.25rem;
  background: #fff;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
  transition: background 0.12s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn:hover { background: #e2e8f0; }

.qty-val {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e293b;
  min-width: 1.2rem;
  text-align: center;
}

.suppr-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.9rem;
  opacity: 0.5;
  padding: 0.2rem;
  transition: opacity 0.15s;
}

.suppr-btn:hover { opacity: 1; }

/* Récapitulatif */
.panier-recap {
  border-top: 1px solid #e2e8f0;
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: #f8fafc;
}

.recap-ligne {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: #64748b;
}

.recap-ligne.total {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
  padding-top: 0.4rem;
  border-top: 1px solid #e2e8f0;
  margin-top: 0.2rem;
}

.btn-commander {
  width: 100%;
  padding: 0.7rem;
  background: #16a34a;
  color: #fff;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
  margin-top: 0.25rem;
}

.btn-commander:hover { background: #15803d; }

.btn-vider {
  width: 100%;
  padding: 0.5rem;
  background: none;
  color: #94a3b8;
  border: none;
  font-size: 0.78rem;
  cursor: pointer;
  transition: color 0.15s;
}

.btn-vider:hover { color: #ef4444; }

/* Transition du panneau panier */
.panier-enter-active,
.panier-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}

.panier-enter-from,
.panier-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
