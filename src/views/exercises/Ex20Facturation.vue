<script setup>
import { ref, computed, reactive } from 'vue'
import ExerciseLayout from '@/components/ExerciseLayout.vue'

const meta = {
  numero: 20,
  titre: 'Application de facturation complète',
  niveau: 5,
  concepts: ['logique métier pure', 'calculs TVA', 'relations de données', 'CRUD', 'génération de rapports'],
}

const enonce = `
<p>Exercice capstone — vous combinez toutes les compétences acquises.</p>
<p>Développez une application de facturation complète avec :</p>
<ul>
  <li><strong>Clients</strong> : liste, ajout, sélection du client courant</li>
  <li><strong>Catalogue produits</strong> : liste, ajout avec taux de TVA (20%, 10%, 5.5%, 0%)</li>
  <li><strong>Constructeur de facture</strong> : sélectionnez un client, ajoutez des produits avec quantités, <strong>prévisualisation en temps réel</strong></li>
  <li><strong>Calculs TVA</strong> : prix HT par ligne, montant TVA (au taux du produit), total HT, <strong>ventilation TVA par taux</strong>, total TTC</li>
  <li><strong>Historique</strong> : liste des factures sauvegardées (numéro FACT-AAAA-NNN), détail au clic</li>
  <li>Bouton "Générer" qui sauvegarde la facture et réinitialise le brouillon</li>
</ul>
<p>C'est l'exercice le plus ambitieux — lisez bien les indices et le code fourni avant de commencer.</p>
`

const savoir = [
  {
    titre: 'Calculs HT, TVA et TTC par ligne',
    texte: '<p>Chaque ligne de facture a son propre taux de TVA (hérité du produit). Le calcul TTC additionne le HT et la TVA de cette ligne uniquement.</p>',
    code: `// Pour une ligne { quantite, produit: { prixHT, tva } }
const ligneHT  = quantite * produit.prixHT
const ligneTVA = ligneHT * (produit.tva / 100)
const ligneTTC = ligneHT + ligneTVA`,
  },
  {
    titre: 'Ventilation TVA par taux avec reduce()',
    texte: '<p>Pour afficher une ligne TVA distincte par taux (20%, 10%...), groupez les montants TVA par taux avec <code>reduce()</code> sur un objet accumulateur.</p>',
    code: `const tvaGroupee = computed(() => {
  const groups = {}
  lignes.value.forEach(l => {
    const taux = l.produit.tva
    const montant = l.quantite * l.produit.prixHT * (taux / 100)
    groups[taux] = (groups[taux] || 0) + montant
  })
  return groups
  // Résultat : { 20: 150.00, 10: 45.50, 5.5: 8.25 }
})`,
  },
  {
    titre: 'Génération du numéro de facture',
    texte: '<p>Le numéro de facture combine l\'année courante et un compteur séquentiel padé à 3 chiffres.</p>',
    code: `const numero = 'FACT-' + new Date().getFullYear() + '-' +
  String(factures.value.length + 1).padStart(3, '0')
// → 'FACT-2025-001', 'FACT-2025-002', etc.`,
  },
  {
    titre: 'Structure reactive du brouillon de facture',
    texte: '<p>Utilisez <code>reactive()</code> pour le brouillon en cours. Les lignes sont un tableau d\'objets <code>{ produitId, quantite }</code>.</p>',
    code: `const brouillon = reactive({
  clientId: null,
  lignes: [],  // [{ produitId: 3, quantite: 2 }, ...]
})

function ajouterLigne(produitId) {
  const existe = brouillon.lignes.find(l => l.produitId === produitId)
  if (existe) { existe.quantite++; return }
  brouillon.lignes.push({ produitId, quantite: 1 })
}`,
  },
]

