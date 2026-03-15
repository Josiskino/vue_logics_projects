export const sections = [
  {
    id: 'reactivite',
    emoji: '⚡',
    titre: 'Réactivité : ref vs reactive',
    contenu: [
      {
        sous_titre: 'ref() — pour les valeurs primitives',
        texte:
          'Utilise <code>ref()</code> pour les nombres, chaînes, booléens. Dans le script, accède à la valeur via <code>.value</code>. Dans le template, Vue l\'ajoute automatiquement.',
        code: `import { ref } from 'vue'

const compteur = ref(0)
const nom = ref('Alice')
const estConnecte = ref(false)

// Dans le script → toujours .value
compteur.value++
nom.value = 'Bob'

// Dans le template → Vue ajoute .value tout seul
// {{ compteur }}  ✅  (pas besoin de .value)`,
      },
      {
        sous_titre: 'reactive() — pour les objets complexes',
        texte:
          'Utilise <code>reactive()</code> pour les objets. Pas besoin de <code>.value</code>, tu accèdes directement aux propriétés. Attention : ne jamais réassigner l\'objet entier.',
        code: `import { reactive } from 'vue'

const utilisateur = reactive({
  nom: 'Alice',
  age: 25,
  adresse: { ville: 'Paris' }
})

// Accès direct, pas de .value
utilisateur.nom = 'Bob'
utilisateur.adresse.ville = 'Lyon'

// ❌ NE PAS faire : perd la réactivité
// utilisateur = { nom: 'Charlie' }`,
      },
      {
        sous_titre: 'Quand choisir quoi ?',
        texte: 'Règle simple à retenir :',
        code: `// Valeur primitive → ref()
const age = ref(0)
const message = ref('')

// Objet avec plusieurs propriétés → reactive()
const form = reactive({ nom: '', email: '', age: 0 })

// Astuce : beaucoup de développeurs utilisent ref() pour tout
// C'est valide ! L'important c'est d'être cohérent.`,
      },
    ],
  },
  {
    id: 'computed-watch',
    emoji: '🔄',
    titre: 'computed vs watch',
    contenu: [
      {
        sous_titre: 'computed() — valeurs dérivées',
        texte:
          'Utilise <code>computed()</code> quand tu veux <strong>calculer une valeur</strong> depuis d\'autres données réactives. La valeur est mise en cache et ne recalcule que si ses dépendances changent.',
        code: `import { ref, computed } from 'vue'

const prix = ref(100)
const quantite = ref(3)

// ✅ computed = dériver une valeur
const total = computed(() => prix.value * quantite.value)
const totalTTC = computed(() => total.value * 1.2)

// Dans le template : {{ total }}  → 300
// Recalcule automatiquement si prix ou quantite change`,
      },
      {
        sous_titre: 'watch() — réagir aux changements',
        texte:
          'Utilise <code>watch()</code> quand tu veux <strong>exécuter un effet de bord</strong> (appel API, localStorage, console) quand une valeur change.',
        code: `import { ref, watch } from 'vue'

const recherche = ref('')

// Exécute la fonction à chaque changement de recherche
watch(recherche, (nouvelleValeur, ancienneValeur) => {
  console.log('Recherche changée :', nouvelleValeur)
  // Appel API, localStorage, etc.
  fetchResultats(nouvelleValeur)
})

// Options utiles
watch(recherche, (val) => fetchResultats(val), {
  immediate: true,  // Exécute immédiatement au montage
  deep: true,       // Surveille en profondeur (objets imbriqués)
})`,
      },
      {
        sous_titre: 'watchEffect() — automatique',
        texte:
          '<code>watchEffect()</code> détecte automatiquement ses dépendances et s\'exécute immédiatement.',
        code: `import { ref, watchEffect } from 'vue'

const userId = ref(1)

// S'exécute immédiatement, puis à chaque changement de userId
watchEffect(async () => {
  const data = await fetch('/api/users/' + userId.value)
  // userId.value est automatiquement détecté comme dépendance
})`,
      },
    ],
  },
  {
    id: 'directives',
    emoji: '🎛️',
    titre: 'Directives essentielles',
    contenu: [
      {
        sous_titre: 'v-if / v-else / v-else-if — rendu conditionnel',
        texte:
          '<code>v-if</code> <strong>supprime ou crée</strong> l\'élément du DOM. Utilise <code>v-show</code> si tu alternes souvent (juste hide/show CSS).',
        code: `<!-- v-if : supprime vraiment l'élément -->
<div v-if="estConnecte">Bonjour, {{ nom }}</div>
<div v-else-if="estInvite">Mode invité</div>
<div v-else>Connexion requise</div>

<!-- v-show : garde dans le DOM, change display:none -->
<div v-show="chargement">Chargement...</div>

<!-- Règle : v-if pour rares changements, v-show pour fréquents -->`,
      },
      {
        sous_titre: 'v-for — rendu de liste',
        texte:
          'Toujours ajouter une <code>:key</code> unique — Vue l\'utilise pour optimiser le rendu.',
        code: `<!-- Tableau simple -->
<li v-for="fruit in fruits" :key="fruit">{{ fruit }}</li>

<!-- Avec index -->
<li v-for="(fruit, index) in fruits" :key="index">
  {{ index + 1 }}. {{ fruit }}
</li>

<!-- Tableau d'objets -->
<div v-for="user in users" :key="user.id">
  {{ user.nom }} — {{ user.email }}
</div>

<!-- Plage de nombres -->
<span v-for="n in 5" :key="n">{{ n }}</span>  <!-- 1 2 3 4 5 -->`,
      },
      {
        sous_titre: 'v-model — liaison bidirectionnelle',
        texte:
          '<code>v-model</code> synchronise la valeur d\'un input avec une variable réactive dans les deux sens.',
        code: `<!-- Texte -->
<input v-model="nom" type="text" />

<!-- Nombre (converti automatiquement) -->
<input v-model.number="age" type="number" />

<!-- Trimmer les espaces -->
<input v-model.trim="email" type="email" />

<!-- Checkbox → booléen -->
<input v-model="accepte" type="checkbox" />

<!-- Sélecteur -->
<select v-model="pays">
  <option value="fr">France</option>
  <option value="be">Belgique</option>
</select>`,
      },
    ],
  },
  {
    id: 'composants',
    emoji: '🧩',
    titre: 'Composants : props & emits',
    contenu: [
      {
        sous_titre: 'defineProps() — recevoir des données',
        texte:
          'Les props permettent au parent de passer des données à l\'enfant. L\'enfant ne doit <strong>jamais modifier</strong> une prop directement.',
        code: `// CarteProduit.vue — dans <script setup>
const props = defineProps({
  nom: { type: String, required: true },
  prix: { type: Number, required: true },
  enStock: { type: Boolean, default: true },
  tags: { type: Array, default: () => [] },
})

// Utilisation dans le parent
// <CarteProduit nom="T-shirt" :prix="29.90" :en-stock="true" />
// Note : enStock → en-stock (kebab-case dans le template)`,
      },
      {
        sous_titre: 'defineEmits() — envoyer des événements',
        texte:
          'Pour communiquer de l\'enfant vers le parent, l\'enfant émet des événements. Le parent les écoute avec <code>@evenement</code>.',
        code: `// BoutonAjouter.vue — dans <script setup>
const emit = defineEmits(['ajouter-panier', 'ajouter-favoris'])

const handleClick = () => {
  emit('ajouter-panier', { id: 1, quantite: 1 })
}

// Dans le parent :
// <BoutonAjouter @ajouter-panier="handleAjoutPanier" />

const handleAjoutPanier = (data) => {
  console.log('Produit ajouté :', data)
}`,
      },
    ],
  },
  {
    id: 'slots',
    emoji: '🎁',
    titre: 'Slots',
    contenu: [
      {
        sous_titre: 'Slot par défaut',
        texte:
          'Un slot est un emplacement dans un composant que le parent remplit avec du contenu.',
        code: `// Carte.vue — dans la section <template>
<div class="carte">
  <slot />  <!-- Le parent mettra son contenu ici -->
</div>

// Utilisation dans le parent
<Carte>
  <p>Ce texte va dans le slot !</p>
</Carte>`,
      },
      {
        sous_titre: 'Slots nommés',
        texte: 'Plusieurs slots dans un même composant, chacun avec un nom.',
        code: `// Modal.vue — dans la section <template>
<div class="modal">
  <header><slot name="titre" /></header>
  <main><slot /></main>  // slot par défaut
  <footer><slot name="actions" /></footer>
</div>

// Utilisation dans le parent
<Modal>
  <template #titre>Confirmer la suppression</template>
  <p>Cette action est irréversible.</p>
  <template #actions>
    <button @click="annuler">Annuler</button>
    <button @click="confirmer">Confirmer</button>
  </template>
</Modal>`,
      },
    ],
  },
  {
    id: 'lifecycle',
    emoji: '🔁',
    titre: 'Cycle de vie',
    contenu: [
      {
        sous_titre: 'Les hooks essentiels',
        texte:
          'Vue appelle ces fonctions à des moments précis de la vie d\'un composant.',
        code: `import { onMounted, onUnmounted, onUpdated } from 'vue'

// Le composant vient d'être inséré dans le DOM
// → Idéal pour fetch API, initialiser des plugins
onMounted(() => {
  console.log('Composant monté !')
  fetchData()
})

// Le composant va être détruit
// → Nettoyer les listeners, timers, subscriptions
onUnmounted(() => {
  clearInterval(monTimer)
  window.removeEventListener('resize', handleResize)
})

// Le DOM vient d'être mis à jour
onUpdated(() => {
  console.log('DOM mis à jour')
})`,
      },
    ],
  },
  {
    id: 'pinia',
    emoji: '🍍',
    titre: 'Pinia — État global',
    contenu: [
      {
        sous_titre: 'Créer un store',
        texte:
          'Pinia permet de partager de l\'état entre n\'importe quels composants sans passer par les props.',
        code: `// src/stores/utilisateur.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUtilisateurStore = defineStore('utilisateur', () => {
  // state → ref()
  const nom = ref('')
  const estConnecte = ref(false)

  // getters → computed()
  const salutation = computed(() =>
    estConnecte.value ? 'Bonjour, ' + nom.value : 'Non connecté'
  )

  // actions → fonctions
  const connecter = (nouveauNom) => {
    nom.value = nouveauNom
    estConnecte.value = true
  }

  const deconnecter = () => {
    nom.value = ''
    estConnecte.value = false
  }

  return { nom, estConnecte, salutation, connecter, deconnecter }
})`,
      },
      {
        sous_titre: 'Utiliser un store',
        texte:
          '<code>storeToRefs()</code> préserve la réactivité quand tu destructures un store.',
        code: `// Dans <script setup> d'un composant
import { storeToRefs } from 'pinia'
import { useUtilisateurStore } from '@/stores/utilisateur'

const store = useUtilisateurStore()

// storeToRefs pour les données réactives (state + getters)
const { nom, estConnecte, salutation } = storeToRefs(store)

// Les actions se destructurent directement
const { connecter, deconnecter } = store

// Dans le template :
// {{ salutation }}
// <button @click="connecter('Alice')">Se connecter</button>`,
      },
    ],
  },
  {
    id: 'router',
    emoji: '🗺️',
    titre: 'Vue Router',
    contenu: [
      {
        sous_titre: 'Navigation et accès aux params',
        texte:
          '<code>useRoute()</code> donne accès à l\'URL courante. <code>useRouter()</code> permet de naviguer par code.',
        code: `import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// Accéder aux paramètres d'URL (/users/:id → id)
console.log(route.params.id)

// Accéder aux query strings (/search?q=vue → q)
console.log(route.query.q)

// Naviguer par code
router.push('/dashboard')
router.push({ name: 'profil', params: { id: 42 } })
router.push({ path: '/search', query: { q: 'vue' } })
router.go(-1)  // Retour arrière`,
      },
      {
        sous_titre: 'Navigation guards',
        texte: 'Intercepte les navigations pour protéger des routes.',
        code: `// Dans router/index.js
router.beforeEach((to, from) => {
  const estConnecte = localStorage.getItem('token')

  // Si la route nécessite auth et l'utilisateur n'est pas connecté
  if (to.meta.requiresAuth && !estConnecte) {
    return { path: '/login' }  // Redirige
  }
})

// Déclarer une route protégée
{
  path: '/dashboard',
  component: Dashboard,
  meta: { requiresAuth: true }
}`,
      },
    ],
  },
  {
    id: 'async',
    emoji: '🌐',
    titre: 'Async & Fetch API',
    contenu: [
      {
        sous_titre: 'Pattern fetch complet',
        texte:
          'Toujours gérer 3 états : chargement, succès, erreur. C\'est le pattern de base pour toute communication API.',
        code: `import { ref, onMounted } from 'vue'

const utilisateurs = ref([])
const chargement = ref(false)
const erreur = ref(null)

const fetchUtilisateurs = async () => {
  chargement.value = true
  erreur.value = null

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users')

    if (!response.ok) {
      throw new Error('Erreur HTTP : ' + response.status)
    }

    utilisateurs.value = await response.json()
  } catch (e) {
    erreur.value = e.message
  } finally {
    chargement.value = false  // Toujours exécuté
  }
}

onMounted(fetchUtilisateurs)`,
      },
      {
        sous_titre: 'Template avec les 3 états',
        texte: 'Afficher les états loading, erreur et données dans le template.',
        code: `// Dans la section <template>
<div v-if="chargement">⏳ Chargement...</div>
<div v-else-if="erreur" class="erreur">❌ {{ erreur }}</div>
<ul v-else>
  <li v-for="u in utilisateurs" :key="u.id">{{ u.name }}</li>
</ul>`,
      },
    ],
  },
  {
    id: 'provide-inject',
    emoji: '🔗',
    titre: 'provide / inject',
    contenu: [
      {
        sous_titre: 'Partager sans prop drilling',
        texte:
          '<code>provide</code> / <code>inject</code> permet à un composant ancêtre de partager des données avec n\'importe quel descendant, sans passer par tous les intermédiaires.',
        code: `// Composant parent (ou main.js pour le niveau app)
import { provide, ref } from 'vue'

const theme = ref('clair')
const toggleTheme = () => {
  theme.value = theme.value === 'clair' ? 'sombre' : 'clair'
}

// Fournir la valeur à tous les descendants
provide('theme', { theme, toggleTheme })

// ─────────────────────────────────────────
// Composant enfant (peu importe la profondeur)
import { inject } from 'vue'

const { theme, toggleTheme } = inject('theme')
// theme.value → 'clair' ou 'sombre'`,
      },
    ],
  },
]
