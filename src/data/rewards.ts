import type { Reward } from '../types';

// Lotte begint met 430 punten. Mix van goedkope en dure beloningen.
export const rewards: Reward[] = [
  {
    id: 'rew-koffie',
    title: 'Gratis koffie',
    description: 'Een kop koffie of thee bij een deelnemende bakkerij in de buurt.',
    costPoints: 100,
  },
  {
    id: 'rew-egelhuisje',
    title: 'Egelhuisje van Egelopvang Zeist',
    description: 'Een houten winterverblijf voor in je tuin. De opbrengst gaat naar de egelopvang.',
    costPoints: 300,
  },
  {
    id: 'rew-tas',
    title: 'Herbruikbare boodschappentas',
    description: 'Stevige katoenen tas met het Statiegeld-logo.',
    costPoints: 200,
  },
  {
    id: 'rew-bioscoop',
    title: 'Bioscoopkaartje',
    description: 'Een kaartje voor een film naar keuze in een deelnemende bioscoop.',
    costPoints: 600,
  },
  {
    id: 'rew-plant',
    title: 'Kamerplant van de buurtkweker',
    description: 'Een kleine kamerplant, gekweekt door Buurtmoestuin Lombok.',
    costPoints: 250,
  },
  {
    id: 'rew-sponsor-bidon',
    title: 'Fietsbidon met 20% korting',
    description: 'Kortingscode voor een bidon bij Fietswereld Utrecht.',
    costPoints: 150,
    sponsored: true,
  },
];
