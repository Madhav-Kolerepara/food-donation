import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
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
} from './src/types.ts';
import { getCategoryImage } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const DB_PATH = path.resolve(DATA_DIR, 'tablebridge.json');

interface StoreData {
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

function createInitialSeed(): StoreData {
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

function loadStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw) as StoreData;
  } catch {
    const seeded = createInitialSeed();
    fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
    return seeded;
  }
}

function saveStore(store: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function reconcileExpiries(store: StoreData): boolean {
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

function computeMetrics(store: StoreData): NetworkMetrics {
  const completedHistory = store.history.filter(
    (h) => h.outcome === 'Completed' || h.outcome === 'Partial Rescue'
  );
  const baseMealsFromPartners = 380; // Verified historical archive prior to ledger window
  const baseKgFromPartners = 165;

  const totalMealsRescued =
    baseMealsFromPartners + completedHistory.reduce((sum, item) => sum + item.mealsServed, 0);
  const totalKgDiverted = Number(
    (baseKgFromPartners + completedHistory.reduce((sum, item) => sum + item.weightKg, 0)).toFixed(1)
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

function buildStateResponse(store: StoreData): NetworkState {
  return {
    listings: store.listings,
    requests: store.requests,
    history: store.history,
    partners: store.partners,
    metrics: computeMetrics(store),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/state', (_req, res) => {
    const store = loadStore();
    if (reconcileExpiries(store)) {
      saveStore(store);
    }
    res.json(buildStateResponse(store));
  });

  app.post('/api/listings', (req, res) => {
    const body = req.body as {
      title?: string;
      category?: FoodCategory;
      donorId?: string;
      donorName?: string;
      donorType?: DonorType;
      neighborhood?: string;
      pickupAddress?: string;
      quantityTotal?: number;
      unit?: FoodUnit;
      weightKg?: number;
      estimatedMeals?: number;
      storageType?: StorageType;
      dietaryTags?: string[];
      expiresAt?: string;
      pickupWindowEnd?: string;
      notes?: string;
    };

    const title = String(body.title ?? '').trim();
    const donorName = String(body.donorName ?? '').trim();
    const pickupAddress = String(body.pickupAddress ?? '').trim();
    const quantityTotal = Number(body.quantityTotal);
    const weightKg = Number(body.weightKg);
    const estimatedMeals = Number(body.estimatedMeals);

    if (!title || !donorName || !pickupAddress || !Number.isFinite(quantityTotal) || quantityTotal <= 0) {
      res.status(400).json({ error: 'Please provide food title, donor details, pickup address, and valid quantity.' });
      return;
    }

    const expiresAtDate = new Date(String(body.expiresAt ?? ''));
    if (Number.isNaN(expiresAtDate.getTime()) || expiresAtDate.getTime() <= Date.now()) {
      res.status(400).json({ error: 'Expiry date and time must be in the future.' });
      return;
    }

    const pickupWindowDate = body.pickupWindowEnd ? new Date(body.pickupWindowEnd) : expiresAtDate;
    const store = loadStore();
    const category: FoodCategory = body.category ?? 'Cooked Meals';
    const donorType: DonorType = body.donorType ?? 'Restaurant';

    const newListing: FoodListing = {
      id: `lot-${Date.now()}`,
      title: title.slice(0, 120),
      category,
      donorId: body.donorId || `org-custom-${Date.now()}`,
      donorName: donorName.slice(0, 80),
      donorType,
      neighborhood: String(body.neighborhood || 'City Center').slice(0, 60),
      pickupAddress: pickupAddress.slice(0, 140),
      quantityTotal,
      quantityRemaining: quantityTotal,
      unit: body.unit ?? 'portions',
      weightKg: Number.isFinite(weightKg) && weightKg > 0 ? Number(weightKg.toFixed(1)) : Number((quantityTotal * 0.4).toFixed(1)),
      estimatedMeals: Number.isFinite(estimatedMeals) && estimatedMeals > 0 ? Math.round(estimatedMeals) : Math.round(quantityTotal),
      storageType: body.storageType ?? 'Hot-Hold (>60°C)',
      dietaryTags: Array.isArray(body.dietaryTags) ? body.dietaryTags.slice(0, 5) : [],
      preparedAt: new Date().toISOString(),
      expiresAt: expiresAtDate.toISOString(),
      pickupWindowEnd: Number.isNaN(pickupWindowDate.getTime()) ? expiresAtDate.toISOString() : pickupWindowDate.toISOString(),
      notes: String(body.notes ?? '').slice(0, 320),
      imageUrl: getCategoryImage(category, donorType),
      status: 'Available',
      createdAt: new Date().toISOString(),
    };

    store.listings.unshift(newListing);
    saveStore(store);
    res.status(201).json(buildStateResponse(store));
  });

  app.post('/api/requests', (req, res) => {
    const body = req.body as {
      listingId?: string;
      collectorId?: string;
      collectorName?: string;
      collectorType?: CollectorType;
      contactPerson?: string;
      contactPhone?: string;
      requestedQuantity?: number;
      scheduledPickupTime?: string;
      vehicleNotes?: string;
    };

    const store = loadStore();
    reconcileExpiries(store);

    const listing = store.listings.find((l) => l.id === body.listingId);
    if (!listing) {
      res.status(404).json({ error: 'Food listing not found.' });
      return;
    }
    if (listing.status === 'Expired' || listing.status === 'Completed' || listing.quantityRemaining <= 0) {
      res.status(400).json({ error: 'This surplus food batch is no longer available for pickup.' });
      return;
    }

    const requestedQty = Number(body.requestedQuantity);
    if (!Number.isFinite(requestedQty) || requestedQty <= 0 || requestedQty > listing.quantityRemaining) {
      res.status(400).json({
        error: `Requested quantity must be between 1 and ${listing.quantityRemaining} ${listing.unit}.`,
      });
      return;
    }

    const collectorName = String(body.collectorName ?? '').trim();
    const contactPerson = String(body.contactPerson ?? '').trim();
    if (!collectorName || !contactPerson) {
      res.status(400).json({ error: 'Collector organization name and contact person are required.' });
      return;
    }

    const ratio = requestedQty / listing.quantityTotal;
    const nowIso = new Date().toISOString();

    const newRequest: PickupRequest = {
      id: `req-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      donorId: listing.donorId,
      donorName: listing.donorName,
      donorAddress: listing.pickupAddress,
      collectorId: body.collectorId || `org-col-${Date.now()}`,
      collectorName: collectorName.slice(0, 80),
      collectorType: body.collectorType ?? 'NGO',
      contactPerson: contactPerson.slice(0, 60),
      contactPhone: String(body.contactPhone ?? '').slice(0, 30),
      requestedQuantity: requestedQty,
      unit: listing.unit,
      estimatedWeightKg: Number((listing.weightKg * ratio).toFixed(1)),
      estimatedMeals: Math.max(1, Math.round(listing.estimatedMeals * ratio)),
      scheduledPickupTime: body.scheduledPickupTime
        ? new Date(body.scheduledPickupTime).toISOString()
        : hoursFromNow(1),
      vehicleNotes: String(body.vehicleNotes ?? '').slice(0, 200),
      status: 'Pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.requests.unshift(newRequest);
    saveStore(store);
    res.status(201).json(buildStateResponse(store));
  });

  app.patch('/api/requests/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status?: RequestStatus };
    const store = loadStore();

    const requestItem = store.requests.find((r) => r.id === id);
    if (!requestItem) {
      res.status(404).json({ error: 'Pickup request not found.' });
      return;
    }

    const listing = store.listings.find((l) => l.id === requestItem.listingId);
    const prevStatus = requestItem.status;

    if (!status || !['Approved', 'Completed', 'Declined', 'Cancelled'].includes(status)) {
      res.status(400).json({ error: 'Invalid status transition.' });
      return;
    }

    if (prevStatus === 'Completed' || prevStatus === 'Declined' || prevStatus === 'Cancelled') {
      res.status(400).json({ error: 'This pickup request is already finalized.' });
      return;
    }

    if (status === 'Approved') {
      if (!listing || listing.quantityRemaining < requestItem.requestedQuantity) {
        res.status(400).json({
          error: 'Insufficient remaining quantity on this food batch to approve request.',
        });
        return;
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
          res.status(400).json({ error: 'Insufficient remaining quantity to complete directly.' });
          return;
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
      const historyRecord: DonationHistoryRecord = {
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
      };
      store.history.unshift(historyRecord);
    }

    saveStore(store);
    res.json(buildStateResponse(store));
  });

  app.post('/api/partners', (req, res) => {
    const body = req.body as {
      name?: string;
      role?: PartnerRole;
      orgType?: DonorType | CollectorType;
      neighborhood?: string;
      address?: string;
      contactName?: string;
      contactPhone?: string;
    };

    const name = String(body.name ?? '').trim();
    const address = String(body.address ?? '').trim();
    const contactName = String(body.contactName ?? '').trim();
    if (!name || !address || !contactName) {
      res.status(400).json({ error: 'Organization name, address, and contact person are required.' });
      return;
    }

    const store = loadStore();
    const role: PartnerRole = body.role === 'Collector' ? 'Collector' : 'Donor';
    const newPartner: PartnerOrganization = {
      id: `org-${role.toLowerCase()}-${Date.now()}`,
      name: name.slice(0, 80),
      role,
      orgType: body.orgType ?? (role === 'Donor' ? 'Restaurant' : 'NGO'),
      neighborhood: String(body.neighborhood || 'City Center').slice(0, 60),
      address: address.slice(0, 140),
      contactName: contactName.slice(0, 60),
      contactPhone: String(body.contactPhone ?? '(555) 010-0000').slice(0, 30),
      verified: true,
      totalKgHandled: 0,
      totalMealsHandled: 0,
      joinedAt: new Date().toISOString(),
    };

    store.partners.unshift(newPartner);
    saveStore(store);
    res.status(201).json(buildStateResponse(store));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`TableBridge server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
