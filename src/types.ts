export type DonorType = 'Restaurant' | 'Hostel' | 'Cafeteria' | 'Bakery';

export type CollectorType = 'NGO' | 'Shelter' | 'Community Kitchen' | 'Food Bank';

export type FoodCategory =
  | 'Cooked Meals'
  | 'Bakery & Bread'
  | 'Fresh Produce'
  | 'Packaged & Dry'
  | 'Dairy & Beverages';

export type FoodUnit = 'portions' | 'kg' | 'trays' | 'boxes';

export type StorageType = 'Hot-Hold (>60°C)' | 'Chilled (0–4°C)' | 'Ambient';

export type DonationStatus =
  | 'Available'
  | 'Partially Claimed'
  | 'Reserved'
  | 'Completed'
  | 'Expired';

export type RequestStatus =
  | 'Pending'
  | 'Approved'
  | 'Completed'
  | 'Declined'
  | 'Cancelled';

export type HistoryOutcome = 'Completed' | 'Partial Rescue' | 'Expired' | 'Cancelled';

export type PartnerRole = 'Donor' | 'Collector';

export interface PartnerOrganization {
  id: string;
  name: string;
  role: PartnerRole;
  orgType: DonorType | CollectorType;
  neighborhood: string;
  address: string;
  contactName: string;
  contactPhone: string;
  verified: boolean;
  totalKgHandled: number;
  totalMealsHandled: number;
  joinedAt: string;
}

export interface FoodListing {
  id: string;
  title: string;
  category: FoodCategory;
  donorId: string;
  donorName: string;
  donorType: DonorType;
  neighborhood: string;
  pickupAddress: string;
  quantityTotal: number;
  quantityRemaining: number;
  unit: FoodUnit;
  weightKg: number;
  estimatedMeals: number;
  storageType: StorageType;
  dietaryTags: string[];
  preparedAt: string;
  expiresAt: string;
  pickupWindowEnd: string;
  notes: string;
  imageUrl: string;
  status: DonationStatus;
  createdAt: string;
}

export interface PickupRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  donorId: string;
  donorName: string;
  donorAddress: string;
  collectorId: string;
  collectorName: string;
  collectorType: CollectorType;
  contactPerson: string;
  contactPhone: string;
  requestedQuantity: number;
  unit: FoodUnit;
  estimatedWeightKg: number;
  estimatedMeals: number;
  scheduledPickupTime: string;
  vehicleNotes: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DonationHistoryRecord {
  id: string;
  listingId: string;
  requestId: string;
  foodTitle: string;
  category: FoodCategory;
  donorName: string;
  donorType: DonorType;
  collectorName: string;
  collectorType: CollectorType | 'System';
  quantityDelivered: number;
  unit: FoodUnit;
  weightKg: number;
  mealsServed: number;
  outcome: HistoryOutcome;
  completedAt: string;
  notes: string;
}

export interface NetworkMetrics {
  totalMealsRescued: number;
  totalKgDiverted: number;
  activeListingsCount: number;
  pendingRequestsCount: number;
  activePartnerCount: number;
}

export interface NetworkState {
  listings: FoodListing[];
  requests: PickupRequest[];
  history: DonationHistoryRecord[];
  partners: PartnerOrganization[];
  metrics: NetworkMetrics;
}

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_food_rescue_1796196610013.jpg',
  cookedMeals: '/src/assets/images/surplus_cooked_meals_1796196610136.jpg',
  bakeryBread: '/src/assets/images/surplus_bakery_bread_1796196610977.jpg',
  freshProduce: '/src/assets/images/surplus_fresh_produce_1796196612070.jpg',
  hostelBuffet: '/src/assets/images/surplus_hostel_buffet_1796196613145.jpg',
} as const;

export function getCategoryImage(category: FoodCategory, donorType?: DonorType): string {
  if (category === 'Bakery & Bread') return GENERATED_IMAGES.bakeryBread;
  if (category === 'Fresh Produce') return GENERATED_IMAGES.freshProduce;
  if (donorType === 'Hostel' || category === 'Packaged & Dry' || category === 'Dairy & Beverages') {
    return GENERATED_IMAGES.hostelBuffet;
  }
  return GENERATED_IMAGES.cookedMeals;
}
