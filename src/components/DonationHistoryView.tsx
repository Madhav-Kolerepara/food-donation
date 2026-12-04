import { useMemo, useState } from 'react';
import { Download, Search, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { DonationHistoryRecord, HistoryOutcome } from '../types.ts';
import { exportHistoryToCsv, formatShortDateTime } from '../utils/format.ts';

interface DonationHistoryViewProps {
  history: DonationHistoryRecord[];
}

const OUTCOME_FILTERS: Array<'All' | HistoryOutcome> = [
  'All',
  'Completed',
  'Partial Rescue',
  'Expired',
];

export function DonationHistoryView({ history }: DonationHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | HistoryOutcome>('All');

  const filteredRecords = useMemo(() => {
    return history.filter((item) => {
      if (outcomeFilter !== 'All' && item.outcome !== outcomeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${item.foodTitle} ${item.donorName} ${item.collectorName} ${item.category} ${item.notes}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [history, outcomeFilter, searchQuery]);

  const totals = useMemo(() => {
    const rescued = filteredRecords.filter(
      (r) => r.outcome === 'Completed' || r.outcome === 'Partial Rescue'
    );
    return {
      count: rescued.length,
      kg: Number(rescued.reduce((sum, r) => sum + r.weightKg, 0).toFixed(1)),
      meals: rescued.reduce((sum, r) => sum + r.mealsServed, 0),
    };
  }, [filteredRecords]);

  const renderOutcome = (outcome: HistoryOutcome) => {
    if (outcome === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Completed</span>
        </span>
      );
    }
    if (outcome === 'Partial Rescue') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Partial Rescue</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{outcome}</span>
      </span>
    );
  };

  return (
    <section aria-labelledby="donation-history-heading" className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="donation-history-heading" className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Donation History & Impact Ledger
          </h2>
          <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
            Showing {totals.count} completed rescues · {totals.kg} kg diverted · {totals.meals} meals served.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search food, donor, or NGO..."
              aria-label="Search donation history"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {OUTCOME_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setOutcomeFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  outcomeFilter === f
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => exportHistoryToCsv(filteredRecords)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
          <h3 className="text-lg font-display font-semibold text-slate-900">
            No history records match your filter
          </h3>
          <p className="text-sm text-slate-600 mt-1.5">
            Completed pickups and expired batch logs are recorded here automatically for waste audit reporting.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                  <th className="py-3 px-4">Food Item</th>
                  <th className="py-3 px-4">Donor</th>
                  <th className="py-3 px-4">Collection Organization</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Quantity</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Weight (kg)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Meals</th>
                  <th className="py-3 px-4 whitespace-nowrap">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {formatShortDateTime(record.completedAt)}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-medium text-slate-900 truncate">{record.foodTitle}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {record.category}
                        {record.notes ? ` · ${record.notes}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{record.donorName}</div>
                      <div className="text-xs text-slate-500">{record.donorType}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{record.collectorName}</div>
                      <div className="text-xs text-slate-500">{record.collectorType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {record.quantityDelivered} {record.unit}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {record.weightKg.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                      {record.mealsServed}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {renderOutcome(record.outcome)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
