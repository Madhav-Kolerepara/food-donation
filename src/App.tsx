import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import type {
  CollectorType,
  DonorType,
  FoodCategory,
  FoodListing,
  FoodUnit,
  NetworkState,
  PartnerRole,
  RequestStatus,
  StorageType,
} from './types.ts';
import { GENERATED_IMAGES } from './types.ts';
import {
  createFoodListing,
  createPickupRequest,
  fetchNetworkState,
  registerPartnerOrganization,
  updatePickupRequestStatus,
} from './services/networkClient.ts';
import { ResilientImage } from './components/ResilientImage.tsx';
import { LiveSurplusView } from './components/LiveSurplusView.tsx';
import { PickupRequestsView } from './components/PickupRequestsView.tsx';
import { DonationHistoryView } from './components/DonationHistoryView.tsx';
import { PartnersView } from './components/PartnersView.tsx';
import { PostFoodModal } from './components/PostFoodModal.tsx';
import { RequestPickupModal } from './components/RequestPickupModal.tsx';
import { RegisterPartnerModal } from './components/RegisterPartnerModal.tsx';

type WorkspaceTab = 'surplus' | 'requests' | 'history' | 'partners';

export default function App() {
  const [networkState, setNetworkState] = useState<NetworkState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('surplus');

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedListingForRequest, setSelectedListingForRequest] = useState<FoodListing | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchState = useCallback(async () => {
    try {
      setLoadError(null);
      const data = await fetchNetworkState();
      setNetworkState(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const donorPartners = useMemo(
    () => (networkState?.partners ?? []).filter((p) => p.role === 'Donor'),
    [networkState]
  );

  const collectorPartners = useMemo(
    () => (networkState?.partners ?? []).filter((p) => p.role === 'Collector'),
    [networkState]
  );

  const handlePostFood = async (payload: {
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
  }) => {
    const data = await createFoodListing(payload);
    setNetworkState(data);
    setActiveTab('surplus');
    showToast('success', `Published "${payload.title}" to the live surplus feed.`);
  };

  const handleSubmitPickupRequest = async (payload: {
    listingId: string;
    collectorId: string;
    collectorName: string;
    collectorType: CollectorType;
    contactPerson: string;
    contactPhone: string;
    requestedQuantity: number;
    scheduledPickupTime: string;
    vehicleNotes: string;
  }) => {
    const data = await createPickupRequest(payload);
    setNetworkState(data);
    setActiveTab('requests');
    showToast('success', `Pickup request submitted by ${payload.collectorName}.`);
  };

  const handleUpdateRequestStatus = async (requestId: string, nextStatus: RequestStatus) => {
    const data = await updatePickupRequestStatus(requestId, nextStatus);
    setNetworkState(data);
    if (nextStatus === 'Completed') {
      showToast('success', 'Pickup completed and logged to donation history.');
    } else {
      showToast('success', `Pickup request marked as ${nextStatus.toLowerCase()}.`);
    }
  };

  const handleRegisterPartner = async (payload: {
    name: string;
    role: PartnerRole;
    orgType: DonorType | CollectorType;
    neighborhood: string;
    address: string;
    contactName: string;
    contactPhone: string;
  }) => {
    const data = await registerPartnerOrganization(payload);
    setNetworkState(data);
    showToast('success', `${payload.name} joined the TableBridge partner directory.`);
  };

  const scrollToWorkspace = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    const el = document.getElementById('workspace-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const metrics = networkState?.metrics ?? {
    totalMealsRescued: 0,
    totalKgDiverted: 0,
    activeListingsCount: 0,
    pendingRequestsCount: 0,
    activePartnerCount: 0,
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Zone 1 (1-line Brand) — Zone 2 (4 single-line Nav Links) — Zone 3 (1 Primary CTA) */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            TableBridge
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => scrollToWorkspace('surplus')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'surplus'
                  ? 'text-slate-900 border-emerald-800'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Live Surplus
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('requests')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'requests'
                  ? 'text-slate-900 border-emerald-800'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Pickup Requests
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('history')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'history'
                  ? 'text-slate-900 border-emerald-800'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Donation History
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('partners')}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'partners'
                  ? 'text-slate-900 border-emerald-800'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Partners
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
            >
              Post Surplus Food
            </button>
          </div>
        </div>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded hover:bg-black/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 lg:pt-12 lg:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-3">
                Restaurant & Hostel Surplus Recovery Network
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)' }}
              >
                Connect surplus kitchen food with local shelters before it spoils.
              </h1>
              <p className="text-base text-slate-600 mt-4 leading-relaxed max-w-xl">
                Restaurants and hostels publish verified surplus portions with exact weights, storage
                temperatures, and safe-by expiry times. Food rescue NGOs claim and collect batches within hours.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(true)}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Post Available Food
                </button>
                <button
                  type="button"
                  onClick={() => scrollToWorkspace('surplus')}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  Browse Live Surplus
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-88 lg:h-full min-h-[300px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
                <ResilientImage
                  src={GENERATED_IMAGES.hero}
                  alt="Kitchen team packing stainless steel trays of surplus meals into insulated food rescue crates"
                  fallbackTitle="TableBridge Food Recovery Kitchen"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5">
                  <p className="text-xs font-medium text-white/95">
                    Same-evening hot-hold and cold-chain pickups coordinated directly between commercial kitchens and verified community shelters.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Live Network Impact Strip */}
          <div className="mt-8 bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">Meals Redirected</div>
              <div className="text-2xl sm:text-3xl font-display font-bold tabular-nums text-slate-900 mt-1">
                {loading ? '—' : metrics.totalMealsRescued.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 mt-1">Served across local shelters</div>
            </div>
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">Surplus Food Diverted</div>
              <div className="text-2xl sm:text-3xl font-display font-bold tabular-nums text-slate-900 mt-1">
                {loading ? '—' : `${metrics.totalKgDiverted.toFixed(1)} kg`}
              </div>
              <div className="text-xs text-slate-500 mt-1">Verified kitchen waste avoided</div>
            </div>
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">Active Surplus Batches</div>
              <div className="text-2xl sm:text-3xl font-display font-bold tabular-nums text-emerald-800 mt-1">
                {loading ? '—' : metrics.activeListingsCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">Available for immediate claim</div>
            </div>
            <div className="p-5">
              <div className="text-xs font-medium text-slate-500">Active Pickup Requests</div>
              <div className="text-2xl sm:text-3xl font-display font-bold tabular-nums text-slate-900 mt-1">
                {loading ? '—' : metrics.pendingRequestsCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">Pending approval or in transit</div>
            </div>
          </div>
        </section>

        {/* Main Workspace */}
        <section
          id="workspace-section"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6"
        >
          {/* Mobile & Workspace View Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
              {(
                [
                  ['surplus', `Live Surplus (${metrics.activeListingsCount})`],
                  ['requests', `Pickup Requests (${metrics.pendingRequestsCount})`],
                  ['history', `Donation History (${networkState?.history.length ?? 0})`],
                  ['partners', `Partners (${metrics.activePartnerCount})`],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    activeTab === tabKey
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span>Quick action:</span>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="font-semibold text-emerald-800 hover:text-emerald-900 underline underline-offset-2 whitespace-nowrap"
              >
                Post kitchen surplus
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setIsRegisterModalOpen(true)}
                className="font-semibold text-slate-700 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap"
              >
                Register organization
              </button>
            </div>
          </div>

          {/* Loading / Error / Content */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="bg-white border border-slate-200 rounded-xl h-96 animate-pulse"
                />
              ))}
            </div>
          ) : loadError || !networkState ? (
            <div className="bg-white border border-red-200 rounded-xl p-8 text-center max-w-lg mx-auto">
              <AlertCircle className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <h2 className="text-base font-display font-semibold text-slate-900">
                Unable to load network workspace
              </h2>
              <p className="text-sm text-slate-600 mt-1 mb-4">{loadError}</p>
              <button
                type="button"
                onClick={fetchState}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'surplus' && (
                <LiveSurplusView
                  listings={networkState.listings}
                  requests={networkState.requests}
                  onRequestPickup={(listing) => setSelectedListingForRequest(listing)}
                  onPostFood={() => setIsPostModalOpen(true)}
                  onSwitchToRequests={() => setActiveTab('requests')}
                />
              )}
              {activeTab === 'requests' && (
                <PickupRequestsView
                  requests={networkState.requests}
                  onUpdateRequestStatus={handleUpdateRequestStatus}
                  onBrowseSurplus={() => setActiveTab('surplus')}
                />
              )}
              {activeTab === 'history' && (
                <DonationHistoryView history={networkState.history} />
              )}
              {activeTab === 'partners' && (
                <PartnersView
                  partners={networkState.partners}
                  onOpenRegisterPartner={() => setIsRegisterModalOpen(true)}
                />
              )}
            </>
          )}
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-bold text-slate-900">TableBridge</span>
            <span aria-hidden="true">·</span>
            <span>Connecting commercial kitchens and hostels with surplus collection organizations.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToWorkspace('surplus')}
              className="hover:text-slate-900 transition-colors"
            >
              Live Surplus
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('requests')}
              className="hover:text-slate-900 transition-colors"
            >
              Pickup Requests
            </button>
            <button
              type="button"
              onClick={() => scrollToWorkspace('history')}
              className="hover:text-slate-900 transition-colors"
            >
              Donation History
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <PostFoodModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        donorPartners={donorPartners}
        onSubmit={handlePostFood}
      />

      <RequestPickupModal
        listing={selectedListingForRequest}
        onClose={() => setSelectedListingForRequest(null)}
        collectorPartners={collectorPartners}
        onSubmit={handleSubmitPickupRequest}
      />

      <RegisterPartnerModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onSubmit={handleRegisterPartner}
      />
    </div>
  );
}
