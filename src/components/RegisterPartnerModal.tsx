import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type { CollectorType, DonorType, PartnerRole } from '../types.ts';

interface RegisterPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    role: PartnerRole;
    orgType: DonorType | CollectorType;
    neighborhood: string;
    address: string;
    contactName: string;
    contactPhone: string;
  }) => Promise<void>;
}

const DONOR_SUBTYPES: DonorType[] = ['Restaurant', 'Hostel', 'Cafeteria', 'Bakery'];
const COLLECTOR_SUBTYPES: CollectorType[] = ['NGO', 'Shelter', 'Community Kitchen', 'Food Bank'];

export function RegisterPartnerModal({ isOpen, onClose, onSubmit }: RegisterPartnerModalProps) {
  const [role, setRole] = useState<PartnerRole>('Donor');
  const [orgType, setOrgType] = useState<DonorType | CollectorType>('Restaurant');
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRoleChange = (nextRole: PartnerRole) => {
    setRole(nextRole);
    setOrgType(nextRole === 'Donor' ? 'Restaurant' : 'NGO');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !address.trim() || !contactName.trim()) {
      setError('Organization name, street address, and primary contact are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        role,
        orgType,
        neighborhood: neighborhood.trim() || 'City Center',
        address: address.trim(),
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim() || '(555) 010-2400',
      });
      setName('');
      setAddress('');
      setContactName('');
      setContactPhone('');
      setNeighborhood('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register partner.');
    } finally {
      setSubmitting(false);
    }
  };

  const typeOptions = role === 'Donor' ? DONOR_SUBTYPES : COLLECTOR_SUBTYPES;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-partner-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="register-partner-title" className="text-lg font-display font-bold text-slate-900">
              Register Network Partner
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Onboard a restaurant, hostel kitchen, or surplus collection organization.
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">Network Role</span>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => handleRoleChange('Donor')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  role === 'Donor' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Food Donor (Restaurant / Hostel)
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('Collector')}
                className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  role === 'Collector' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Collector (NGO / Shelter)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="partner-name" className="block text-xs font-medium text-slate-700 mb-1">
                Organization Name
              </label>
              <input
                id="partner-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'Donor' ? 'e.g., Westside Hostel Dining' : 'e.g., Metro Relief Pantry'}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="partner-type" className="block text-xs font-medium text-slate-700 mb-1">
                Type
              </label>
              <select
                id="partner-type"
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as DonorType | CollectorType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              >
                {typeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="partner-address" className="block text-xs font-medium text-slate-700 mb-1">
                Street Address
              </label>
              <input
                id="partner-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street & building/dock number"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="partner-neighborhood" className="block text-xs font-medium text-slate-700 mb-1">
                Neighborhood
              </label>
              <input
                id="partner-neighborhood"
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="District"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="partner-contact" className="block text-xs font-medium text-slate-700 mb-1">
                Primary Contact Person
              </label>
              <input
                id="partner-contact"
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Kitchen manager / coordinator"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
            <div>
              <label htmlFor="partner-phone" className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                id="partner-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
              />
            </div>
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
              {submitting ? 'Registering...' : 'Add Partner Organization'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
