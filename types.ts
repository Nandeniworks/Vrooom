export enum AppMode {
  LANDING = 'LANDING',
  RIDER = 'RIDER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN'
}

export enum RideStatus {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  CONFIRMED = 'CONFIRMED',
  ARRIVED = 'ARRIVED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export interface Location {
  lat: number;
  lng: number;
  name: string;
  address?: string;
}

export interface RideRequest {
  id: string;
  pickup: Location;
  dropoff: Location;
  fare: number;
  distance: number; // in km
  status: RideStatus;
  otp: string;
  driverId?: string;
  riderName: string;
  vehicleType: 'Bike' | 'Auto' | 'Mini' | 'Sedan' | 'SUV';
}

export interface Driver {
  id: string;
  name: string;
  rating: number;
  vehicle: string;
  vehicleNumber: string;
  location: Location;
  isOnline: boolean;
  totalEarnings: number;
  todayRides: number;
}

export interface VehicleOption {
  id: string;
  type: 'Bike' | 'Auto' | 'Mini' | 'Sedan' | 'SUV';
  basePrice: number;
  pricePerKm: number;
  image: string;
  eta: number; // mins
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  rideId?: string;
  issue: string;
  status: 'PENDING' | 'RESOLVED';
  date: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}