const indices = [
  `<strong>Indice 1 :</strong> Pour le total TTC d'une ligne :<br>
   <code>ligneHT = qty * produit.prixHT</code> ;
   <code>ligneTVA = ligneHT * (produit.tva / 100)</code> ;
   <code>ligneTTC = ligneHT + ligneTVA</code>.
   Chaque ligne a son propre taux — ne mélangez pas les TVA de taux différents.`,
  `<strong>Indice 2 :</strong> Pour grouper la TVA par taux :<br>
   <code>const groups = {}; lignes.forEach(l => { const taux = l.produit.tva; groups[taux] = (groups[taux] || 0) + l.quantite * l.produit.prixHT * (taux / 100) })</code>.
   Itérez sur <code>Object.entries(groups)</code> pour afficher les lignes TVA.`,
  `<strong>Indice 3 :</strong> Pour le numéro de facture :<br>
   <code>const numero = 'FACT-' + new Date().getFullYear() + '-' + String(factures.value.length + 1).padStart(3, '0')</code>.
   Calculez-le <em>au moment de la génération</em>, pas dans un computed.`,
  `<strong>Indice 4 :</strong> Structurez le brouillon avec un <code>reactive()</code> : <code>{ clientId: null, lignes: [{ produitId, quantite }] }</code>.
   Pour résoudre un produit depuis une ligne : <code>produits.value.find(p => p.id === ligne.produitId)</code>.
   Pour réinitialiser : <code>Object.assign(brouillon, { clientId: null, lignes: [] })</code>.`,
]

// --- Données initiales ---

let nextClientId = 10
let nextProduitId = 10

const clients = ref([
  { id: 1, nom: 'Acme Corporation',     email: 'contact@acme.fr',      adresse: '12 rue de la Paix, 75001 Paris',       siret: '123 456 789 00012' },
  { id: 2, nom: 'Studio Lumière',       email: 'bonjour@lumiere.fr',    adresse: '8 avenue Montaigne, 69002 Lyon',       siret: '987 654 321 00034' },
  { id: 3, nom: 'Boulangerie Delorme',  email: 'paul.delorme@mail.com', adresse: '3 place du Marché, 33000 Bordeaux',    siret: '456 789 123 00056' },
])

const produits = ref([
  { id: 1, nom: 'Consultation (1h)',      prixHT: 120.00, tva: 20   },
  { id: 2, nom: 'Développement (jour)',   prixHT: 680.00, tva: 20   },
  { id: 3, nom: 'Formation Vue.js',       prixHT: 890.00, tva: 20   },
  { id: 4, nom: 'Hébergement annuel',     prixHT: 240.00, tva: 20   },
  { id: 5, nom: 'Produit alimentaire',    prixHT: 18.50,  tva: 5.5  },
  { id: 6, nom: 'Livre technique',        prixHT: 35.00,  tva: 5.5  },
])

const factures = ref([])

// Brouillon
const brouillon = reactive({ clientId: null, lignes: [] })

// Vues et état UI
const onglet = ref('facture') // 'facture' | 'clients' | 'produits'
const factureSelectionnee = ref(null)
const erreurBrouillon = ref('')

// Formulaires
const showFormClient  = ref(false)
const showFormProduit = ref(false)

const nouveauClient = reactive({ nom: '', email: '', adresse: '', siret: '' })
const nouveauProduit = reactive({ nom: '', prixHT: '', tva: 20 })

// --- Computed : lignes résolues ---

const lignesResolues = computed(() => {
  return brouillon.lignes
    .map(l => {
      const produit = produits.value.find(p => p.id === l.produitId)
      if (!produit) return null
      const ht  = l.quantite * produit.prixHT
      const tva = ht * (produit.tva / 100)
      return { ...l, produit, ht, tva, ttc: ht + tva }
    })
    .filter(Boolean)
})

const totalHT = computed(() => lignesResolues.value.reduce((s, l) => s + l.ht, 0))

const tvaGroupee = computed(() => {
  const groups = {}
  lignesResolues.value.forEach(l => {
    const taux = l.produit.tva
    groups[taux] = (groups[taux] || 0) + l.tva
  })
  return groups
})

const totalTVA  = computed(() => Object.values(tvaGroupee.value).reduce((s, v) => s + v, 0))
const totalTTC  = computed(() => totalHT.value + totalTVA.value)

const clientCourant = computed(() =>
  clients.value.find(c => c.id === brouillon.clientId) ?? null
)

