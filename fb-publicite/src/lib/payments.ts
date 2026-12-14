/**
 * Couche de paiement.
 *
 * La démo utilise `simulatedProvider` : aucune donnée bancaire n'est demandée ni transmise.
 * Pour passer en production avec Stripe :
 *   1. créer une fonction serveur (ex. netlify/functions/create-checkout.ts) qui appelle
 *      `stripe.checkout.sessions.create({ line_items, mode: 'payment', success_url, cancel_url })`
 *      avec la clé secrète stockée en variable d'environnement (jamais côté navigateur) ;
 *   2. recalculer les prix côté serveur à partir de `src/config/pricing.ts` (ne jamais faire confiance au montant envoyé) ;
 *   3. implémenter `stripeProvider.pay()` : POST vers la fonction, puis `window.location.href = session.url` ;
 *   4. confirmer la commande via le webhook `checkout.session.completed`.
 */
import type { CartItem } from '@/lib/store';

export interface PaymentRequest {
  items: CartItem[];
  total: number;
  email: string;
  method: PaymentMethod;
}
export type PaymentMethod = 'carte' | 'virement' | 'atelier';
export interface PaymentResult {
  ok: boolean;
  reference: string;
  message: string;
}
export interface PaymentProvider {
  id: string;
  pay(req: PaymentRequest): Promise<PaymentResult>;
}

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; hint: string }[] = [
  { id: 'carte', label: 'Carte bancaire', hint: 'Paiement sécurisé par Stripe dans la version finale.' },
  { id: 'virement', label: 'Virement bancaire', hint: 'Pour les professionnels et collectivités. Production lancée à réception.' },
  { id: 'atelier', label: 'Paiement au retrait', hint: 'Réglez à l’atelier de Béziers en retirant votre commande.' },
];

export const simulatedProvider: PaymentProvider = {
  id: 'simulation',
  async pay(req) {
    await new Promise((r) => setTimeout(r, 1100));
    return {
      ok: true,
      reference: `SIM-${Date.now().toString(36).toUpperCase()}`,
      message: req.method === 'carte' ? 'Paiement simulé accepté.' : 'Commande enregistrée, en attente de règlement.',
    };
  },
};

export const paymentProvider: PaymentProvider = simulatedProvider;
