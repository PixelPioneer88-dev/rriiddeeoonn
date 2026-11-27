import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { KARACHI_AREAS } from '../data/karachiFleet';
import { BookingRequest, KarachiArea, UserProfile, VehicleCategory } from '../types/rideon';

interface ProfileViewProps {
  profile: UserProfile;
  bookings: BookingRequest[];
  inquiriesCount: number;
  onSaveProfile: (updated: UserProfile) => void;
  onNavigateBookings: () => void;
}

export function ProfileView({
  profile,
  bookings,
  inquiriesCount,
  onSaveProfile,
  onNavigateBookings,
}: ProfileViewProps) {
  const [formState, setFormState] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const activeCount = bookings.filter(
    (b) => b.status === 'Pending Review' || b.status === 'Confirmed'
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(formState);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-zinc-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
            Renter Profile
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Keep your CNIC, license details, and preferred Karachi neighborhood up to date for faster booking requests.
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateBookings}
          className="text-sm font-medium text-teal-700 hover:text-teal-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          View Booking History ({bookings.length})
        </button>
      </div>

      {/* Account Activity Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Active Requests</p>
          <p className="font-display text-2xl font-bold text-zinc-950 tabular-nums mt-1">
            {activeCount}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Completed Trips</p>
          <p className="font-display text-2xl font-bold text-zinc-950 tabular-nums mt-1">
            {completedCount}
          </p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs font-medium text-zinc-500">Provider Inquiries</p>
          <p className="font-display text-2xl font-bold text-zinc-950 tabular-nums mt-1">
            {inquiriesCount}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="prof-name"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Full Name (as on CNIC)
            </label>
            <input
              id="prof-name"
              type="text"
              value={formState.fullName}
              onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prof-email"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              value={formState.email}
              onChange={(e) => setFormState({ ...formState, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prof-phone"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Mobile Number (+92)
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={formState.phone}
              onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prof-emergency"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Emergency Contact (+92)
            </label>
            <input
              id="prof-emergency"
              type="tel"
              value={formState.emergencyContact}
              onChange={(e) =>
                setFormState({ ...formState, emergencyContact: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="prof-cnic"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              CNIC Number
            </label>
            <input
              id="prof-cnic"
              type="text"
              placeholder="42301-XXXXXXX-X"
              value={formState.cnic}
              onChange={(e) => setFormState({ ...formState, cnic: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
              required
            />
          </div>

          <div>
            <label
              htmlFor="prof-license"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Driving License Number
            </label>
            <input
              id="prof-license"
              type="text"
              value={formState.licenseNumber}
              onChange={(e) =>
                setFormState({ ...formState, licenseNumber: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label
              htmlFor="prof-area"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Default Karachi Neighborhood
            </label>
            <select
              id="prof-area"
              value={formState.neighborhood}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  neighborhood: e.target.value as KarachiArea,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {KARACHI_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prof-pref"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Preferred Vehicle Category
            </label>
            <select
              id="prof-pref"
              value={formState.preferredCategory}
              onChange={(e) =>
                setFormState({
                  ...formState,
                  preferredCategory: e.target.value as 'all' | VehicleCategory,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="all">Both Cars & Bikes</option>
              <option value="car">Cars Only</option>
              <option value="bike">Bikes Only</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-h-[24px]">
            {savedNotice && (
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800">
                <CheckCircle2 className="w-4 h-4" />
                Profile saved and synced to booking forms.
              </p>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Save Profile Changes
          </button>
        </div>
      </form>
    </section>
  );
}
