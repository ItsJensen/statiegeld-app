import type { FaqItem } from '../types';

export const faqItems: FaqItem[] = [
  {
    id: 'faq-hoe-werkt',
    category: 'faq',
    question: 'Hoe werkt inleveren met de app?',
    answer: 'Kies een automaat op de kaart, tik op "Inleveren" en scan de QR-code op het scherm van de automaat. Daarna stop je je statiegeldverpakkingen erin. Het bedrag staat direct op je saldo.',
    keywords: ['inleveren', 'hoe', 'werkt', 'koppelen', 'qr', 'scan', 'automaat'],
  },
  {
    id: 'faq-bedrag',
    category: 'faq',
    question: 'Hoeveel statiegeld krijg ik per verpakking?',
    answer: 'Je krijgt € 0,15 per verpakking, voor blikjes én voor plastic flessen. Het bedrag komt direct op je saldo.',
    keywords: ['bedrag', 'hoeveel', 'euro', 'cent', 'statiegeld', 'prijs', 'fles', 'blikje', 'waarde'],
  },
  {
    id: 'faq-uitbetalen',
    category: 'faq',
    question: 'Hoe kan ik mijn saldo laten uitbetalen?',
    answer: 'Ga naar Saldo en kies "Uitbetalen". Vul het bedrag in en bevestig. Het geld staat binnen 5 seconden op je rekening. Je kunt nooit meer opnemen dan je saldo.',
    keywords: ['uitbetalen', 'uitbetaling', 'rekening', 'iban', 'opnemen', 'geld', 'saldo', 'overmaken'],
  },
  {
    id: 'faq-doneren',
    category: 'faq',
    question: 'Hoe doneer ik aan een goed doel?',
    answer: 'Ga naar Saldo, kies "Doneren" en selecteer een goed doel. Kies € 0,50, € 1, je hele saldo of een eigen bedrag. Elke donatie is eenmalig; er zijn geen terugkerende afschrijvingen.',
    keywords: ['doneren', 'donatie', 'goed doel', 'schenken', 'steunen', 'egel', 'goede doelen'],
  },
  {
    id: 'faq-defect',
    category: 'faq',
    question: 'Wat doe ik als een automaat defect of vol is?',
    answer: 'Op de kaart zie je de status: Werkt, Defect of Vol. Kies dan een andere automaat in de buurt. Defecte of volle automaten kun je niet koppelen. Laat het ook weten via een review.',
    keywords: ['defect', 'kapot', 'vol', 'storing', 'werkt niet', 'probleem', 'automaat', 'foutmelding'],
  },
  {
    id: 'faq-geweigerd',
    category: 'faq',
    question: 'Waarom wordt mijn blikje of fles geweigerd?',
    answer: 'Een automaat weigert verpakkingen die te erg zijn ingedeukt, geen barcode of statiegeldlogo meer hebben, of niet onder het statiegeldsysteem vallen. Probeer het blikje voorzichtig recht te drukken.',
    keywords: ['geweigerd', 'weigeren', 'deuk', 'ingedeukt', 'afgekeurd', 'niet geaccepteerd', 'barcode', 'logo', 'blikje', 'fles'],
  },
  {
    id: 'faq-punten',
    category: 'faq',
    question: 'Wat zijn punten en wat kan ik ermee?',
    answer: 'Per ingeleverde verpakking krijg je 5 punten. Die wissel je in bij Beloningen voor bijvoorbeeld een gratis koffie of een egelhuisje. Punten staan los van je saldo in euro\'s.',
    keywords: ['punten', 'beloning', 'beloningen', 'inwisselen', 'scoreboard', 'shop', 'korting'],
  },
  {
    id: 'faq-privacy',
    category: 'faq',
    question: 'Wat gebeurt er met mijn gegevens?',
    answer: 'In deze demo blijft alles op je eigen telefoon. Er is geen account en er wordt niets naar een server gestuurd. Met "Demo resetten" zet je alle gegevens terug.',
    keywords: ['gegevens', 'privacy', 'account', 'data', 'veilig', 'reset', 'resetten'],
  },
  {
    id: 'tip-plat',
    category: 'tip',
    question: 'Niet platdrukken',
    answer: 'Blikjes en flesjes moeten hun vorm houden. Een geplet blikje wordt vaak niet herkend.',
    keywords: ['plat', 'platdrukken', 'tip'],
  },
  {
    id: 'tip-etiket',
    category: 'tip',
    question: 'Laat het etiket zitten',
    answer: 'De automaat scant de barcode op het etiket. Haal je het etiket eraf, dan krijg je geen statiegeld.',
    keywords: ['etiket', 'barcode', 'tip'],
  },
  {
    id: 'tip-druk',
    category: 'tip',
    question: 'Kies een rustig moment',
    answer: 'Kijk op de kaart naar de drukte. Ochtend en vroege middag zijn bij de meeste supermarkten het rustigst.',
    keywords: ['druk', 'rustig', 'wachten', 'tip', 'tijd'],
  },
  {
    id: 'tip-leeg',
    category: 'tip',
    question: 'Lever leeg in',
    answer: 'Gooi restjes drinken leeg voordat je gaat. Een nette, lege verpakking glijdt soepeler door de automaat.',
    keywords: ['leeg', 'restjes', 'schoon', 'tip'],
  },
  {
    id: 'tip-doel',
    category: 'tip',
    question: 'Spaar voor een doel',
    answer: 'Stel bij Saldo een spaardoel in. Zo zie je hoeveel blikjes je nog nodig hebt voor die nieuwe fietsbel of dat egelhuisje.',
    keywords: ['spaardoel', 'sparen', 'doel', 'tip'],
  },
];

export const faqOnly: FaqItem[] = faqItems.filter((i) => i.category === 'faq');
export const tips: FaqItem[] = faqItems.filter((i) => i.category === 'tip');
