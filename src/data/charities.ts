import type { Charity } from '../types';

export const charities: Charity[] = [
  {
    id: 'egelopvang-zeist',
    name: 'Egelopvang Zeist',
    description: 'Vangt zieke en ondervoede egels op en laat ze in het voorjaar weer vrij. Het geld gaat naar voer en medicijnen.',
    goalAmount: 800,
    raisedAmount: 450,
    verified: true,
  },
  {
    id: 'buurtmoestuin-lombok',
    name: 'Buurtmoestuin Lombok',
    description: 'Een gemeenschappelijke moestuin in de wijk waar buren samen groente kweken. Het geld gaat naar compost en gereedschap.',
    goalAmount: 500,
    raisedAmount: 215,
    verified: true,
  },
  {
    id: 'zwerfvuilvrij-utrecht',
    name: 'Zwerfvuilvrij Utrecht',
    description: 'Vrijwilligers ruimen elke maand zwerfafval langs grachten en parken. Het geld gaat naar grijpers, handschoenen en zakken.',
    goalAmount: 300,
    raisedAmount: 120,
    verified: true,
  },
  {
    id: 'jeugdvoetbal-overvecht',
    name: 'Jeugdvoetbal Overvecht',
    description: 'Een kleine club die kinderen uit de buurt gratis laat voetballen. Het geld gaat naar nieuwe shirts en ballen.',
    goalAmount: 600,
    raisedAmount: 90,
    verified: false,
  },
];
