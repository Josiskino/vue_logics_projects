<script setup>
import { ref, computed, reactive } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 19,
  titre: 'Gestion de stock',
  niveau: 5,
  concepts: ['CRUD', 'alertes de seuil', 'historique immuable', 'computed stats', 'calculs en cascade'],
}

const enonce = `
<p>Développez un système de gestion de stock pour un petit entrepôt.</p>
<p>Chaque produit possède : un nom, une catégorie, une quantité, un <strong>seuil d'alerte</strong>, un prix unitaire HT et un fournisseur.</p>
<p><strong>Fonctionnalités :</strong></p>
<ul>
  <li>Liste des produits avec badge <strong>"Stock critique"</strong> (rouge) quand <code>quantite &lt;= seuilAlerte</code></li>
  <li><strong>Opérations sur le stock</strong> : Entrée (ajouter), Sortie (retirer — impossible si stock insuffisant), Ajustement (définir une valeur exacte avec motif)</li>
  <li><strong>Historique des opérations</strong> : horodatage, produit, type, quantité, opérateur</li>
  <li><strong>Statistiques</strong> : produits totaux, valeur du stock, produits en alerte, mouvements du jour</li>
  <li>Filtres : par catégorie, afficher seulement les produits en alerte</li>
  <li>Formulaire pour <strong>ajouter un nouveau produit</strong></li>
</ul>
`

const savoir = [
  {
    titre: 'Valeur totale du stock avec reduce()',
    texte: '<p>La valeur totale du stock se calcule en multipliant quantité × prix pour chaque produit, puis en sommant le tout avec <code>reduce()</code>.</p>',
    code: `const valeurTotale = computed(() =>
  produits.value.reduce((total, p) => total + p.quantite * p.prixUnitaire, 0)
)`,
  },
  {
    titre: 'Historique immuable avec unshift()',
    texte: '<p>N\'éditez jamais les entrées existantes de l\'historique. Utilisez <code>unshift()</code> pour ajouter en tête de liste (plus récent en premier).</p>',
    code: `function enregistrerOperation(produitId, type, quantite, operateur) {
  historique.value.unshift({
    id: Date.now(),
    produitId,
    type,          // 'Entrée' | 'Sortie' | 'Ajustement'
    quantite,
    date: new Date().toISOString(),
    operateur,
  })
}`,
  },
  {
    titre: 'Prévenir le stock négatif',
    texte: '<p>Avant d\'appliquer une sortie, vérifiez que le stock résultant serait positif ou nul. Retournez tôt avec un message d\'erreur si ce n\'est pas le cas.</p>',
    code: `function sortie(produit, quantite, operateur) {
  if (produit.quantite - quantite < 0) {
    erreur.value = \`Stock insuffisant (disponible : \${produit.quantite})\`
    return
  }
  produit.quantite -= quantite
  enregistrerOperation(produit.id, 'Sortie', quantite, operateur)
}`,
  },
]

const indices = [
  `<strong>Indice 1 :</strong> Pour la valeur totale du stock :
   <code>computed(() => produits.value.reduce((total, p) => total + p.quantite * p.prixUnitaire, 0))</code>.
   Ce computed se met à jour automatiquement à chaque modification de quantité.`,
  `<strong>Indice 2 :</strong> Pour enregistrer une opération :
   <code>historique.value.unshift({ id: Date.now(), produitId, type, quantite, date: new Date().toISOString(), operateur })</code>
   — <code>unshift()</code> insère au début du tableau pour que les plus récentes apparaissent en premier.`,
  `<strong>Indice 3 :</strong> Pour empêcher un stock négatif :
   <code>if (produit.quantite - quantite < 0) { erreur.value = 'Stock insuffisant'; return }</code>
   Retournez immédiatement sans modifier les données ni l'historique.`,
]

// --- Données initiales ---

let nextProdId = 100

