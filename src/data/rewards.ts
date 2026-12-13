import type { Reward } from '../types';

/**
 * Twee soorten:
 * - `store` (tab Beloningen): een tegoedbon met code die je aan de kassa laat zien.
 * - `shop` (tab Shop): een product dat je laat bezorgen of afhaalt.
 */
export const rewards: Reward[] = [
  {
    id: 'rew-koffie',
    kind: 'store',
    title: 'Gratis koffie',
    description: 'Een kop koffie of thee bij een deelnemende bakkerij in de buurt.',
    costPoints: 100,
  },
  {
    id: 'rew-fristi',
    kind: 'store',
    title: 'Gratis Fristi',
    description: 'Een pakje Fristi gratis bij een deelnemende supermarkt.',
    costPoints: 60,
    partner: 'Fristi',
    sponsored: true,
  },
  {
    id: 'rew-winkeltegoed',
    kind: 'store',
    title: '€ 2,50 winkeltegoed',
    description: 'Korting op je boodschappen bij een deelnemende supermarkt.',
    costPoints: 250,
  },
  {
    id: 'rew-bidon',
    kind: 'store',
    title: 'Fietsbidon met 20% korting',
    description: 'Kortingscode voor een bidon bij Fietswereld Utrecht.',
    costPoints: 150,
    partner: 'Fietswereld Utrecht',
    sponsored: true,
  },
  {
    id: 'rew-bioscoop',
    kind: 'store',
    title: 'Bioscoopkaartje',
    description: 'Een kaartje voor een film naar keuze in een deelnemende bioscoop.',
    costPoints: 600,
  },
  {
    id: 'shop-canqarrier',
    kind: 'shop',
    title: 'CanQarrier',
    description: 'Voucher voor een CanQarrier: een handige draagbak om blikjes en flessen mee naar de automaat te nemen.',
    costPoints: 350,
    partner: 'CanQarrier',
    delivery: ['send', 'pickup'],
  },
  {
    id: 'shop-tas',
    kind: 'shop',
    title: 'Herbruikbare boodschappentas',
    description: 'Stevige katoenen tas met het Statiegeld-logo.',
    costPoints: 200,
    delivery: ['send', 'pickup'],
  },
  {
    id: 'shop-egelhuisje',
    kind: 'shop',
    title: 'Egelhuisje van Egelopvang Zeist',
    description: 'Een houten winterverblijf voor in je tuin. De opbrengst gaat naar de egelopvang.',
    costPoints: 300,
    delivery: ['send', 'pickup'],
  },
  {
    id: 'shop-plant',
    kind: 'shop',
    title: 'Kamerplant van de buurtkweker',
    description: 'Een kleine kamerplant, gekweekt door Buurtmoestuin Lombok. Alleen af te halen.',
    costPoints: 250,
    delivery: ['pickup'],
  },
];

export const DELIVERY_LABELS = {
  send: 'Thuis laten bezorgen',
  pickup: 'Afhalen bij een deelnemende supermarkt',
} as const;
