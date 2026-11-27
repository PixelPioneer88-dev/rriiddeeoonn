export type VehicleCategory = 'car' | 'bike';

export type TransmissionType = 'Automatic' | 'Manual';

export type KarachiArea =
  | 'DHA Phase 6'
  | 'Clifton Block 4'
  | 'PECHS Block 2'
  | 'Gulshan-e-Iqbal'
  | 'Saddar'
  | 'North Nazimabad';

export interface VehicleSpecs {
  engine: string;
  transmission: TransmissionType;
  fuelType: 'Petrol' | 'Diesel';
  fuelEconomy: string;
  seating: number;
  ac: boolean;
  mileageLimitKmPerDay: number;
  luggageCapacity: string;
  year: number;
  color: string;
  helmetIncluded?: boolean;
}

export interface Vehicle {
  id: string;
  name: string;
  brand: string;
  category: VehicleCategory;
  bodyType: string;
  dailyRatePkr: number;
  chauffeurDailyPkr: number | null;
  securityDepositPkr: number;
  area: KarachiArea;
  providerId: string;
  imageUrl: string;
  summary: string;
  specs: VehicleSpecs;
  includedFeatures: string[];
  requirements: string[];
}

export interface RentalProvider {
  id: string;
  name: string;
  area: KarachiArea;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  operatingHours: string;
  responseTime: string;
  fleetCount: number;
  establishedYear: number;
  specialties: string[];
}

export type BookingStatus = 'Pending Review' | 'Confirmed' | 'Completed' | 'Cancelled';

export type DriveOption = 'Self-Drive' | 'With Chauffeur';

export interface BookingRequest {
  id: string;
  referenceCode: string;
  vehicleId: string;
  vehicleName: string;
  vehicleCategory: VehicleCategory;
  vehicleImageUrl: string;
  providerId: string;
  providerName: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  pickupArea: KarachiArea;
  deliveryAddress: string;
  driveOption: DriveOption;
  dailyRatePkr: number;
  chauffeurTotalPkr: number;
  totalEstimatedPkr: number;
  securityDepositPkr: number;
  renterName: string;
  renterPhone: string;
  renterCnic: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}

export interface ProviderInquiry {
  id: string;
  providerId: string;
  providerName: string;
  vehicleName?: string;
  senderName: string;
  senderPhone: string;
  preferredDates: string;
  message: string;
  createdAt: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  cnic: string;
  licenseNumber: string;
  neighborhood: KarachiArea;
  preferredCategory: 'all' | VehicleCategory;
  emergencyContact: string;
}

export type AppView = 'fleet' | 'compare' | 'bookings' | 'providers' | 'profile';
