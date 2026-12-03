/* Content: dishes, menus and translations.
   Text pairs are [English, Romanian]. Each version stays in its own language.
   Prices are in EUR, as printed on the restaurant's December 2026 menus.
   app.js converts them to MDL and USD. */

const DISHES = {
  carrot:    { n: ['Carrot flower', 'Floare de morcov'], d: ['Smoked yoghurt, hibiscus and cubeb pepper', 'Iaurt afumat, hibiscus și piper cubeb'], p: 42, v: 1, img: 'carrot' },
  scallop:   { n: ['Norwegian scallop', 'Scoică Saint-Jacques norvegiană'], d: ['Leeks and vermouth sauce', 'Praz și sos de vermut'], p: 56, img: 'scallop' },
  artichoke: { n: ['Jerusalem artichoke', 'Topinambur'], d: ['Chestnut and winter truffle', 'Castane și trufe de iarnă'], p: 52 },
  lobster:   { n: ['Royal lobster', 'Homar regal'], d: ['Turbot soufflé, caviar and saffron bisque', 'Sufleu de calcan, caviar și bisque cu șofran'], p: 120 },
  terrine:   { n: ['Foie gras terrine', 'Terină de foie gras'], d: ['Braised beef, port wine, cherry and hazelnuts', 'Vită braisată, vin de Porto, cireșe și alune de pădure'], p: 53, img: 'terrine' },
  mackerel:  { n: ['Potato and smoked mackerel', 'Cartof și macrou afumat'], d: ['Oscietra Gold caviar', 'Caviar Oscietra Gold'] },

  risotto:   { n: ['White truffle risotto', 'Risotto cu trufe albe'], d: ['3 g of white truffle', '3 g de trufă albă'], p: 78, v: 1 },
  turbot:    { n: ['Danish turbot', 'Calcan danez'], d: ['Mussel and parsley sauce with caviar', 'Sos de midii și pătrunjel, cu caviar'], p: 86, img: 'turbot' },
  poulet:    { n: ['Chicken in yellow wine', 'Pui în vin galben'], d: ['Wild mushrooms and berries', 'Ciuperci sălbatice și fructe de pădure'], p: 66 },
  canette:   { n: ['Duckling breast in a spiced crust', 'Piept de rață în crustă de mirodenii'], d: ['Poached pear and roasting juices', 'Pară poșată și sos de friptură'], p: 76, img: 'canette' },
  rossini:   { n: ['Beef fillet Rossini', 'Mușchi de vită Rossini'], d: ['Foie gras, onion compote and truffle', 'Foie gras, compot de ceapă și trufe'], p: 110 },
  puree:     { n: ['Potato purée', 'Piure de cartofi'], d: ['On the side', 'Garnitură'], p: 17 },
  truffle:   { n: ['White truffle', 'Trufă albă'], d: ['Served at the table, per gram', 'Servită la masă, per gram'], p: 10 },

  pithivier: { n: ['Beef in puff pastry', 'Vită în foietaj'], d: ['Truffle sauce and green salad, for two', 'Sos de trufe și salată verde, pentru două persoane'], p: 187 },
  fromages:  { n: ['Cheese selection', 'Selecție de brânzeturi'], d: ['From the trolley, with fruit jams and toasts, per guest', 'De pe cărucior, cu gemuri de fructe și pâine prăjită, per persoană'], p: 53 },
  suzette:   { n: ['Pancakes Suzette', 'Clătite Suzette'], d: ['Flamed, with vanilla ice cream, for two', 'Flambate, cu înghețată de vanilie, pentru două persoane'], p: 80 },

  coconut:   { n: ['Coconut sorbet', 'Sorbet de cocos'], d: ['Mango and lime', 'Mango și lime'], p: 21, v: 1 },
  citrus:    { n: ['Citrus', 'Citrice'], d: ['Sourdough bread and olive oil', 'Pâine cu maia și ulei de măsline'], p: 26 },
  ris:       { n: ['Marchal almond rice pudding', 'Orez cu lapte și migdale Marchal'], d: ['Cherry sorbet and vanilla', 'Sorbet de cireșe și vanilie'], p: 26, img: 'risalamande' },
  surprise:  { n: ['Chocolate and caviar surprise', 'Surpriză de ciocolată și caviar'], d: ['Chocolate nibs, whipped cream, silky chocolate cream and 25 g of Black Label caviar, with warm waffles', 'Fulgi de cacao, frișcă, cremă fină de ciocolată și 25 g de caviar Black Label, cu vafe calde'], p: 80 },

  gCoconut:  { n: ['Coconut sorbet', 'Sorbet de cocos'], p: 8, v: 1 },
  gVanilla:  { n: ['Vanilla ice cream', 'Înghețată de vanilie'], p: 11 },
  gChoc:     { n: ['Chocolate ice cream', 'Înghețată de ciocolată'], p: 11 },
  gGinger:   { n: ['Gingerbread ice cream', 'Înghețată de turtă dulce'], p: 11 },

  florentine:{ n: ['D’Angleterre egg Florentine', 'Ou Florentine d’Angleterre'], d: ['Danish smoked salmon, poached eggs, sourdough, spinach, salmon roe, dill oil and hollandaise', 'Somon afumat danez, ouă poșate, pâine cu maia, spanac, icre de somon, ulei de mărar și sos olandez'], p: 28 },
  benedict:  { n: ['Egg Benedict', 'Ou Benedict'], d: ['Herb-marinated ham, poached eggs, sourdough, spinach, tarragon oil and hollandaise', 'Șuncă marinată cu ierburi, ouă poșate, pâine cu maia, spanac, ulei de tarhon și sos olandez'], p: 28 },
  avocado:   { n: ['Crushed avocado', 'Avocado zdrobit'], d: ['Toasted sourdough, poached eggs, romaine, toasted seeds and chilli', 'Pâine cu maia prăjită, ouă poșate, salată romană, semințe prăjite și chili'], p: 28 },
  continental:{ n: ['Continental breakfast', 'Mic dejun continental'], d: ['Coffee, tea and juice, two cold cuts, two cheeses, sourdough, rye bread and Danish pastry', 'Cafea, ceai și suc, două mezeluri, două brânzeturi, pâine cu maia, pâine de secară și patiserie daneză'], p: 44 },
  buffet:    { n: ['Breakfast buffet', 'Bufet de mic dejun'], d: ['Champagne, coffee, tea and juice, with eggs cooked to order', 'Șampanie, cafea, ceai și suc, cu ouă preparate la comandă'], p: 64 },
};

