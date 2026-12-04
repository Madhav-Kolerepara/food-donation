import { useMemo, useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import type { PartnerOrganization, PartnerRole } from '../types.ts';

interface PartnersViewProps {
  partners: PartnerOrganization[];
  onOpenRegisterPartner: () => void;
}

export function PartnersView({ partners, onOpenRegisterPartner }: PartnersViewProps) {
  const [roleFilter, setRoleFilter] = useState<'All' | PartnerRole>('All');

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => (roleFilter === 'All' ? true : p.role === roleFilter));
  }, [partners, roleFilter]);

  return (
    <section aria-labelledby="partners-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="partners-heading" className="text-2xl font-display font-bold tracking-tight text-slate-900">
            Verified Partner Network
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Active restaurants, student hostels, shelters, and food rescue NGOs participating in surplus redistribution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['All', 'All Partners'],
                ['Donor', 'Donors (Restaurants & Hostels)'],
                ['Collector', 'Collection Organizations'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRoleFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  roleFilter === key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenRegisterPartner}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Partner</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPartners.map((partner) => (
          <article
            key={partner.id}
            className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {partner.role === 'Donor' ? 'Food Donor' : 'Collection Partner'} · {partner.orgType}
                </span>
                {partner.verified && (
                  <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified</span>
                  </span>
                )}
              </div>

              <h3 className="text-base font-display font-semibold text-slate-900 mt-1.5">
                {partner.name}
              </h3>

              <div className="text-xs text-slate-600 mt-2 space-y-1">
                <div>
                  {partner.neighborhood} · {partner.address}
                </div>
                <div className="text-slate-500">
                  Coordinator: {partner.contactName} · {partner.contactPhone}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500">
                  {partner.role === 'Donor' ? 'Surplus Donated' : 'Surplus Collected'}
                </div>
                <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                  {partner.totalKgHandled} kg
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Meals Redirected</div>
                <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                  {partner.totalMealsHandled.toLocaleString()}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
