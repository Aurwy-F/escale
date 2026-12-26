/** Prix relevés le 26/12/2026. Indicatifs : ils changent chaque jour. */
export const CHECKED = '26/12/2026'

export type Practical = {
  /** Aller-retour au départ de Paris, 1 adulte, classe éco (Google Flights). */
  flight: { price: number; dates: string }
  airport: string
  advice: string
  rides: [mode: string, price: string][]
  rideSource?: [label: string, url: string]
  /** Une nuit, prix affiché par Google Hôtels : [nom, €, note sur 5]. */
  hotels: [string, number, number][]
  hotelNight: string
}

export const PRACTICAL: Record<string, Practical> = {
  seoul: {
    flight: { price: 583, dates: '8 au 15 mars 2027' }, airport: 'Incheon (ICN)',
    advice: 'Pas besoin de chauffeur : le train AREX relie l’aéroport à la gare de Séoul.',
    rides: [['Train AREX express', 'environ 13 000 à 18 000 ₩'], ['Train AREX omnibus (carte de transport)', 'environ 4 750 ₩']],
    rideSource: ['Guide Trip.com (non officiel)', 'https://www.trip.com/guide/transport/arex.html'],
    hotels: [['Arirang Hill Hotel Dongdaemun', 74, 4.3], ['Hotel Firststay Myeongdong', 77, 4.6], ['Grand Hyatt Seoul', 366, 4.4]], hotelNight: '28 au 29 déc. 2026',
  },
  houston: {
    flight: { price: 528, dates: '21 au 30 janv. 2027' }, airport: 'George Bush Intercontinental (IAH), à confirmer sur ton billet',
    advice: 'Le bus suffit si ton hôtel est au centre ; sinon taxi ou VTC, la ville est très étendue.',
    rides: [['Bus METRO 500 direct vers le centre', '4,50 $'], ['Bus METRO 102 (plus lent)', '1,25 $'], ['Taxi vers le centre', 'environ 45 à 57 $']],
    rideSource: ['Aéroport de Houston : navettes et bus', 'https://fly2houston.com/iah/ground-transportation/metro-downtown-direct/'],
    hotels: [['Kozy Hotel Houston North', 47, 4.7], ['Comfort Suites Humble Houston IAH', 59, 4.4], ['Hyatt Regency Houston/Galleria', 125, 4.3]], hotelNight: '6 au 7 janv. 2027',
  },
  pekin: {
    flight: { price: 605, dates: '5 au 11 juin 2027' }, airport: 'Pékin-Capitale (PEK) ou Daxing (PKX), selon le billet',
    advice: 'Depuis Pékin-Capitale, prends l’Airport Express : pas de chauffeur nécessaire.',
    rides: [['Airport Express depuis PEK', '25 ¥']],
    rideSource: ['Ville de Pékin : tarifs du métro', 'https://english.beijing.gov.cn/specials/beijinglifeonthesubway/noticeforpassengers/202504/t20250423_4072294.html'],
    hotels: [['Holiday Inn Express Temple of Heaven', 51, 4.2], ['Kempinski Yansha Center', 104, 4.5], ['NUO Hotel Beijing', 107, 4.7]], hotelNight: '30 au 31 déc. 2026',
  },
  kigali: {
    flight: { price: 561, dates: '8 au 15 mars 2027' }, airport: 'Kigali (KGL)',
    advice: 'Le centre est à une dizaine de kilomètres : taxi ou application, prix à convenir avant de monter.',
    rides: [['Application VTC', 'environ 4 000 à 6 000 RWF'], ['Taxi d’aéroport', 'environ 10 000 à 20 000 RWF'], ['Bus (le moins cher)', 'environ 400 à 1 000 RWF']],
    rideSource: ['Guide AirConnect (non officiel)', 'https://airconnect.live/en/airports/kigali-airport-transport-guide'],
    hotels: [['ONOMO Hotel Kigali', 66, 4.1], ['Heaven Restaurant & Boutique Hotel', 84, 4.3], ['Radisson Blu & Convention Centre', 147, 4.8]], hotelNight: '29 au 30 déc. 2026',
  },
  libreville: {
    flight: { price: 621, dates: '29 janv. au 4 févr. 2027' }, airport: 'Léon-Mba (LBV)',
    advice: 'Quelqu’un vient te chercher, ou taxi : négocie le prix, paiement en espèces.',
    rides: [['Taxi vers le centre', 'environ 3 000 FCFA']],
    rideSource: ['Turkish Airlines : vols pour Libreville', 'https://www.turkishairlines.com/en-ro/flights/flights-to-libreville'],
    hotels: [['Namaste Hotel & Restaurant', 62, 4.4], ['Roma Restaurant & Hotel', 129, 4.3], ['Park Inn by Radisson', 176, 4.3]], hotelNight: '1er au 2 janv. 2027',
  },
  manchester: {
    flight: { price: 30, dates: '22 au 31 janv. 2027' }, airport: 'Manchester (MAN)',
    advice: 'Le train met environ un quart d’heure jusqu’à Piccadilly : pas de chauffeur.',
    rides: [['Train jusqu’à Manchester Piccadilly', 'à partir de 3,70 £'], ['Tram Metrolink', 'à vérifier']],
    rideSource: ['Northern Railway', 'https://www.northernrailway.co.uk/journey-planner/manchester-airport-to-manchester-piccadilly'],
    hotels: [['Travelodge Salford Quays', 31, 4.1], ['Travelodge Piccadilly', 42, 4.1], ['Holiday Inn Express Arena', 68, 4.2]], hotelNight: '1er au 2 janv. 2027',
  },
  marseille: {
    flight: { price: 93, dates: '20 au 28 mars 2027' }, airport: 'Marseille-Provence (MRS). Compare aussi avec le train.',
    advice: 'La navette va jusqu’à la gare Saint-Charles.',
    rides: [['Navette A1 vers Saint-Charles (environ 25 min)', 'environ 15 €, à confirmer']],
    rideSource: ['Aéroport Marseille-Provence', 'https://www.marseille.aeroport.fr/parkings-et-acces/acces/bus/marseille-gare-st-charles'],
    hotels: [['MEININGER Centre La Joliette', 47, 4.5], ['B&B Hotel La Timone', 52, 4.3], ['Crowne Plaza Le Dôme', 70, 4.1]], hotelNight: '1er au 2 janv. 2027',
  },
  madrid: {
    flight: { price: 56, dates: '30 janv. au 6 févr. 2027' }, airport: 'Adolfo Suárez Madrid-Barajas (MAD)',
    advice: 'Métro ou bus express : pas de chauffeur.',
    rides: [['Métro ligne 8 (supplément aéroport de 3 € compris)', 'environ 4,50 à 5 €'], ['Bus Exprés 203, jour et nuit', '5 €'], ['Taxi, forfait jusqu’à la M-30', '33 €']],
    rideSource: ['CRTM : transports vers l’aéroport', 'https://crtm.es/billetes-transporte-publico-aeropuerto-madrid'],
    hotels: [['TOC Hostel Madrid', 24, 4.3], ['Room Gran Vía', 25, 4.1], ['Marina Rooms', 62, 4.3]], hotelNight: '25 au 26 janv. 2027',
  },
  funchal: {
    flight: { price: 121, dates: '24 au 30 juin 2027' }, airport: 'Madère Cristiano Ronaldo (FNC)',
    advice: 'L’Aerobus dessert Funchal ; un taxi est utile si tu arrives tard.',
    rides: [['Aerobus (30 à 50 min)', 'environ 6,50 €']],
    rideSource: ['Guide Beyond Madeira (non officiel)', 'https://beyondmadeira.com/?p=34762'],
    hotels: [['Vila Baleira Funchal', 75, 4.1], ['Quinta da Penha de França', 88, 4.3], ['Meliá Madeira Mare', 113, 4.5]], hotelNight: '10 au 11 janv. 2027',
  },
  riyad: {
    flight: { price: 193, dates: '15 au 24 févr. 2027' }, airport: 'King Khalid (RUH)',
    advice: 'Le métro va au centre ; les distances sont grandes, prévois aussi un VTC.',
    rides: [['Métro (environ 35 min)', 'à partir de 4 SAR'], ['Taxi', 'environ 100 SAR']],
    rideSource: ['Gulf News : tarifs du métro', 'https://gulfnews.com/living-in-uae/transport/riyadh-metro-now-running-routes-fares-and-schedules-explained-1.1733325109281'],
    hotels: [['Tura Hotel AlNuzha', 54, 4.5], ['Hayat Alriyadh Hotel', 58, 4.5], ['Radisson Blu Convention Center', 129, 4.6]], hotelNight: '28 au 29 déc. 2026',
  },
  barcelone: {
    flight: { price: 36, dates: '29 janv. au 6 févr. 2027' }, airport: 'Barcelone-El Prat (BCN)',
    advice: 'L’Aerobús va Plaça de Catalunya : pas de chauffeur.',
    rides: [['Aerobús', 'environ 7,45 à 7,75 €']],
    rideSource: ['Aerobús : tarifs', 'https://aerobusbarcelona.es/fares/?lang=en'],
    hotels: [['The Central House Gràcia', 26, 4.4], ['St Christopher’s Barcelona', 39, 4.2], ['Hotel del Mar', 71, 4.2]], hotelNight: '25 au 26 janv. 2027',
  },
  londres: {
    flight: { price: 61, dates: '4 au 11 mars 2027' }, airport: 'Plusieurs aéroports : vérifie lequel sur ton billet (Heathrow, Gatwick, Stansted, Luton)',
    advice: 'Transports en commun. Les tarifs ci-dessous valent depuis Heathrow.',
    rides: [['Métro Piccadilly line', 'environ 5,90 £'], ['Elizabeth line', 'environ 15,50 £']],
    rideSource: ['Heathrow : Elizabeth line', 'https://www.heathrow.com/transport-and-directions/by-rail-or-train/elizabeth-line'],
    hotels: [['The Rose & Crown, London Bridge', 35, 4.2], ['Palmers Lodge Swiss Cottage', 47, 4.2], ['Zedwell Piccadilly Circus', 84, 4]], hotelNight: '1er au 2 janv. 2027',
  },
  liverpool: {
    flight: { price: 60, dates: '12 au 18 févr. 2027' }, airport: 'Liverpool John Lennon (LPL)',
    advice: 'Le bus 500 rejoint le centre en une demi-heure environ.',
    rides: [['Bus 500 vers Liverpool ONE et Lime Street', 'environ 2 à 3 £']],
    rideSource: ['Aéroport de Liverpool : bus', 'https://liverpoolairport.com/transport/bus'],
    hotels: [['Thistle Atlantic Tower', 54, 4.1], ['Best Western Premier Knowsley', 57, 4.1], ['The Resident Liverpool', 95, 4.7]], hotelNight: '1er au 2 janv. 2027',
  },
  milan: {
    flight: { price: 30, dates: '22 au 31 janv. 2027' }, airport: 'Malpensa, Linate ou Bergame : vérifie sur ton billet',
    advice: 'Depuis Malpensa, le Malpensa Express suffit.',
    rides: [['Malpensa Express vers Milano Centrale (environ 50 min)', '15 €']],
    rideSource: ['Trenord : Malpensa Express', 'https://www.trenord.it/biglietti/titoli-di-viaggio/malpensa-express/'],
    hotels: [['Combo Milano', 50, 4.3], ['B&B Hotel Milano Sesto', 60, 4.2], ['Best Western Hotel Madison', 76, 4.1]], hotelNight: '11 au 12 janv. 2027',
  },
  munich: {
    flight: { price: 166, dates: '26 mars au 2 avr. 2027' }, airport: 'Franz-Josef-Strauss (MUC)',
    advice: 'S-Bahn S1 ou S8 : pas de chauffeur.',
    rides: [['S-Bahn (environ 40 min), billet zone M-5', 'à vérifier']],
    rideSource: ['MVV : Airport-City-Day-Ticket', 'https://www.mvv-muenchen.de/tickets-abos-preise/airport-city-day-ticket'],
    hotels: [['K+K Hotel am Harras', 45, 4], ['Super 8 Munich City North', 48, 4.1], ['Hotel Cocoon Theresienwiese', 69, 4.6]], hotelNight: '30 au 31 déc. 2026',
  },
  marrakech: {
    flight: { price: 71, dates: '31 janv. au 9 févr. 2027' }, airport: 'Marrakech-Ménara (RAK)',
    advice: 'Dans un riad de la médina, demande à l’hôtel de venir te chercher : les ruelles sont difficiles à trouver.',
    rides: [['Bus L19 vers la médina', 'environ 30 MAD'], ['Taxi', 'environ 70 à 200 MAD, à négocier']],
    rideSource: ['Guide TheTraveler (non officiel)', 'https://www.thetraveler.org/marrakech-airport-bus-19-guide-route-price-mistakes/'],
    hotels: [['Hostel Red Castle Kasbah', 20, 4.3], ['Hotel Medina', 24, 4.1], ['Janat Al Atlas', 45, 4.8]], hotelNight: '27 au 28 janv. 2027',
  },
  dakar: {
    flight: { price: 348, dates: '27 mai au 2 juin 2027' }, airport: 'Blaise-Diagne (DSS), loin du centre',
    advice: 'Le TER va jusqu’à Dakar ; le taxi est nettement plus cher.',
    rides: [['TER, 2e classe', 'environ 4 000 FCFA'], ['Taxi vers le centre', 'environ 20 000 à 30 000 FCFA']],
    rideSource: ['Senego : tarifs du TER', 'https://senego.com/ter-aibd-voici-les-vrais-tarifs-selon-la-gare-de-depart-et-la-classe_2010893.html'],
    hotels: [['GQDGET King Dakar', 57, 4.1], ['Yaas Hotel Almadies', 87, 4], ['Azalaï Hôtel Dakar', 152, 4.7]], hotelNight: '1er au 2 janv. 2027',
  },
  zanzibar: {
    flight: { price: 582, dates: '3 au 9 juin 2027' }, airport: 'Abeid Amani Karume (ZNZ)',
    advice: 'Taxi ou transfert de l’hôtel ; convenir du prix avant de monter.',
    rides: [['Taxi vers Stone Town (environ 15 min)', 'environ 10 à 20 $']],
    rideSource: ['Guide TheTraveler (non officiel)', 'https://www.thetraveler.org/zanzibar-airport-to-stone-town-best-transfer-options/'],
    hotels: [['Balcony House', 28, 4.1], ['Golden Palm Boutique', 47, 4.3], ['Golden Tulip Resort', 91, 4.1]], hotelNight: 'dates par défaut de Google, non affichées',
  },
  istanbul: {
    flight: { price: 137, dates: '14 au 22 févr. 2027' }, airport: 'Istanbul (IST) ou Sabiha Gökçen (SAW), selon le billet',
    advice: 'Depuis IST : métro M11 ou bus Havaist.',
    rides: [['Métro M11 puis correspondance', 'environ 40 à 120 TL'], ['Bus Havaist', 'environ 355 à 470 TL'], ['Taxi', 'environ 2 100 à 3 000 TL']],
    rideSource: ['Aéroport d’Istanbul : transports', 'https://www.istairport.com/en/airport/airport-transportation?locale=tr'],
    hotels: [['Aruna Hotel', 15, 4.2], ['HHK Hotel Downtown', 25, 4], ['Hotel Nena', 58, 4.6]], hotelNight: '21 au 22 janv. 2027',
  },
  tokyo: {
    flight: { price: 750, dates: '6 au 12 févr. 2027' }, airport: 'Haneda (HND) ou Narita (NRT), selon le billet',
    advice: 'Train dans les deux cas. Haneda est bien plus près.',
    rides: [['Haneda : ligne Keikyu vers Shinagawa', 'environ 300 ¥'], ['Narita : Keisei Skyliner', 'environ 2 600 ¥']],
    rideSource: ['Keisei : tarifs du Skyliner', 'https://www.keisei.co.jp/keisei/tetudou/skyliner/us/traffic/skyliner_fares.php'],
    hotels: [['Manga Art Hotel', 31, 4], ['Sotetsu Grand Fresa Tokyo-Bay Ariake', 38, 4], ['APA Hotel Ryogoku Ekimae Tower', 59, 4.1]], hotelNight: '18 au 19 janv. 2027',
  },
}
