import { useEffect, useState } from 'react';
import { Check, MessageSquare, ShieldCheck, X } from 'lucide-react';
import {
  calculateRentalDays,
  formatPKR,
  KARACHI_AREAS,
  RENTAL_PROVIDERS,
} from '../data/karachiFleet';
import {
  BookingRequest,
  DriveOption,
  KarachiArea,
  RentalProvider,
  UserProfile,
  Vehicle,
} from '../types/rideon';
import { ResilientImage } from './ResilientImage';

interface VehicleDetailModalProps {
  vehicle: Vehicle;
  initialPickupDate: string;
  initialReturnDate: string;
  initialArea: KarachiArea | 'All';
  profile: UserProfile;
  onClose: () => void;
  onSubmitBooking: (booking: BookingRequest) => void;
  onGoToBookings: () => void;
  onContactProvider: (provider: RentalProvider, vehicleName: string) => void;
}

export function VehicleDetailModal({
  vehicle,
  initialPickupDate,
  initialReturnDate,
  initialArea,
  profile,
  onClose,
  onSubmitBooking,
  onGoToBookings,
  onContactProvider,
}: VehicleDetailModalProps) {
  const provider =
    RENTAL_PROVIDERS.find((p) => p.id === vehicle.providerId) || RENTAL_PROVIDERS[0];

  const [pickupDate, setPickupDate] = useState(initialPickupDate);
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [pickupArea, setPickupArea] = useState<KarachiArea>(
    initialArea !== 'All' ? initialArea : vehicle.area
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [driveOption, setDriveOption] = useState<DriveOption>('Self-Drive');
  const [renterName, setRenterName] = useState(profile.fullName);
  const [renterPhone, setRenterPhone] = useState(profile.phone);
  const [renterCnic, setRenterCnic] = useState(profile.cnic);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState<BookingRequest | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const days = calculateRentalDays(pickupDate, returnDate);
  const isDateRangeValid =
    Boolean(pickupDate) &&
    Boolean(returnDate) &&
    new Date(returnDate).getTime() > new Date(pickupDate).getTime();

  const chauffeurPerDay =
    driveOption === 'With Chauffeur' && vehicle.chauffeurDailyPkr
      ? vehicle.chauffeurDailyPkr
      : 0;
  const baseTotal = vehicle.dailyRatePkr * days;
  const chauffeurTotal = chauffeurPerDay * days;
  const totalEstimatedPkr = baseTotal + chauffeurTotal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isDateRangeValid) {
      setErrorMsg('Return date must be at least 1 day after the pickup date.');
      return;
    }
    if (!renterName.trim() || !renterPhone.trim() || !renterCnic.trim()) {
      setErrorMsg('Please enter your full name, Pakistani mobile number, and CNIC.');
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const newBooking: BookingRequest = {
      id: `bk-${Date.now()}`,
      referenceCode: `RO-2611-${randomCode}`,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      vehicleCategory: vehicle.category,
      vehicleImageUrl: vehicle.imageUrl,
      providerId: provider.id,
      providerName: provider.name,
      pickupDate,
      returnDate,
      days,
      pickupArea,
      deliveryAddress: deliveryAddress.trim() || `${pickupArea} Hub`,
      driveOption,
      dailyRatePkr: vehicle.dailyRatePkr,
      chauffeurTotalPkr: chauffeurTotal,
      totalEstimatedPkr,
      securityDepositPkr: vehicle.securityDepositPkr,
      renterName: renterName.trim(),
      renterPhone: renterPhone.trim(),
      renterCnic: renterCnic.trim(),
      notes: notes.trim(),
      status: 'Pending Review',
      createdAt: new Date().toISOString(),
    };

    onSubmitBooking(newBooking);
    setSubmittedBooking(newBooking);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-5xl rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              {vehicle.category === 'car' ? 'Car' : 'Bike'} · {vehicle.bodyType} · {vehicle.area}
            </p>
            <h2
              id="vehicle-modal-title"
              className="font-display text-xl sm:text-2xl font-bold text-zinc-950 truncate"
            >
              {vehicle.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle details"
            className="w-10 h-10 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto flex-1 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Photos & Specifications */}
            <div className="lg:col-span-7 space-y-6">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                <ResilientImage
                  src={vehicle.imageUrl}
                  alt={vehicle.name}
                  category={vehicle.category}
                  fallbackTitle={vehicle.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-950 mb-2">
                  Vehicle Overview
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{vehicle.summary}</p>
              </div>

              {/* Technical Specifications Table */}
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-950 mb-3">
                  Specifications
                </h3>
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4 py-4 border-y border-zinc-200">
                  <div>
                    <dt className="text-xs text-zinc-500">Engine</dt>
                    <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                      {vehicle.specs.engine}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Transmission</dt>
                    <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                      {vehicle.specs.transmission}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Fuel & Economy</dt>
                    <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                      {vehicle.specs.fuelType} · {vehicle.specs.fuelEconomy}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Capacity</dt>
                    <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                      {vehicle.specs.seating} {vehicle.specs.seating === 1 ? 'Rider' : 'Seats'}
                      {vehicle.category === 'car'
                        ? vehicle.specs.ac
                          ? ' · Dual AC'
                          : ' · Non-AC'
                        : vehicle.specs.helmetIncluded
                        ? ' · Helmet Included'
                        : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Daily Limit</dt>
                    <dd className="text-sm font-semibold text-zinc-900 tabular-nums mt-0.5">
                      {vehicle.specs.mileageLimitKmPerDay} km/day
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Model Year & Color</dt>
                    <dd className="text-sm font-semibold text-zinc-900 mt-0.5">
                      {vehicle.specs.year} · {vehicle.specs.color}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Included & Requirements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-display text-sm font-semibold text-zinc-950 mb-2.5">
                    Included with Rental
                  </h4>
                  <ul className="space-y-2">
                    {vehicle.includedFeatures.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-zinc-600"
                      >
                        <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-zinc-950 mb-2.5">
                    Handover Requirements
                  </h4>
                  <ul className="space-y-2">
                    {vehicle.requirements.map((req) => (
                      <li
                        key={req}
                        className="flex items-start gap-2 text-sm text-zinc-600"
                      >
                        <ShieldCheck className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Provider Strip */}
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Karachi Rental Provider
                  </p>
                  <p className="font-display text-base font-semibold text-zinc-950 mt-0.5">
                    {provider.name}
                  </p>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    {provider.area} · {provider.operatingHours}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onContactProvider(provider, vehicle.name)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Contact Provider
                </button>
              </div>
            </div>

            {/* Right Column: Contiguous Booking Module */}
            <div className="lg:col-span-5 lg:sticky lg:top-0">
              {submittedBooking ? (
                <div className="p-6 rounded-xl border border-teal-200 bg-teal-50/50 space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                      Booking Request Submitted
                    </p>
                    <h3 className="font-display text-2xl font-bold text-zinc-950 mt-1">
                      {submittedBooking.referenceCode}
                    </h3>
                    <p className="text-sm text-zinc-600 mt-1">
                      Your request has been sent to {provider.name}. {provider.responseTime}.
                    </p>
                  </div>

                  <div className="border-t border-teal-200/70 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-600">Vehicle</span>
                      <span className="font-medium text-zinc-950">{submittedBooking.vehicleName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-600">Dates</span>
                      <span className="font-medium text-zinc-950 tabular-nums">
                        {submittedBooking.pickupDate} → {submittedBooking.returnDate} ({submittedBooking.days}d)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-600">Pickup Hub</span>
                      <span className="font-medium text-zinc-950">{submittedBooking.pickupArea}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-600">Total Estimated</span>
                      <span className="font-bold text-zinc-950 tabular-nums">
                        {formatPKR(submittedBooking.totalEstimatedPkr)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToBookings();
                      }}
                      className="flex-1 px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors cursor-pointer"
                    >
                      View Booking Status
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-sm font-medium hover:bg-zinc-50 transition-colors cursor-pointer"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="p-6 rounded-xl border border-zinc-200 bg-zinc-50 space-y-4"
                >
                  <div className="flex items-baseline justify-between pb-3 border-b border-zinc-200">
                    <div>
                      <span className="font-display text-2xl font-bold text-zinc-950 tabular-nums">
                        {formatPKR(vehicle.dailyRatePkr)}
                      </span>
                      <span className="text-sm text-zinc-500"> / day</span>
                    </div>
                    <span className="text-xs font-medium text-zinc-600 tabular-nums">
                      Deposit: {formatPKR(vehicle.securityDepositPkr)}
                    </span>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="modal-pickup-date"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Pickup Date
                      </label>
                      <input
                        id="modal-pickup-date"
                        type="date"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="modal-return-date"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Return Date
                      </label>
                      <input
                        id="modal-return-date"
                        type="date"
                        value={returnDate}
                        min={pickupDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                        required
                      />
                    </div>
                  </div>

                  {/* Karachi Area & Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="modal-area"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Karachi Pickup Area
                      </label>
                      <select
                        id="modal-area"
                        value={pickupArea}
                        onChange={(e) => setPickupArea(e.target.value as KarachiArea)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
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
                        htmlFor="modal-address"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Street / Landmark
                      </label>
                      <input
                        id="modal-address"
                        type="text"
                        placeholder="e.g. Boat Basin, Block 5"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                  </div>

                  {/* Drive Option for Cars */}
                  {vehicle.chauffeurDailyPkr !== null && (
                    <div>
                      <span className="block text-xs font-medium text-zinc-700 mb-1.5">
                        Drive Option
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDriveOption('Self-Drive')}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            driveOption === 'Self-Drive'
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                          }`}
                        >
                          Self-Drive
                        </button>
                        <button
                          type="button"
                          onClick={() => setDriveOption('With Chauffeur')}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            driveOption === 'With Chauffeur'
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-100'
                          }`}
                        >
                          With Driver (+{formatPKR(vehicle.chauffeurDailyPkr)}/d)
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Renter Details */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <label
                        htmlFor="modal-renter-name"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        id="modal-renter-name"
                        type="text"
                        value={renterName}
                        onChange={(e) => setRenterName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="modal-renter-phone"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Mobile (+92)
                        </label>
                        <input
                          id="modal-renter-phone"
                          type="tel"
                          value={renterPhone}
                          onChange={(e) => setRenterPhone(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                          required
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="modal-renter-cnic"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          CNIC Number
                        </label>
                        <input
                          id="modal-renter-cnic"
                          type="text"
                          value={renterCnic}
                          onChange={(e) => setRenterCnic(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="modal-notes"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Notes for Provider (Optional)
                      </label>
                      <input
                        id="modal-notes"
                        type="text"
                        placeholder="Pickup time, helmet size, airport gate..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>
                  </div>

                  {/* PKR Price Breakdown */}
                  <div className="pt-3 border-t border-zinc-200 space-y-1.5 text-sm">
                    <div className="flex justify-between text-zinc-600">
                      <span>
                        {formatPKR(vehicle.dailyRatePkr)} × {days}{' '}
                        {days === 1 ? 'day' : 'days'}
                      </span>
                      <span className="tabular-nums font-medium text-zinc-900">
                        {formatPKR(baseTotal)}
                      </span>
                    </div>
                    {chauffeurTotal > 0 && (
                      <div className="flex justify-between text-zinc-600">
                        <span>Chauffeur ({days}d)</span>
                        <span className="tabular-nums font-medium text-zinc-900">
                          {formatPKR(chauffeurTotal)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-zinc-200 font-semibold text-zinc-950">
                      <span>Estimated Rental Total</span>
                      <span className="tabular-nums text-base">
                        {formatPKR(totalEstimatedPkr)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500">
                      Payable at vehicle handover. Refundable security deposit of{' '}
                      {formatPKR(vehicle.securityDepositPkr)} applies.
                    </p>
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Submit Booking Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