const produits = ref([
  { id: 1, nom: 'Clavier mécanique', categorie: 'Informatique', quantite: 12, seuilAlerte: 5,  prixUnitaire: 89.90,  fournisseur: 'TechSupply' },
  { id: 2, nom: 'Écran 27" 4K',      categorie: 'Informatique', quantite: 3,  seuilAlerte: 5,  prixUnitaire: 449.00, fournisseur: 'TechSupply' },
  { id: 3, nom: 'Câble HDMI 2m',     categorie: 'Câblage',      quantite: 55, seuilAlerte: 10, prixUnitaire: 8.50,   fournisseur: 'CablePro' },
  { id: 4, nom: 'Switch 24 ports',   categorie: 'Réseau',       quantite: 2,  seuilAlerte: 3,  prixUnitaire: 320.00, fournisseur: 'NetDistrib' },
  { id: 5, nom: 'Souris ergonomique',categorie: 'Informatique', quantite: 18, seuilAlerte: 5,  prixUnitaire: 45.00,  fournisseur: 'TechSupply' },
  { id: 6, nom: 'Câble RJ45 Cat6',   categorie: 'Câblage',      quantite: 8,  seuilAlerte: 15, prixUnitaire: 3.20,   fournisseur: 'CablePro' },
  { id: 7, nom: 'Access Point WiFi', categorie: 'Réseau',       quantite: 6,  seuilAlerte: 4,  prixUnitaire: 185.00, fournisseur: 'NetDistrib' },
  { id: 8, nom: 'Hub USB-C 7-en-1',  categorie: 'Informatique', quantite: 9,  seuilAlerte: 4,  prixUnitaire: 62.00,  fournisseur: 'TechSupply' },
])

const historique = ref([
  { id: 1000, produitId: 1, type: 'Entrée',      quantite: 20, date: new Date(Date.now() - 86400000 * 2).toISOString(), operateur: 'Admin' },
  { id: 1001, produitId: 6, type: 'Sortie',      quantite: 12, date: new Date(Date.now() - 86400000).toISOString(),     operateur: 'Alice M.' },
  { id: 1002, produitId: 4, type: 'Ajustement',  quantite: 2,  date: new Date(Date.now() - 3600000).toISOString(),      operateur: 'Bruno L.' },
])

const categories = computed(() => ['', ...new Set(produits.value.map(p => p.categorie))])

// Filtres
const filtreCategorie = ref('')
const filtreEnAlerte  = ref(false)
const recherche       = ref('')

// Panneau opération
const produitSelectionne = ref(null)
const typeOperation      = ref('Entree')
const qteOperation       = ref(1)
const motifAjustement    = ref('')
const operateur          = ref('')
const erreurOperation    = ref('')
const succesOperation    = ref('')

// Formulaire nouveau produit
const showFormProduit = ref(false)
const nouveauProduit = reactive({
  nom: '', categorie: '', quantite: 0, seuilAlerte: 5, prixUnitaire: 0, fournisseur: '',
})
const erreurProduit = ref('')

// --- Computed ---

const produits_filtres = computed(() => {
  return produits.value
    .filter(p => !filtreCategorie.value || p.categorie === filtreCategorie.value)
    .filter(p => !filtreEnAlerte.value || p.quantite <= p.seuilAlerte)
    .filter(p => {
      const q = recherche.value.toLowerCase()
      return !q || p.nom.toLowerCase().includes(q) || p.fournisseur.toLowerCase().includes(q)
    })
})

const stats = computed(() => {
  const aujourd = new Date().toDateString()
  return {
    total:       produits.value.length,
    valeur:      produits.value.reduce((s, p) => s + p.quantite * p.prixUnitaire, 0),
    enAlerte:    produits.value.filter(p => p.quantite <= p.seuilAlerte).length,
    mouvements:  historique.value.filter(h => new Date(h.date).toDateString() === aujourd).length,
  }
})

const historiqueRecent = computed(() => historique.value.slice(0, 20))

// --- Opérations ---

function ouvrirOperation(produit) {
  produitSelectionne.value = produit
  typeOperation.value = 'Entree'
  qteOperation.value = 1
  motifAjustement.value = ''
  operateur.value = ''
  erreurOperation.value = ''
  succesOperation.value = ''
}

function fermerOperation() {
  produitSelectionne.value = null
}

