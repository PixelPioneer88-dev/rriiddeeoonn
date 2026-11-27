import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { formatPKR, RENTAL_PROVIDERS, VEHICLES } from '../data/karachiFleet';
import {
  BookingRequest,
  BookingStatus,
  RentalProvider,
  Vehicle,
} from '../types/rideon';
import { ResilientImage } from './ResilientImage';

interface BookingsViewProps {
  bookings: BookingRequest[];
  onCancelBooking: (bookingId: string) => void;
  onBookAgain: (vehicle: Vehicle) => void;
  onContactProvider: (provider: RentalProvider, vehicleName?: string) => void;
  onBrowseFleet: () => void;
}

export function BookingsView({
  bookings,
  onCancelBooking,
  onBookAgain,
  onContactProvider,
  onBrowseFleet,
}: BookingsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const filteredBookings =
    statusFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const statusTabs: ('All' | BookingStatus)[] = [
    'All',
    'Pending Review',
    'Confirmed',
    'Completed',
    'Cancelled',
  ];

  const renderStatusIndicator = (status: BookingStatus) => {
    switch (status) {
      case 'Pending Review':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <Clock className="w-3.5 h-3.5" />
            Pending Review
          </span>
        );
      case 'Confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Confirmed
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-zinc-500" />
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
            Bookings & History
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Track active rental requests, review past trips in Karachi, or contact your assigned rental provider.
          </p>
        </div>

        {/* Segmented Filter Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg border border-zinc-200"
          role="tablist"
          aria-label="Filter bookings by status"
        >
          {statusTabs.map((tab) => {
            const count =
              tab === 'All'
                ? bookings.length
                : bookings.filter((b) => b.status === tab).length;
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center max-w-xl mx-auto">
          <h2 className="font-display text-xl font-semibold text-zinc-950">
            No bookings in {statusFilter === 'All' ? 'your history' : `"${statusFilter}"`}
          </h2>
          <p className="text-sm text-zinc-600 mt-2">
            Explore available cars and bikes across Karachi to submit a new rental request.
          </p>
          <button
            type="button"
            onClick={onBrowseFleet}
            className="mt-5 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Browse Fleet
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const provider =
              RENTAL_PROVIDERS.find((p) => p.id === booking.providerId) ||
              RENTAL_PROVIDERS[0];
            const vehicle = VEHICLES.find((v) => v.id === booking.vehicleId);
            const canCancel =
              booking.status === 'Pending Review' || booking.status === 'Confirmed';

            return (
              <article
                key={booking.id}
                className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row gap-6 justify-between"
              >
                <div className="flex flex-col sm:flex-row gap-5">
                  <div className="w-full sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                    <ResilientImage
                      src={booking.vehicleImageUrl}
                      alt={booking.vehicleName}
                      category={booking.vehicleCategory}
                      fallbackTitle={booking.vehicleName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-xs font-semibold text-zinc-500 tabular-nums">
                        {booking.referenceCode}
                      </span>
                      <span className="text-zinc-300" aria-hidden="true">
                        ·
                      </span>
                      {renderStatusIndicator(booking.status)}
                    </div>

                    <h2 className="font-display text-xl font-bold text-zinc-950">
                      {booking.vehicleName}
                    </h2>

                    <p className="text-sm text-zinc-600">
                      {booking.providerName} · {booking.pickupArea} ({booking.deliveryAddress})
                    </p>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-zinc-700 pt-1">
                      <span className="tabular-nums">
                        <strong className="font-medium text-zinc-500">Dates:</strong>{' '}
                        {booking.pickupDate} → {booking.returnDate} ({booking.days}{' '}
                        {booking.days === 1 ? 'day' : 'days'})
                      </span>
                      <span>
                        <strong className="font-medium text-zinc-500">Mode:</strong>{' '}
                        {booking.driveOption}
                      </span>
                    </div>

                    {booking.notes && (
                      <p className="text-xs text-zinc-500">
                        Note: {booking.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Pricing & Action Column */}
                <div className="flex flex-col justify-between lg:items-end gap-4 border-t lg:border-t-0 pt-4 lg:pt-0 border-zinc-100 shrink-0">
                  <div className="lg:text-right">
                    <p className="text-xs text-zinc-500">Total Rental Estimate</p>
                    <p className="font-display text-2xl font-bold text-zinc-950 tabular-nums">
                      {formatPKR(booking.totalEstimatedPkr)}
                    </p>
                    <p className="text-xs text-zinc-500 tabular-nums">
                      {formatPKR(booking.dailyRatePkr)}/day · Deposit{' '}
                      {formatPKR(booking.securityDepositPkr)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onContactProvider(provider, booking.vehicleName)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Contact Provider
                    </button>

                    {vehicle && (
                      <button
                        type="button"
                        onClick={() => onBookAgain(vehicle)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Book Again
                      </button>
                    )}

                    {canCancel && (
                      <>
                        {confirmCancelId === booking.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onCancelBooking(booking.id);
                                setConfirmCancelId(null);
                              }}
                              className="px-3 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-2.5 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(booking.id)}
                            className="px-3.5 py-2 text-xs font-medium rounded-lg text-red-700 hover:bg-red-50 border border-red-200 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Cancel Request
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
