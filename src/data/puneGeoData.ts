export const PUNE_CENTER = { lat: 18.5204, lng: 73.8567 };

export interface GeoPreset {
  label: string;
  area: string;
  city: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
}

export const PUNE_GEO_PRESETS: GeoPreset[] = [
  {
    label: 'Sinhagad Road / Mutha Riverbank, Pune',
    area: 'Sinhagad Road',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.4816,
    longitude: 73.8224,
  },
  {
    label: 'Deccan Gymkhana / JM Road, Pune',
    area: 'Deccan Gymkhana',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.5167,
    longitude: 73.8415,
  },
  {
    label: 'Wakad / Hinjewadi Phase 1, PCMC',
    area: 'Wakad',
    city: 'Pimpri-Chinchwad',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.5987,
    longitude: 73.7611,
  },
  {
    label: 'Bhosari MIDC Industrial Zone, PCMC',
    area: 'Bhosari MIDC',
    city: 'Pimpri-Chinchwad',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.6298,
    longitude: 73.8477,
  },
  {
    label: 'Tamhini Ghat / Mulshi Sector',
    area: 'Tamhini Ghat',
    city: 'Mulshi',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.4472,
    longitude: 73.4281,
  },
  {
    label: 'Shivajinagar / Pune Station Corridor',
    area: 'Shivajinagar',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.5308,
    longitude: 73.8475,
  },
  {
    label: 'Hadapsar / Magarpatta Sector',
    area: 'Hadapsar',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.5089,
    longitude: 73.926,
  },
  {
    label: 'Katraj / Ambegaon Plateau',
    area: 'Katraj',
    city: 'Pune',
    district: 'Pune',
    state: 'Maharashtra',
    latitude: 18.4529,
    longitude: 73.8652,
  },
];

export const PUNE_SAFE_ZONES = [
  { id: 'sz-1', name: 'Balewadi Stadium Safe Assembly Zone', lat: 18.5745, lng: 73.7697, capacity: 2500 },
  { id: 'sz-2', name: 'SP College High-Ground Relief Zone', lat: 18.5083, lng: 73.8473, capacity: 1200 },
  { id: 'sz-3', name: 'PCMC Auto Cluster Safe Hub', lat: 18.6414, lng: 73.8022, capacity: 1800 },
];

export const MAHARASHTRA_DISTRICTS = [
  'Pune',
  'Mumbai Suburban',
  'Thane',
  'Raigad',
  'Satara',
  'Kolhapur',
  'Nashik',
  'Nagpur',
  'Ratnagiri',
];

export const EMERGENCY_HELPLINES = [
  { service: 'National Emergency Response', number: '112', available: '24x7' },
  { service: 'Pune Disaster Control Room (PMC)', number: '020-25501269', available: '24x7' },
  { service: 'SDRF Maharashtra State Control', number: '1070 / 022-22027990', available: '24x7' },
  { service: 'Medical Ambulance Emergency', number: '108', available: '24x7' },
  { service: 'Fire & Rescue Services', number: '101', available: '24x7' },
  { service: 'Women & Child Relief Helpline', number: '181 / 1098', available: '24x7' },
];
