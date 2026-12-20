/**
 * Demonstration shelter records for Prayagraj.
 * IMPORTANT: Every record here is a clearly-labelled DEMO record.
 * None of these are verified operational shelters. Names, contacts and bed
 * counts are illustrative and must be replaced with verified data from the
 * district administration / Nagar Nigam before any real-world use.
 */

const rawShelters = [
  {
    id: 'sh-01',
    name: 'Nagar Nigam Night Shelter – Civil Lines',
    area: 'Civil Lines',
    address: 'Near Civil Lines Bus Stand, MG Marg, Civil Lines, Prayagraj',
    lat: 25.454,
    lng: 81.833,
    totalBeds: 40,
    occupiedBeds: 27,
    contact: '+91 90000 00101',
    openFrom: '20:00',
    openTo: '06:00',
    alwaysOpen: true,
    facilities: ['Blankets', 'Hot water', 'Meals', 'Women-only section'],
  },
  {
    id: 'sh-02',
    name: 'Seva Sadan Rain Basera – Katra',
    area: 'Katra',
    address: 'Katra Road, near Katra Market, Prayagraj',
    lat: 25.4412,
    lng: 81.8398,
    totalBeds: 35,
    occupiedBeds: 35,
    contact: '+91 90000 00102',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'Meals'],
  },
  {
    id: 'sh-03',
    name: 'Shakti Night Shelter – Allahpur',
    area: 'Allahpur',
    address: 'Allahpur Main Road, near Allahpur Chauraha, Prayagraj',
    lat: 25.4386,
    lng: 81.8602,
    totalBeds: 30,
    occupiedBeds: 18,
    contact: '+91 90000 00103',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'First-aid kit'],
  },
  {
    id: 'sh-04',
    name: 'Prayagraj Care Shelter – George Town',
    area: 'George Town',
    address: 'George Town Road, near Police Lines, Prayagraj',
    lat: 25.4484,
    lng: 81.8546,
    totalBeds: 50,
    occupiedBeds: 32,
    contact: '+91 90000 00104',
    openFrom: '19:00',
    openTo: '07:00',
    facilities: ['Blankets', 'Meals', 'Women-only section', 'Wheelchair access'],
  },
  {
    id: 'sh-05',
    name: 'Naini Industrial Area Night Shelter',
    area: 'Naini',
    address: 'Mirzapur Road, Naini Industrial Area, Prayagraj',
    lat: 25.4042,
    lng: 81.8564,
    totalBeds: 45,
    occupiedBeds: 21,
    contact: '+91 90000 00105',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'Meals'],
  },
  {
    id: 'sh-06',
    name: 'Jhunsi Ghat Rain Basera',
    area: 'Jhunsi',
    address: 'Jhunsi Road, near Jhunsi Crossing, Prayagraj',
    lat: 25.4302,
    lng: 81.8952,
    totalBeds: 28,
    occupiedBeds: 9,
    contact: '+91 90000 00106',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water'],
  },
  {
    id: 'sh-07',
    name: 'Kydganj Community Shelter',
    area: 'Kydganj',
    address: 'Kydganj Road, near Saraswati Ghat, Prayagraj',
    lat: 25.4306,
    lng: 81.8248,
    totalBeds: 25,
    occupiedBeds: 20,
    contact: '+91 90000 00107',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Meals', 'First-aid kit'],
  },
  {
    id: 'sh-08',
    name: 'Daraganj Ghat Night Shelter',
    area: 'Daraganj',
    address: 'Daraganj Road, near Daraganj Ghat, Prayagraj',
    lat: 25.4368,
    lng: 81.8848,
    totalBeds: 32,
    occupiedBeds: 26,
    contact: '+91 90000 00108',
    openFrom: '21:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'Meals'],
  },
  {
    id: 'sh-09',
    name: 'Salori Colony Rain Basera',
    area: 'Salori',
    address: 'Salori Main Road, near Teliyarganj, Prayagraj',
    lat: 25.4452,
    lng: 81.8648,
    totalBeds: 24,
    occupiedBeds: 24,
    contact: '+91 90000 00109',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water'],
  },
  {
    id: 'sh-10',
    name: 'Mumfordganj Seva Shelter',
    area: 'Mumfordganj',
    address: 'Mumfordganj Road, near Stanley Road, Prayagraj',
    lat: 25.4462,
    lng: 81.8422,
    totalBeds: 36,
    occupiedBeds: 15,
    contact: '+91 90000 00110',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Meals', 'Women-only section'],
  },
  {
    id: 'sh-11',
    name: 'Alopibagh Night Shelter',
    area: 'Alopibagh',
    address: 'Alopibagh Main Road, near Alopibagh Chauraha, Prayagraj',
    lat: 25.4414,
    lng: 81.8502,
    totalBeds: 30,
    occupiedBeds: 12,
    contact: '+91 90000 00111',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'First-aid kit'],
  },
  {
    id: 'sh-12',
    name: 'Teliyarganj Transit Shelter',
    area: 'Teliyarganj',
    address: 'Teliyarganj Chauraha, Rewa Road, Prayagraj',
    lat: 25.4185,
    lng: 81.8684,
    totalBeds: 40,
    occupiedBeds: 24,
    contact: '+91 90000 00112',
    openFrom: '19:00',
    openTo: '07:00',
    facilities: ['Blankets', 'Hot water', 'Meals', 'Wheelchair access'],
  },
  {
    id: 'sh-13',
    name: 'Shivkuti Rain Basera',
    area: 'Shivkuti',
    address: 'Shivkuti Road, near Old Airport, Prayagraj',
    lat: 25.4486,
    lng: 81.8742,
    totalBeds: 22,
    occupiedBeds: 16,
    contact: '+91 90000 00113',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water'],
  },
  {
    id: 'sh-14',
    name: 'Dhoomanganj Community Hall Shelter',
    area: 'Dhoomanganj',
    address: 'Dhoomanganj Road, near Police Chowki, Prayagraj',
    lat: 25.4162,
    lng: 81.8274,
    totalBeds: 26,
    occupiedBeds: 7,
    contact: '+91 90000 00114',
    openFrom: '20:00',
    openTo: '06:00',
    alwaysOpen: true,
    facilities: ['Blankets', 'Meals', 'First-aid kit'],
  },
  {
    id: 'sh-15',
    name: 'Bamrauli Airport Road Night Shelter',
    area: 'Bamrauli',
    address: 'Airport Road, Bamrauli, Prayagraj',
    lat: 25.4004,
    lng: 81.7806,
    totalBeds: 20,
    occupiedBeds: 11,
    contact: '+91 90000 00115',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water'],
  },
  {
    id: 'sh-16',
    name: 'Phaphamau Rain Basera',
    area: 'Phaphamau',
    address: 'Phaphamau Main Road, near Phaphamau Station, Prayagraj',
    lat: 25.4988,
    lng: 81.8622,
    totalBeds: 34,
    occupiedBeds: 19,
    contact: '+91 90000 00116',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'Meals'],
  },
  {
    id: 'sh-17',
    name: 'Jhalwa Night Shelter',
    area: 'Jhalwa',
    address: 'Jhalwa Road, near IIIT Junction, Prayagraj',
    lat: 25.4588,
    lng: 81.8114,
    totalBeds: 38,
    occupiedBeds: 14,
    contact: '+91 90000 00117',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water', 'Meals', 'Women-only section'],
  },
  {
    id: 'sh-18',
    name: 'Khuldabad Seva Shelter',
    area: 'Khuldabad',
    address: 'Khuldabad Road, near Kotwali, Prayagraj',
    lat: 25.4422,
    lng: 81.8314,
    totalBeds: 28,
    occupiedBeds: 28,
    contact: '+91 90000 00118',
    openFrom: '20:00',
    openTo: '06:00',
    facilities: ['Blankets', 'Hot water'],
  },
];

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + (m || 0);
}

