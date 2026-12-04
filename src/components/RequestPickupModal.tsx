import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type { CollectorType, FoodListing, PartnerOrganization } from '../types.ts';
import { formatShortDateTime, getExpiryMeta, toDateTimeLocalInput } from '../utils/format.ts';

interface RequestPickupModalProps {
  listing: FoodListing | null;
  onClose: () => void;
  collectorPartners: PartnerOrganization[];
  defaultCollectorId?: string;
  onSubmit: (payload: {
    listingId: string;
    collectorId: string;
    collectorName: string;
    collectorType: CollectorType;
    contactPerson: string;
    contactPhone: string;
    requestedQuantity: number;
    scheduledPickupTime: string;
    vehicleNotes: string;
  }) => Promise<void>;
}

const COLLECTOR_TYPES: CollectorType[] = ['NGO', 'Shelter', 'Community Kitchen', 'Food Bank'];

export function RequestPickupModal({
  listing,
  onClose,
  collectorPartners,
  defaultCollectorId,
  onSubmit,
}: RequestPickupModalProps) {
  const initialCollector =
    collectorPartners.find((p) => p.id === defaultCollectorId) ?? collectorPartners[0];

  const [useCustomOrg, setUseCustomOrg] = useState(collectorPartners.length === 0);
  const [selectedCollectorId, setSelectedCollectorId] = useState(initialCollector?.id ?? '');
  const [customCollectorName, setCustomCollectorName] = useState('');
  const [customCollectorType, setCustomCollectorType] = useState<CollectorType>('NGO');
  const [contactPerson, setContactPerson] = useState(initialCollector?.contactName ?? '');
  const [contactPhone, setContactPhone] = useState(initialCollector?.contactPhone ?? '');
  const [requestedQuantity, setRequestedQuantity] = useState('1');
  const [scheduledPickupTime, setScheduledPickupTime] = useState(() =>
    toDateTimeLocalInput(new Date(Date.now() + 45 * 60_000))
  );
  const [vehicleNotes, setVehicleNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (listing) {
      setRequestedQuantity(String(listing.quantityRemaining));
      setError(null);
    }
  }, [listing]);

  if (!listing) return null;

  const expiry = getExpiryMeta(listing.preparedAt, listing.expiresAt);

  const handleSelectCollector = (id: string) => {
    setSelectedCollectorId(id);
    const match = collectorPartners.find((c) => c.id === id);
    if (match) {
      setContactPerson(match.contactName);
      setContactPhone(match.contactPhone);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const activeCollector = collectorPartners.find((c) => c.id === selectedCollectorId);
    const collectorName = useCustomOrg ? customCollectorName.trim() : activeCollector?.name ?? '';
    const collectorType: CollectorType = useCustomOrg
      ? customCollectorType
      : (activeCollector?.orgType as CollectorType) ?? 'NGO';

    const qty = Number(requestedQuantity);
    if (!Number.isFinite(qty) || qty <= 0 || qty > listing.quantityRemaining) {
      setError(`Enter a quantity between 1 and ${listing.quantityRemaining} ${listing.unit}.`);
      return;
    }
    if (!collectorName || !contactPerson.trim()) {
      setError('Organization name and pickup coordinator contact are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        listingId: listing.id,
        collectorId: useCustomOrg ? `org-col-${Date.now()}` : activeCollector?.id ?? '',
        collectorName,
        collectorType,
        contactPerson: contactPerson.trim(),
        contactPhone: contactPhone.trim(),
        requestedQuantity: qty,
        scheduledPickupTime: new Date(scheduledPickupTime).toISOString(),
        vehicleNotes: vehicleNotes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit pickup request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-pickup-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl my-8 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="request-pickup-title" className="text-lg font-display font-bold text-slate-900">
              Request Surplus Pickup
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Coordinate collection quantity and arrival window with the donor kitchen.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Batch Summary */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-xs text-slate-500">
              <span>{listing.donorName}</span>
              <span aria-hidden="true"> · </span>
              <span>{listing.donorType}</span>
              <span aria-hidden="true"> · </span>
              <span>{listing.storageType}</span>
            </div>
            <div className="text-sm font-semibold text-slate-900">{listing.title}</div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-mono tabular-nums pt-1">
              <span>
                Available: {listing.quantityRemaining} {listing.unit}
              </span>
              <span>Safe until: {formatShortDateTime(listing.expiresAt)}</span>
              <span className="font-semibold text-amber-700">{expiry.label}</span>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Collector Org */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-900">Collection Organization</label>
              {collectorPartners.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseCustomOrg((v) => !v)}
                  className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                >
                  {useCustomOrg ? 'Choose registered organization' : 'Enter another NGO / shelter'}
                </button>
              )}
            </div>

            {!useCustomOrg && collectorPartners.length > 0 ? (
              <select
                value={selectedCollectorId}
                onChange={(e) => handleSelectCollector(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                {collectorPartners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.name} ({partner.orgType})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    value={customCollectorName}
                    onChange={(e) => setCustomCollectorName(e.target.value)}
                    placeholder="Organization name"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  />
                </div>
                <div>
                  <select
                    value={customCollectorType}
                    onChange={(e) => setCustomCollectorType(e.target.value as CollectorType)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                  >
                    {COLLECTOR_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="req-qty" className="block text-xs font-medium text-slate-700 mb-1">
                Requested Quantity ({listing.unit})
              </label>
              <div className="flex gap-2">
                <input
                  id="req-qty"
                  type="number"
                  min="1"
                  max={listing.quantityRemaining}
                  step="0.5"
                  required
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setRequestedQuantity(String(listing.quantityRemaining))}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  All ({listing.quantityRemaining})
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="req-arrival" className="block text-xs font-medium text-slate-700 mb-1">
                Scheduled Arrival Time
              </label>
              <input
                id="req-arrival"
                type="datetime-local"
                required
                value={scheduledPickupTime}
                onChange={(e) => setScheduledPickupTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="req-contact" className="block text-xs font-medium text-slate-700 mb-1">
                Volunteer / Coordinator Name
              </label>
              <input
                id="req-contact"
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="req-phone" className="block text-xs font-medium text-slate-700 mb-1">
                Contact Phone
              </label>
              <input
                id="req-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="req-vehicle" className="block text-xs font-medium text-slate-700 mb-1">
              Transport & Cold-Chain Notes
            </label>
            <input
              id="req-vehicle"
              type="text"
              value={vehicleNotes}
              onChange={(e) => setVehicleNotes(e.target.value)}
              placeholder="e.g., Insulated thermal totes in cargo van"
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
              {submitting ? 'Submitting...' : 'Submit Pickup Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
