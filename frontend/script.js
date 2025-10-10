class Dashboard {
    constructor() {
        this.apiUrl = 'http://localhost:3000';
        this.init();
    }

    init() {
        this.chargerCommandes();
        
        document.getElementById('rafraichir').addEventListener('click', () => {
            this.chargerCommandes();
        });
        
        document.getElementById('test-commande').addEventListener('click', () => {
            this.ajouterCommandeTest();
        });
        
        // Auto-rafraîchissement toutes les 5 secondes
        setInterval(() => this.chargerCommandes(), 5000);
    }

    async chargerCommandes() {
        try {
            const response = await fetch(`${this.apiUrl}/api/commandes`);
            const data = await response.json();
            
            this.afficherStats(data);
            this.afficherCommandes(data.commandes);
        } catch (error) {
            console.error('Erreur chargement commandes:', error);
            this.afficherErreur();
        }
    }

    async ajouterCommandeTest() {
        try {
            const response = await fetch(`${this.apiUrl}/api/test-commande`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: 'Bonjour, je veux commander 2 croissants et 1 café pour 5€',
                    client: '+33612345678'
                })
            });
            
            const result = await response.json();
            console.log('Commande test ajoutée:', result);
            this.chargerCommandes();
        } catch (error) {
            console.error('Erreur ajout commande test:', error);
        }
    }

    afficherStats(data) {
        document.getElementById('total-commandes').textContent = data.total_commandes;
        document.getElementById('chiffre-affaires').textContent = `${data.chiffre_affaires}€`;
    }

    afficherCommandes(commandes) {
        const container = document.getElementById('liste-commandes');
        
        if (commandes.length === 0) {
            container.innerHTML = '<p class="aucune-commande">Aucune commande pour le moment. Cliquez sur "Ajouter Commande Test" pour tester.</p>';
            return;
        }

        container.innerHTML = commandes.map(commande => `
            <div class="commande-card">
                <div class="commande-header">
                    <span class="client">${commande.client}</span>
                    <span class="date">${commande.date}</span>
                    <span class="statut">${commande.statut}</span>
                </div>
                <div class="message">"${commande.message}"</div>
                ${commande.produits && commande.produits.length > 0 ? `
                    <div class="produits">
                        <strong>Produits:</strong> ${commande.produits.map(p => `${p.quantite}x ${p.nom}`).join(', ')}
                    </div>
                ` : ''}
                ${commande.prix ? `<div class="prix">${commande.prix}€</div>` : ''}
            </div>
        `).join('');
    }

    afficherErreur() {
        const container = document.getElementById('liste-commandes');
        container.innerHTML = '<p class="aucune-commande">Erreur de connexion au serveur. Vérifiez que le backend est démarré.</p>';
    }
}

// Démarrer le dashboard quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    new Dashboard();
});