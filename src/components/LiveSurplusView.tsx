import { useEffect, useMemo, useState } from 'react';
import { Search, Clock, AlertTriangle, CheckCircle2, ArrowUpRight } from 'lucide-react';
import type { DonorType, FoodCategory, FoodListing, PickupRequest } from '../types.ts';
import { formatShortDateTime, getExpiryMeta } from '../utils/format.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface LiveSurplusViewProps {
  listings: FoodListing[];
  requests: PickupRequest[];
  onRequestPickup: (listing: FoodListing) => void;
  onPostFood: () => void;
  onSwitchToRequests: () => void;
}

const CATEGORY_FILTERS: Array<'All' | FoodCategory> = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Packaged & Dry',
  'Dairy & Beverages',
];

const DONOR_FILTERS: Array<'All' | DonorType> = ['All', 'Restaurant', 'Hostel', 'Bakery', 'Cafeteria'];

export function LiveSurplusView({
  listings,
  requests,
  onRequestPickup,
  onPostFood,
  onSwitchToRequests,
}: LiveSurplusViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FoodCategory>('All');
  const [selectedDonorType, setSelectedDonorType] = useState<'All' | DonorType>('All');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const activeListings = useMemo(() => {
    return listings.filter((item) => {
      if (item.status === 'Completed' || item.status === 'Expired') return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedDonorType !== 'All' && item.donorType !== selectedDonorType) return false;

      if (urgentOnly) {
        const exp = getExpiryMeta(item.preparedAt, item.expiresAt, nowMs);
        if (exp.hoursLeft > 4) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${item.title} ${item.donorName} ${item.neighborhood} ${item.category} ${item.dietaryTags.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [listings, selectedCategory, selectedDonorType, urgentOnly, searchQuery, nowMs]);

  const pendingCountsByListing = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of requests) {
      if (r.status === 'Pending' || r.status === 'Approved') {
        map.set(r.listingId, (map.get(r.listingId) ?? 0) + 1);
      }
    }
    return map;
  }, [requests]);

  return (
    <section aria-labelledby="live-surplus-heading" className="space-y-6">
      {/* Toolbar & Filters */}
      <div className="flex flex-col gap-4 pb-5 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 id="live-surplus-heading" className="text-2xl font-display font-bold tracking-tight text-slate-900">
              Available Surplus Food Batches
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Verified portions from partner restaurants and hostels with real-time quantity and safe-by expiry windows.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food, hostel, district..."
                aria-label="Search available surplus food"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>

            <select
              aria-label="Filter by donor facility type"
              value={selectedDonorType}
              onChange={(e) => setSelectedDonorType(e.target.value as 'All' | DonorType)}
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            >
              {DONOR_FILTERS.map((dt) => (
                <option key={dt} value={dt}>
                  {dt === 'All' ? 'All Donor Types' : `${dt}s`}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setUrgentOnly((v) => !v)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                urgentOnly
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Expires &lt; 4 hrs
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {activeListings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
          <h3 className="text-lg font-display font-semibold text-slate-900">
            No surplus batches match your current filters
          </h3>
          <p className="text-sm text-slate-600 mt-1.5 mb-5">
            Reset your search filters or post a new surplus batch from a restaurant or hostel kitchen.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedDonorType('All');
                setUrgentOnly(false);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={onPostFood}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              Post Surplus Food
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeListings.map((listing) => {
            const expiry = getExpiryMeta(listing.preparedAt, listing.expiresAt, nowMs);
            const activeReqCount = pendingCountsByListing.get(listing.id) ?? 0;
            const isReserved = listing.quantityRemaining <= 0 || listing.status === 'Reserved';

            const urgencyTextClass =
              expiry.urgency === 'critical'
                ? 'text-red-700'
                : expiry.urgency === 'warning'
                  ? 'text-amber-700'
                  : 'text-emerald-800';

            const urgencyBarClass =
              expiry.urgency === 'critical'
                ? 'bg-red-600'
                : expiry.urgency === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-emerald-700';

            const urgencyLabel =
              expiry.urgency === 'critical'
                ? 'Urgent Collection'
                : expiry.urgency === 'warning'
                  ? 'Expiring Today'
                  : 'Fresh Window';

            return (
              <article
                key={listing.id}
                className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden transition-colors hover:border-slate-300"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  <ResilientImage
                    src={listing.imageUrl}
                    alt={`${listing.title} from ${listing.donorName}`}
                    fallbackTitle={listing.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 flex flex-col p-5">
                  {/* Quiet 1-line unboxed metadata kicker */}
                  <div className="text-xs text-slate-500 truncate">
                    <span>{listing.donorType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{listing.neighborhood}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{listing.storageType}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-display font-semibold text-slate-900 mt-1.5 line-clamp-2 leading-snug">
                    {listing.title}
                  </h3>

                  {/* Dietary / notes unboxed text */}
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {listing.notes || `${listing.category} prepared for local community distribution.`}
                  </p>
                  {listing.dietaryTags.length > 0 && (
                    <div className="text-xs text-slate-500 mt-2 truncate">
                      {listing.dietaryTags.join(' · ')}
                    </div>
                  )}

                  {/* Quantity & Expiry Structured Strip (separated by hairline border, no nested box) */}
                  <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500">Remaining Quantity</div>
                      <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                        {listing.quantityRemaining} / {listing.quantityTotal} {listing.unit}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                        {listing.weightKg} kg · ~{listing.estimatedMeals} meals
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        {expiry.urgency === 'critical' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        ) : expiry.urgency === 'warning' ? (
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        )}
                        <span>{urgencyLabel}</span>
                      </div>
                      <div className={`text-sm font-mono font-semibold tabular-nums mt-0.5 ${urgencyTextClass}`}>
                        {expiry.label}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        Safe until {formatShortDateTime(listing.expiresAt)}
                      </div>
                    </div>
                  </div>

                  {/* Expiry progress bar */}
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-3" aria-hidden="true">
                    <div
                      className={`h-full rounded-full ${urgencyBarClass}`}
                      style={{ width: `${expiry.percentRemaining}%` }}
                    />
                  </div>

                  {/* Footer Row */}
                  <div className="mt-auto pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-900 truncate">
                        {listing.donorName}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {listing.pickupAddress}
                      </div>
                    </div>

                    {isReserved ? (
                      <button
                        type="button"
                        onClick={onSwitchToRequests}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Reserved</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequestPickup(listing)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
                      >
                        Request Pickup
                      </button>
                    )}
                  </div>

                  {activeReqCount > 0 && (
                    <button
                      type="button"
                      onClick={onSwitchToRequests}
                      className="mt-2.5 text-left text-xs font-medium text-emerald-800 hover:text-emerald-900 underline underline-offset-2"
                    >
                      {activeReqCount} active pickup {activeReqCount === 1 ? 'request' : 'requests'} in queue
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
