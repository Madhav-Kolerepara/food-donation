import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Truck, XCircle, AlertCircle } from 'lucide-react';
import type { PickupRequest, RequestStatus } from '../types.ts';
import { formatShortDateTime } from '../utils/format.ts';

interface PickupRequestsViewProps {
  requests: PickupRequest[];
  onUpdateRequestStatus: (requestId: string, nextStatus: RequestStatus) => Promise<void>;
  onBrowseSurplus: () => void;
}

type RequestFilter = 'All' | 'Pending' | 'Approved' | 'Closed';

export function PickupRequestsView({
  requests,
  onUpdateRequestStatus,
  onBrowseSurplus,
}: PickupRequestsViewProps) {
  const [filter, setFilter] = useState<RequestFilter>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (filter === 'Pending') return r.status === 'Pending';
      if (filter === 'Approved') return r.status === 'Approved';
      if (filter === 'Closed') {
        return r.status === 'Completed' || r.status === 'Declined' || r.status === 'Cancelled';
      }
      return true;
    });
  }, [requests, filter]);

  const counts = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter((r) => r.status === 'Pending').length,
      approved: requests.filter((r) => r.status === 'Approved').length,
      closed: requests.filter(
        (r) => r.status === 'Completed' || r.status === 'Declined' || r.status === 'Cancelled'
      ).length,
    };
  }, [requests]);

  const handleTransition = async (id: string, nextStatus: RequestStatus) => {
    setActionError(null);
    setBusyId(id);
    try {
      await onUpdateRequestStatus(id, nextStatus);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update pickup request.');
    } finally {
      setBusyId(null);
    }
  };

  const renderStatusLabel = (status: RequestStatus) => {
    switch (status) {
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Pending Donor Approval</span>
          </span>
        );
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span>Approved — Ready for Pickup</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Handover Completed</span>
          </span>
        );
      case 'Declined':
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <section aria-labelledby="pickup-requests-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="pickup-requests-heading" className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Donation Pickup Requests
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Approve incoming collection requests from NGOs and shelters, then confirm physical handover to log rescued meals.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(
            [
              ['All', `All (${counts.all})`],
              ['Pending', `Pending (${counts.pending})`],
              ['Approved', `Approved (${counts.approved})`],
              ['Closed', `Closed (${counts.closed})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filter === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <span>{actionError}</span>
        </div>
      )}

      {filteredRequests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
          <h3 className="text-lg font-display font-semibold text-slate-900">
            No pickup requests in this view
          </h3>
          <p className="text-sm text-slate-600 mt-1.5 mb-5">
            Collection organizations can claim portions directly from active restaurant and hostel surplus listings.
          </p>
          <button
            type="button"
            onClick={onBrowseSurplus}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
          >
            Browse Live Surplus
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filteredRequests.map((req) => {
            const isBusy = busyId === req.id;
            return (
              <div key={req.id} className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {renderStatusLabel(req.status)}
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      Requested {formatShortDateTime(req.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-base font-display font-semibold text-slate-900">
                    {req.listingTitle}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-600">
                    <div>
                      <div className="text-slate-500">Donor Pickup Location</div>
                      <div className="font-medium text-slate-900 mt-0.5">{req.donorName}</div>
                      <div className="text-slate-500 mt-0.5">{req.donorAddress}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Collection Organization</div>
                      <div className="font-medium text-slate-900 mt-0.5">
                        {req.collectorName} · {req.collectorType}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {req.contactPerson} · {req.contactPhone}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Claimed Allocation & Arrival</div>
                      <div className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
                        {req.requestedQuantity} {req.unit} ({req.estimatedWeightKg} kg · ~{req.estimatedMeals} meals)
                      </div>
                      <div className="text-slate-500 tabular-nums mt-0.5">
                        ETA: {formatShortDateTime(req.scheduledPickupTime)}
                      </div>
                    </div>
                  </div>

                  {req.vehicleNotes && (
                    <div className="text-xs text-slate-500 pt-1">
                      Transport note: {req.vehicleNotes}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTransition(req.id, 'Declined')}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTransition(req.id, 'Approved')}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        {isBusy ? 'Updating...' : 'Approve Pickup'}
                      </button>
                    </>
                  )}

                  {req.status === 'Approved' && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTransition(req.id, 'Cancelled')}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTransition(req.id, 'Completed')}
                        className="px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                      >
                        {isBusy ? 'Logging...' : 'Confirm Handover & Complete'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
