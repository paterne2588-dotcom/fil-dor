const STORAGE_KEY = 'fil_dor_atelier_state_v1';

export const ORDER_STEPS = ['Reçue', 'Coupe', 'Couture', 'Essayage', 'Prête'];
export const PAYMENT_METHODS = ['Wave', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Espèces'];
export const AUDIENCES = ['Femme', 'Homme', 'Enfant'];

export const MEASUREMENT_FIELDS = {
  Femme: [
    { key: 'epaules', label: 'Épaules' },
    { key: 'poitrine', label: 'Tour poitrine' },
    { key: 'taille', label: 'Tour taille' },
    { key: 'hanches', label: 'Tour hanches' },
    { key: 'longueurRobe', label: 'Longueur robe' },
    { key: 'longueurTaille', label: 'Longueur taille' },
    { key: 'tourBras', label: 'Tour de bras' },
    { key: 'longueurManche', label: 'Long. manche' },
    { key: 'tourCuisse', label: 'Tour de cuisse' }
  ],
  Homme: [
    { key: 'epaules', label: 'Carrure / Épaules' },
    { key: 'col', label: 'Tour de col' },
    { key: 'poitrine', label: 'Tour poitrine' },
    { key: 'taille', label: 'Tour taille' },
    { key: 'bassin', label: 'Tour bassin' },
    { key: 'longueurTunique', label: 'Long. tunique / veste' },
    { key: 'longueurManche', label: 'Long. manche' },
    { key: 'tourBras', label: 'Tour de bras' },
    { key: 'longueurPantalon', label: 'Long. pantalon' }
  ],
  Enfant: [
    { key: 'epaules', label: 'Épaules' },
    { key: 'poitrine', label: 'Tour poitrine' },
    { key: 'taille', label: 'Tour taille' },
    { key: 'hanches', label: 'Tour hanches' },
    { key: 'longueurTenue', label: 'Longueur tenue' },
    { key: 'longueurManche', label: 'Long. manche' },
    { key: 'longueurPantalon', label: 'Long. pantalon / jupe' },
    { key: 'margeCroissance', label: 'Marge croissance' }
  ]
};

function offsetDate(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getSeedData() {
  return {
    atelier: {
      name: 'Atelier FIL D\'OR',
      owner: 'Aminata Kouamé',
      city: 'Cocody Angré · Abidjan',
      phone: '+225 07 58 42 19 03',
      currency: 'FCFA',
      defaultDepositPct: 50
    },
    clients: [
      {
        id: 'cli-awa',
        name: 'Awa Koné',
        audience: 'Femme',
        phone: '+225 07 58 42 19 03',
        district: 'Riviera 3',
        tag: 'VIP',
        notes: 'Préfère les coupes ajustées à la taille et les finitions dorées.',
        measurements: {
          epaules: '39', poitrine: '94', taille: '76', hanches: '102',
          longueurRobe: '144', longueurTaille: '41', tourBras: '31',
          longueurManche: '59', tourCuisse: '58'
        },
        history: [
          {
            date: offsetDate(-40),
            note: 'Prise de mesures mariage civil',
            values: { epaules: '39', poitrine: '94', taille: '76', hanches: '102', longueurRobe: '144' }
          },
          {
            date: offsetDate(-160),
            note: 'Mesures précédentes',
            values: { epaules: '39', poitrine: '95', taille: '78', hanches: '103', longueurRobe: '144' }
          }
        ]
      },
      {
        id: 'cli-moussa',
        name: 'Moussa Traoré',
        audience: 'Homme',
        phone: '+225 05 44 12 87 60',
        district: 'Marcory Zone 4',
        tag: 'VIP',
        notes: 'Ensemble Bazin émeraude pour cérémonie familiale. Col officier souhaité.',
        measurements: {
          epaules: '47', col: '41', poitrine: '106', taille: '92',
          bassin: '104', longueurTunique: '86', longueurManche: '65',
          tourBras: '36', longueurPantalon: '106'
        },
        history: [
          {
            date: offsetDate(-12),
            note: 'Essayage col officier',
            values: { epaules: '47', col: '41', poitrine: '106', taille: '92', longueurTunique: '86' }
          }
        ]
      },
      {
        id: 'cli-kenza',
        name: 'Kenza Diallo (8 ans)',
        audience: 'Enfant',
        phone: '+225 01 41 79 33 20',
        district: 'Deux-Plateaux',
        tag: 'Régulière',
        notes: 'Contact maman : Fatou Diallo. Laisser +2 cm de marge de croissance.',
        measurements: {
          epaules: '29', poitrine: '66', taille: '59', hanches: '69',
          longueurTenue: '74', longueurManche: '41', longueurPantalon: '72',
          margeCroissance: '2'
        },
        history: [
          {
            date: offsetDate(-6),
            note: 'Robe baptême famille',
            values: { epaules: '29', poitrine: '66', taille: '59', longueurTenue: '74', margeCroissance: '2' }
          }
        ]
      },
      {
        id: 'cli-marie',
        name: 'Marie-Claire Yao',
        audience: 'Femme',
        phone: '+225 07 19 88 04 51',
        district: 'Plateau Dokui',
        tag: 'Régulière',
        notes: 'Robe sirène dentelle champagne. Talons de 8 cm prévus.',
        measurements: {
          epaules: '38', poitrine: '89', taille: '70', hanches: '97',
          longueurRobe: '150', longueurTaille: '40', tourBras: '28',
          longueurManche: '22', tourCuisse: '54'
        },
        history: [
          {
            date: offsetDate(-18),
            note: 'Commande cérémonie',
            values: { epaules: '38', poitrine: '89', taille: '70', hanches: '97', longueurRobe: '150' }
          }
        ]
      },
      {
        id: 'cli-ibrahim',
        name: 'Ibrahim Bamba',
        audience: 'Homme',
        phone: '+225 07 82 55 11 49',
        district: 'Angré 8e Tranche',
        tag: 'Nouvelle',
        notes: 'Coupe droite classique, pantalon sans pli.',
        measurements: {
          epaules: '45', col: '40', poitrine: '101', taille: '87',
          bassin: '99', longueurTunique: '82', longueurManche: '63',
          tourBras: '34', longueurPantalon: '104'
        },
        history: [
          {
            date: offsetDate(-3),
            note: 'Première fiche atelier',
            values: { epaules: '45', col: '40', poitrine: '101', taille: '87', longueurPantalon: '104' }
          }
        ]
      }
    ],
    orders: [
      {
        id: 'ord-204',
        code: 'CMD-204',
        clientId: 'cli-awa',
        audience: 'Femme',
        title: 'Robe soirée manches bouffantes',
        fabric: 'Pagne wax fourni (client)',
        image: './images/femme-wax.jpg',
        status: 'Essayage',
        totalAmount: 55000,
        fittingDate: offsetDate(1),
        dueDate: offsetDate(3),
        notes: 'Doublure coton légère + fermeture invisible dos.',
        snapshot: { epaules: '39', poitrine: '94', taille: '76', hanches: '102', longueurRobe: '144' },
        trackingToken: 'fld-awa-204'
      },
      {
        id: 'ord-208',
        code: 'CMD-208',
        clientId: 'cli-moussa',
        audience: 'Homme',
        title: 'Ensemble Bazin émeraude brodé',
        fabric: 'Bazin riche ivoire & émeraude',
        image: './images/homme-bazin.jpg',
        status: 'Prête',
        totalAmount: 65000,
        fittingDate: offsetDate(-1),
        dueDate: offsetDate(1),
        notes: 'Broderie dorée col officier et poignets.',
        snapshot: { epaules: '47', col: '41', poitrine: '106', taille: '92', longueurTunique: '86' },
        trackingToken: 'fld-mou-208'
      },
      {
        id: 'ord-211',
        code: 'CMD-211',
        clientId: 'cli-kenza',
        audience: 'Enfant',
        title: 'Robe wax cérémonie à nœud',
        fabric: 'Wax terracotta & crème (stock)',
        image: './images/enfant-ceremonie.jpg',
        status: 'Couture',
        totalAmount: 28000,
        fittingDate: offsetDate(2),
        dueDate: offsetDate(5),
        notes: 'Jupe plissée avec nœud amovible + 2 cm d’ourlet.',
        snapshot: { epaules: '29', poitrine: '66', taille: '59', longueurTenue: '74', margeCroissance: '2' },
        trackingToken: 'fld-ken-211'
      },
      {
        id: 'ord-214',
        code: 'CMD-214',
        clientId: 'cli-marie',
        audience: 'Femme',
        title: 'Robe sirène dentelle champagne',
        fabric: 'Dentelle dorée & satin (stock)',
        image: './images/femme-dentelle.jpg',
        status: 'Coupe',
        totalAmount: 85000,
        fittingDate: offsetDate(4),
        dueDate: offsetDate(8),
        notes: 'Drapé satin taille gauche, traîne courte.',
        snapshot: { epaules: '38', poitrine: '89', taille: '70', hanches: '97', longueurRobe: '150' },
        trackingToken: 'fld-mar-214'
      },
      {
        id: 'ord-215',
        code: 'CMD-215',
        clientId: 'cli-ibrahim',
        audience: 'Homme',
        title: 'Tunique droite Bazin ivoire',
        fabric: 'Bazin ivoire brodé discret',
        image: './images/homme-bazin.jpg',
        status: 'Reçue',
        totalAmount: 45000,
        fittingDate: offsetDate(6),
        dueDate: offsetDate(10),
        notes: 'Tissu en cours d’inspection et marquage.',
        snapshot: { epaules: '45', col: '40', poitrine: '101', taille: '87', longueurPantalon: '104' },
        trackingToken: 'fld-ibr-215'
      }
    ],
    payments: [
      {
        id: 'pay-1',
        orderId: 'ord-204',
        amount: 30000,
        method: 'Wave',
        date: offsetDate(-4),
        reference: 'WV-88412',
        receiptCode: 'R-089'
      },
      {
        id: 'pay-2',
        orderId: 'ord-208',
        amount: 35000,
        method: 'Orange Money',
        date: offsetDate(-5),
        reference: 'OM-55209',
        receiptCode: 'R-088'
      },
      {
        id: 'pay-3',
        orderId: 'ord-211',
        amount: 15000,
        method: 'MTN MoMo',
        date: offsetDate(-2),
        reference: 'MTN-19344',
        receiptCode: 'R-090'
      },
      {
        id: 'pay-4',
        orderId: 'ord-214',
        amount: 45000,
        method: 'Wave',
        date: offsetDate(-1),
        reference: 'WV-90211',
        receiptCode: 'R-091'
      },
      {
        id: 'pay-5',
        orderId: 'ord-215',
        amount: 20000,
        method: 'Espèces',
        date: offsetDate(0),
        reference: 'Caisse atelier',
        receiptCode: 'R-092'
      }
    ],
    appointments: [
      {
        id: 'apt-1',
        date: offsetDate(0),
        time: '15:00',
        type: 'Livraison',
        clientName: 'Moussa Traoré',
        phone: '+225 05 44 12 87 60',
        note: 'Ensemble Bazin émeraude · Solde 30 000 FCFA',
        status: 'Confirmé'
      },
      {
        id: 'apt-2',
        date: offsetDate(1),
        time: '14:30',
        type: 'Essayage',
        clientName: 'Awa Koné',
        phone: '+225 07 58 42 19 03',
        note: 'Robe soirée pagne wax (#CMD-204)',
        status: 'Confirmé'
      },
      {
        id: 'apt-3',
        date: offsetDate(2),
        time: '11:00',
        type: 'Essayage',
        clientName: 'Kenza Diallo (8 ans)',
        phone: '+225 01 41 79 33 20',
        note: 'Robe cérémonie à nœud (#CMD-211)',
        status: 'À confirmer'
      },
      {
        id: 'apt-4',
        date: offsetDate(3),
        time: '16:30',
        type: 'Prise de mesures',
        clientName: 'Mariam Coulibaly',
        phone: '+225 07 65 20 91 12',
        note: 'Demande en ligne — Tenue mariage (Femme)',
        status: 'À valider'
      }
    ],
    catalog: [
      {
        id: 'cat-1',
        kind: 'model',
        audience: 'Femme',
        title: 'Robe soirée manches bouffantes',
        category: 'Wax',
        price: 55000,
        days: 5,
        image: './images/femme-wax.jpg',
        description: 'Coupe cintrée longue en pagne wax premium avec manches ballon et fente subtile.',
        isPublic: true
      },
      {
        id: 'cat-2',
        kind: 'model',
        audience: 'Homme',
        title: 'Ensemble Bazin émeraude brodé or',
        category: 'Bazin',
        price: 65000,
        days: 7,
        image: './images/homme-bazin.jpg',
        description: 'Tunique ajustée à col officier avec broderie dorée main et pantalon droit assorti.',
        isPublic: true
      },
      {
        id: 'cat-3',
        kind: 'model',
        audience: 'Enfant',
        title: 'Duo cérémonie wax & tunique ivoire',
        category: 'Cérémonie',
        price: 28000,
        days: 4,
        image: './images/enfant-ceremonie.jpg',
        description: 'Robe fillette plissée à nœud ou tunique brodée garçon (2 à 12 ans) avec marge de croissance.',
        isPublic: true
      },
      {
        id: 'cat-4',
        kind: 'model',
        audience: 'Femme',
        title: 'Robe sirène dentelle champagne',
        category: 'Mariage',
        price: 85000,
        days: 10,
        image: './images/femme-dentelle.jpg',
        description: 'Dentelle florale doublée et drapé satiné sur la hanche pour mariages et galas.',
        isPublic: true
      },
      {
        id: 'fab-1',
        kind: 'fabric',
        audience: 'Femme',
        title: 'Wax hollandais terracotta & bleu nuit',
        category: 'Wax',
        price: 8500,
        unit: 'pagne',
        stock: 6,
        image: './images/tissus.jpg',
        description: 'Coton dense 100%, idéal robes de soirée, jupes et duos famille.',
        isPublic: true
      },
      {
        id: 'fab-2',
        kind: 'fabric',
        audience: 'Homme',
        title: 'Bazin riche ivoire brodé doré',
        category: 'Bazin',
        price: 12000,
        unit: 'mètre',
        stock: 14,
        image: './images/homme-bazin.jpg',
        description: 'Tenue ferme au repassage, tombé impeccable pour ensembles Homme & Femme.',
        isPublic: true
      },
      {
        id: 'fab-3',
        kind: 'fabric',
        audience: 'Femme',
        title: 'Dentelle florale champagne',
        category: 'Dentelle',
        price: 15000,
        unit: 'mètre',
        stock: 5,
        image: './images/femme-dentelle.jpg',
        description: 'Finition perlée fine pour cérémonies, dots et robes de réception.',
        isPublic: true
      },
      {
        id: 'fab-4',
        kind: 'fabric',
        audience: 'Enfant',
        title: 'Coton doux wax motifs soleil',
        category: 'Wax',
        price: 6500,
        unit: 'pagne',
        stock: 9,
        image: './images/enfant-ceremonie.jpg',
        description: 'Tissu respirant adapté à la peau sensible des enfants.',
        isPublic: true
      }
    ],
    nextOrderNum: 216,
    nextReceiptNum: 93
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.clients || !parsed.orders) {
      throw new Error('Invalid state');
    }
    return parsed;
  } catch {
    const seed = getSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Impossible de sauvegarder dans localStorage', e);
  }
}

export function formatFCFA(amount, hidden = false) {
  if (hidden) return '••••• FCFA';
  const n = Math.round(Number(amount) || 0);
  return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

export function formatDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function daysUntil(iso) {
  if (!iso) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso + 'T00:00:00');
  return Math.round((target - today) / 86400000);
}

export function urgencyBadge(order) {
  if (order.status === 'Livrée') return { label: 'Livrée', cls: 'badge-dark' };
  if (order.status === 'Prête') return { label: 'Prête', cls: 'badge-emerald' };
  const diff = daysUntil(order.dueDate);
  if (diff < 0) return { label: `Retard ${Math.abs(diff)}j`, cls: 'badge-danger' };
  if (diff === 0) return { label: "Aujourd'hui", cls: 'badge-danger' };
  if (diff === 1) return { label: 'Demain', cls: 'badge-terra' };
  if (diff <= 3) return { label: `J-${diff}`, cls: 'badge-terra' };
  return { label: `J-${diff}`, cls: 'badge-gold' };
}

export function getPaidForOrder(state, orderId) {
  return state.payments
    .filter((p) => p.orderId === orderId)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
}

export function getClientById(state, clientId) {
  return state.clients.find((c) => c.id === clientId) || null;
}

export function initials(name = '') {
  return name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('') || 'CL';
}

export function cleanPhoneWA(phone = '') {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone, message) {
  const digits = cleanPhoneWA(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function methodBadgeClass(method) {
  switch (method) {
    case 'Wave': return 'badge-wave';
    case 'Orange Money': return 'badge-om';
    case 'MTN MoMo': return 'badge-mtn';
    case 'Moov Money': return 'badge-moov';
    default: return 'badge-emerald';
  }
}

export function audienceBadgeClass(audience) {
  if (audience === 'Homme') return 'badge-emerald';
  if (audience === 'Enfant') return 'badge-gold';
  return 'badge-terra';
}

export function compressImageFile(file, maxDim = 920, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function todayISO() {
  return offsetDate(0);
}

export function offsetISO(days) {
  return offsetDate(days);
}
