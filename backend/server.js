const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Stockage simple en mémoire (on améliorera plus tard)
let commandes = [];
let clients = [];

// Route de test
app.get('/', (req, res) => {
  res.json({ message: 'API WhatsApp SaaS fonctionne! 🚀' });
});

// Webhook pour recevoir les messages WhatsApp
app.post('/webhook/whatsapp', async (req, res) => {
  console.log('📱 Message WhatsApp reçu:', req.body);
  
  try {
    const message = req.body.body || req.body.message || '';
    const from = req.body.from || 'Inconnu';
    
    // Analyse le message avec IA
    const analyse = await analyserAvecIA(message);
    
    if (analyse.est_commande) {
      const nouvelleCommande = {
        id: Date.now(),
        client: from,
        message: message,
        produits: analyse.produits,
        prix: analyse.prix,
        date_livraison: analyse.date_livraison,
        statut: 'nouvelle',
        date: new Date().toLocaleString('fr-FR')
      };
      
      commandes.push(nouvelleCommande);
      console.log('✅ Nouvelle commande extraite:', nouvelleCommande);
    }
    
    res.status(200).send('OK');
  } catch (error) {
    console.error('Erreur webhook:', error);
    res.status(500).send('Erreur');
  }
});

// Route pour le dashboard
app.get('/api/commandes', (req, res) => {
  res.json({
    total_commandes: commandes.length,
    chiffre_affaires: commandes.reduce((sum, cmd) => sum + (cmd.prix || 0), 0),
    commandes: commandes.reverse()
  });
});

// Ajout manuel de commande pour tester
app.post('/api/test-commande', (req, res) => {
  const { message, client } = req.body;
  
  const testCommande = {
    id: Date.now(),
    client: client || '+33612345678',
    message: message || 'Test commande',
    produits: [{ quantite: 2, nom: 'croissant' }],
    prix: 5,
    statut: 'nouvelle',
    date: new Date().toLocaleString('fr-FR')
  };
  
  commandes.push(testCommande);
  res.json({ message: 'Commande test ajoutée', commande: testCommande });
});

// Fonction d'analyse IA (version simplifiée)
async function analyserAvecIA(message) {
  const mots = message.toLowerCase();
  
  const estCommande = 
    mots.includes('je veux') || 
    mots.includes('commande') || 
    mots.includes('commander') ||
    mots.includes('livraison') ||
    mots.includes('commande') ||
    /\d+\s*(croissant|pain|baguette|pizza|burger|t-shirt|robe|gateau|sandwich)/i.test(message);
  
  // Extraction basique de prix
  const prixMatch = message.match(/(\d+[.,]?\d*)\s*(€|euro|euros)/i);
  const prix = prixMatch ? parseFloat(prixMatch[1].replace(',', '.')) : 0;
  
  // Extraction de produits (basique)
  const produits = [];
  const produitsRegex = /(\d+)\s*(croissant|pain|baguette|pizza|burger|t-shirt|robe|gateau|sandwich|cola|cafe)/gi;
  let match;
  while ((match = produitsRegex.exec(message)) !== null) {
    produits.push({
      quantite: parseInt(match[1]),
      nom: match[2]
    });
  }
  
  return {
    est_commande: estCommande,
    produits: produits,
    prix: prix,
    date_livraison: null
  };
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/commandes`);
  console.log(`🔧 Test: http://localhost:${PORT}/`);
});