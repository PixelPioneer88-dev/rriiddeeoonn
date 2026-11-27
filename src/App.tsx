import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Scale, Search, SlidersHorizontal } from 'lucide-react';
import { BookingsView } from './components/BookingsView';
import { CompareView } from './components/CompareView';
import { ContactProviderModal } from './components/ContactProviderModal';
import { Header } from './components/Header';
import { ProfileView } from './components/ProfileView';
import { ProvidersView } from './components/ProvidersView';
import { ResilientImage } from './components/ResilientImage';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import {
  calculateRentalDays,
  formatPKR,
  getDefaultDates,
  HERO_IMAGE_URL,
  KARACHI_AREAS,
  RENTAL_PROVIDERS,
  VEHICLES,
} from './data/karachiFleet';
import {
  AppView,
  BookingRequest,
  KarachiArea,
  ProviderInquiry,
  RentalProvider,
  TransmissionType,
  UserProfile,
  Vehicle,
  VehicleCategory,
} from './types/rideon';
import {
  loadBookings,
  loadInquiries,
  loadProfile,
  saveBookings,
  saveInquiries,
  saveProfile,
} from './utils/storage';

type SortOption = 'recommended' | 'price-asc' | 'price-desc';

export default function App() {
  const defaultDates = useMemo(() => getDefaultDates(), []);
  const fleetSectionRef = useRef<HTMLElement | null>(null);

  const [activeView, setActiveView] = useState<AppView>('fleet');
  const [bookings, setBookings] = useState<BookingRequest[]>(() => loadBookings());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [inquiries, setInquiries] = useState<ProviderInquiry[]>(() => loadInquiries());

  // Search & Catalog Filters
  const [pickupDate, setPickupDate] = useState(defaultDates.pickupDate);
  const [returnDate, setReturnDate] = useState(defaultDates.returnDate);
  const [selectedArea, setSelectedArea] = useState<'All' | KarachiArea>('All');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VehicleCategory>('all');
  const [transmissionFilter, setTransmissionFilter] = useState<'All' | TransmissionType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  // Compare & Modals
  const [compareIds, setCompareIds] = useState<string[]>([
    'veh-corolla-altis',
    'veh-civic-rs',
  ]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [contactTarget, setContactTarget] = useState<{
    provider: RentalProvider;
    vehicleName?: string;
  } | null>(null);

  const rentalDays = calculateRentalDays(pickupDate, returnDate);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = VEHICLES.filter((v) => {
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      if (selectedArea !== 'All' && v.area !== selectedArea) return false;
      if (transmissionFilter !== 'All' && v.specs.transmission !== transmissionFilter)
        return false;
      if (q) {
        const providerName =
          RENTAL_PROVIDERS.find((p) => p.id === v.providerId)?.name.toLowerCase() || '';
        const matches =
          v.name.toLowerCase().includes(q) ||
          v.brand.toLowerCase().includes(q) ||
          v.bodyType.toLowerCase().includes(q) ||
          v.area.toLowerCase().includes(q) ||
          providerName.includes(q);
        if (!matches) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.dailyRatePkr - b.dailyRatePkr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.dailyRatePkr - a.dailyRatePkr);
    }
    return list;
  }, [categoryFilter, selectedArea, transmissionFilter, searchQuery, sortBy]);

  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'Pending Review' || b.status === 'Confirmed'
  ).length;

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), vehicleId];
      }
      return [...prev, vehicleId];
    });
  };

  const handleSubmitBooking = (newBooking: BookingRequest) => {
    setBookings((prev) => {
      const updated = [newBooking, ...prev];
      saveBookings(updated);
      return updated;
    });
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' as const } : b
      );
      saveBookings(updated);
      return updated;
    });
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setProfile(updated);
    saveProfile(updated);
  };

  const handleSubmitInquiry = (inquiry: ProviderInquiry) => {
    setInquiries((prev) => {
      const updated = [inquiry, ...prev];
      saveInquiries(updated);
      return updated;
    });
  };

  const handleSearchJump = (e: React.FormEvent) => {
    e.preventDefault();
    fleetSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setSelectedArea('All');
    setCategoryFilter('all');
    setTransmissionFilter('All');
    setSearchQuery('');
    setSortBy('recommended');
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        activeBookingsCount={activeBookingsCount}
        compareCount={compareIds.length}
      />

      <main className="flex-1">
        {activeView === 'fleet' && (
          <>
            {/* Section 1: Storefront Hero Split */}
            <section className="bg-white border-b border-zinc-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-teal-800">
                      Karachi Vehicle Rentals · Cars & Bikes
                    </p>
                    <h1
                      className="font-display font-bold tracking-tight text-zinc-950 leading-[1.08]"
                      style={{
                        fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Your Ride, Your Way Across Karachi.
                    </h1>
                    <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                      Compare cars and commuter motorcycles from verified neighborhood rental desks. Clear daily rates in Pakistani Rupees (PKR), flexible pickup dates, and direct booking requests.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-zinc-500">
                      <span>DHA Phase 6</span>
                      <span aria-hidden="true">·</span>
                      <span>Clifton Block 4</span>
                      <span aria-hidden="true">·</span>
                      <span>Gulshan-e-Iqbal</span>
                      <span aria-hidden="true">·</span>
                      <span>PECHS</span>
                      <span aria-hidden="true">·</span>
                      <span>Saddar</span>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="aspect-[16/9] lg:aspect-auto lg:h-full min-h-[260px] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200">
                      <ResilientImage
                        src={HERO_IMAGE_URL}
                        alt="Sedan parked along a sunlit coastal boulevard in Karachi"
                        category="car"
                        fallbackTitle="RideOn Karachi Coastal Fleet"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Full-Width 4-Column Date & Area Booking Strip */}
                <form
                  onSubmit={handleSearchJump}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 sm:p-5 rounded-xl bg-zinc-50 border border-zinc-200 items-end"
                >
                  <div>
                    <label
                      htmlFor="hero-pickup-date"
                      className="block text-xs font-medium text-zinc-600 mb-1.5"
                    >
                      Pickup Date
                    </label>
                    <input
                      id="hero-pickup-date"
                      type="date"
                      value={pickupDate}
                      onChange={(e) => {
                        const next = e.target.value;
                        setPickupDate(next);
                        if (returnDate <= next) {
                          const d = new Date(next);
                          d.setDate(d.getDate() + 1);
                          setReturnDate(d.toISOString().split('T')[0]);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-return-date"
                      className="block text-xs font-medium text-zinc-600 mb-1.5"
                    >
                      Return Date ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})
                    </label>
                    <input
                      id="hero-return-date"
                      type="date"
                      value={returnDate}
                      min={pickupDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-area"
                      className="block text-xs font-medium text-zinc-600 mb-1.5"
                    >
                      Karachi Pickup Area
                    </label>
                    <select
                      id="hero-area"
                      value={selectedArea}
                      onChange={(e) =>
                        setSelectedArea(e.target.value as 'All' | KarachiArea)
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    >
                      <option value="All">All Karachi Areas</option>
                      {KARACHI_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer h-[42px]"
                  >
                    <span>Explore Available Vehicles</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </section>

            {/* Section 2: Featured Fleet Catalog */}
            <section
              ref={fleetSectionRef}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                    Available Vehicles in Karachi
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Showing {filteredVehicles.length} of {VEHICLES.length} vehicles · Estimated totals calculated for{' '}
                    <span className="font-medium text-zinc-900 tabular-nums">
                      {rentalDays} {rentalDays === 1 ? 'day' : 'days'}
                    </span>
                  </p>
                </div>

                {/* Interactive Filter Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Vehicle Category Segmented Tabs */}
                  <div
                    className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg"
                    role="tablist"
                    aria-label="Filter by vehicle type"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'car', label: 'Cars' },
                        { id: 'bike', label: 'Bikes' },
                      ] as const
                    ).map((tab) => {
                      const active = categoryFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCategoryFilter(tab.id)}
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-zinc-950 shadow-xs'
                              : 'text-zinc-600 hover:text-zinc-950'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Transmission Select */}
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
                    <select
                      aria-label="Filter by transmission"
                      value={transmissionFilter}
                      onChange={(e) =>
                        setTransmissionFilter(
                          e.target.value as 'All' | TransmissionType
                        )
                      }
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-300 rounded-lg text-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    >
                      <option value="All">All Transmissions</option>
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>

                  {/* Sort Select */}
                  <select
                    aria-label="Sort vehicles"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-zinc-300 rounded-lg text-zinc-800 focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price-asc">PKR: Low to High</option>
                    <option value="price-desc">PKR: High to Low</option>
                  </select>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      placeholder="Search model or area..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-300 rounded-lg text-zinc-900 w-44 sm:w-52 focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                </div>
              </div>

              {/* Comparison Strip (when items selected) */}
              {compareIds.length > 0 && (
                <div className="px-4 py-3 rounded-xl bg-white border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                    <Scale className="w-4 h-4 text-teal-700 shrink-0" />
                    <span className="font-medium text-zinc-900">
                      Compare selection ({compareIds.length}/3):
                    </span>
                    <span>
                      {compareIds
                        .map((id) => VEHICLES.find((v) => v.id === id)?.name)
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCompareIds([])}
                      className="text-xs font-medium text-zinc-500 hover:text-zinc-900 cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('compare')}
                      className="px-3.5 py-1.5 rounded-lg bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Compare Side by Side
                    </button>
                  </div>
                </div>
              )}

              {/* 3-Column Vehicle Grid */}
              {filteredVehicles.length === 0 ? (
                <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center">
                  <h3 className="font-display text-lg font-semibold text-zinc-950">
                    No vehicles match those filters
                  </h3>
                  <p className="text-sm text-zinc-600 mt-1">
                    Try clearing your Karachi area or transmission filter to see the full fleet.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredVehicles.map((vehicle) => {
                    const isCompared = compareIds.includes(vehicle.id);
                    const provider = RENTAL_PROVIDERS.find(
                      (p) => p.id === vehicle.providerId
                    );
                    const estimatedTotal = vehicle.dailyRatePkr * rentalDays;

                    return (
                      <article
                        key={vehicle.id}
                        className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div>
                          <div className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden border-b border-zinc-100">
                            <ResilientImage
                              src={vehicle.imageUrl}
                              alt={`${vehicle.name} rental in ${vehicle.area}, Karachi`}
                              category={vehicle.category}
                              fallbackTitle={vehicle.name}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </div>

                          <div className="p-5 space-y-2.5">
                            {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                              {vehicle.category === 'car' ? 'Car' : 'Bike'} ·{' '}
                              {vehicle.bodyType} · {vehicle.area}
                            </p>

                            <h3 className="font-display text-lg font-bold text-zinc-950">
                              {vehicle.name}
                            </h3>

                            <p className="text-xs text-zinc-600">
                              {vehicle.specs.transmission} · {vehicle.specs.fuelType} ·{' '}
                              {vehicle.specs.seating}{' '}
                              {vehicle.specs.seating === 1 ? 'Rider' : 'Seats'} ·{' '}
                              {vehicle.category === 'car'
                                ? vehicle.specs.ac
                                  ? 'AC'
                                  : 'Non-AC'
                                : 'Helmet Included'}
                            </p>

                            {provider && (
                              <p className="text-xs text-zinc-500">
                                Provider: {provider.name}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-3 border-t border-zinc-100 space-y-4">
                          <div className="flex items-baseline justify-between gap-2">
                            <div>
                              <span className="font-display text-xl font-bold text-zinc-950 tabular-nums">
                                {formatPKR(vehicle.dailyRatePkr)}
                              </span>
                              <span className="text-xs text-zinc-500"> / day</span>
                            </div>
                            <span className="text-xs font-medium text-zinc-600 tabular-nums">
                              {rentalDays}d est: {formatPKR(estimatedTotal)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCompare(vehicle.id)}
                              aria-pressed={isCompared}
                              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                isCompared
                                  ? 'border-teal-700 bg-teal-50 text-teal-800'
                                  : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50'
                              }`}
                            >
                              {isCompared && <Check className="w-3.5 h-3.5" />}
                              {isCompared ? 'Compared' : 'Compare'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedVehicle(vehicle)}
                              className="flex-1 py-2 px-4 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              View & Book
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 3: How RideOn Works in Karachi */}
            <section className="bg-white border-t border-zinc-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950">
                    Built for Everyday & Occasion Travel in Karachi
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1.5">
                    Whether you need a fuel-efficient hatchback for University Road, a bike around Saddar, or an SUV for a coastal weekend, every listing shows upfront PKR pricing.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
                  <div className="space-y-2 border-t border-zinc-200 pt-5">
                    <p className="font-mono text-xs font-semibold text-teal-800">01.</p>
                    <h3 className="font-display text-lg font-semibold text-zinc-950">
                      Compare Cars & Bikes in PKR
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Review engine specs, mileage limits, security deposits, and chauffeur add-ons side by side before submitting a request.
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-zinc-200 pt-5">
                    <p className="font-mono text-xs font-semibold text-teal-800">02.</p>
                    <h3 className="font-display text-lg font-semibold text-zinc-950">
                      Pick Your Dates & Karachi Hub
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Choose pickup and return dates with neighborhood handovers across DHA, Clifton, PECHS, Gulshan-e-Iqbal, Saddar, and North Nazimabad.
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-zinc-200 pt-5">
                    <p className="font-mono text-xs font-semibold text-teal-800">03.</p>
                    <h3 className="font-display text-lg font-semibold text-zinc-950">
                      Direct Provider Coordination
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Track your booking request status in real time and contact verified Karachi rental offices directly for handover timing.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'compare' && (
          <CompareView
            vehicles={VEHICLES}
            selectedIds={compareIds}
            pickupDate={pickupDate}
            returnDate={returnDate}
            onToggleCompare={handleToggleCompare}
            onOpenVehicle={(v) => setSelectedVehicle(v)}
            onBackToFleet={() => handleNavigate('fleet')}
          />
        )}

        {activeView === 'bookings' && (
          <BookingsView
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onBookAgain={(vehicle) => setSelectedVehicle(vehicle)}
            onContactProvider={(provider, vehicleName) =>
              setContactTarget({ provider, vehicleName })
            }
            onBrowseFleet={() => handleNavigate('fleet')}
          />
        )}

        {activeView === 'providers' && (
          <ProvidersView
            inquiries={inquiries}
            onContactProvider={(provider) => setContactTarget({ provider })}
            onViewProviderFleet={(area) => {
              setSelectedArea(area);
              setCategoryFilter('all');
              handleNavigate('fleet');
            }}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profile={profile}
            bookings={bookings}
            inquiriesCount={inquiries.length}
            onSaveProfile={handleSaveProfile}
            onNavigateBookings={() => handleNavigate('bookings')}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-zinc-950">
              RideOn — Your Journey Starts Here!
            </p>
            <p className="text-xs text-zinc-500">
              Created by Nexclus Tech · Made for easier and smarter travel in Karachi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
            <button
              type="button"
              onClick={() => handleNavigate('fleet')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Fleet
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('compare')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('bookings')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('providers')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Providers
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Profile
            </button>
          </div>
        </div>
      </footer>

      {/* Vehicle Detail & Booking Modal */}
      {selectedVehicle && (
        <VehicleDetailModal
          vehicle={selectedVehicle}
          initialPickupDate={pickupDate}
          initialReturnDate={returnDate}
          initialArea={selectedArea}
          profile={profile}
          onClose={() => setSelectedVehicle(null)}
          onSubmitBooking={handleSubmitBooking}
          onGoToBookings={() => handleNavigate('bookings')}
          onContactProvider={(provider, vehicleName) => {
            setSelectedVehicle(null);
            setContactTarget({ provider, vehicleName });
          }}
        />
      )}

      {/* Contact Rental Provider Modal */}
      {contactTarget && (
        <ContactProviderModal
          provider={contactTarget.provider}
          initialVehicleName={contactTarget.vehicleName}
          profile={profile}
          onClose={() => setContactTarget(null)}
          onSubmitInquiry={handleSubmitInquiry}
        />
      )}
    </div>
  );
}
