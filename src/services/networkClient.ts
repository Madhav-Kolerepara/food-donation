import type {
  CollectorType,
  DonationHistoryRecord,
  DonorType,
  FoodCategory,
  FoodListing,
  FoodUnit,
  NetworkMetrics,
  NetworkState,
  PartnerOrganization,
  PartnerRole,
  PickupRequest,
  RequestStatus,
  StorageType,
} from '../types.ts';
import { getCategoryImage } from '../types.ts';

const LOCAL_STORAGE_KEY = 'tablebridge_static_store_v1';

interface LocalStoreData {
  listings: FoodListing[];
  requests: PickupRequest[];
  history: DonationHistoryRecord[];
  partners: PartnerOrganization[];
}

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3_600_000).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

function createStaticSeed(): LocalStoreData {
  const partners: PartnerOrganization[] = [
    {
      id: 'org-donor-1',
      name: 'Cedarwood Bistro & Grill',
      role: 'Donor',
      orgType: 'Restaurant',
      neighborhood: 'Midtown Market',
      address: '418 Cedar Ave, Suite 100',
      contactName: 'Elena Alvarez',
      contactPhone: '(555) 234-8910',
      verified: true,
      totalKgHandled: 412,
      totalMealsHandled: 965,
      joinedAt: hoursAgo(720),
    },
    {
      id: 'org-donor-2',
      name: 'Northgate Student Hostel',
      role: 'Donor',
      orgType: 'Hostel',
      neighborhood: 'University District',
      address: '890 College Way, Mess Hall B',
      contactName: 'Marcus Chen',
      contactPhone: '(555) 391-4402',
      verified: true,
      totalKgHandled: 685,
      totalMealsHandled: 1580,
      joinedAt: hoursAgo(1200),
    },
    {
      id: 'org-donor-3',
      name: 'Hearthstone Sourdough Bakery',
      role: 'Donor',
      orgType: 'Bakery',
      neighborhood: 'Arts Quarter',
      address: '122 Mercer St',
      contactName: 'Clara Lindqvist',
      contactPhone: '(555) 782-1193',
      verified: true,
      totalKgHandled: 238,
      totalMealsHandled: 610,
      joinedAt: hoursAgo(940),
    },
    {
      id: 'org-donor-4',
      name: 'Oakridge International Hostel',
      role: 'Donor',
      orgType: 'Hostel',
      neighborhood: 'Riverside East',
      address: '77 Riverfront Blvd',
      contactName: 'Priya Nair',
      contactPhone: '(555) 604-9821',
      verified: true,
      totalKgHandled: 520,
      totalMealsHandled: 1210,
      joinedAt: hoursAgo(860),
    },
    {
      id: 'org-collector-1',
      name: 'City Harvest Rescue Network',
      role: 'Collector',
      orgType: 'NGO',
      neighborhood: 'Downtown Hub',
      address: '215 Dockside Pkwy',
      contactName: 'David Okafor',
      contactPhone: '(555) 812-3040',
      verified: true,
      totalKgHandled: 940,
      totalMealsHandled: 2240,
      joinedAt: hoursAgo(1440),
    },
    {
      id: 'org-collector-2',
      name: 'St. Jude Community Shelter',
      role: 'Collector',
      orgType: 'Shelter',
      neighborhood: 'Southside Commons',
      address: '540 Elmwood St',
      contactName: 'Hannah Brooks',
      contactPhone: '(555) 449-7732',
      verified: true,
      totalKgHandled: 615,
      totalMealsHandled: 1490,
      joinedAt: hoursAgo(1100),
    },
    {
      id: 'org-collector-3',
      name: 'Neighborhood Warm Kitchen',
      role: 'Collector',
      orgType: 'Community Kitchen',
      neighborhood: 'East End',
      address: '309 Maple Ln',
      contactName: 'Tariq Hassan',
      contactPhone: '(555) 903-2285',
      verified: true,
      totalKgHandled: 480,
      totalMealsHandled: 1150,
      joinedAt: hoursAgo(980),
    },
  ];

  const listings: FoodListing[] = [
    {
      id: 'lot-101',
      title: 'Steamed Herb Rice, Roasted Root Veg & Lentil Stew',
      category: 'Cooked Meals',
      donorId: 'org-donor-1',
      donorName: 'Cedarwood Bistro & Grill',
      donorType: 'Restaurant',
      neighborhood: 'Midtown Market',
      pickupAddress: '418 Cedar Ave, Loading Bay Rear',
      quantityTotal: 36,
      quantityRemaining: 24,
      unit: 'portions',
      weightKg: 14.5,
      estimatedMeals: 36,
      storageType: 'Hot-Hold (>60°C)',
      dietaryTags: ['Vegetarian', 'Dairy-Free', 'Nut-Free'],
      preparedAt: hoursAgo(1.5),
      expiresAt: hoursFromNow(3.5),
      pickupWindowEnd: hoursFromNow(2.5),
      notes: 'Packed in 3 sanitized half-size stainless steel gastronorm pans. Please bring insulated transport totes.',
      imageUrl: getCategoryImage('Cooked Meals', 'Restaurant'),
      status: 'Partially Claimed',
      createdAt: hoursAgo(1),
    },
    {
      id: 'lot-102',
      title: 'Hostel Dinner Surplus: Chickpea Curry & Jeera Rice Boxes',
      category: 'Cooked Meals',
      donorId: 'org-donor-2',
      donorName: 'Northgate Student Hostel',
      donorType: 'Hostel',
      neighborhood: 'University District',
      pickupAddress: '890 College Way, Mess Hall B',
      quantityTotal: 55,
      quantityRemaining: 55,
      unit: 'boxes',
      weightKg: 22.0,
      estimatedMeals: 55,
      storageType: 'Chilled (0–4°C)',
      dietaryTags: ['Vegan', 'Halal'],
      preparedAt: hoursAgo(2),
      expiresAt: hoursFromNow(5.5),
      pickupWindowEnd: hoursFromNow(4.0),
      notes: 'Individually sealed 500ml reusable containers chilled immediately after evening service. Blast-chilled to 3°C.',
      imageUrl: getCategoryImage('Cooked Meals', 'Hostel'),
      status: 'Available',
      createdAt: hoursAgo(1.5),
    },
    {
      id: 'lot-103',
      title: 'Artisan Sourdough Boules, Whole Wheat Rolls & Croissants',
      category: 'Bakery & Bread',
      donorId: 'org-donor-3',
      donorName: 'Hearthstone Sourdough Bakery',
      donorType: 'Bakery',
      neighborhood: 'Arts Quarter',
      pickupAddress: '122 Mercer St, Side Alley Door',
      quantityTotal: 18,
      quantityRemaining: 18,
      unit: 'kg',
      weightKg: 18.0,
      estimatedMeals: 45,
      storageType: 'Ambient',
      dietaryTags: ['Vegetarian'],
      preparedAt: hoursAgo(6),
      expiresAt: hoursFromNow(18),
      pickupWindowEnd: hoursFromNow(12),
      notes: '24 whole country loaves and 40 morning pastries in 2 wooden crates. Ideal for morning shelter breakfast.',
      imageUrl: getCategoryImage('Bakery & Bread', 'Bakery'),
      status: 'Available',
      createdAt: hoursAgo(0.75),
    },
    {
      id: 'lot-104',
      title: 'Unopened Prep Produce: Leafy Greens, Tomatoes & Citrus',
      category: 'Fresh Produce',
      donorId: 'org-donor-4',
      donorName: 'Oakridge International Hostel',
      donorType: 'Hostel',
      neighborhood: 'Riverside East',
      pickupAddress: '77 Riverfront Blvd, Kitchen Dock',
      quantityTotal: 28,
      quantityRemaining: 28,
      unit: 'kg',
      weightKg: 28.0,
      estimatedMeals: 70,
      storageType: 'Chilled (0–4°C)',
      dietaryTags: ['Vegan', 'Gluten-Free', 'Raw Prep'],
      preparedAt: hoursAgo(4),
      expiresAt: hoursFromNow(30),
      pickupWindowEnd: hoursFromNow(10),
      notes: 'Surplus weekly pantry delivery prior to semester break. 4 clean stackable crates of washed produce.',
      imageUrl: getCategoryImage('Fresh Produce', 'Hostel'),
      status: 'Available',
      createdAt: hoursAgo(2),
    },
    {
      id: 'lot-105',
      title: 'Grilled Herb Chicken & Quinoa Grain Trays',
      category: 'Cooked Meals',
      donorId: 'org-donor-1',
      donorName: 'Cedarwood Bistro & Grill',
      donorType: 'Restaurant',
      neighborhood: 'Midtown Market',
      pickupAddress: '418 Cedar Ave, Loading Bay Rear',
      quantityTotal: 4,
      quantityRemaining: 4,
      unit: 'trays',
      weightKg: 11.2,
      estimatedMeals: 32,
      storageType: 'Hot-Hold (>60°C)',
      dietaryTags: ['High-Protein', 'Gluten-Free'],
      preparedAt: hoursAgo(0.5),
      expiresAt: hoursFromNow(2.0),
      pickupWindowEnd: hoursFromNow(1.5),
      notes: 'Event catering surplus untouched on warming line. Urgent same-evening dispatch needed.',
      imageUrl: getCategoryImage('Cooked Meals', 'Restaurant'),
      status: 'Available',
      createdAt: hoursAgo(0.4),
    },
  ];

  const requests: PickupRequest[] = [
    {
      id: 'req-201',
      listingId: 'lot-101',
      listingTitle: 'Steamed Herb Rice, Roasted Root Veg & Lentil Stew',
      donorId: 'org-donor-1',
      donorName: 'Cedarwood Bistro & Grill',
      donorAddress: '418 Cedar Ave, Loading Bay Rear',
      collectorId: 'org-collector-1',
      collectorName: 'City Harvest Rescue Network',
      collectorType: 'NGO',
      contactPerson: 'David Okafor',
      contactPhone: '(555) 812-3040',
      requestedQuantity: 12,
      unit: 'portions',
      estimatedWeightKg: 4.8,
      estimatedMeals: 12,
      scheduledPickupTime: hoursFromNow(1.0),
      vehicleNotes: 'Refrigerated Sprinter Van #2 — arriving via rear alley',
      status: 'Approved',
      createdAt: hoursAgo(0.8),
      updatedAt: hoursAgo(0.5),
    },
    {
      id: 'req-202',
      listingId: 'lot-102',
      listingTitle: 'Hostel Dinner Surplus: Chickpea Curry & Jeera Rice Boxes',
      donorId: 'org-donor-2',
      donorName: 'Northgate Student Hostel',
      donorAddress: '890 College Way, Mess Hall B',
      collectorId: 'org-collector-2',
      collectorName: 'St. Jude Community Shelter',
      collectorType: 'Shelter',
      contactPerson: 'Hannah Brooks',
      contactPhone: '(555) 449-7732',
      requestedQuantity: 30,
      unit: 'boxes',
      estimatedWeightKg: 12.0,
      estimatedMeals: 30,
      scheduledPickupTime: hoursFromNow(1.5),
      vehicleNotes: '2 insulated crates on cargo bike + hatchback',
      status: 'Pending',
      createdAt: hoursAgo(0.4),
      updatedAt: hoursAgo(0.4),
    },
    {
      id: 'req-203',
      listingId: 'lot-105',
      listingTitle: 'Grilled Herb Chicken & Quinoa Grain Trays',
      donorId: 'org-donor-1',
      donorName: 'Cedarwood Bistro & Grill',
      donorAddress: '418 Cedar Ave, Loading Bay Rear',
      collectorId: 'org-collector-3',
      collectorName: 'Neighborhood Warm Kitchen',
      collectorType: 'Community Kitchen',
      contactPerson: 'Tariq Hassan',
      contactPhone: '(555) 903-2285',
      requestedQuantity: 4,
      unit: 'trays',
      estimatedWeightKg: 11.2,
      estimatedMeals: 32,
      scheduledPickupTime: hoursFromNow(0.75),
      vehicleNotes: 'Volunteer SUV with thermal Cambro carrier',
      status: 'Pending',
      createdAt: hoursAgo(0.2),
      updatedAt: hoursAgo(0.2),
    },
  ];

  const history: DonationHistoryRecord[] = [
    {
      id: 'hist-301',
      listingId: 'lot-095',
      requestId: 'req-195',
      foodTitle: 'Vegetable Biryani & Raita Catering Pans',
      category: 'Cooked Meals',
      donorName: 'Northgate Student Hostel',
      donorType: 'Hostel',
      collectorName: 'City Harvest Rescue Network',
      collectorType: 'NGO',
      quantityDelivered: 80,
      unit: 'portions',
      weightKg: 34.0,
      mealsServed: 80,
      outcome: 'Completed',
      completedAt: hoursAgo(14),
      notes: 'Temperature verified at 64°C upon handover; distributed to evening shelter meal.',
    },
    {
      id: 'hist-302',
      listingId: 'lot-094',
      requestId: 'req-194',
      foodTitle: 'Multigrain Loaves, Baguettes & Brioche',
      category: 'Bakery & Bread',
      donorName: 'Hearthstone Sourdough Bakery',
      donorType: 'Bakery',
      collectorName: 'St. Jude Community Shelter',
      collectorType: 'Shelter',
      quantityDelivered: 24,
      unit: 'kg',
      weightKg: 24.0,
      mealsServed: 62,
      outcome: 'Completed',
      completedAt: hoursAgo(26),
      notes: 'Collected before morning breakfast service; zero waste remaining.',
    },
    {
      id: 'hist-303',
      listingId: 'lot-093',
      requestId: 'req-193',
      foodTitle: 'Roasted Squash Soup & Focaccia Trays',
      category: 'Cooked Meals',
      donorName: 'Cedarwood Bistro & Grill',
      donorType: 'Restaurant',
      collectorName: 'Neighborhood Warm Kitchen',
      collectorType: 'Community Kitchen',
      quantityDelivered: 6,
      unit: 'trays',
      weightKg: 18.5,
      mealsServed: 48,
      outcome: 'Completed',
      completedAt: hoursAgo(38),
      notes: 'Packed in insulated foil pans and reheated for community dinner.',
    },
    {
      id: 'hist-304',
      listingId: 'lot-092',
      requestId: 'req-192',
      foodTitle: 'Hostel Breakfast Pantry: Milk Cartons & Yogurt Cups',
      category: 'Dairy & Beverages',
      donorName: 'Oakridge International Hostel',
      donorType: 'Hostel',
      collectorName: 'City Harvest Rescue Network',
      collectorType: 'NGO',
      quantityDelivered: 42,
      unit: 'boxes',
      weightKg: 21.0,
      mealsServed: 84,
      outcome: 'Partial Rescue',
      completedAt: hoursAgo(52),
      notes: 'Cold-chain maintained at 3.5°C; 42 of 48 boxes collected prior to expiry cutoff.',
    },
    {
      id: 'hist-305',
      listingId: 'lot-091',
      requestId: 'req-191',
      foodTitle: 'Fresh Apples, Potatoes & Bell Peppers Crates',
      category: 'Fresh Produce',
      donorName: 'Oakridge International Hostel',
      donorType: 'Hostel',
      collectorName: 'St. Jude Community Shelter',
      collectorType: 'Shelter',
      quantityDelivered: 35,
      unit: 'kg',
      weightKg: 35.0,
      mealsServed: 90,
      outcome: 'Completed',
      completedAt: hoursAgo(74),
      notes: 'Whole produce crates returned clean on next day route.',
    },
    {
      id: 'hist-306',
      listingId: 'lot-090',
      requestId: 'req-190',
      foodTitle: 'Prepared Pasta Salad Bowls',
      category: 'Cooked Meals',
      donorName: 'Cedarwood Bistro & Grill',
      donorType: 'Restaurant',
      collectorName: 'No Claim Before Cutoff',
      collectorType: 'System',
      quantityDelivered: 0,
      unit: 'portions',
      weightKg: 0,
      mealsServed: 0,
      outcome: 'Expired',
      completedAt: hoursAgo(96),
      notes: 'Safe-by window elapsed prior to pickup confirmation; composted locally.',
    },
  ];

  return { listings, requests, history, partners };
}

