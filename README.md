# FactureFlash ⚡

Générateur de factures pro pour freelances. 100% côté navigateur, aucune donnée envoyée à un serveur.

**Démo live :** [https://TON-USERNAME.github.io/factureflash/](https://TON-USERNAME.github.io/factureflash/) (à remplir une fois déployé)

---

## Pourquoi ce projet rapporte

- **Niche qui paye** : freelances et auto-entrepreneurs achètent volontiers de petits outils utiles
- **Coût d'hébergement : 0€** (GitHub Pages, statique)
- **Marge : ~95%** (Gumroad prend ~5-10% par vente)
- **Pas de gestion serveur, pas de base de données, pas de mots de passe à gérer**

---

## Stack

- HTML / CSS / JavaScript vanilla
- TailwindCSS via CDN
- `html2pdf.js` via CDN (génération PDF)
- LocalStorage pour la persistance

Aucun build. Tu modifies, tu push, c'est en ligne.

---

## 🚀 Mettre en ligne (gratuit, 5 minutes)

### 1. Créer le dépôt GitHub

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create factureflash --public --source=. --push
```

(Ou via l'interface : crée un repo `factureflash`, puis `git remote add origin ...` + `git push`.)

### 2. Activer GitHub Pages

1. Va sur ton repo → **Settings** → **Pages**
2. Source : `Deploy from a branch`
3. Branch : `main` / `/ (root)`
4. Sauvegarde

Ton site est en ligne à `https://TON-USERNAME.github.io/factureflash/` en ~1 minute.

### 3. (Optionnel) Domaine custom

Pour un domaine pro (~10€/an, **seul coût optionnel**) :
- Achète un .com/.fr sur Namecheap, OVH, etc.
- Dans Settings → Pages → Custom domain : entre ton domaine
- Configure les DNS chez ton registrar (CNAME vers `TON-USERNAME.github.io`)

Sans domaine custom, GitHub Pages reste 100% gratuit et marche très bien.

---

## 💰 Configurer la monétisation Gumroad

### 1. Créer le produit

1. Inscris-toi sur [gumroad.com](https://gumroad.com) (gratuit, pas de frais d'abonnement)
2. **Create product** → **Digital product**
3. Nom : `FactureFlash Pro - Licence à vie`
4. Prix : `9.99 €`
5. Description : reprends la liste de features Pro du site
6. Tu peux mettre un PDF dummy ou un texte "Votre clé de licence vous sera envoyée par email sous 24h" dans le fichier livré

### 2. Récupérer ton lien de vente

- Une fois le produit publié, copie le lien (format `https://gum.co/XXXXX` ou `https://TONNOM.gumroad.com/l/PRODUIT`)
- Dans `index.html`, remplace `https://gum.co/REMPLACE_MOI` par ton vrai lien
- Push à nouveau

### 3. Gérer les licences (workflow MVP)

C'est la partie la plus astucieuse pour rester 100% gratuit :

**Pour démarrer (MVP manuel) :**
1. Configure Gumroad pour qu'il t'envoie un email à chaque vente (par défaut)
2. À chaque vente reçue :
   - Génère une clé au format `FF-XXXX-XXXX-XXXX` (random)
   - Ajoute-la dans `app.js` dans le `VALID_LICENSES` Set
   - `git commit -m "add license"` et push
   - Envoie la clé par email au client (Gumroad permet de joindre un message custom à la livraison automatique)

C'est manuel mais ça scale jusqu'aux 5-10 premières ventes sans aucun coût et te valide le produit.

**Plus tard (automatisation gratuite) :**
- Quand tu auras 10+ ventes, passe à un système automatique avec un webhook Gumroad → Cloudflare Worker gratuit (100k req/jour gratuit) qui génère et stocke les clés dans Cloudflare KV
- Ou utilise [Lemon Squeezy](https://lemonsqueezy.com) qui propose des licences API natives

---

## 📈 Comment générer du trafic (= ventes)

1. **Reddit** : r/freelance, r/Entrepreneur, r/SideProject, r/AutoEntrepreneur (FR)
2. **Product Hunt** : lance le jour de la sortie
3. **SEO** : ajoute un `<title>` ciblé style "Générateur de facture freelance gratuit"
4. **Communautés Discord/Slack** de freelances
5. **LinkedIn** : poste-toi en tant que créateur, raconte le process
6. **TikTok / Shorts** : démo en 30s du "avant/après"

Règle d'or : **donne énormément en gratuit**, paye seulement ce qui rend joli (templates, logo, couleurs). Les gens achètent quand l'outil leur a déjà rendu service.

---

## 🛠️ Personnaliser

- **Branding** : remplace `FactureFlash` partout par ton propre nom
- **Couleurs** : modifie les classes Tailwind `from-indigo-600 to-purple-600`
- **Templates de facture** : ajoute des classes `.tmpl-XXX` dans `styles.css` et options dans le `<select>`
- **Prix** : modifie `9,99€` dans `index.html` (la sweet spot pour un outil de niche est entre 7€ et 19€)

---

## ⚖️ Mentions légales (à ajouter)

Pour vendre en Europe, tu as besoin :
- Page **CGV** simple
- Page **Mentions légales** (ton nom/société, contact)
- **TVA** : si tu es auto-entrepreneur sous le seuil, tu factures sans TVA. Mentionne-le sur Gumroad.

Tu peux générer des templates gratuits sur [legalplace.fr](https://legalplace.fr) ou [contractbook.com](https://contractbook.com).

---

## Roadmap d'idées (si tu veux pousser plus loin)

- [ ] Génération de devis (même outil, mode "devis")
- [ ] Envoi par email du PDF (via mailto: ou intégration Resend gratuit)
- [ ] Multilingue (EN, ES, DE)
- [ ] Mode sombre
- [ ] Récurrence (facture mensuelle auto)
- [ ] Export CSV pour la compta

---

Made with ⚡ — open source côté code, ton business côté ventes.
