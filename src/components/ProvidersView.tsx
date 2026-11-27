import { useState } from 'react';
import { Check, Copy, MapPin, MessageSquare, Phone } from 'lucide-react';
import { KARACHI_AREAS, RENTAL_PROVIDERS, VEHICLES } from '../data/karachiFleet';
import { KarachiArea, ProviderInquiry, RentalProvider } from '../types/rideon';

interface ProvidersViewProps {
  inquiries: ProviderInquiry[];
  onContactProvider: (provider: RentalProvider) => void;
  onViewProviderFleet: (area: KarachiArea) => void;
}

export function ProvidersView({
  inquiries,
  onContactProvider,
  onViewProviderFleet,
}: ProvidersViewProps) {
  const [selectedArea, setSelectedArea] = useState<'All' | KarachiArea>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredProviders =
    selectedArea === 'All'
      ? RENTAL_PROVIDERS
      : RENTAL_PROVIDERS.filter((p) => p.area === selectedArea);

  const handleCopyPhone = async (providerId: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(providerId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-950">
            Karachi Rental Providers
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            Connect directly with verified neighborhood rental offices across Karachi for pickup coordination, custom rates, or fleet inquiries.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="provider-area-filter" className="text-xs font-medium text-zinc-500">
            Filter Area
          </label>
          <select
            id="provider-area-filter"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value as 'All' | KarachiArea)}
            className="px-3 py-2 text-sm bg-white border border-zinc-300 rounded-lg text-zinc-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
          >
            <option value="All">All Karachi Areas</option>
            {KARACHI_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProviders.map((provider) => {
          const matchingVehicles = VEHICLES.filter((v) => v.providerId === provider.id);
          return (
            <article
              key={provider.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {provider.area} · Est. {provider.establishedYear}
                </p>
                <h2 className="font-display text-xl font-bold text-zinc-950">
                  {provider.name}
                </h2>
                <p className="text-sm text-zinc-600 flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  <span>{provider.address}</span>
                </p>

                <div className="pt-2 border-t border-zinc-100 space-y-1.5 text-sm">
                  <p className="text-zinc-800 font-mono text-xs tabular-nums flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-teal-700" />
                    <span>{provider.whatsapp}</span>
                    <span className="text-zinc-300" aria-hidden="true">
                      /
                    </span>
                    <span className="text-zinc-500">{provider.phone}</span>
                  </p>
                  <p className="text-xs text-zinc-600">
                    {provider.operatingHours} · {provider.responseTime}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {provider.specialties.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>
                    {matchingVehicles.length} featured on RideOn ({provider.fleetCount} total fleet)
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewProviderFleet(provider.area)}
                    className="font-medium text-teal-700 hover:text-teal-800 hover:underline cursor-pointer"
                  >
                    See Vehicles
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onContactProvider(provider)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Send Message
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyPhone(provider.id, provider.whatsapp)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-xs font-medium hover:bg-zinc-50 transition-colors cursor-pointer"
                    aria-label={`Copy WhatsApp number for ${provider.name}`}
                  >
                    {copiedId === provider.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-teal-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sent Inquiries History */}
      <div className="pt-4 border-t border-zinc-200 space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-zinc-950">
            Recent Provider Inquiries
          </h2>
          <p className="text-sm text-zinc-600 mt-0.5">
            Messages sent directly to Karachi rental desks are saved here for reference.
          </p>
        </div>

        {inquiries.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-6 text-sm text-zinc-500">
            No messages sent yet. Use "Send Message" on any provider card above to ask about availability or custom pickup times.
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="font-semibold text-zinc-900">{inq.providerName}</span>
                    {inq.vehicleName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{inq.vehicleName}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{inq.preferredDates}</span>
                  </div>
                  <p className="text-sm text-zinc-700">{inq.message}</p>
                </div>
                <div className="text-xs text-zinc-500 tabular-nums shrink-0 sm:text-right">
                  <p>{new Date(inq.createdAt).toLocaleDateString('en-PK')}</p>
                  <p>{inq.senderPhone}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