const brouillonValide = computed(() =>
  brouillon.clientId !== null && brouillon.lignes.length > 0
)

// --- Actions brouillon ---

function ajouterLigne(produitId) {
  const existe = brouillon.lignes.find(l => l.produitId === produitId)
  if (existe) { existe.quantite++; return }
  brouillon.lignes.push({ produitId, quantite: 1 })
}

function retirerLigne(produitId) {
  brouillon.lignes = brouillon.lignes.filter(l => l.produitId !== produitId)
}

function changerQuantite(ligne, delta) {
  const l = brouillon.lignes.find(l => l.produitId === ligne.produitId)
  if (!l) return
  const nv = l.quantite + delta
  if (nv <= 0) { retirerLigne(ligne.produitId); return }
  l.quantite = nv
}

function genererFacture() {
  erreurBrouillon.value = ''
  if (!brouillonValide.value) {
    erreurBrouillon.value = 'Sélectionnez un client et ajoutez au moins un produit.'
    return
  }

  const numero = 'FACT-' + new Date().getFullYear() + '-' + String(factures.value.length + 1).padStart(3, '0')
  const date   = new Date().toISOString()

  factures.value.unshift({
    numero,
    date,
    clientId:   brouillon.clientId,
    client:     { ...clientCourant.value },
    lignes:     lignesResolues.value.map(l => ({ ...l, produit: { ...l.produit } })),
    totalHT:    totalHT.value,
    tvaGroupee: { ...tvaGroupee.value },
    totalTVA:   totalTVA.value,
    totalTTC:   totalTTC.value,
  })

  Object.assign(brouillon, { clientId: null, lignes: [] })
}

// --- Clients ---

function ajouterClient() {
  if (!nouveauClient.nom.trim() || !nouveauClient.email.trim()) return
  clients.value.push({ id: ++nextClientId, ...JSON.parse(JSON.stringify(nouveauClient)) })
  Object.assign(nouveauClient, { nom: '', email: '', adresse: '', siret: '' })
  showFormClient.value = false
}

// --- Produits ---

function ajouterProduit() {
  if (!nouveauProduit.nom.trim() || !nouveauProduit.prixHT) return
  produits.value.push({
    id: ++nextProduitId,
    nom:    nouveauProduit.nom.trim(),
    prixHT: Number(nouveauProduit.prixHT),
    tva:    Number(nouveauProduit.tva),
  })
  Object.assign(nouveauProduit, { nom: '', prixHT: '', tva: 20 })
  showFormProduit.value = false
}

// --- Formatage ---

const formatPrix = (n) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n ?? 0)

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })

const tauxTVA = [20, 10, 5.5, 0]
</script>