export function getISTMinutes(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
  return hour * 60 + minute;
}

function formatClock(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m || 0).padStart(2, '0')} ${suffix}`;
}

function isOpenAt(shelter, minutes) {
  if (shelter.alwaysOpen) return true;
  const from = toMinutes(shelter.openFrom);
  const to = toMinutes(shelter.openTo);
  if (from === to) return true;
  if (from < to) return minutes >= from && minutes < to;
  return minutes >= from || minutes < to;
}

export function getShelters(now = new Date()) {
  const minutes = getISTMinutes(now);
  return rawShelters.map((s) => {
    const availableBeds = Math.max(0, s.totalBeds - s.occupiedBeds);
    const open = isOpenAt(s, minutes);
    return {
      ...s,
      availableBeds,
      isOpenNow: open,
      statusLabel: open ? (s.alwaysOpen ? 'Open 24 hours' : 'Open now') : 'Closed now',
      scheduleLabel: s.alwaysOpen
        ? 'Open 24 hours (demo schedule)'
        : `${formatClock(s.openFrom)} – ${formatClock(s.openTo)} IST`,
      verified: false,
      demo: true,
    };
  });
}

export function getShelterSummary(now = new Date()) {
  const shelters = getShelters(now);
  return {
    total: shelters.length,
    openNow: shelters.filter((s) => s.isOpenNow).length,
    withBeds: shelters.filter((s) => s.availableBeds > 0).length,
    totalBeds: shelters.reduce((sum, s) => sum + s.totalBeds, 0),
    availableBeds: shelters.reduce((sum, s) => sum + s.availableBeds, 0),
  };
}
