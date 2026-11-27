import { useEffect, useState } from 'react';
import { Check, Copy, Phone, Send, X } from 'lucide-react';
import { ProviderInquiry, RentalProvider, UserProfile } from '../types/rideon';

interface ContactProviderModalProps {
  provider: RentalProvider;
  initialVehicleName?: string;
  profile: UserProfile;
  onClose: () => void;
  onSubmitInquiry: (inquiry: ProviderInquiry) => void;
}

export function ContactProviderModal({
  provider,
  initialVehicleName,
  profile,
  onClose,
  onSubmitInquiry,
}: ContactProviderModalProps) {
  const [senderName, setSenderName] = useState(profile.fullName);
  const [senderPhone, setSenderPhone] = useState(profile.phone);
  const [preferredDates, setPreferredDates] = useState('');
  const [message, setMessage] = useState(
    initialVehicleName
      ? `Assalam-o-Alaikum, I would like to confirm availability and pickup details for the ${initialVehicleName}.`
      : `Assalam-o-Alaikum, I would like to inquire about vehicle availability in ${provider.area}.`
  );
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(provider.whatsapp);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setCopiedPhone(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderPhone.trim() || !message.trim()) return;

    onSubmitInquiry({
      id: `inq-${Date.now()}`,
      providerId: provider.id,
      providerName: provider.name,
      vehicleName: initialVehicleName,
      senderName: senderName.trim(),
      senderPhone: senderPhone.trim(),
      preferredDates: preferredDates.trim() || 'Flexible dates',
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    setSentSuccess(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-provider-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-lg rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Direct Provider Desk · {provider.area}
            </p>
            <h2
              id="contact-provider-title"
              className="font-display text-xl font-bold text-zinc-950"
            >
              {provider.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="w-9 h-9 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Direct Phone / WhatsApp Strip */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs text-zinc-500">WhatsApp & Direct Booking Line</p>
              <p className="font-mono text-sm font-semibold text-zinc-950 tabular-nums flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-teal-700" />
                {provider.whatsapp}
              </p>
              <p className="text-xs text-zinc-500">{provider.operatingHours}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 transition-colors shrink-0 cursor-pointer"
            >
              {copiedPhone ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Number
                </>
              )}
            </button>
          </div>

          {sentSuccess ? (
            <div className="p-5 rounded-xl bg-teal-50 border border-teal-200 space-y-3">
              <p className="text-sm font-semibold text-teal-900">
                Message sent to {provider.name}
              </p>
              <p className="text-sm text-teal-800">
                Your inquiry has been logged in your Providers view. {provider.responseTime} on{' '}
                <span className="font-mono">{senderPhone}</span>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Your Name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="inq-phone"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Mobile Number
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-700"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inq-dates"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Preferred Dates / Pickup Area (Optional)
                </label>
                <input
                  id="inq-dates"
                  type="text"
                  placeholder="e.g. Dec 4 – Dec 6, DHA Phase 6"
                  value={preferredDates}
                  onChange={(e) => setPreferredDates(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-message"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Message
                </label>
                <textarea
                  id="inq-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Send Message to Provider
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