<template>
  <ExerciseLayout :meta="meta" :enonce="enonce" :savoir="savoir" :indices="indices">

    <div class="fact-app">

      <!-- Navigation -->
      <nav class="fact-nav">
        <button
          v-for="tab in [
            { id: 'facture',  label: 'Créer une facture' },
            { id: 'clients',  label: `Clients (${clients.length})` },
            { id: 'produits', label: `Catalogue (${produits.length})` },
            { id: 'historique', label: `Historique (${factures.length})` },
          ]"
          :key="tab.id"
          class="nav-btn"
          :class="{ active: onglet === tab.id }"
          @click="onglet = tab.id; factureSelectionnee = null"
        >
          {{ tab.label }}
        </button>
      </nav>

      <!-- ===================== ONGLET : CRÉER FACTURE ===================== -->
      <div v-if="onglet === 'facture'" class="onglet-facture">

        <div class="builder-cols">

          <!-- Sélection client + produits -->
          <div class="builder-left">

            <!-- Client -->
            <section class="builder-section">
              <h3 class="section-title">1. Client</h3>
              <div class="client-cards">
                <div
                  v-for="c in clients"
                  :key="c.id"
                  class="client-card"
                  :class="{ selected: brouillon.clientId === c.id }"
                  @click="brouillon.clientId = c.id"
                >
                  <div class="client-nom">{{ c.nom }}</div>
                  <div class="client-email">{{ c.email }}</div>
                </div>
              </div>
            </section>

            <!-- Produits -->
            <section class="builder-section">
              <h3 class="section-title">2. Ajouter des produits</h3>
              <div class="produit-rows">
                <div
                  v-for="p in produits"
                  :key="p.id"
                  class="produit-row"
                  :class="{ 'produit-added': brouillon.lignes.some(l => l.produitId === p.id) }"
                >
                  <div class="produit-info">
                    <span class="produit-row-nom">{{ p.nom }}</span>
                    <span class="produit-row-ht">{{ formatPrix(p.prixHT) }} HT</span>
                    <span class="tva-badge">TVA {{ p.tva }}%</span>
                  </div>
                  <button class="btn-add-ligne" @click="ajouterLigne(p.id)" title="Ajouter à la facture">+</button>
                </div>
              </div>
            </section>

          </div>

          <!-- Aperçu facture -->
          <div class="preview-col">
            <div class="facture-preview">

              <!-- En-tête -->
              <div class="preview-header">
                <div>
                  <div class="preview-label">FACTURE</div>
                  <div class="preview-num">FACT-{{ new Date().getFullYear() }}-{{ String(factures.length + 1).padStart(3, '0') }}</div>
                  <div class="preview-date">Date : {{ formatDate(new Date().toISOString()) }}</div>
                </div>
                <div class="emetteur">
                  <div class="emetteur-nom">Mon Entreprise SAS</div>
                  <div class="emetteur-addr">42 rue Innovante, 75010 Paris</div>
                  <div class="emetteur-siret">SIRET 000 111 222 00099</div>
                </div>
              </div>

              <!-- Destinataire -->
              <div class="preview-client" v-if="clientCourant">
                <div class="preview-section-label">Facturer à :</div>
                <div class="dest-nom">{{ clientCourant.nom }}</div>
                <div class="dest-info">{{ clientCourant.email }}</div>
                <div class="dest-info">{{ clientCourant.adresse }}</div>
                <div class="dest-info">SIRET : {{ clientCourant.siret }}</div>
              </div>
              <div v-else class="preview-client preview-client-empty">
                <span>Aucun client sélectionné</span>
              </div>

              <!-- Lignes -->
              <table class="preview-table" v-if="lignesResolues.length">
                <thead>
                  <tr>
                    <th>Désignation</th>
                    <th class="text-right">Qté</th>
                    <th class="text-right">PU HT</th>
                    <th class="text-right">TVA</th>
                    <th class="text-right">Total HT</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="l in lignesResolues" :key="l.produitId">
                    <td>
                      <span class="ligne-nom">{{ l.produit.nom }}</span>
                      <button class="btn-retirer" @click="retirerLigne(l.produitId)" title="Retirer">×</button>
                    </td>
                    <td class="text-right">
                      <div class="qte-ctrl">
                        <button @click="changerQuantite(l, -1)">−</button>
                        <span>{{ l.quantite }}</span>
                        <button @click="changerQuantite(l, +1)">+</button>
                      </div>
                    </td>
                    <td class="text-right">{{ formatPrix(l.produit.prixHT) }}</td>
                    <td class="text-right tva-cell">{{ l.produit.tva }}%</td>
                    <td class="text-right font-bold">{{ formatPrix(l.ht) }}</td>
                  </tr>
                </tbody>
              </table>
              <div v-else class="preview-empty">Aucun produit ajouté</div>

              <!-- Totaux -->
              <div class="preview-totaux" v-if="lignesResolues.length">
                <div class="totaux-grid">
                  <div class="totaux-ligne">
                    <span>Total HT</span>
                    <span>{{ formatPrix(totalHT) }}</span>
                  </div>

                  <template v-for="(montant, taux) in tvaGroupee" :key="taux">
                    <div class="totaux-ligne totaux-tva">
                      <span>TVA {{ taux }}%</span>
                      <span>{{ formatPrix(montant) }}</span>
                    </div>
                  </template>

                  <div class="totaux-separateur"></div>

                  <div class="totaux-ligne totaux-ttc">
                    <span>Total TTC</span>
                    <span>{{ formatPrix(totalTTC) }}</span>
                  </div>
                </div>

                <div class="totaux-mention">TVA acquittée sur les débits</div>
              </div>

              <!-- Bouton générer -->
              <p v-if="erreurBrouillon" class="err-inline">{{ erreurBrouillon }}</p>
              <button
                class="btn-generer"
                :disabled="!brouillonValide"
                @click="genererFacture"
              >
                Générer la facture
              </button>

            </div>
          </div>

        </div>
      </div>

      <!-- ===================== ONGLET : CLIENTS ===================== -->
      <div v-else-if="onglet === 'clients'" class="onglet-simple">
        <div class="onglet-header">
          <h2>Clients</h2>
          <button class="btn-action" @click="showFormClient = !showFormClient">
            {{ showFormClient ? '✕ Annuler' : '+ Nouveau client' }}
          </button>
        </div>

        <div v-if="showFormClient" class="mini-form">
          <div class="mini-grid-4">
            <input v-model="nouveauClient.nom"     placeholder="Nom / Raison sociale" class="input-md" />
            <input v-model="nouveauClient.email"   placeholder="Email"                class="input-md" type="email" />
            <input v-model="nouveauClient.adresse" placeholder="Adresse complète"     class="input-md" />
            <input v-model="nouveauClient.siret"   placeholder="SIRET"                class="input-md" />
          </div>
          <button class="btn-save-mini" @click="ajouterClient">Enregistrer</button>
        </div>

        <div class="cards-list">
          <div v-for="c in clients" :key="c.id" class="info-card">
            <div class="info-card-title">{{ c.nom }}</div>
            <div class="info-card-sub">{{ c.email }}</div>
            <div class="info-card-sub">{{ c.adresse }}</div>
            <div class="info-card-siret">SIRET : {{ c.siret }}</div>
            <div class="info-card-actions">
              <span class="factures-count">
                {{ factures.filter(f => f.clientId === c.id).length }} facture(s)
              </span>
              <button
                class="btn-select-client"
                @click="brouillon.clientId = c.id; onglet = 'facture'"
              >
                Sélectionner
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ===================== ONGLET : PRODUITS ===================== -->
      <div v-else-if="onglet === 'produits'" class="onglet-simple">
        <div class="onglet-header">
          <h2>Catalogue produits / services</h2>
          <button class="btn-action" @click="showFormProduit = !showFormProduit">
            {{ showFormProduit ? '✕ Annuler' : '+ Nouveau produit' }}
          </button>
        </div>

        <div v-if="showFormProduit" class="mini-form">
          <div class="mini-grid-3">
            <input v-model="nouveauProduit.nom" placeholder="Désignation" class="input-md" />
            <input v-model.number="nouveauProduit.prixHT" type="number" step="0.01" placeholder="Prix HT (€)" class="input-md" />
            <select v-model.number="nouveauProduit.tva" class="input-md">
              <option v-for="t in tauxTVA" :key="t" :value="t">TVA {{ t }}%</option>
            </select>
          </div>
          <button class="btn-save-mini" @click="ajouterProduit">Enregistrer</button>
        </div>

        <table class="catalogue-table">
          <thead>
            <tr>
              <th>Désignation</th>
              <th class="text-right">Prix HT</th>
              <th class="text-right">Taux TVA</th>
              <th class="text-right">Prix TTC</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in produits" :key="p.id">
              <td>{{ p.nom }}</td>
              <td class="text-right">{{ formatPrix(p.prixHT) }}</td>
              <td class="text-right"><span class="tva-badge">{{ p.tva }}%</span></td>
              <td class="text-right font-bold">{{ formatPrix(p.prixHT * (1 + p.tva / 100)) }}</td>
              <td class="text-right">
                <button class="btn-ajouter-catalogue" @click="ajouterLigne(p.id); onglet = 'facture'">
                  + Ajouter
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ===================== ONGLET : HISTORIQUE ===================== -->
      <div v-else-if="onglet === 'historique'" class="onglet-simple">
        <h2>Historique des factures</h2>

        <!-- Liste des factures -->
        <div v-if="!factureSelectionnee">
          <div v-if="factures.length === 0" class="vide-msg">
            Aucune facture générée pour le moment.
          </div>
          <table v-else class="histo-table">
            <thead>
              <tr>
                <th>Numéro</th>
                <th>Date</th>
                <th>Client</th>
                <th class="text-right">Total HT</th>
                <th class="text-right">Total TTC</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in factures" :key="f.numero">
                <td class="num-facture">{{ f.numero }}</td>
                <td>{{ formatDate(f.date) }}</td>
                <td>{{ f.client.nom }}</td>
                <td class="text-right">{{ formatPrix(f.totalHT) }}</td>
                <td class="text-right font-bold">{{ formatPrix(f.totalTTC) }}</td>
                <td class="text-right">
                  <button class="btn-voir" @click="factureSelectionnee = f">Voir</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Détail d'une facture -->
        <div v-else class="facture-detail">
          <button class="btn-retour" @click="factureSelectionnee = null">← Retour à la liste</button>

          <div class="facture-preview facture-detail-view">
            <div class="preview-header">
              <div>
                <div class="preview-label">FACTURE</div>
                <div class="preview-num">{{ factureSelectionnee.numero }}</div>
                <div class="preview-date">Date : {{ formatDate(factureSelectionnee.date) }}</div>
              </div>
              <div class="emetteur">
                <div class="emetteur-nom">Mon Entreprise SAS</div>
                <div class="emetteur-addr">42 rue Innovante, 75010 Paris</div>
                <div class="emetteur-siret">SIRET 000 111 222 00099</div>
              </div>
            </div>

            <div class="preview-client">
              <div class="preview-section-label">Facturer à :</div>
              <div class="dest-nom">{{ factureSelectionnee.client.nom }}</div>
              <div class="dest-info">{{ factureSelectionnee.client.email }}</div>
              <div class="dest-info">{{ factureSelectionnee.client.adresse }}</div>
              <div class="dest-info">SIRET : {{ factureSelectionnee.client.siret }}</div>
            </div>

            <table class="preview-table">
              <thead>
                <tr>
                  <th>Désignation</th>
                  <th class="text-right">Qté</th>
                  <th class="text-right">PU HT</th>
                  <th class="text-right">TVA</th>
                  <th class="text-right">Total HT</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="l in factureSelectionnee.lignes" :key="l.produit.id">
                  <td>{{ l.produit.nom }}</td>
                  <td class="text-right">{{ l.quantite }}</td>
                  <td class="text-right">{{ formatPrix(l.produit.prixHT) }}</td>
                  <td class="text-right tva-cell">{{ l.produit.tva }}%</td>
                  <td class="text-right font-bold">{{ formatPrix(l.ht) }}</td>
                </tr>
              </tbody>
            </table>

            <div class="preview-totaux">
              <div class="totaux-grid">
                <div class="totaux-ligne">
                  <span>Total HT</span>
                  <span>{{ formatPrix(factureSelectionnee.totalHT) }}</span>
                </div>
                <template v-for="(montant, taux) in factureSelectionnee.tvaGroupee" :key="taux">
                  <div class="totaux-ligne totaux-tva">
                    <span>TVA {{ taux }}%</span>
                    <span>{{ formatPrix(montant) }}</span>
                  </div>
                </template>
                <div class="totaux-separateur"></div>
                <div class="totaux-ligne totaux-ttc">
                  <span>Total TTC</span>
                  <span>{{ formatPrix(factureSelectionnee.totalTTC) }}</span>
                </div>
              </div>
              <div class="totaux-mention">TVA acquittée sur les débits</div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </ExerciseLayout>