const PLATS = { t: ['Main courses', 'Feluri principale'], items: ['risotto', 'turbot', 'poulet', 'canette', 'rossini', 'puree', 'truffle'] };
const REST = [
  { t: ['Tableside service', 'Servire la masă'], items: ['pithivier', 'fromages', 'suzette'] },
  { t: ['Desserts', 'Deserturi'], items: ['coconut', 'citrus', 'ris', 'surprise'] },
  { t: ['Ice cream and sorbet', 'Înghețată și sorbet'], items: ['gCoconut', 'gVanilla', 'gChoc', 'gGinger'] },
];

const MENUS = {
  dinner: [
    { t: ['Tasting menu', 'Meniu degustare'], set: [
      { n: ['Six courses', 'Șase feluri'], p: 267, items: ['terrine', 'mackerel', 'scallop', 'turbot', 'canette', 'ris'], pair: [[['Wine pairing, 6 glasses', 'Asociere cu vinuri, 6 pahare'], 193], [['Premium wine pairing, 6 glasses', 'Asociere cu vinuri premium, 6 pahare'], 301]] },
    ], note: ['Served daily between 18:00 and 20:00, for the entire table', 'Servit zilnic între 18:00 și 20:00, pentru întreaga masă'] },
    { t: ['Starters', 'Aperitive'], items: ['carrot', 'scallop', 'lobster', 'terrine'] }, PLATS, ...REST,
  ],
  lunch: [
    { t: ['Christmas lunch', 'Prânz de Crăciun'], set: [
      { n: ['Two courses', 'Două feluri'], p: 107, items: ['turbot', 'canette'], pair: [[['Wine pairing, 2 glasses', 'Asociere cu vinuri, 2 pahare'], 54]] },
      { n: ['Four courses', 'Patru feluri'], p: 147, items: ['artichoke', 'turbot', 'canette', 'ris'], pair: [[['Wine pairing, 4 glasses', 'Asociere cu vinuri, 4 pahare'], 107]] },
    ], note: ['Served daily between 12:00 and 14:00, for the entire table', 'Servit zilnic între 12:00 și 14:00, pentru întreaga masă'] },
    { t: ['Starters', 'Aperitive'], items: ['carrot', 'artichoke', 'lobster', 'terrine'] }, PLATS, ...REST,
  ],
  breakfast: [
    { t: ['Breakfast dishes', 'Preparate de mic dejun'], items: ['florentine', 'benedict', 'avocado'] },
    { t: ['Breakfast sets', 'Mic dejun complet'], items: ['continental', 'buffet'] },
  ],
};

