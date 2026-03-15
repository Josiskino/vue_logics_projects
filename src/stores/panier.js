import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

// ── Store Panier ───────────────────────────────────────────────────────────
// Ce store gère le panier d'achats (pas le catalogue de produits).
// Le catalogue reste local dans le composant Ex09Panier.vue.
//
// Structure d'un article dans le panier :
//   { id, nom, prix, emoji, quantite }

export const usePanierStore = defineStore('panier', () => {
  // TODO 1 : Déclare une ref "articles" initialisée à un tableau vide []
  //          C'est la liste des articles dans le panier (avec leur quantité)
  const articles = ref([])

  // TODO 2 : Computed "nombreArticles" — retourne le total des quantités
  //          Ex : 2 pommes + 3 bananes = 5 articles
  const nombreArticles = computed(() => {
    // TODO : utilise reduce() sur articles.value pour sommer les quantités
    return 0
  })

  // TODO 3 : Computed "prixTotal" — retourne le prix total arrondi à 2 décimales
  //          Ex : 2 × 1.50 + 3 × 0.80 = 5.40
  const prixTotal = computed(() => {
    // TODO : utilise reduce() sur articles.value (quantite × prix)
    return 0
  })

  // TODO 4 : Action "ajouterAuPanier(produit)"
  //          Si le produit est déjà dans le panier → incrémente sa quantité
  //          Sinon → ajoute { ...produit, quantite: 1 } dans articles
  function ajouterAuPanier(produit) {
    // TODO : cherche l'article existant avec articles.value.find(...)
    // TODO : si trouvé, article.quantite++
    // TODO : sinon, articles.value.push({ ...produit, quantite: 1 })
  }

  // TODO 5 : Action "incrementerQuantite(id)" — augmente la quantité de 1
  function incrementerQuantite(id) {
    // TODO : trouve l'article par id et fais article.quantite++
  }

  // TODO 6 : Action "decrementerQuantite(id)"
  //          Si quantite > 1 → décrémente
  //          Si quantite === 1 → retire l'article du panier
  function decrementerQuantite(id) {
    // TODO : trouve l'article par id
    // TODO : si quantite > 1 → article.quantite--
    // TODO : sinon → supprime avec articles.value = articles.value.filter(a => a.id !== id)
  }

  // TODO 7 : Action "retirerDuPanier(id)" — supprime l'article du panier
  function retirerDuPanier(id) {
    // TODO : articles.value = articles.value.filter(...)
  }

  // TODO 8 : Action "viderPanier()" — vide complètement le panier
  function viderPanier() {
    // TODO : articles.value = []
  }

  // ── Retourne tout ce que le composant peut utiliser ──────────────────────
  return {
    articles,
    nombreArticles,
    prixTotal,
    ajouterAuPanier,
    incrementerQuantite,
    decrementerQuantite,
    retirerDuPanier,
    viderPanier,
  }
})