function loadLocalStore(): LocalStoreData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalStoreData;
    }
  } catch {
    // ignore storage read failures
  }
  const seeded = createStaticSeed();
  saveLocalStore(seeded);
  return seeded;
}

function saveLocalStore(store: LocalStoreData): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage write failures
  }
}

function reconcileLocalExpiries(store: LocalStoreData): boolean {
  const now = Date.now();
  let changed = false;

  for (const listing of store.listings) {
    if (
      (listing.status === 'Available' || listing.status === 'Partially Claimed' || listing.status === 'Reserved') &&
      new Date(listing.expiresAt).getTime() <= now
    ) {
      listing.status = 'Expired';
      changed = true;
      for (const req of store.requests) {
        if (req.listingId === listing.id && (req.status === 'Pending' || req.status === 'Approved')) {
          req.status = 'Cancelled';
          req.updatedAt = new Date().toISOString();
        }
      }
      const alreadyLogged = store.history.some((h) => h.listingId === listing.id && h.outcome === 'Expired');
      if (!alreadyLogged) {
        store.history.unshift({
          id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          listingId: listing.id,
          requestId: 'system-expiry',
          foodTitle: listing.title,
          category: listing.category,
          donorName: listing.donorName,
          donorType: listing.donorType,
          collectorName: 'Safe-by Window Elapsed',
          collectorType: 'System',
          quantityDelivered: 0,
          unit: listing.unit,
          weightKg: 0,
          mealsServed: 0,
          outcome: 'Expired',
          completedAt: new Date().toISOString(),
          notes: 'Surplus batch reached safe-by expiry timestamp without completed collection.',
        });
      }
    }
  }
  return changed;
}