const GALLERY = [
  { f: 'table-2000', w: 2000, h: 1426, c: ['The dining room, laid for the evening', 'Salonul, pregătit pentru seară'] },
  { f: 'plate-lobster', w: 2000, h: 1333, c: ['Royal lobster', 'Homar regal'], paper: 1 },
  { f: 'plating-1600', w: 1067, h: 1600, c: ['The last touch before the pass', 'Ultimul detaliu înainte de servire'] },
  { f: 'dish-shell-1500', w: 1140, h: 1000, c: ['Scallop in its shell, winter 2026', 'Scoică în cochilie, iarna 2026'], paper: 1 },
  { f: 'bar-1600', w: 1200, h: 900, c: ['At the bar', 'La bar'] },
  { f: 'plate-carrot', w: 2000, h: 1333, c: ['Carrot flower, petal by petal', 'Floarea de morcov, petală cu petală'], paper: 1 },
];

/* Static page text lives in index.html (English). These are its Romanian versions. */
const RO = {
  skip: 'Sari la conținut', navOpen: 'Deschide navigarea', navMain: 'Navigare', toTop: 'Marchal, înapoi sus', language: 'Limbă', close: 'Închide',
  nTasting: 'Meniu degustare', nMenu: 'Meniu', nStory: 'Povestea', nGallery: 'Galerie', nVisit: 'Contact',
  reserve: 'Rezervă', reserveTable: 'Rezervă o masă',
  introL: 'Bucătărie nordică contemporană și rafinament francez atemporal, în salonul Hotelului d’Angleterre.',
  introR: 'O stea Michelin. Bucătar-șef executiv: Alexander Baert.', introLink: 'Vezi cele șase feluri ale serii',
  heroLine: 'Un restaurant cu stea Michelin în Kongens Nytorv, Copenhaga', pause: 'Oprește mișcarea', motionOn: 'Pornește animațiile',
  tastingH: 'Meniul degustare', tastingIntro: 'Șase feluri, în ordinea în care ajung la masă. Servite zilnic între 18:00 și 20:00, pentru întreaga masă.',
  tastingTotal: 'Șase feluri', pairing: 'Asociere cu vinuri, 6 pahare', pairingP: 'Asociere cu vinuri premium, 6 pahare', tastingCta: 'Rezervă meniul degustare',
  menuH: 'Meniul', menus: 'Meniuri', dinner: 'Cină', lunch: 'Prânz', breakfast: 'Mic dejun', veganOnly: 'Disponibil și vegan', currency: 'Monedă', leu: 'Leu moldovenesc (L)', dollar: 'Dolar american ($)', cats: 'Categoriile meniului',
  menuNote: 'Din meniurile restaurantului, decembrie 2026. Preparatele urmează sezonul. Pentru alergeni, întrebați restaurantul.',
  tsH: 'Ultimul gest, în fața ta', tsP: 'Servirea la masă este o artă veche. Capacul de argint, căruciorul și cuțitul vin la tine, iar ultimul minut de gătit se petrece chiar la masa ta.',
  storyH: 'A început cu o căsătorie',
  storyP1: 'Jean Marchal era un servitor francez. Maria Coppy era fiica bucătarului regal. Îi unea dragostea pentru gătit și grija față de cei pentru care găteau.',
  storyP2: 'Restaurantul care le poartă numele s-a deschis în 2013. Bucătăria lucrează și azi așa cum poate ar fi lucrat ei: cu o mână în Franța și cu cealaltă în Nord.',
  chefRole: 'Bucătar-șef executiv', chefP: 'S-a format alături de unii dintre cei mai respectați bucătari din Europa și ia clasicii destul de în serios încât să îi schimbe. Preparate franțuzești atemporale, reinterpretate modern.',
  galH: 'În salon',
  conceptNote: 'Acesta este un concept de design, deci nimic nu se trimite restaurantului. Pentru o rezervare reală, folosește', conceptLink: 'pagina oficială de rezervări Marchal',
  visP: 'La parterul Hotelului d’Angleterre, 1050 Copenhaga.', directions: 'Cum ajungi', hours: 'Program', monFri: 'Luni–vineri', satSun: 'Sâmbătă și duminică', monSat: 'Luni–sâmbătă', everyDay: 'În fiecare zi', contact: 'Contact',
  notice: 'Concept neoficial de redesign — fără afiliere cu Marchal și fără aprobarea restaurantului.', about: 'Despre acest concept',
  about1: 'AURORA STUDIO a creat acest site din proprie inițiativă, pentru a arăta cum ar putea arăta Marchal online. Marchal și Hotel d’Angleterre nu l-au comandat, verificat sau aprobat.',
  about2: 'Meniurile, prețurile și programul provin de pe site-ul public al restaurantului, așa cum erau publicate în decembrie 2026, și se pot schimba.',
  about3: 'Formularul de rezervare este o demonstrație. Nimic din ce introduci nu părăsește browserul tău și nu se rezervă nicio masă.',
  about4: 'Numele Marchal, fotografiile și filmul aparțin proprietarilor lor.',
  foot1: 'Concept independent de redesign realizat de', foot2: 'Acesta nu este site-ul oficial Marchal. Foto și film: d’Angleterre.', official: 'Site-ul oficial Marchal', photo: 'Fotografie',
  altTerrine: 'Terină subțire de foie gras cu alune de pădure și măcriș, cu pâine prăjită pe o a doua farfurie',
  altScallop: 'Scoică Saint-Jacques rumenită pe praz copt, ierburi și flori, văzută de sus',
  altTurbot: 'Calcan cu dungi de pătrunjel și sos negru de caviar, cu midii, pe o farfurie verde canelată',
  altCanette: 'Sos turnat peste piept de rață în crustă de mirodenii, alături de o pară poșată',
  altRis: 'Sos de cireșe turnat peste orez cu lapte și migdale, într-un bol alb',
  altHero: 'Salonul Marchal, cu mesele pregătite sub candelabre aprinse', altDomes: 'Capace de argint peste farfurii, pe o masă luminată de lumânări la Marchal', altGallery: 'Un șir lung de mese la fereastră, cu fețe albe, sub felinare, la Marchal',
  altChef: 'Bucătarul lângă o masă la fereastră, privind spre Kongens Nytorv', altSquare: 'Doi bicicliști traversând Kongens Nytorv prin fața fațadei albe a Hotelului d’Angleterre',
};