function appliquerOperation() {
  erreurOperation.value = ''
  succesOperation.value = ''

  const produit = produits.value.find(p => p.id === produitSelectionne.value.id)
  const qte = Number(qteOperation.value)

  if (!operateur.value.trim()) { erreurOperation.value = 'Le nom de l\'opérateur est requis.'; return }
  if (qte <= 0) { erreurOperation.value = 'La quantité doit être supérieure à 0.'; return }

  if (typeOperation.value === 'Entree') {
    produit.quantite += qte
    historique.value.unshift({ id: Date.now(), produitId: produit.id, type: 'Entrée',     quantite: qte, date: new Date().toISOString(), operateur: operateur.value.trim() })
    succesOperation.value = `+ ${qte} unité(s) ajoutée(s). Nouveau stock : ${produit.quantite}`
  } else if (typeOperation.value === 'Sortie') {
    if (produit.quantite - qte < 0) {
      erreurOperation.value = `Stock insuffisant. Disponible : ${produit.quantite} unité(s).`
      return
    }
    produit.quantite -= qte
    historique.value.unshift({ id: Date.now(), produitId: produit.id, type: 'Sortie',     quantite: qte, date: new Date().toISOString(), operateur: operateur.value.trim() })
    succesOperation.value = `- ${qte} unité(s) retirée(s). Nouveau stock : ${produit.quantite}`
  } else if (typeOperation.value === 'Ajustement') {
    if (!motifAjustement.value.trim()) { erreurOperation.value = 'Un motif est requis pour un ajustement.'; return }
    const ancien = produit.quantite
    produit.quantite = qte
    historique.value.unshift({ id: Date.now(), produitId: produit.id, type: 'Ajustement', quantite: qte, date: new Date().toISOString(), operateur: operateur.value.trim(), motif: motifAjustement.value.trim(), ancienneValeur: ancien })
    succesOperation.value = `Stock ajusté : ${ancien} → ${qte} unité(s).`
  }
}

// --- Nouveau produit ---

function ajouterProduit() {
  erreurProduit.value = ''
  if (!nouveauProduit.nom.trim())       { erreurProduit.value = 'Le nom est requis.'; return }
  if (!nouveauProduit.categorie.trim()) { erreurProduit.value = 'La catégorie est requise.'; return }
  if (nouveauProduit.prixUnitaire <= 0) { erreurProduit.value = 'Le prix doit être positif.'; return }

  produits.value.push({
    id: ++nextProdId,
    nom:          nouveauProduit.nom.trim(),
    categorie:    nouveauProduit.categorie.trim(),
    quantite:     Number(nouveauProduit.quantite),
    seuilAlerte:  Number(nouveauProduit.seuilAlerte),
    prixUnitaire: Number(nouveauProduit.prixUnitaire),
    fournisseur:  nouveauProduit.fournisseur.trim(),
  })

  Object.assign(nouveauProduit, { nom: '', categorie: '', quantite: 0, seuilAlerte: 5, prixUnitaire: 0, fournisseur: '' })
  showFormProduit.value = false
}

// --- Formatage ---

