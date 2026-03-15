<script setup>
import { ref, computed } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

// ── Meta (ne pas modifier) ─────────────────────────────────────────────────
const meta = {
  numero: 3,
  titre: 'Filtres et Recherche en Temps Réel',
  niveau: 1,
  concepts: ['computed', 'watch', 'v-model', 'v-for'],
}

const enonce = `
<p>Tu disposes d'un catalogue de produits. Tu dois implémenter trois contrôles qui <strong>filtrent et trient</strong> la liste en temps réel.</p>
<ul>
  <li><strong>Recherche textuelle</strong> : filtre les produits dont le nom contient la saisie (insensible à la casse)</li>
  <li><strong>Filtre par catégorie</strong> : menu déroulant avec « Tous », « Vêtements », « Électronique », « Alimentation »</li>
  <li><strong>Tri par prix</strong> : croissant ou décroissant</li>
  <li>Afficher le <strong>nombre de résultats</strong> après filtrage</li>
</ul>
<p>Tout doit fonctionner via <strong>un seul</strong> <code>computed</code> qui enchaîne filtre et tri.</p>
`

const savoir = [
  {
    titre: 'computed() pour filtrer et trier',
    texte: `Un <code>computed</code> peut enchaîner <code>.filter()</code> et <code>.sort()</code>. Il se recalcule automatiquement dès qu'une de ses dépendances (<code>recherche</code>, <code>categorie</code>, <code>tri</code>) change.`,
    code: `const resultats = computed(() => {
  let liste = produits  // tableau source (non réactif)

  // 1. Filtrer par texte
  if (recherche.value) {
    liste = liste.filter(p =>
      p.nom.toLowerCase().includes(recherche.value.toLowerCase())
    )
  }

  // 2. Filtrer par catégorie
  if (categorie.value !== 'Tous') {
    liste = liste.filter(p => p.categorie === categorie.value)
  }

  // 3. Trier (spread pour ne pas muter)
  return [...liste].sort((a, b) =>
    tri.value === 'asc' ? a.prix - b.prix : b.prix - a.prix
  )
})`,
    lien: 'https://fr.vuejs.org/guide/essentials/computed.html',
  },
  {
    titre: 'watch vs computed — lequel choisir ?',
    texte: `Utilise <code>computed</code> quand tu veux <strong>dériver une valeur</strong> depuis d'autres données. Utilise <code>watch</code> quand tu veux <strong>déclencher un effet de bord</strong> (appel API, log, animation) en réponse à un changement.`,
    code: `// computed : dérive une valeur (préféré ici)
const total = computed(() => panier.value.reduce(...))

// watch : effet de bord (appel API, etc.)
watch(recherche, (nouvelleValeur) => {
  console.log('Recherche :', nouvelleValeur)
  // ou : fetchResultats(nouvelleValeur)
})`,
    lien: 'https://fr.vuejs.org/guide/essentials/watchers.html',
  },
  {
    titre: 'v-model sur un <select>',
    texte: `<code>v-model</code> fonctionne aussi sur les menus déroulants <code>&lt;select&gt;</code>. La ref liée prend la valeur de l'option sélectionnée.`,
    code: `const categorie = ref('Tous')

// <select v-model="categorie">
//   <option value="Tous">Tous</option>
//   <option value="Vêtements">Vêtements</option>
//   <option value="Électronique">Électronique</option>
// </select>

// categorie.value vaut maintenant l'option choisie`,
  },
]

const indices = [
  `Un seul computed <code>produitsFiltres</code> suffit : filtre d'abord par <code>recherche</code>, puis par <code>categorie</code>, puis trie selon <code>tri</code>`,
  `Pour le filtre texte : <code>produit.nom.toLowerCase().includes(recherche.value.toLowerCase())</code>`,
  `Pour le tri par prix : <code>[...tableau].sort((a, b) => tri.value === 'asc' ? a.prix - b.prix : b.prix - a.prix)</code> — note le spread <code>[...]</code> pour ne pas muter l'original`,
]

// ── Données (ne pas modifier) ─────────────────────────────────────────────
const produits = [
  { id: 1,  nom: 'T-shirt coton bio',      categorie: 'Vêtements',    prix: 24.99 },
  { id: 2,  nom: 'Jean slim stretch',       categorie: 'Vêtements',    prix: 59.90 },
  { id: 3,  nom: 'Veste en laine',          categorie: 'Vêtements',    prix: 129.00 },
  { id: 4,  nom: 'Casquette brodée',        categorie: 'Vêtements',    prix: 19.99 },
  { id: 5,  nom: 'Écouteurs sans fil',      categorie: 'Électronique', prix: 89.00 },
  { id: 6,  nom: 'Clavier mécanique',       categorie: 'Électronique', prix: 149.99 },
  { id: 7,  nom: 'Webcam Full HD',          categorie: 'Électronique', prix: 74.50 },
  { id: 8,  nom: 'Granola artisanal 500g',  categorie: 'Alimentation', prix: 8.90 },
  { id: 9,  nom: 'Café éthiopien moulu',    categorie: 'Alimentation', prix: 14.50 },
  { id: 10, nom: 'Miel de châtaignier',     categorie: 'Alimentation', prix: 11.00 },
]