function computeLocalMetrics(store: LocalStoreData): NetworkMetrics {
  const completedHistory = store.history.filter(
    (h) => h.outcome === 'Completed' || h.outcome === 'Partial Rescue'
  );
  const totalMealsRescued = 380 + completedHistory.reduce((sum, item) => sum + item.mealsServed, 0);
  const totalKgDiverted = Number(
    (165 + completedHistory.reduce((sum, item) => sum + item.weightKg, 0)).toFixed(1)
  );
  const activeListingsCount = store.listings.filter(
    (l) => l.status === 'Available' || l.status === 'Partially Claimed' || l.status === 'Reserved'
  ).length;
  const pendingRequestsCount = store.requests.filter(
    (r) => r.status === 'Pending' || r.status === 'Approved'
  ).length;

  return {
    totalMealsRescued,
    totalKgDiverted,
    activeListingsCount,
    pendingRequestsCount,
    activePartnerCount: store.partners.length,
  };
}

function buildLocalStateResponse(store: LocalStoreData): NetworkState {
  return {
    listings: store.listings,
    requests: store.requests,
    history: store.history,
    partners: store.partners,
    metrics: computeLocalMetrics(store),
  };
}

async function tryApiFetch<T>(url: string, init?: RequestInit): Promise<{ ok: true; data: T } | { ok: false; errorMsg?: string; networkUnavailable?: boolean }> {
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, networkUnavailable: true };
    }
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, errorMsg: data?.error || 'Request failed.' };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, networkUnavailable: true };
  }
}