</template>

<style scoped>
.fact-app {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Nav */
.fact-nav {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.5rem;
}

.nav-btn {
  padding: 0.45rem 1rem;
  border: none;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  background: transparent;
  color: #64748b;
  transition: all 0.15s;
}

.nav-btn:hover { background: #e2e8f0; color: #1e293b; }
.nav-btn.active { background: #6366f1; color: #fff; }

/* Builder layout */
.builder-cols {
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 900px) { .builder-cols { grid-template-columns: 1fr; } }

.builder-left {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.builder-section {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1rem 1.1rem;
}

.section-title {
  font-size: 0.9rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* Client cards */
.client-cards {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.client-card {
  padding: 0.65rem 0.85rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.client-card:hover { border-color: #a5b4fc; background: #fafafa; }
.client-card.selected { border-color: #6366f1; background: #eef2ff; }

.client-nom { font-weight: 700; color: #1e293b; font-size: 0.9rem; }
.client-email { font-size: 0.78rem; color: #64748b; }

/* Produit rows */
.produit-rows { display: flex; flex-direction: column; gap: 0.4rem; }

.produit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0.75rem;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  transition: border-color 0.15s;
}

.produit-row.produit-added { border-color: #86efac; background: #f0fdf4; }

.produit-info { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
.produit-row-nom { font-weight: 600; color: #1e293b; font-size: 0.875rem; }
.produit-row-ht { font-size: 0.8rem; color: #64748b; }

.tva-badge {
  font-size: 0.68rem;
  font-weight: 700;
  background: #faf5ff;
  color: #7c3aed;
  border: 1px solid #e9d5ff;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
}

.btn-add-ligne {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: #6366f1;
  color: #fff;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-add-ligne:hover { background: #4f46e5; }

/* Preview */
.preview-col { position: sticky; top: 1rem; }

.facture-preview {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
  font-size: 0.875rem;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.preview-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #94a3b8; }
.preview-num   { font-size: 1.1rem; font-weight: 800; color: #1e293b; }
.preview-date  { font-size: 0.78rem; color: #64748b; }

.emetteur { text-align: right; }
.emetteur-nom   { font-weight: 700; color: #1e293b; }
.emetteur-addr  { font-size: 0.78rem; color: #64748b; }
.emetteur-siret { font-size: 0.72rem; color: #94a3b8; }

.preview-client {
  background: #f8fafc;
  border-radius: 8px;
  padding: 0.75rem;
  margin-bottom: 1rem;
}

.preview-client-empty {
  color: #94a3b8;
  font-style: italic;
  text-align: center;
  font-size: 0.82rem;
}

.preview-section-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.07em; color: #94a3b8; margin-bottom: 0.3rem; }
.dest-nom  { font-weight: 700; color: #1e293b; }
.dest-info { font-size: 0.78rem; color: #64748b; }

/* Preview table */
.preview-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
  margin-bottom: 1rem;
}

.preview-table th {
  padding: 0.4rem 0.5rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  border-bottom: 1.5px solid #e2e8f0;
  font-weight: 700;
}

.preview-table td {
  padding: 0.45rem 0.5rem;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
  color: #1e293b;
}

.preview-table tbody tr:last-child td { border-bottom: none; }

.ligne-nom { font-weight: 600; margin-right: 0.4rem; }

.btn-retirer {
  background: none;
  border: none;
  color: #fca5a5;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0;
  transition: color 0.15s;
}

.btn-retirer:hover { color: #ef4444; }

.qte-ctrl {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  justify-content: flex-end;
}

.qte-ctrl button {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  font-size: 0.85rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qte-ctrl button:hover { background: #e2e8f0; }

.tva-cell { color: #7c3aed; font-weight: 600; }

.preview-empty {
  text-align: center;
  color: #cbd5e1;
  font-style: italic;
  padding: 1.5rem 0;
  font-size: 0.82rem;
}

/* Totaux */
.preview-totaux {
  border-top: 2px solid #e2e8f0;
  padding-top: 0.85rem;
  margin-top: 0.5rem;
}

.totaux-grid {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem 1rem;
  font-size: 0.85rem;
  max-width: 260px;
  margin-left: auto;
}

.totaux-ligne {
  display: contents;
}

.totaux-ligne > span:first-child { color: #475569; }
.totaux-ligne > span:last-child { text-align: right; font-variant-numeric: tabular-nums; }

.totaux-tva > span { color: #7c3aed; font-size: 0.8rem; }

.totaux-separateur {
  grid-column: 1 / -1;
  height: 1px;
  background: #e2e8f0;
  margin: 0.25rem 0;
}

.totaux-ttc > span {
  font-weight: 800 !important;
  font-size: 1rem !important;
  color: #1e293b !important;
}

.totaux-mention {
  text-align: right;
  font-size: 0.68rem;
  color: #94a3b8;
  margin-top: 0.5rem;
  font-style: italic;
}

/* Bouton générer */
.btn-generer {
  display: block;
  width: 100%;
  margin-top: 1rem;
  padding: 0.7rem;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-generer:hover:not(:disabled) { background: #4f46e5; }
.btn-generer:disabled { opacity: 0.45; cursor: not-allowed; }

.err-inline { font-size: 0.8rem; color: #ef4444; margin: 0.5rem 0 0; }

/* Onglet simple */
.onglet-simple {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.onglet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.onglet-header h2 { margin: 0; font-size: 1.05rem; color: #1e293b; }

.btn-action {
  padding: 0.45rem 1rem;
  background: #0f172a;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-action:hover { background: #1e293b; }

.mini-form {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 1rem;
}

.mini-grid-4 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  margin-bottom: 0.65rem;
}

.mini-grid-3 {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 0.65rem;
}

.input-md {
  padding: 0.48rem 0.7rem;
  border: 1.5px solid #d1d5db;
  border-radius: 7px;
  font-size: 0.875rem;
  font-family: inherit;
  background: #fff;
  color: #1e293b;
}

.input-md:focus { outline: none; border-color: #6366f1; }

.btn-save-mini {
  padding: 0.42rem 1rem;
  background: #22c55e;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-save-mini:hover { background: #16a34a; }

/* Cards liste clients */
.cards-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0.85rem;
}

.info-card {
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  padding: 1rem;
}

.info-card-title { font-weight: 700; color: #1e293b; margin-bottom: 0.2rem; }
.info-card-sub   { font-size: 0.78rem; color: #64748b; }
.info-card-siret { font-size: 0.72rem; color: #94a3b8; margin-top: 0.3rem; }
.info-card-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 0.7rem; }

.factures-count { font-size: 0.72rem; color: #94a3b8; }

.btn-select-client {
  padding: 0.3rem 0.75rem;
  background: #6366f1;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-select-client:hover { background: #4f46e5; }

/* Catalogue table */
.catalogue-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.catalogue-table th {
  padding: 0.6rem 1rem;
  text-align: left;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1.5px solid #e2e8f0;
}

.catalogue-table td {
  padding: 0.6rem 1rem;
  border-bottom: 1px solid #f1f5f9;
  color: #1e293b;
}

.catalogue-table tbody tr:last-child td { border-bottom: none; }

.btn-ajouter-catalogue {
  padding: 0.28rem 0.65rem;
  background: #eef2ff;
  color: #6366f1;
  border: 1px solid #c7d2fe;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}

.btn-ajouter-catalogue:hover { background: #6366f1; color: #fff; }

/* Historique table */
.histo-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.histo-table th {
  padding: 0.6rem 1rem;
  text-align: left;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1.5px solid #e2e8f0;
}

.histo-table td {
  padding: 0.65rem 1rem;
  border-bottom: 1px solid #f1f5f9;
  color: #1e293b;
}

.histo-table tbody tr:last-child td { border-bottom: none; }
.histo-table tbody tr:hover { background: #fafafa; }

.num-facture { font-family: monospace; font-weight: 700; color: #6366f1; }

.btn-voir {
  padding: 0.28rem 0.75rem;
  background: #fff;
  border: 1.5px solid #6366f1;
  color: #6366f1;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-voir:hover { background: #6366f1; color: #fff; }

.vide-msg {
  padding: 3rem;
  text-align: center;
  color: #94a3b8;
  font-style: italic;
  background: #f8fafc;
  border: 1.5px dashed #e2e8f0;
  border-radius: 10px;
}

/* Détail facture */
.btn-retour {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.85rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  margin-bottom: 0.75rem;
}

.btn-retour:hover { background: #e2e8f0; }

.facture-detail-view { max-width: 620px; }

/* Utilities */
.text-right { text-align: right; }
.font-bold  { font-weight: 700; }
</style>
