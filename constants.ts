import { Location, VehicleOption, Driver, Complaint } from './types';

// Centered around Bangalore for the demo
export const LOCATIONS: Location[] = [
  { name: "Kempegowda Int. Airport", lat: 13.1986, lng: 77.7066 },
  { name: "MG Road Metro", lat: 12.9756, lng: 77.5996 },
  { name: "Indiranagar 100ft Road", lat: 12.9719, lng: 77.6412 },
  { name: "Koramangala Forum Mall", lat: 12.9345, lng: 77.6113 },
  { name: "Whitefield Tech Park", lat: 12.9698, lng: 77.7500 },
  { name: "Hebbal Flyover", lat: 13.0382, lng: 77.5919 },
  { name: "Lalbagh Botanical Garden", lat: 12.9507, lng: 77.5848 },
  { name: "Cubbon Park", lat: 12.9764, lng: 77.5929 },
  { name: "Orion Mall", lat: 13.0110, lng: 77.5549 },
  { name: "Electronic City", lat: 12.8399, lng: 77.6770 },
  { name: "Bannerghatta National Park", lat: 12.8009, lng: 77.5777 },
  { name: "Vidhana Soudha", lat: 12.9797, lng: 77.5908 },
  { name: "Freedom Park", lat: 12.9792, lng: 77.5815 },
  { name: "Chinnaswamy Stadium", lat: 12.9788, lng: 77.5996 },
  { name: "Bangalore University", lat: 12.9515, lng: 77.5057 },
  { name: "Manyata Tech Park", lat: 13.0450, lng: 77.6200 },
  { name: "Jayanagar 4th Block", lat: 12.9287, lng: 77.5828 },
  { name: "Malleshwaram", lat: 13.0031, lng: 77.5643 },
  { name: "Marathahalli Bridge", lat: 12.9554, lng: 77.7022 },
  { name: "Silk Board Junction", lat: 12.9175, lng: 77.6234 },
];

export const VEHICLES: VehicleOption[] = [
  { id: 'bike', type: 'Bike', basePrice: 20, pricePerKm: 8, image: '🏍️', eta: 3 },
  { id: 'auto', type: 'Auto', basePrice: 30, pricePerKm: 12, image: '🛺', eta: 5 },
  { id: 'mini', type: 'Mini', basePrice: 50, pricePerKm: 15, image: '🚗', eta: 8 },
  { id: 'suv', type: 'SUV', basePrice: 80, pricePerKm: 25, image: '🚙', eta: 12 },
];

export const MOCK_DRIVER: Driver = {
  id: 'd1',
  name: 'Rajesh Kumar',
  rating: 4.8,
  vehicle: 'Toyota Etios',
  vehicleNumber: 'KA-01-AB-1234',
  location: { lat: 12.9716, lng: 77.5946, name: 'Current Loc' },
  isOnline: true,
  totalEarnings: 12500,
  todayRides: 8,
};

export const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: 'CMP-2024-001',
    userId: 'u102',
    userName: 'Anjali Sharma',
    rideId: 'RIDE-8921',
    issue: 'Driver was rude and drove rashly near Silk Board junction.',
    status: 'PENDING',
    date: '2024-05-20',
    priority: 'HIGH'
  },
  {
    id: 'CMP-2024-002',
    userId: 'u304',
    userName: 'Rahul Verma',
    rideId: 'RIDE-3321',
    issue: 'Charged extra for AC. Meter showed less.',
    status: 'RESOLVED',
    date: '2024-05-18',
    priority: 'MEDIUM'
  },
   {
    id: 'CMP-2024-003',
    userId: 'u115',
    userName: 'Vikram Singh',
    rideId: 'RIDE-1122',
    issue: 'Car interior was not clean, smelled of smoke.',
    status: 'PENDING',
    date: '2024-05-21',
    priority: 'LOW'
  },
  {
    id: 'CMP-2024-004',
    userId: 'u882',
    userName: 'Sneha Reddy',
    rideId: 'RIDE-5543',
    issue: 'Driver took a very long route unnecessarily.',
    status: 'PENDING',
    date: '2024-05-22',
    priority: 'MEDIUM'
  }
];