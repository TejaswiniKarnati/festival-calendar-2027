// Used by both the React app and the API.
export const YEAR = 2027;
export const LIMITS = { name: 40, photoBytes: 1_500_000 };
export const AI_TRIES_PER_MONTH = 2; // each try is one paid AI picture

// What each month celebrates.
export const MONTHS = [
  { name: 'January', festival: 'Sankranti' },
  { name: 'February', festival: 'Vasant Panchami' },
  { name: 'March', festival: 'Holi' },
  { name: 'April', festival: 'Ugadi' },
  { name: 'May', festival: 'Buddha Purnima' },
  { name: 'June', festival: 'First rains' },
  { name: 'July', festival: 'Rath Yatra' },
  { name: 'August', festival: 'Independence Day' },
  { name: 'September', festival: 'Ganesh Chaturthi' },
  { name: 'October', festival: 'Diwali' },
  { name: 'November', festival: 'Kartika Purnima' },
  { name: 'December', festival: 'Christmas' },
];

// [month, day, name]. Moon-based dates can move by a day from place to place.
export const HOLIDAYS = [
  [1, 1, "New Year's Day"], [1, 15, 'Makar Sankranti, Pongal'], [1, 26, 'Republic Day'],
  [2, 11, 'Vasant Panchami'], [2, 14, "Valentine's Day"], [2, 19, 'Shivaji Jayanti'],
  [3, 6, 'Maha Shivaratri'], [3, 10, 'Eid al-Fitr'], [3, 22, 'Holika Dahan'], [3, 23, 'Holi'], [3, 26, 'Good Friday'], [3, 28, 'Easter'],
  [4, 7, 'Ugadi, Gudi Padwa'], [4, 14, 'Ambedkar Jayanti'], [4, 15, 'Rama Navami'], [4, 19, 'Mahavir Jayanti'],
  [5, 17, 'Eid al-Adha'], [5, 20, 'Buddha Purnima'],
  [6, 16, 'Muharram'], [6, 21, 'Yoga Day'],
  [7, 5, 'Rath Yatra'], [7, 18, 'Guru Purnima'],
  [8, 15, 'Independence Day, Milad-un-Nabi'], [8, 17, 'Raksha Bandhan'], [8, 25, 'Janmashtami'],
  [9, 4, 'Ganesh Chaturthi'], [9, 5, "Teachers' Day"], [9, 12, 'Onam'],
  [10, 2, 'Gandhi Jayanti'], [10, 9, 'Dussehra'], [10, 29, 'Diwali'],
  [11, 14, "Guru Nanak Jayanti, Children's Day"],
  [12, 25, 'Christmas'], [12, 31, "New Year's Eve"],
];
