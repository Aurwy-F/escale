export type VisaStatus = 'confirme' | 'extrait' | 'averifier' | 'interieur'
export type Source = { label: string; url: string; date: string }
export type Visa = { status: VisaStatus; headline: string; detail: string; sources: Source[] }
export type Stadium = { id: string; name: string; club: string; url?: string }
export type Destination = {
  id: string
  city: string
  country: string
  flag: string
  tz: string
  currency: string
  tags: ('foot' | 'tourisme')[]
  colors: [string, string]
  art: 'tours' | 'dunes' | 'mer' | 'collines' | 'domes' | 'stade'
  visa: Visa
  activities: string[]
  stadiums: Stadium[]
}

const READ = 'Page lue le 26/12/2026'
const SEEN = 'Extrait de recherche vu le 26/12/2026, page non ouverte'
const LINK = 'Lien à consulter, contenu non vérifié'

const schengen: Visa = {
  status: 'extrait',
  headline: 'Pas de visa Schengen avec ton titre de séjour',
  detail:
    'Un titulaire d’un titre de séjour Schengen peut circuler dans les autres États Schengen 90 jours maximum sur toute période de 180 jours, avec un document de voyage valide. Prends ton passeport et ton titre de séjour. Un récépissé est un cas à part : vérifie avant de partir.',
  sources: [
    { label: 'Service-Public : visa Schengen de court séjour (non requis avec un titre de séjour Schengen)', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F16146', date: READ + ' (vérifiée par le site le 13/08/2026)' },
    { label: 'EUR-Lex : circulation des titulaires d’un titre de séjour', url: 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:62022CJ0540', date: SEEN },
  ],
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'seoul', city: 'Séoul', country: 'Corée du Sud', flag: '🇰🇷', tz: 'Asia/Seoul', currency: 'KRW', tags: ['tourisme', 'foot'], colors: ['#3b2f8f', '#ff6f91'], art: 'tours',
    visa: {
      status: 'averifier', headline: 'Probablement un visa, à confirmer',
      detail: 'Les extraits officiels trouvés ne citent le Gabon comme exempté que pour les passeports diplomatiques et officiels. Pour un passeport ordinaire, demande confirmation à l’ambassade de Corée en France avant de réserver.',
      sources: [{ label: 'Portail officiel des visas coréens', url: 'https://www.visa.go.kr', date: LINK }],
    },
    activities: ['Palais de Gyeongbokgung', 'Village hanok de Bukchon', 'Marché de Gwangjang', 'Parc au bord du fleuve Han', 'Quartier de Hongdae'],
    stadiums: [{ id: 'seoul-wc', name: 'Stade de la Coupe du monde', club: 'FC Seoul', url: 'https://www.fcseoul.com' }],
  },
  {
    id: 'houston', city: 'Houston', country: 'États-Unis', flag: '🇺🇸', tz: 'America/Chicago', currency: 'USD', tags: ['tourisme', 'foot'], colors: ['#0f3d6e', '#ff8a3d'], art: 'tours',
    visa: {
      status: 'confirme', headline: 'Restriction : visa visiteur suspendu pour les Gabonais',
      detail: 'Le Gabon fait partie des pays visés par une restriction partielle depuis le 1er janvier 2026. D’après les extraits officiels, les visas visiteur B-1/B-2 sont concernés, quel que soit ton pays de résidence. Un visa déjà valide à cette date n’est pas touché. Ne réserve rien sans avoir vérifié la situation du moment.',
      sources: [
        { label: 'Maison-Blanche : proclamation du 16/12/2025 (le Gabon y est nommé)', url: 'https://www.whitehouse.gov/presidential-actions/2025/12/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states/', date: READ + ' (partiellement)' },
        { label: 'Département d’État : suspension de délivrance des visas', url: 'https://travel.state.gov/content/travel/en/News/visas-news/suspension-of-visa-issuance-to-foreign-nationals-to-protect-the-security-of-the-united-states.html', date: SEEN },
      ],
    },
    activities: ['Space Center Houston', 'Quartier des musées', 'Buffalo Bayou Park', 'Galleria'],
    stadiums: [{ id: 'shell-energy', name: 'Shell Energy Stadium', club: 'Houston Dynamo', url: 'https://www.houstondynamofc.com' }],
  },
  {
    id: 'pekin', city: 'Pékin', country: 'Chine', flag: '🇨🇳', tz: 'Asia/Shanghai', currency: 'CNY', tags: ['tourisme', 'foot'], colors: ['#8c1c1c', '#f4b942'], art: 'domes',
    visa: {
      status: 'confirme', headline: 'Visa nécessaire',
      detail: 'Le Gabon ne figure pas dans la liste des 49 pays exemptés de visa (politique prolongée jusqu’au 31/12/2028). La demande passe par un visa à obtenir avant le départ ; l’ambassade de Chine en France indique un centre de service des visas à Paris.',
      sources: [{ label: 'Ambassade de Chine en France : exemption de visa (02/12/2026)', url: 'https://fr.china-embassy.gov.cn/fra/zgzfg/zgsg/lsb/202612/t20261202_12071995.htm', date: READ }],
    },
    activities: ['Cité interdite', 'Temple du Ciel', 'Grande Muraille (excursion)', 'Palais d’Été', 'Hutongs'],
    stadiums: [{ id: 'workers', name: 'Stade des Travailleurs', club: 'Beijing Guoan' }],
  },
  {
    id: 'kigali', city: 'Kigali', country: 'Rwanda', flag: '🇷🇼', tz: 'Africa/Kigali', currency: 'RWF', tags: ['tourisme', 'foot'], colors: ['#0d5c46', '#b9e769'], art: 'collines',
    visa: {
      status: 'confirme', headline: 'Visa à l’arrivée',
      detail: 'Toutes les nationalités obtiennent un visa à l’arrivée à l’aéroport de Kigali. La page officielle annonce la gratuité pour 30 jours aux ressortissants de l’Union africaine et de la Francophonie (le Gabon n’y est pas nommé individuellement).',
      sources: [{ label: 'Rwanda Immigration : visa issued under special arrangement', url: 'https://www.migration.gov.rw/our-services/visa-issued-under-special-arrangement', date: READ }],
    },
    activities: ['Mémorial du génocide de Kigali', 'Marché de Kimironko', 'Quartier de Nyamirambo', 'Centre d’art Inema'],
    stadiums: [{ id: 'amahoro', name: 'Stade Amahoro', club: 'Stade national' }],
  },
  {
    id: 'libreville', city: 'Libreville', country: 'Gabon', flag: '🇬🇦', tz: 'Africa/Libreville', currency: 'XAF', tags: ['tourisme', 'foot'], colors: ['#06695a', '#ffd23f'], art: 'mer',
    visa: {
      status: 'interieur', headline: 'Retour au pays : pense au retour en France',
      detail: 'Avec ton passeport gabonais, l’enjeu est surtout de pouvoir revenir en France : passeport et titre de séjour valides à la date du retour. Si ton titre expire pendant le séjour, règle cela avant de partir.',
      sources: [{ label: 'Service-Public : étrangers en France', url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/N110', date: LINK }],
    },
    activities: ['Bord de mer', 'Marché de Mont-Bouët', 'Musée national', 'Pointe-Denis', 'Parc de la Lopé ou d’Akanda'],
    stadiums: [{ id: 'angondje', name: 'Stade d’Angondjé', club: 'Panthères du Gabon' }],
  },
  {
    id: 'manchester', city: 'Manchester', country: 'Royaume-Uni', flag: '🇬🇧', tz: 'Europe/London', currency: 'GBP', tags: ['foot', 'tourisme'], colors: ['#7a0f23', '#6cb4ee'], art: 'stade',
    visa: {
      status: 'confirme', headline: 'Visa nécessaire (Standard Visitor)',
      detail: 'Le vérificateur officiel répond « You’ll need a visa » pour un passeport gabonais, en tourisme, sans famille au Royaume-Uni. Ton titre de séjour français ne change pas ce résultat.',
      sources: [{ label: 'GOV.UK : Check if you need a UK visa (résultat pour le Gabon)', url: 'https://www.gov.uk/check-uk-visa/y/gabon/no/tourism/no', date: READ }],
    },
    activities: ['National Football Museum', 'Northern Quarter', 'John Rylands Library', 'Science and Industry Museum'],
    stadiums: [
      { id: 'old-trafford', name: 'Old Trafford', club: 'Manchester United', url: 'https://www.manutd.com' },
      { id: 'etihad', name: 'Etihad Stadium', club: 'Manchester City', url: 'https://www.mancity.com' },
    ],
  },
  {
    id: 'marseille', city: 'Marseille', country: 'France', flag: '🇫🇷', tz: 'Europe/Paris', currency: 'EUR', tags: ['foot', 'tourisme'], colors: ['#0a5ea8', '#8fe3f5'], art: 'mer',
    visa: { status: 'interieur', headline: 'Trajet intérieur : pas de visa', detail: 'Tu restes en France. Garde une pièce d’identité et ton titre de séjour sur toi.', sources: [] },
    activities: ['Vieux-Port', 'Le Panier', 'Notre-Dame de la Garde', 'Calanques', 'Mucem'],
    stadiums: [{ id: 'velodrome', name: 'Stade Vélodrome', club: 'Olympique de Marseille', url: 'https://www.om.fr' }],
  },
  {
    id: 'madrid', city: 'Madrid', country: 'Espagne', flag: '🇪🇸', tz: 'Europe/Madrid', currency: 'EUR', tags: ['foot', 'tourisme'], colors: ['#5b1a7a', '#ffb703'], art: 'stade', visa: schengen,
    activities: ['Musée du Prado', 'Parc du Retiro', 'Plaza Mayor', 'Quartier de La Latina', 'Palais royal'],
    stadiums: [
      { id: 'bernabeu', name: 'Santiago Bernabéu', club: 'Real Madrid', url: 'https://www.realmadrid.com' },
      { id: 'metropolitano', name: 'Metropolitano', club: 'Atlético de Madrid', url: 'https://www.atleticodemadrid.com' },
    ],
  },
  {
    id: 'funchal', city: 'Funchal', country: 'Portugal (Madère)', flag: '🇵🇹', tz: 'Atlantic/Madeira', currency: 'EUR', tags: ['tourisme', 'foot'], colors: ['#00695c', '#ff7b54'], art: 'collines', visa: schengen,
    activities: ['Marché des Lavradores', 'Téléphérique de Monte', 'Vieille ville', 'Levadas', 'Musée CR7'],
    stadiums: [{ id: 'maritimo', name: 'Estádio do Marítimo', club: 'CS Marítimo', url: 'https://www.csmaritimo.org.pt' }],
  },
  {
    id: 'riyad', city: 'Riyad', country: 'Arabie saoudite', flag: '🇸🇦', tz: 'Asia/Riyadh', currency: 'SAR', tags: ['foot', 'tourisme'], colors: ['#14532d', '#e9c46a'], art: 'dunes',
    visa: {
      status: 'averifier', headline: 'Visa à obtenir, voie à confirmer',
      detail: 'Les extraits officiels ouvrent l’e-visa aux résidents permanents de l’UE et aux titulaires d’un visa Schengen déjà utilisé. Un titre de séjour étudiant temporaire ne correspond pas clairement à ces cas. Vérifie auprès de l’ambassade d’Arabie saoudite en France.',
      sources: [{ label: 'Saudi Press Agency : accès pour résidents US, UK et UE', url: 'https://www.spa.gov.sa/en/8413de62f6m', date: SEEN }],
    },
    activities: ['At-Turaif (Diriyah)', 'Forteresse Al-Masmak', 'Musée national', 'Kingdom Centre', 'Edge of the World (excursion)'],
    stadiums: [{ id: 'alawwal', name: 'Al-Awwal Park', club: 'Al-Nassr', url: 'https://alnassr.sa' }],
  },
  {
    id: 'barcelone', city: 'Barcelone', country: 'Espagne', flag: '🇪🇸', tz: 'Europe/Madrid', currency: 'EUR', tags: ['foot', 'tourisme'], colors: ['#14286b', '#c2185b'], art: 'stade', visa: schengen,
    activities: ['Sagrada Família', 'Parc Güell', 'Quartier gothique', 'Plage de la Barceloneta', 'Montjuïc'],
    stadiums: [{ id: 'campnou', name: 'Camp Nou', club: 'FC Barcelona', url: 'https://www.fcbarcelona.com' }],
  },
  {
    id: 'londres', city: 'Londres', country: 'Royaume-Uni', flag: '🇬🇧', tz: 'Europe/London', currency: 'GBP', tags: ['foot', 'tourisme'], colors: ['#1d3557', '#e63946'], art: 'tours',
    visa: {
      status: 'confirme', headline: 'Visa nécessaire (Standard Visitor)',
      detail: 'Le vérificateur officiel répond « You’ll need a visa » pour un passeport gabonais, en tourisme, sans famille au Royaume-Uni.',
      sources: [{ label: 'GOV.UK : Check if you need a UK visa (résultat pour le Gabon)', url: 'https://www.gov.uk/check-uk-visa/y/gabon/no/tourism/no', date: READ }],
    },
    activities: ['British Museum', 'Camden', 'South Bank', 'Tower Bridge', 'Greenwich'],
    stadiums: [
      { id: 'wembley', name: 'Wembley', club: 'Stade national', url: 'https://www.wembleystadium.com' },
      { id: 'emirates', name: 'Emirates Stadium', club: 'Arsenal', url: 'https://www.arsenal.com' },
      { id: 'stamford', name: 'Stamford Bridge', club: 'Chelsea', url: 'https://www.chelseafc.com' },
    ],
  },
  {
    id: 'liverpool', city: 'Liverpool', country: 'Royaume-Uni', flag: '🇬🇧', tz: 'Europe/London', currency: 'GBP', tags: ['foot', 'tourisme'], colors: ['#8b0000', '#00b2a9'], art: 'mer',
    visa: {
      status: 'confirme', headline: 'Visa nécessaire (Standard Visitor)',
      detail: 'Le vérificateur officiel répond « You’ll need a visa » pour un passeport gabonais, en tourisme, sans famille au Royaume-Uni.',
      sources: [{ label: 'GOV.UK : Check if you need a UK visa (résultat pour le Gabon)', url: 'https://www.gov.uk/check-uk-visa/y/gabon/no/tourism/no', date: READ }],
    },
    activities: ['Royal Albert Dock', 'The Beatles Story', 'Cavern Quarter', 'Cathédrale anglicane'],
    stadiums: [{ id: 'anfield', name: 'Anfield', club: 'Liverpool FC', url: 'https://www.liverpoolfc.com' }],
  },
  {
    id: 'milan', city: 'Milan', country: 'Italie', flag: '🇮🇹', tz: 'Europe/Rome', currency: 'EUR', tags: ['foot', 'tourisme'], colors: ['#111827', '#d62828'], art: 'domes', visa: schengen,
    activities: ['Duomo', 'Galleria Vittorio Emanuele II', 'Quartier des Navigli', 'Château des Sforza'],
    stadiums: [{ id: 'sansiro', name: 'San Siro', club: 'AC Milan et Inter', url: 'https://www.acmilan.com' }],
  },
  {
    id: 'munich', city: 'Munich', country: 'Allemagne', flag: '🇩🇪', tz: 'Europe/Berlin', currency: 'EUR', tags: ['foot', 'tourisme'], colors: ['#9d0208', '#4895ef'], art: 'stade', visa: schengen,
    activities: ['Marienplatz', 'Jardin anglais', 'Deutsches Museum', 'BMW Welt'],
    stadiums: [{ id: 'allianz', name: 'Allianz Arena', club: 'Bayern Munich', url: 'https://fcbayern.com' }],
  },
  {
    id: 'marrakech', city: 'Marrakech', country: 'Maroc', flag: '🇲🇦', tz: 'Africa/Casablanca', currency: 'MAD', tags: ['tourisme', 'foot'], colors: ['#9c3d22', '#f2a65a'], art: 'domes',
    visa: {
      status: 'averifier', headline: 'Probablement sans visa, à confirmer',
      detail: 'Des sources non officielles évoquent une dispense de visa entre le Maroc et le Gabon, mais les sites officiels marocains n’ont pas pu être lus. Vérifie aussi si une autorisation électronique est demandée.',
      sources: [{ label: 'Consulat.ma (ministère marocain des Affaires étrangères)', url: 'https://www.consulat.ma', date: LINK }],
    },
    activities: ['Place Jemaa el-Fna', 'Jardin Majorelle', 'Palais de la Bahia', 'Souks de la médina', 'Vallée de l’Ourika'],
    stadiums: [{ id: 'marrakech', name: 'Grand Stade de Marrakech', club: 'Kawkab de Marrakech' }],
  },
  {
    id: 'dakar', city: 'Dakar', country: 'Sénégal', flag: '🇸🇳', tz: 'Africa/Dakar', currency: 'XOF', tags: ['tourisme', 'foot'], colors: ['#00684a', '#fcbf49'], art: 'mer',
    visa: {
      status: 'averifier', headline: 'Règle non confirmée',
      detail: 'Aucune source officielle trouvée ne tranche pour un passeport gabonais ordinaire. Contacte l’ambassade du Sénégal en France avant de réserver.',
      sources: [{ label: 'Ministère sénégalais des Affaires étrangères', url: 'https://www.diplomatie.gouv.sn', date: LINK }],
    },
    activities: ['Île de Gorée', 'Monument de la Renaissance africaine', 'Lac Rose', 'Musée des Civilisations noires', 'Plage de Ngor'],
    stadiums: [{ id: 'abdoulaye-wade', name: 'Stade Abdoulaye-Wade', club: 'Lions de la Teranga' }],
  },
  {
    id: 'zanzibar', city: 'Zanzibar', country: 'Tanzanie', flag: '🇹🇿', tz: 'Africa/Dar_es_Salaam', currency: 'TZS', tags: ['tourisme'], colors: ['#006d77', '#ffddd2'], art: 'mer',
    visa: {
      status: 'extrait', headline: 'E-visa ou visa à l’arrivée',
      detail: 'D’après l’extrait des consignes officielles, le Gabon fait partie des pays éligibles au visa en ligne et à l’arrivée. Des sources signalent aussi une assurance obligatoire propre à Zanzibar : à vérifier.',
      sources: [{ label: 'Tanzania Immigration : eVisa guidelines', url: 'https://visa.immigration.go.tz/guidelines', date: SEEN }],
    },
    activities: ['Stone Town', 'Plage de Nungwi', 'Forêt de Jozani', 'Visite d’une ferme aux épices'],
    stadiums: [],
  },
  {
    id: 'istanbul', city: 'Istanbul', country: 'Turquie', flag: '🇹🇷', tz: 'Europe/Istanbul', currency: 'TRY', tags: ['tourisme', 'foot'], colors: ['#7f1d4e', '#48cae4'], art: 'domes',
    visa: {
      status: 'confirme', headline: 'Visa nécessaire',
      detail: 'Le ministère turc indique que les passeports gabonais ordinaires doivent avoir un visa. La page ne cite pas le Gabon parmi les pays pouvant utiliser l’e-visa grâce à un titre de séjour Schengen : adresse-toi au consulat de Turquie. La page n’est pas datée (mention 2022).',
      sources: [{ label: 'Ministère turc des Affaires étrangères : visa information', url: 'https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa', date: READ }],
    },
    activities: ['Sainte-Sophie', 'Mosquée bleue', 'Grand Bazar', 'Croisière sur le Bosphore', 'Quartier de Kadıköy'],
    stadiums: [
      { id: 'rams', name: 'RAMS Park', club: 'Galatasaray', url: 'https://www.galatasaray.org' },
      { id: 'kadikoy', name: 'Stade Şükrü Saracoğlu', club: 'Fenerbahçe', url: 'https://www.fenerbahce.org' },
    ],
  },
  {
    id: 'tokyo', city: 'Tokyo', country: 'Japon', flag: '🇯🇵', tz: 'Asia/Tokyo', currency: 'JPY', tags: ['tourisme', 'foot'], colors: ['#312e81', '#f9a8d4'], art: 'tours',
    visa: {
      status: 'averifier', headline: 'Probablement un visa, à confirmer',
      detail: 'La liste japonaise des pays exemptés n’a pas pu être lue. L’ambassade du Japon en France indique que l’obligation dépend de la nationalité et non du titre de séjour, et que la demande se dépose en personne.',
      sources: [{ label: 'Ambassade du Japon en France : visas', url: 'https://www.fr.emb-japan.go.jp/itpr_fr/visa_generalinformation.html', date: SEEN }],
    },
    activities: ['Temple Senso-ji à Asakusa', 'Sanctuaire Meiji', 'Shibuya', 'Marché extérieur de Tsukiji', 'Akihabara'],
    stadiums: [{ id: 'japan-national', name: 'Stade national du Japon', club: 'Stade national' }],
  },
]

export const destById = (id: string) => DESTINATIONS.find((d) => d.id === id)

export const VISA_LABEL: Record<VisaStatus, string> = {
  confirme: 'Confirmé',
  extrait: 'Extrait officiel',
  averifier: 'À vérifier',
  interieur: 'Info retour',
}

export const CURRENCIES = ['EUR', 'XAF', 'XOF', 'USD', 'GBP', 'KRW', 'CNY', 'JPY', 'RWF', 'SAR', 'MAD', 'TZS', 'TRY']
