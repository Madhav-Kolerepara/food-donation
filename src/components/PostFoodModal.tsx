import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type {
  DonorType,
  FoodCategory,
  FoodUnit,
  PartnerOrganization,
  StorageType,
} from '../types.ts';
import { toDateTimeLocalInput } from '../utils/format.ts';

interface PostFoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  donorPartners: PartnerOrganization[];
  defaultDonorId?: string;
  onSubmit: (payload: {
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
  }) => Promise<void>;
}

const CATEGORIES: FoodCategory[] = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Packaged & Dry',
  'Dairy & Beverages',
];

const DONOR_TYPES: DonorType[] = ['Restaurant', 'Hostel', 'Cafeteria', 'Bakery'];
const UNITS: FoodUnit[] = ['portions', 'kg', 'trays', 'boxes'];
const STORAGE_TYPES: StorageType[] = ['Hot-Hold (>60°C)', 'Chilled (0–4°C)', 'Ambient'];
const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Halal', 'Dairy-Free', 'Gluten-Free', 'Nut-Free'];

export function PostFoodModal({
  isOpen,
  onClose,
  donorPartners,
  defaultDonorId,
  onSubmit,
}: PostFoodModalProps) {
  const initialDonor =
    donorPartners.find((p) => p.id === defaultDonorId) ?? donorPartners[0];

  const [useCustomDonor, setUseCustomDonor] = useState(donorPartners.length === 0);
  const [selectedDonorId, setSelectedDonorId] = useState(initialDonor?.id ?? '');
  const [customDonorName, setCustomDonorName] = useState('');
  const [customDonorType, setCustomDonorType] = useState<DonorType>('Restaurant');
  const [neighborhood, setNeighborhood] = useState(initialDonor?.neighborhood ?? 'Midtown');
  const [pickupAddress, setPickupAddress] = useState(initialDonor?.address ?? '');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Meals');
  const [quantityTotal, setQuantityTotal] = useState('25');
  const [unit, setUnit] = useState<FoodUnit>('portions');
  const [weightKg, setWeightKg] = useState('10');
  const [estimatedMeals, setEstimatedMeals] = useState('25');
  const [storageType, setStorageType] = useState<StorageType>('Hot-Hold (>60°C)');
  const [dietaryTags, setDietaryTags] = useState<string[]>(['Vegetarian']);

  const [expiresAt, setExpiresAt] = useState(() =>
    toDateTimeLocalInput(new Date(Date.now() + 4 * 3_600_000))
  );
  const [pickupWindowEnd, setPickupWindowEnd] = useState(() =>
    toDateTimeLocalInput(new Date(Date.now() + 3 * 3_600_000))
  );
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectDonor = (donorId: string) => {
    setSelectedDonorId(donorId);
    const match = donorPartners.find((d) => d.id === donorId);
    if (match) {
      setNeighborhood(match.neighborhood);
      setPickupAddress(match.address);
    }
  };

  const toggleDietaryTag = (tag: string) => {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const activeDonor = donorPartners.find((d) => d.id === selectedDonorId);
    const donorName = useCustomDonor ? customDonorName.trim() : activeDonor?.name ?? '';
    const donorType: DonorType = useCustomDonor
      ? customDonorType
      : (activeDonor?.orgType as DonorType) ?? 'Restaurant';

    const qty = Number(quantityTotal);
    const weight = Number(weightKg);
    const meals = Number(estimatedMeals);

    if (!title.trim()) {
      setError('Please enter a descriptive food title.');
      return;
    }
    if (!donorName) {
      setError('Please select or enter a donor restaurant or hostel.');
      return;
    }
    if (!pickupAddress.trim()) {
      setError('Please enter the pickup address.');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    const expDate = new Date(expiresAt);
    if (Number.isNaN(expDate.getTime()) || expDate.getTime() <= Date.now()) {
      setError('Safe-by expiry date & time must be in the future.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        donorId: useCustomDonor ? `org-custom-${Date.now()}` : activeDonor?.id ?? '',
        donorName,
        donorType,
        neighborhood: neighborhood.trim() || 'City Center',
        pickupAddress: pickupAddress.trim(),
        quantityTotal: qty,
        unit,
        weightKg: Number.isFinite(weight) && weight > 0 ? weight : Number((qty * 0.4).toFixed(1)),
        estimatedMeals: Number.isFinite(meals) && meals > 0 ? Math.round(meals) : Math.round(qty),
        storageType,
        dietaryTags,
        expiresAt: expDate.toISOString(),
        pickupWindowEnd: new Date(pickupWindowEnd || expiresAt).toISOString(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish food listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-food-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="post-food-modal-title" className="text-lg font-display font-bold text-slate-900">
              Post Available Surplus Food
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Provide accurate portion counts, weight, and safe-by expiry windows for collection partners.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Donor Source */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-900">Donor Establishment</label>
              {donorPartners.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseCustomDonor((v) => !v)}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                >
                  {useCustomDonor ? 'Select registered partner' : 'Enter another restaurant / hostel'}
                </button>
              )}
            </div>

            {!useCustomDonor && donorPartners.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="donor-select" className="block text-xs text-slate-600 mb-1">
                    Partner Restaurant or Hostel
                  </label>
                  <select
                    id="donor-select"
                    value={selectedDonorId}
                    onChange={(e) => handleSelectDonor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  >
                    {donorPartners.map((partner) => (
                      <option key={partner.id} value={partner.id}>
                        {partner.name} ({partner.orgType})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pickup-address-input" className="block text-xs text-slate-600 mb-1">
                    Pickup Loading Bay / Address
                  </label>
                  <input
                    id="pickup-address-input"
                    type="text"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Street address & entrance"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="custom-donor-name" className="block text-xs text-slate-600 mb-1">
                    Restaurant or Hostel Name
                  </label>
                  <input
                    id="custom-donor-name"
                    type="text"
                    required
                    value={customDonorName}
                    onChange={(e) => setCustomDonorName(e.target.value)}
                    placeholder="e.g., Maplewood Student Hostel"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label htmlFor="custom-donor-type" className="block text-xs text-slate-600 mb-1">
                    Facility Type
                  </label>
                  <select
                    id="custom-donor-type"
                    value={customDonorType}
                    onChange={(e) => setCustomDonorType(e.target.value as DonorType)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  >
                    {DONOR_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="custom-address" className="block text-xs text-slate-600 mb-1">
                    Pickup Address
                  </label>
                  <input
                    id="custom-address"
                    type="text"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Street address & loading gate"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label htmlFor="custom-neighborhood" className="block text-xs text-slate-600 mb-1">
                    Neighborhood
                  </label>
                  <input
                    id="custom-neighborhood"
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="District"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
              </div>
            )}
          </div>

          <hr className="border-slate-200" />

          {/* Food Description */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="food-title" className="block text-sm font-medium text-slate-900 mb-1">
                Available Food Description
              </label>
              <input
                id="food-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Vegetarian Dal, Rice & Roasted Vegetables"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="food-category" className="block text-sm font-medium text-slate-900 mb-1">
                Category
              </label>
              <select
                id="food-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantity Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="quantity-total" className="block text-xs font-medium text-slate-700 mb-1">
                Quantity
              </label>
              <input
                id="quantity-total"
                type="number"
                min="1"
                step="0.5"
                required
                value={quantityTotal}
                onChange={(e) => setQuantityTotal(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="quantity-unit" className="block text-xs font-medium text-slate-700 mb-1">
                Unit
              </label>
              <select
                id="quantity-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as FoodUnit)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="weight-kg" className="block text-xs font-medium text-slate-700 mb-1">
                Total Weight (kg)
              </label>
              <input
                id="weight-kg"
                type="number"
                min="0.5"
                step="0.5"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="estimated-meals" className="block text-xs font-medium text-slate-700 mb-1">
                Est. Meals
              </label>
              <input
                id="estimated-meals"
                type="number"
                min="1"
                required
                value={estimatedMeals}
                onChange={(e) => setEstimatedMeals(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          {/* Expiry & Storage Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="expires-at" className="block text-xs font-medium text-slate-700 mb-1">
                Safe-by Expiry Time
              </label>
              <input
                id="expires-at"
                type="datetime-local"
                required
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="pickup-window-end" className="block text-xs font-medium text-slate-700 mb-1">
                Pickup Cutoff Time
              </label>
              <input
                id="pickup-window-end"
                type="datetime-local"
                required
                value={pickupWindowEnd}
                onChange={(e) => setPickupWindowEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="storage-type" className="block text-xs font-medium text-slate-700 mb-1">
                Storage Condition
              </label>
              <select
                id="storage-type"
                value={storageType}
                onChange={(e) => setStorageType(e.target.value as StorageType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                {STORAGE_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dietary Flags (Interactive toggle buttons) */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Dietary & Allergen Attributes
            </span>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((tag) => {
                const active = dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleDietaryTag(tag)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Packaging & Handling Notes */}
          <div>
            <label htmlFor="handling-notes" className="block text-xs font-medium text-slate-700 mb-1">
              Packaging & Handover Instructions
            </label>
            <textarea
              id="handling-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Packed in sealed gastronorm pans; bring insulated crates."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {submitting ? 'Publishing...' : 'Publish Surplus Batch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