const categories = ['Tous', 'Vêtements', 'Électronique', 'Alimentation']

// ── Code de l'étudiant ────────────────────────────────────────────────────

// TODO 1 : Déclare trois refs : recherche (vide), categorie ('Tous'), tri ('asc')
const recherche = ref('')
const categorie = ref('Tous')
const tri = ref('asc')

// TODO 2 : Crée le computed "produitsFiltres"
// Étapes : filtrer par recherche → filtrer par catégorie → trier par prix
const produitsFiltres = computed(() => {
  let liste = produits

  if (recherche.value.trim()) {
    liste = liste.filter(p =>
      p.nom.toLowerCase().includes(recherche.value.toLowerCase())
    )
  }

  if (categorie.value !== 'Tous') {
    liste = liste.filter(p => p.categorie === categorie.value)
  }

  return [...liste].sort((a, b) =>
    tri.value === 'asc' ? a.prix - b.prix : b.prix - a.prix
  )
})

// Formateur de prix
const formatPrix = (prix) =>
  prix.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

// Icône de catégorie
const iconeCategorie = (cat) => {
  const icones = { Vêtements: '👕', Électronique: '🖥️', Alimentation: '🛒' }
  return icones[cat] ?? '📦'
}
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">
    <div class="ex-container">

      <!-- Barre de contrôles — ajoute v-model sur chaque contrôle -->
      <div class="controles">

        <div class="controle">
          <label class="label" for="recherche">Rechercher</label>
          <input
            id="recherche"
            v-model="recherche"
            class="champ"
            type="text"
            placeholder="Nom du produit…"
          />
        </div>

        <div class="controle">
          <label class="label" for="categorie">Catégorie</label>
          <select id="categorie" v-model="categorie" class="select">
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
        </div>

        <div class="controle">
          <label class="label" for="tri">Prix</label>
          <select id="tri" v-model="tri" class="select">
            <option value="asc">Croissant ↑</option>
            <option value="desc">Décroissant ↓</option>
          </select>
        </div>

      </div>

      <!-- Compteur de résultats -->
      <p class="resultats-count">
        <strong>{{ produitsFiltres.length }}</strong>
        résultat{{ produitsFiltres.length !== 1 ? 's' : '' }} sur {{ produits.length }}
      </p>

      <!-- Message si aucun résultat -->
      <p v-if="produitsFiltres.length === 0" class="vide">
        Aucun produit ne correspond à ta recherche.
      </p>

      <!-- Grille de produits — ajoute v-for et :key -->
      <div v-else class="grille">
        <div
          v-for="produit in produitsFiltres"
          :key="produit.id"
          class="carte"
        >
          <span class="icone">{{ iconeCategorie(produit.categorie) }}</span>
          <div class="carte-corps">
            <p class="carte-nom">{{ produit.nom }}</p>
            <span class="carte-categorie">{{ produit.categorie }}</span>
          </div>
          <div class="carte-prix">{{ formatPrix(produit.prix) }}</div>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.ex-container {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
}

.controles {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem 1.25rem;
}

.controle {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  flex: 1;
  min-width: 160px;
}

.label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.champ,
.select {
  padding: 0.55rem 0.8rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.92rem;
  background: #fff;
  color: #1e293b;
  outline: none;
  transition: border-color 0.2s;
}

.champ:focus,
.select:focus {
  border-color: #6366f1;
}

.resultats-count {
  color: #64748b;
  font-size: 0.9rem;
  margin: 0;
}

.vide {
  text-align: center;
  color: #94a3b8;
  padding: 2rem;
  background: #f8fafc;
  border-radius: 10px;
  margin: 0;
}

.grille {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.carte {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  transition: box-shadow 0.2s;
}

.carte:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.07);
}

.icone {
  font-size: 1.6rem;
  flex-shrink: 0;
}

.carte-corps {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.carte-nom {
  font-weight: 600;
  color: #1e293b;
  font-size: 0.95rem;
  margin: 0;
}

.carte-categorie {
  font-size: 0.78rem;
  color: #94a3b8;
}

.carte-prix {
  font-size: 1rem;
  font-weight: 700;
  color: #6366f1;
  white-space: nowrap;
}
</style>
