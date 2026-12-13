import type { FaqItem } from '../types';

export const faqItems: FaqItem[] = [
  {
    id: 'faq-hoe-werkt',
    category: 'faq',
    question: 'Hoe werkt inleveren met de app?',
    answer: 'Tik op "Inleveren starten" of op de scanknop onderin en scan de QR-code op de automaat. De app ziet zelf bij welke automaat je staat. Stop je verpakkingen erin en tik op Klaar. Zoek je nog een automaat? Op de kaart vind je er een, met een route erheen.',
    keywords: ['inleveren', 'hoe', 'werkt', 'koppelen', 'qr', 'scan', 'automaat'],
  },
  {
    id: 'faq-bedrag',
    category: 'faq',
    question: 'Hoeveel statiegeld krijg ik per verpakking?',
    answer: 'Blikjes en kleine plastic flessen (tot 1 liter) leveren € 0,15 op. Grote plastic flessen (vanaf 1 liter) leveren € 0,25 op. Het bedrag komt direct op je saldo.',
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
    answer: 'Je krijgt 1 punt per 5 cent statiegeld: 3 punten voor een blikje, 5 voor een grote fles. Bij Beloningen wissel je punten in voor een tegoedbon voor de kassa, zoals gratis koffie. In de Shop bestel je een product dat je laat bezorgen of afhaalt. Punten staan los van je saldo in euro\'s.',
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
    answer: 'Maak bij Saldo een of meer spaardoelen aan. Elk spaardoel is een eigen potje: je zet er zelf geld in vanaf je saldo, en je kunt het later uitbetalen. Verwijder je een spaardoel, dan gaat het geld terug naar je saldo.',
    keywords: ['spaardoel', 'sparen', 'doel', 'tip'],
  },
  {
    id: 'faq-bewaren',
    category: 'faq',
    question: 'Hoelang worden mijn transacties bewaard?',
    answer: 'Je kunt je transactiegeschiedenis zelf verbergen bij Saldo. Statiegeld Nederland bewaart betalingen (inleveren, uitbetalen, doneren) wel 7 jaar, omdat dat wettelijk verplicht is voor de administratie. Daarna worden ze verwijderd.',
    keywords: ['bewaren', 'geschiedenis', 'transacties', 'verwijderen', 'privacy', 'gegevens', 'wissen', 'verbergen'],
  },
];

export const faqOnly: FaqItem[] = faqItems.filter((i) => i.category === 'faq');
export const tips: FaqItem[] = faqItems.filter((i) => i.category === 'tip');