const formatPrix = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const formatDate = (iso) => {
  const d = new Date(iso)
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

function nomProduit(id) {
  return produits.value.find(p => p.id === id)?.nom ?? `Produit #${id}`
}

function isAlerte(p) { return p.quantite <= p.seuilAlerte }

const typeOpIcons = { Entree: '↑', Sortie: '↓', Ajustement: '⇌' }
const typeHistoColors = { 'Entrée': '#22c55e', 'Sortie': '#ef4444', 'Ajustement': '#f59e0b' }
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <div class="stock-app">

      <!-- Statistiques -->
      <div class="stats-row">
        <div class="stat-card stat-total">
          <div class="stat-n">{{ stats.total }}</div>
          <div class="stat-l">Produits</div>
        </div>
        <div class="stat-card stat-valeur">
          <div class="stat-n">{{ formatPrix(stats.valeur) }}</div>
          <div class="stat-l">Valeur du stock</div>
        </div>
        <div class="stat-card" :class="stats.enAlerte > 0 ? 'stat-alerte-on' : 'stat-alerte-off'">
          <div class="stat-n">{{ stats.enAlerte }}</div>
          <div class="stat-l">En alerte</div>
        </div>
        <div class="stat-card stat-mvt">
          <div class="stat-n">{{ stats.mouvements }}</div>
          <div class="stat-l">Mouvements aujourd'hui</div>
        </div>
      </div>

      <div class="main-cols">

        <!-- Colonne gauche : produits -->
        <div class="col-produits">

          <!-- Filtres -->
          <div class="filtres-bar">
            <input v-model="recherche" type="search" placeholder="Rechercher…" class="input-sm" />
            <select v-model="filtreCategorie" class="select-sm">
              <option value="">Toutes catégories</option>
              <option v-for="c in categories.filter(Boolean)" :key="c" :value="c">{{ c }}</option>
            </select>
            <label class="toggle-label">
              <input type="checkbox" v-model="filtreEnAlerte" />
              Alertes seulement
            </label>
            <button class="btn-add-prod" @click="showFormProduit = !showFormProduit">
              {{ showFormProduit ? '✕ Annuler' : '+ Nouveau produit' }}
            </button>
          </div>

          <!-- Formulaire nouveau produit -->
          <div v-if="showFormProduit" class="form-new-prod">
            <h3>Ajouter un produit</h3>
            <div class="mini-grid">
              <input v-model="nouveauProduit.nom"          placeholder="Nom du produit"  class="input-sm" />
              <input v-model="nouveauProduit.categorie"    placeholder="Catégorie"        class="input-sm" />
              <input v-model.number="nouveauProduit.quantite"    type="number" min="0" placeholder="Qté initiale"   class="input-sm" />
              <input v-model.number="nouveauProduit.seuilAlerte" type="number" min="0" placeholder="Seuil alerte"   class="input-sm" />
              <input v-model.number="nouveauProduit.prixUnitaire" type="number" min="0" step="0.01" placeholder="Prix HT (€)" class="input-sm" />
              <input v-model="nouveauProduit.fournisseur"  placeholder="Fournisseur"      class="input-sm" />
            </div>
            <p v-if="erreurProduit" class="err-inline">{{ erreurProduit }}</p>
            <button class="btn-save" @click="ajouterProduit">Enregistrer le produit</button>
          </div>

          <!-- Liste produits -->
          <div class="produits-list">
            <div
              v-for="p in produits_filtres"
              :key="p.id"
              class="produit-card"
              :class="{ 'produit-alerte': isAlerte(p) }"
              @click="ouvrirOperation(p)"
            >
              <div class="produit-top">
                <div class="produit-nom">{{ p.nom }}</div>
                <span v-if="isAlerte(p)" class="badge-alerte">Stock critique</span>
              </div>
              <div class="produit-meta">
                <span class="tag-cat">{{ p.categorie }}</span>
                <span class="fournisseur">{{ p.fournisseur }}</span>
              </div>
              <div class="produit-stock">
                <div class="qte-block" :class="{ 'qte-low': isAlerte(p) }">
                  <span class="qte-val">{{ p.quantite }}</span>
                  <span class="qte-label">en stock</span>
                </div>
                <div class="prix-block">
                  <span class="prix-val">{{ formatPrix(p.prixUnitaire) }}</span>
                  <span class="prix-label">/ unité</span>
                </div>
                <div class="val-block">
                  <span class="val-val">{{ formatPrix(p.quantite * p.prixUnitaire) }}</span>
                  <span class="val-label">valeur</span>
                </div>
              </div>
              <div class="seuil-bar-wrap">
                <div
                  class="seuil-bar"
                  :style="{
                    width: Math.min(100, (p.quantite / Math.max(p.seuilAlerte * 3, 1)) * 100) + '%',
                    background: isAlerte(p) ? '#ef4444' : '#22c55e'
                  }"
                ></div>
              </div>
              <div class="seuil-label">Seuil d'alerte : {{ p.seuilAlerte }} — Cliquer pour opérer</div>
            </div>

            <div v-if="produits_filtres.length === 0" class="vide">Aucun produit à afficher.</div>
          </div>
        </div>

        <!-- Colonne droite : opération + historique -->
        <div class="col-droite">

          <!-- Panneau opération -->
          <div v-if="produitSelectionne" class="panneau-operation">
            <div class="op-header">
              <h3>{{ produitSelectionne.nom }}</h3>
              <button class="btn-close" @click="fermerOperation">✕</button>
            </div>
            <p class="op-stock-actuel">Stock actuel : <strong>{{ produitSelectionne.quantite }}</strong> unité(s)</p>

            <div class="op-types">
              <label class="op-type-btn" :class="{ active: typeOperation === 'Entree' }">
                <input type="radio" v-model="typeOperation" value="Entree" />
                ↑ Entrée
              </label>
              <label class="op-type-btn" :class="{ active: typeOperation === 'Sortie' }">
                <input type="radio" v-model="typeOperation" value="Sortie" />
                ↓ Sortie
              </label>
              <label class="op-type-btn" :class="{ active: typeOperation === 'Ajustement' }">
                <input type="radio" v-model="typeOperation" value="Ajustement" />
                ⇌ Ajustement
              </label>
            </div>

            <div class="op-fields">
              <div class="form-group-inline">
                <label>{{ typeOperation === 'Ajustement' ? 'Nouvelle quantité' : 'Quantité' }}</label>
                <input v-model.number="qteOperation" type="number" min="1" class="input-sm" />
              </div>
              <div class="form-group-inline">
                <label>Opérateur</label>
                <input v-model="operateur" type="text" placeholder="Votre nom" class="input-sm" />
              </div>
              <div v-if="typeOperation === 'Ajustement'" class="form-group-inline">
                <label>Motif</label>
                <input v-model="motifAjustement" type="text" placeholder="Ex : inventaire annuel" class="input-sm" />
              </div>
            </div>

            <p v-if="erreurOperation" class="err-inline">{{ erreurOperation }}</p>
            <p v-if="succesOperation" class="ok-inline">{{ succesOperation }}</p>

            <button class="btn-appliquer" @click="appliquerOperation">Appliquer</button>
          </div>

          <div v-else class="panneau-vide">
            <p>Cliquez sur un produit pour effectuer une opération de stock.</p>
          </div>

          <!-- Historique -->
          <div class="histo-panel">
            <h3 class="histo-title">Historique ({{ historiqueRecent.length }} dernières ops.)</h3>
            <div class="histo-list">
              <div v-for="h in historiqueRecent" :key="h.id" class="histo-item">
                <span class="histo-icon" :style="{ color: typeHistoColors[h.type] }">
                  {{ h.type === 'Entrée' ? '↑' : h.type === 'Sortie' ? '↓' : '⇌' }}
                </span>
                <div class="histo-body">
                  <div class="histo-line1">
                    <strong>{{ nomProduit(h.produitId) }}</strong>
                    — {{ h.type }}
                    <span :style="{ color: typeHistoColors[h.type], fontWeight: 700 }">{{ h.type === 'Sortie' ? '-' : '' }}{{ h.quantite }}</span>
                  </div>
                  <div class="histo-line2">{{ h.operateur }} · {{ formatDate(h.date) }}<span v-if="h.motif"> · {{ h.motif }}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </ExerciseLayout>
