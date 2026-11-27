import { ArrowLeft, Plus, X } from 'lucide-react';
import { calculateRentalDays, formatPKR, RENTAL_PROVIDERS } from '../data/karachiFleet';
import { Vehicle } from '../types/rideon';
import { ResilientImage } from './ResilientImage';

interface CompareViewProps {
  vehicles: Vehicle[];
  selectedIds: string[];
  pickupDate: string;
  returnDate: string;
  onToggleCompare: (id: string) => void;
  onOpenVehicle: (vehicle: Vehicle) => void;
  onBackToFleet: () => void;
}

export function CompareView({
  vehicles,
  selectedIds,
  pickupDate,
  returnDate,
  onToggleCompare,
  onOpenVehicle,
  onBackToFleet,
}: CompareViewProps) {
  const days = calculateRentalDays(pickupDate, returnDate);
  const comparedVehicles = selectedIds
    .map((id) => vehicles.find((v) => v.id === id))
    .filter((v): v is Vehicle => Boolean(v));

  const availableToAdd = vehicles.filter((v) => !selectedIds.includes(v.id));

  const specRows: {
    label: string;
    render: (v: Vehicle) => string;
  }[] = [
    {
      label: 'Daily Rate',
      render: (v) => `${formatPKR(v.dailyRatePkr)} / day`,
    },
    {
      label: `Estimated ${days}-Day Total`,
      render: (v) => formatPKR(v.dailyRatePkr * days),
    },
    {
      label: 'Refundable Deposit',
      render: (v) => formatPKR(v.securityDepositPkr),
    },
    {
      label: 'Vehicle Type',
      render: (v) => `${v.category === 'car' ? 'Car' : 'Bike'} · ${v.bodyType}`,
    },
    {
      label: 'Pickup Area',
      render: (v) => v.area,
    },
    {
      label: 'Engine',
      render: (v) => v.specs.engine,
    },
    {
      label: 'Transmission',
      render: (v) => v.specs.transmission,
    },
    {
      label: 'Fuel & Economy',
      render: (v) => `${v.specs.fuelType} · ${v.specs.fuelEconomy}`,
    },
    {
      label: 'Capacity & Comfort',
      render: (v) =>
        `${v.specs.seating} ${v.specs.seating === 1 ? 'Rider' : 'Seats'} · ${
          v.category === 'car'
            ? v.specs.ac
              ? 'Air Conditioned'
              : 'Non-AC'
            : 'Helmet Included'
        }`,
    },
    {
      label: 'Daily Mileage Limit',
      render: (v) => `${v.specs.mileageLimitKmPerDay} km/day`,
    },
    {
      label: 'Chauffeur Option',
      render: (v) =>
        v.chauffeurDailyPkr
          ? `Available (+${formatPKR(v.chauffeurDailyPkr)}/day)`
          : 'Self-Ride Only',
    },
    {
      label: 'Rental Provider',
      render: (v) =>
        RENTAL_PROVIDERS.find((p) => p.id === v.providerId)?.name || 'Verified Partner',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <button
            type="button"
            onClick={onBackToFleet}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Fleet
          </button>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
            Compare Rental Options
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Side-by-side comparison of PKR pricing, specifications, and Karachi pickup areas for{' '}
            <span className="font-medium text-zinc-900 tabular-nums">
              {pickupDate} to {returnDate} ({days} {days === 1 ? 'day' : 'days'})
            </span>
            .
          </p>
        </div>

        {comparedVehicles.length < 3 && availableToAdd.length > 0 && (
          <div className="flex items-center gap-2">
            <label htmlFor="add-compare-select" className="sr-only">
              Add vehicle to compare
            </label>
            <select
              id="add-compare-select"
              value=""
              onChange={(e) => {
                if (e.target.value) onToggleCompare(e.target.value);
              }}
              className="px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="">+ Add vehicle to compare...</option>
              {availableToAdd.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({formatPKR(v.dailyRatePkr)}/day)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {comparedVehicles.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center max-w-xl mx-auto">
          <h2 className="font-display text-xl font-semibold text-zinc-950">
            No vehicles selected for comparison
          </h2>
          <p className="text-sm text-zinc-600 mt-2">
            Pick up to 3 cars or bikes from the Karachi fleet to compare daily PKR rates, fuel economy, and specifications side by side.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onBackToFleet}
              className="px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Browse Karachi Fleet
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 align-top">
                <th className="w-48 p-5 text-xs font-semibold uppercase tracking-wider text-zinc-500 bg-zinc-50/60">
                  Specification
                </th>
                {comparedVehicles.map((vehicle) => (
                  <th key={vehicle.id} className="p-5 min-w-[210px] font-normal">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                          {vehicle.category === 'car' ? 'Car' : 'Bike'} · {vehicle.area}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(vehicle.id)}
                          aria-label={`Remove ${vehicle.name} from comparison`}
                          className="p-1 rounded text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="aspect-[4/3] rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200">
                        <ResilientImage
                          src={vehicle.imageUrl}
                          alt={vehicle.name}
                          category={vehicle.category}
                          fallbackTitle={vehicle.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-zinc-950">
                          {vehicle.name}
                        </h3>
                        <p className="text-sm font-semibold text-teal-700 tabular-nums mt-0.5">
                          {formatPKR(vehicle.dailyRatePkr)} / day
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenVehicle(vehicle)}
                        className="w-full py-2 px-3 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        View & Book
                      </button>
                    </div>
                  </th>
                ))}
                {comparedVehicles.length < 3 && (
                  <th className="p-5 min-w-[180px] align-middle text-center border-l border-zinc-100 bg-zinc-50/40">
                    <button
                      type="button"
                      onClick={onBackToFleet}
                      className="inline-flex flex-col items-center justify-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 p-4 rounded-xl border border-dashed border-zinc-300 hover:border-zinc-400 transition-colors cursor-pointer"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Add Another Vehicle</span>
                    </button>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-sm">
              {specRows.map((row) => (
                <tr key={row.label} className="hover:bg-zinc-50/70 transition-colors">
                  <td className="px-5 py-3.5 text-xs font-medium text-zinc-500 bg-zinc-50/60">
                    {row.label}
                  </td>
                  {comparedVehicles.map((vehicle) => (
                    <td
                      key={`${row.label}-${vehicle.id}`}
                      className="px-5 py-3.5 text-zinc-900 font-medium tabular-nums"
                    >
                      {row.render(vehicle)}
                    </td>
                  ))}
                  {comparedVehicles.length < 3 && (
                    <td className="px-5 py-3.5 bg-zinc-50/40 border-l border-zinc-100" />
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