/* Text created by app.js */
const UI = {
  en: {
    title: 'Marchal, Copenhagen | Redesign concept by AURORA STUDIO',
    desc: 'Marchal, the Michelin-starred restaurant at Hotel d’Angleterre in Copenhagen: menus and prices, the dishes, the story and reservations. Independent redesign concept by AURORA STUDIO.',
    alone: 'As a single dish', add: 'Add to my evening', added: 'On my list', addX: n => `Add ${n} to my evening`, remX: n => `Remove ${n} from my evening`,
    see: 'See the dish', prev: 'Previous', next: 'Next', close: 'Close', vegan: 'Can be made vegan', noVegan: 'No dishes on this menu are marked as vegan. Ask the restaurant what the kitchen can do.',
    tastingOnly: 'Served in the tasting menu', wishes: 'You would like to try', play: 'Play motion', mOn: 'Turn animations on', mOff: 'Turn animations off', pause: 'Pause motion',
    guests: 'Guests', guestN: n => n === 1 ? '1 guest' : `${n} guests`, more: 'For more than eight, please call', date: 'Date', time: 'Time', pickDate: 'Choose a date to see the times.', noTimes: 'No times left on this day. Please choose another.',
    lunch: 'Lunch', dinner: 'Dinner', prevM: 'Previous month', nextM: 'Next month', cont: 'Continue', back: 'Back', edit: 'Change', cancel: 'Remove this request',
    name: 'Name', email: 'Email', phone: 'Phone (optional)', notes: 'Anything we should know? (optional)', notesH: 'Allergies, an anniversary, a favourite table', send: 'Request this table',
    eSum: 'Please check these details', eName: 'Enter your name', eMail: 'Enter an email address, like name@example.com', needDT: 'Choose a date and a time first.',
    done: n => `Thank you, ${n}.`, doneP: 'Your request is saved in this browser only. This is a concept, so no table has been booked at the restaurant.', real: 'Book a real table', tz: 'Copenhagen time',
    num: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],
    sent: (g, d, t, num) => [`A table for `, num[g], `, `, d || 'on a day you choose', t ? `, at ` : '', t || '', `.`],
    open: (s, u) => `Open now for ${s}, until ${u}`, nextS: (s, a) => `Closed now. Next is ${s}, at ${a}`, sv: { breakfast: 'breakfast', lunch: 'lunch', dinner: 'dinner' }, midnight: 'midnight',
    openPhoto: c => `Open photo: ${c}`, listN: n => `${n} on your list`,
    rate: d => `MDL and USD prices are approximate, converted from the restaurant’s euro prices at the exchange rates of ${d}.`, rateBy: 'Rates by Exchange Rate API',
    lift: 'Lift the silver domes', nextC: 'Serve the next course', candle: 'Your table. Move the candle.', candleT: 'Your table, as you set it.',
  },
  ro: {
    title: 'Marchal, Copenhaga | Concept de redesign AURORA STUDIO',
    desc: 'Marchal, restaurantul cu stea Michelin din Hotel d’Angleterre, Copenhaga: meniuri și prețuri, preparate, poveste și rezervări. Concept independent de redesign realizat de AURORA STUDIO.',
    alone: 'Ca fel individual', add: 'Adaugă la seara mea', added: 'Pe lista mea', addX: n => `Adaugă ${n} la seara mea`, remX: n => `Elimină ${n} din seara mea`,
    see: 'Vezi preparatul', prev: 'Înapoi', next: 'Înainte', close: 'Închide', vegan: 'Disponibil și vegan', noVegan: 'Niciun preparat din acest meniu nu este marcat ca vegan. Întreabă restaurantul ce poate pregăti.',
    tastingOnly: 'Servit în meniul degustare', wishes: 'Ai vrea să guști', play: 'Pornește mișcarea', mOn: 'Pornește animațiile', mOff: 'Oprește animațiile', pause: 'Oprește mișcarea',
    guests: 'Persoane', guestN: n => n === 1 ? 'O persoană' : `${n} persoane`, more: 'Pentru mai mult de opt, sună la', date: 'Data', time: 'Ora', pickDate: 'Alege o dată pentru a vedea orele.', noTimes: 'Nu mai sunt ore în această zi. Alege altă dată.',
    lunch: 'Prânz', dinner: 'Cină', prevM: 'Luna anterioară', nextM: 'Luna următoare', cont: 'Continuă', back: 'Înapoi', edit: 'Modifică', cancel: 'Șterge cererea',
    name: 'Nume', email: 'E-mail', phone: 'Telefon (opțional)', notes: 'Ceva ce ar trebui să știm? (opțional)', notesH: 'Alergii, o aniversare, o masă preferată', send: 'Cere această masă',
    eSum: 'Verifică aceste detalii', eName: 'Introdu numele tău', eMail: 'Introdu o adresă de e-mail, de exemplu nume@exemplu.ro', needDT: 'Alege mai întâi data și ora.',
    done: n => `Mulțumim, ${n}.`, doneP: 'Cererea ta este salvată doar în acest browser. Acesta este un concept, deci nu a fost rezervată nicio masă la restaurant.', real: 'Rezervă o masă reală', tz: 'Ora Copenhagăi',
    num: ['', 'o persoană', 'două persoane', 'trei persoane', 'patru persoane', 'cinci persoane', 'șase persoane', 'șapte persoane', 'opt persoane'],
    sent: (g, d, t, num) => [`O masă pentru `, num[g], `, `, d || 'în ziua pe care o alegi', t ? `, la ora ` : '', t || '', `.`],
    open: (s, u) => `Deschis acum pentru ${s}, până la ${u}`, nextS: (s, a) => `Închis acum. Urmează ${s}, la ${a}`, sv: { breakfast: 'micul dejun', lunch: 'prânz', dinner: 'cină' }, midnight: 'miezul nopții',
    openPhoto: c => `Deschide fotografia: ${c}`, listN: n => `${n} pe lista ta`,
    rate: d => `Prețurile în MDL și USD sunt aproximative, convertite din prețurile în euro ale restaurantului, la cursul din ${d}.`, rateBy: 'Curs valutar: Exchange Rate API',
    lift: 'Ridică capacele de argint', nextC: 'Servește felul următor', candle: 'Masa ta. Mută lumânarea.', candleT: 'Masa ta, așa cum o pregătești.',
  },
};