</template>

<style scoped>
.stock-app {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Stats */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.85rem;
}

@media (max-width: 800px) { .stats-row { grid-template-columns: repeat(2, 1fr); } }

.stat-card {
  border-radius: 10px;
  padding: 1rem;
  border: 1.5px solid;
  text-align: center;
}

.stat-n { font-size: 1.45rem; font-weight: 800; line-height: 1; }
.stat-l { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.7; margin-top: 0.3rem; }

.stat-total    { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }
.stat-valeur   { background: #faf5ff; border-color: #e9d5ff; color: #6b21a8; }
.stat-alerte-on  { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
.stat-alerte-off { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.stat-mvt      { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }

/* Layout */
.main-cols {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 900px) { .main-cols { grid-template-columns: 1fr; } }

/* Filtres */
.filtres-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 0.85rem;
}

.input-sm {
  padding: 0.42rem 0.65rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.875rem;
  font-family: inherit;
  background: #fff;
  color: #1e293b;
  flex: 1;
  min-width: 100px;
}

.input-sm:focus { outline: none; border-color: #6366f1; }

.select-sm {
  padding: 0.42rem 0.55rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.875rem;
  font-family: inherit;
  background: #fff;
  cursor: pointer;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  white-space: nowrap;
}

.btn-add-prod {
  padding: 0.42rem 0.85rem;
  background: #0f172a;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  margin-left: auto;
  white-space: nowrap;
}

.btn-add-prod:hover { background: #1e293b; }

/* Form nouveau produit */
.form-new-prod {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1rem;
  margin-bottom: 0.85rem;
}

.form-new-prod h3 { margin: 0 0 0.75rem; font-size: 0.95rem; color: #1e293b; }

.mini-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.65rem;
}

@media (max-width: 700px) { .mini-grid { grid-template-columns: 1fr 1fr; } }

.btn-save {
  padding: 0.45rem 1rem;
  background: #22c55e;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-save:hover { background: #16a34a; }

/* Produits */
.produits-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.produit-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.85rem 1rem;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.produit-card:hover {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99,102,241,0.08);
}

.produit-alerte {
  border-color: #fca5a5 !important;
  background: #fffbfb;
}

.produit-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.35rem;
}

.produit-nom { font-weight: 700; color: #1e293b; }

.badge-alerte {
  font-size: 0.7rem;
  font-weight: 700;
  background: #ef4444;
  color: #fff;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  white-space: nowrap;
}

.produit-meta {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.tag-cat {
  font-size: 0.72rem;
  background: #f1f5f9;
  color: #475569;
  padding: 0.1rem 0.45rem;
  border-radius: 5px;
  font-weight: 600;
}

.fournisseur { font-size: 0.72rem; color: #94a3b8; }

.produit-stock {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.qte-block, .prix-block, .val-block {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.qte-val  { font-size: 1.3rem; font-weight: 800; color: #1e293b; line-height: 1; }
.qte-low .qte-val { color: #ef4444; }
.qte-label, .prix-label, .val-label { font-size: 0.68rem; color: #94a3b8; text-transform: uppercase; }
.prix-val  { font-size: 0.9rem; font-weight: 700; color: #475569; }
.val-val   { font-size: 0.9rem; font-weight: 700; color: #6366f1; }

.seuil-bar-wrap {
  height: 4px;
  background: #f1f5f9;
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 0.3rem;
}

.seuil-bar { height: 100%; border-radius: 2px; transition: width 0.3s; }

.seuil-label { font-size: 0.68rem; color: #cbd5e1; }

.vide { padding: 2rem; text-align: center; color: #94a3b8; font-style: italic; }

/* Colonne droite */
.col-droite { display: flex; flex-direction: column; gap: 1rem; }

.panneau-operation {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 1.1rem;
}

.panneau-vide {
  background: #f8fafc;
  border: 1.5px dashed #e2e8f0;
  border-radius: 10px;
  padding: 1.5rem;
  text-align: center;
  color: #94a3b8;
  font-size: 0.85rem;
}

.op-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.op-header h3 { margin: 0; font-size: 0.95rem; color: #1e293b; }

.btn-close {
  background: none; border: none; cursor: pointer;
  color: #94a3b8; font-size: 1rem; line-height: 1;
}

.op-stock-actuel { font-size: 0.85rem; color: #64748b; margin-bottom: 0.75rem; }
.op-stock-actuel strong { color: #1e293b; font-size: 1rem; }

.op-types {
  display: flex;
  gap: 0.4rem;
  margin-bottom: 0.75rem;
}

.op-type-btn {
  flex: 1;
  padding: 0.4rem 0.4rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 7px;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
  color: #64748b;
}

.op-type-btn input { display: none; }
.op-type-btn.active { background: #6366f1; border-color: #6366f1; color: #fff; }

.op-fields { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }

.form-group-inline { display: flex; flex-direction: column; gap: 0.2rem; }
.form-group-inline label { font-size: 0.75rem; font-weight: 600; color: #475569; }

.btn-appliquer {
  width: 100%;
  padding: 0.55rem;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
}

.btn-appliquer:hover { background: #4f46e5; }

.err-inline { font-size: 0.8rem; color: #ef4444; margin: 0.3rem 0; }
.ok-inline  { font-size: 0.8rem; color: #22c55e; margin: 0.3rem 0; font-weight: 600; }

/* Historique */
.histo-panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1rem;
  max-height: 400px;
  overflow-y: auto;
}

.histo-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.75rem;
}

.histo-list { display: flex; flex-direction: column; gap: 0.5rem; }

.histo-item {
  display: flex;
  gap: 0.6rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.histo-item:last-child { border-bottom: none; }

.histo-icon { font-size: 1.1rem; font-weight: 800; width: 20px; text-align: center; flex-shrink: 0; }

.histo-body { flex: 1; }

.histo-line1 { font-size: 0.82rem; color: #1e293b; }
.histo-line2 { font-size: 0.72rem; color: #94a3b8; margin-top: 0.1rem; }
</style>
