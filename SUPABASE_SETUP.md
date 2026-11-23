# Configuration Supabase de SmartJuice

## 1. Créer le projet et configurer le site

1. Le projet Supabase de SmartJuice est `https://uhsmebwrsyfyqwiydujj.supabase.co`.
2. Dans **Project Settings > API**, récupère sa clé publique **publishable** (ou l’ancienne clé `anon`).
3. Renseigne cette clé dans `supabase-config.js`. L’URL du projet est déjà configurée.
4. N’utilise jamais la clé `service_role` dans le site : elle contourne les règles de sécurité.

## 2. Créer les tables et activer les commandes en direct

1. Ouvre le **SQL Editor** dans Supabase.
2. Colle et exécute tout le fichier `supabase-setup.sql`.
3. Dans **Authentication > Sign In / Providers**, active les connexions anonymes. Les clients utilisent une session anonyme persistante pour retrouver leurs commandes sur ce navigateur. La configuration publique du projet indique actuellement que cette option est désactivée.
4. Dans **Authentication > Users**, crée un utilisateur e-mail/mot de passe pour l’admin.
5. Copie son UUID, puis exécute cette requête dans le SQL Editor :

   ```sql
   insert into public.admin_users (user_id)
   values ('8a4e2983-aefd-4d92-82ee-ed3d403c50ab')
   on conflict (user_id) do nothing;
   ```

L’accès admin est autorisé par cette liste d’UID, pas par une valeur conservée dans le navigateur. Les règles limitent chaque client à ses commandes ; la base recalcule et valide les prix du catalogue au moment de la création.

Si tu avais déjà exécuté une version précédente du SQL, réexécute le fichier après avoir récupéré les changements. Le choix du client dans le suivi fait maintenant passer la commande à `out` automatiquement ; le bouton final du panel la fait ensuite passer à `completed`.

## 3. Activer l’envoi sécurisé des reçus

Après `supabase-setup.sql`, exécute aussi `supabase-receipt-storage.sql` dans le SQL Editor. Ce script ajoute la colonne du reçu, crée un bucket privé limité à 8 Mo et aux images PNG/JPEG/WebP, puis configure les droits pour que chaque client dépose un reçu uniquement sur sa propre commande. Le reçu est joint dans le panier avant validation ; si l’envoi échoue, le site annule la commande encore en attente. Le panel admin génère un lien temporaire pour les commandes non terminées ; l’accès Storage est refusé pour les commandes terminées.

Le script de reçus peut être réexécuté sans recréer le bucket ni les policies. Ne rends pas le bucket public et ne modifie pas les policies de stockage pour autoriser l’accès public.

## 4. Tester et publier

Le site doit être servi depuis `localhost` ou un hébergement HTTPS. Les fonctionnalités Supabase ne peuvent pas fonctionner avec une URL `file://`.

- Passe une commande test et vérifie qu’elle apparaît dans `public.orders`.
- Connecte-toi à `admin.html` avec le compte créé et teste les changements de statut.
- Teste le suivi et le choix de transport sur le navigateur ayant passé la commande.
- Glisse un reçu dans le panier avant de valider, ouvre-le depuis le panel admin, puis termine la commande et vérifie que le bouton de reçu disparaît.

Le client anonyme est lié à son navigateur/appareil : le code de suivi seul ne donne pas accès à la commande depuis un autre appareil. Le forfait Free a des quotas et limites d’inactivité définis par Supabase et susceptibles d’évoluer ; consulte le tableau de bord de ton projet.
