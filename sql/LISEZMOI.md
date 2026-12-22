# Mise en marche (vers le 27) : comptes et notifications

Dans cet ordre. Rien ici n'est encore appliqué à la vraie base.

1. Vérifier que la base répond, puis faire « Exporter JSON » (Admin).
2. Supabase → Authentication → Sign In / Providers → Email : « Confirm email » à OFF.
3. SQL Editor : passer `sql/comptes.sql`, puis `sql/notifications.sql`.
4. Edge Functions → Deploy a new function → Via Editor : nom `notifier`, coller `supabase/functions/notifier/index.ts`, Deploy.
   Ensuite, dans les réglages de la fonction : « Verify JWT » à OFF (la fonction vérifie la connexion elle-même).
   Aucune clé ni mot de passe à entrer.
5. Essai : ouvrir `https://pdztozavznvbnpiteyda.supabase.co/functions/v1/notifier` ; on doit voir `{"cle":"..."}`.
6. Fusionner la branche `comptes` dans `main`, créer le compte administrateur, puis essayer sur de vrais appareils :
   Android (Chrome), iPhone (iOS 16.4 ou plus, site ajouté à l'écran d'accueil), Chromebook ou Windows.

Pour tout arrêter sans rien briser : effacer la fonction `notifier`. Les notifications arrêtent tout de suite et le reste du site continue
(la ligne « M'avertir » s'efface des appareils en 7 jours au plus).