export async function fetchNetworkState(): Promise<NetworkState> {
  const api = await tryApiFetch<NetworkState>('api/state');
  if (api.ok) return api.data;
  if (!api.networkUnavailable && api.errorMsg) {
    throw new Error(api.errorMsg);
  }

  const store = loadLocalStore();
  if (reconcileLocalExpiries(store)) {
    saveLocalStore(store);
  }
  return buildLocalStateResponse(store);
}

export async function createFoodListing(payload: {
  title: string;
  category: FoodCategory;
  donorId: string;
  donorName: string;
  donorType: DonorType;
  neighborhood: string;
  pickupAddress: string;
  quantityTotal: number;
  unit: FoodUnit;
  weightKg: number;
  estimatedMeals: number;
  storageType: StorageType;
  dietaryTags: string[];
  expiresAt: string;
  pickupWindowEnd: string;
  notes: string;
}): Promise<NetworkState> {
  const api = await tryApiFetch<NetworkState>('api/listings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (api.ok) return api.data;
  if (!api.networkUnavailable && api.errorMsg) {
    throw new Error(api.errorMsg);
  }

  const store = loadLocalStore();
  const newListing: FoodListing = {
    id: `lot-${Date.now()}`,
    title: payload.title.slice(0, 120),
    category: payload.category,
    donorId: payload.donorId || `org-custom-${Date.now()}`,
    donorName: payload.donorName.slice(0, 80),
    donorType: payload.donorType,
    neighborhood: payload.neighborhood.slice(0, 60),
    pickupAddress: payload.pickupAddress.slice(0, 140),
    quantityTotal: payload.quantityTotal,
    quantityRemaining: payload.quantityTotal,
    unit: payload.unit,
    weightKg: payload.weightKg,
    estimatedMeals: payload.estimatedMeals,
    storageType: payload.storageType,
    dietaryTags: payload.dietaryTags.slice(0, 5),
    preparedAt: new Date().toISOString(),
    expiresAt: payload.expiresAt,
    pickupWindowEnd: payload.pickupWindowEnd,
    notes: payload.notes.slice(0, 320),
    imageUrl: getCategoryImage(payload.category, payload.donorType),
    status: 'Available',
    createdAt: new Date().toISOString(),
  };

  store.listings.unshift(newListing);
  saveLocalStore(store);
  return buildLocalStateResponse(store);
}

export async function createPickupRequest(payload: {
  listingId: string;
  collectorId: string;
  collectorName: string;
  collectorType: CollectorType;
  contactPerson: string;
  contactPhone: string;
  requestedQuantity: number;
  scheduledPickupTime: string;
  vehicleNotes: string;
}): Promise<NetworkState> {
  const api = await tryApiFetch<NetworkState>('api/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (api.ok) return api.data;
  if (!api.networkUnavailable && api.errorMsg) {
    throw new Error(api.errorMsg);
  }

  const store = loadLocalStore();
  reconcileLocalExpiries(store);
  const listing = store.listings.find((l) => l.id === payload.listingId);
  if (!listing) throw new Error('Food listing not found.');
  if (listing.status === 'Expired' || listing.status === 'Completed' || listing.quantityRemaining <= 0) {
    throw new Error('This surplus food batch is no longer available for pickup.');
  }
  if (payload.requestedQuantity <= 0 || payload.requestedQuantity > listing.quantityRemaining) {
    throw new Error(`Requested quantity must be between 1 and ${listing.quantityRemaining} ${listing.unit}.`);
  }

  const ratio = payload.requestedQuantity / listing.quantityTotal;
  const nowIso = new Date().toISOString();
  const newRequest: PickupRequest = {
    id: `req-${Date.now()}`,
    listingId: listing.id,
    listingTitle: listing.title,
    donorId: listing.donorId,
    donorName: listing.donorName,
    donorAddress: listing.pickupAddress,
    collectorId: payload.collectorId || `org-col-${Date.now()}`,
    collectorName: payload.collectorName,
    collectorType: payload.collectorType,
    contactPerson: payload.contactPerson,
    contactPhone: payload.contactPhone,
    requestedQuantity: payload.requestedQuantity,
    unit: listing.unit,
    estimatedWeightKg: Number((listing.weightKg * ratio).toFixed(1)),
    estimatedMeals: Math.max(1, Math.round(listing.estimatedMeals * ratio)),
    scheduledPickupTime: payload.scheduledPickupTime,
    vehicleNotes: payload.vehicleNotes,
    status: 'Pending',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.requests.unshift(newRequest);
  saveLocalStore(store);
  return buildLocalStateResponse(store);
}

export async function updatePickupRequestStatus(
  requestId: string,
  status: RequestStatus
): Promise<NetworkState> {
  const api = await tryApiFetch<NetworkState>(`api/requests/${encodeURIComponent(requestId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (api.ok) return api.data;
  if (!api.networkUnavailable && api.errorMsg) {
    throw new Error(api.errorMsg);
  }

  const store = loadLocalStore();
  const requestItem = store.requests.find((r) => r.id === requestId);
  if (!requestItem) throw new Error('Pickup request not found.');

  const listing = store.listings.find((l) => l.id === requestItem.listingId);
  const prevStatus = requestItem.status;

  if (status === 'Approved') {
    if (!listing || listing.quantityRemaining < requestItem.requestedQuantity) {
      throw new Error('Insufficient remaining quantity on this food batch to approve request.');
    }
    listing.quantityRemaining = Number((listing.quantityRemaining - requestItem.requestedQuantity).toFixed(1));
    listing.status = listing.quantityRemaining <= 0 ? 'Reserved' : 'Partially Claimed';
    requestItem.status = 'Approved';
    requestItem.updatedAt = new Date().toISOString();
  } else if (status === 'Declined' || status === 'Cancelled') {
    if (prevStatus === 'Approved' && listing) {
      listing.quantityRemaining = Number(
        Math.min(listing.quantityTotal, listing.quantityRemaining + requestItem.requestedQuantity).toFixed(1)
      );
      if (listing.status !== 'Expired') {
        listing.status =
          listing.quantityRemaining >= listing.quantityTotal ? 'Available' : 'Partially Claimed';
      }
    }
    requestItem.status = status;
    requestItem.updatedAt = new Date().toISOString();
  } else if (status === 'Completed') {
    if (prevStatus === 'Pending' && listing) {
      if (listing.quantityRemaining < requestItem.requestedQuantity) {
        throw new Error('Insufficient remaining quantity to complete directly.');
      }
      listing.quantityRemaining = Number((listing.quantityRemaining - requestItem.requestedQuantity).toFixed(1));
    }
    requestItem.status = 'Completed';
    requestItem.updatedAt = new Date().toISOString();

    if (listing) {
      const hasOtherOpenApproved = store.requests.some(
        (r) => r.id !== requestItem.id && r.listingId === listing.id && r.status === 'Approved'
      );
      if (listing.quantityRemaining <= 0 && !hasOtherOpenApproved) {
        listing.status = 'Completed';
      } else if (listing.quantityRemaining <= 0) {
        listing.status = 'Reserved';
      } else {
        listing.status = 'Partially Claimed';
      }
    }

    const donorOrg = store.partners.find((p) => p.id === requestItem.donorId);
    if (donorOrg) {
      donorOrg.totalKgHandled = Number((donorOrg.totalKgHandled + requestItem.estimatedWeightKg).toFixed(1));
      donorOrg.totalMealsHandled += requestItem.estimatedMeals;
    }
    const collectorOrg = store.partners.find((p) => p.id === requestItem.collectorId);
    if (collectorOrg) {
      collectorOrg.totalKgHandled = Number((collectorOrg.totalKgHandled + requestItem.estimatedWeightKg).toFixed(1));
      collectorOrg.totalMealsHandled += requestItem.estimatedMeals;
    }

    const isPartial = listing ? requestItem.requestedQuantity < listing.quantityTotal : false;
    store.history.unshift({
      id: `hist-${Date.now()}`,
      listingId: requestItem.listingId,
      requestId: requestItem.id,
      foodTitle: requestItem.listingTitle,
      category: listing?.category ?? 'Cooked Meals',
      donorName: requestItem.donorName,
      donorType: listing?.donorType ?? 'Restaurant',
      collectorName: requestItem.collectorName,
      collectorType: requestItem.collectorType,
      quantityDelivered: requestItem.requestedQuantity,
      unit: requestItem.unit,
      weightKg: requestItem.estimatedWeightKg,
      mealsServed: requestItem.estimatedMeals,
      outcome: isPartial ? 'Partial Rescue' : 'Completed',
      completedAt: new Date().toISOString(),
      notes: requestItem.vehicleNotes || 'Handover verified and logged by partner.',
    });
  }

  saveLocalStore(store);
  return buildLocalStateResponse(store);
}

export async function registerPartnerOrganization(payload: {
  name: string;
  role: PartnerRole;
  orgType: DonorType | CollectorType;
  neighborhood: string;
  address: string;
  contactName: string;
  contactPhone: string;
}): Promise<NetworkState> {
  const api = await tryApiFetch<NetworkState>('api/partners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (api.ok) return api.data;
  if (!api.networkUnavailable && api.errorMsg) {
    throw new Error(api.errorMsg);
  }

  const store = loadLocalStore();
  store.partners.unshift({
    id: `org-${payload.role.toLowerCase()}-${Date.now()}`,
    name: payload.name.slice(0, 80),
    role: payload.role,
    orgType: payload.orgType,
    neighborhood: payload.neighborhood.slice(0, 60),
    address: payload.address.slice(0, 140),
    contactName: payload.contactName.slice(0, 60),
    contactPhone: payload.contactPhone.slice(0, 30),
    verified: true,
    totalKgHandled: 0,
    totalMealsHandled: 0,
    joinedAt: new Date().toISOString(),
  });
  saveLocalStore(store);
  return buildLocalStateResponse(store);
}
