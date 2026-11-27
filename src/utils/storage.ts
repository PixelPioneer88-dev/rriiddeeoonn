import { DEFAULT_USER_PROFILE, getInitialSeedBookings } from '../data/karachiFleet';
import { BookingRequest, ProviderInquiry, UserProfile } from '../types/rideon';

const BOOKINGS_KEY = 'rideon_karachi_bookings_v1';
const PROFILE_KEY = 'rideon_karachi_profile_v1';
const INQUIRIES_KEY = 'rideon_karachi_inquiries_v1';

export function loadBookings(): BookingRequest[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) {
      const seed = getInitialSeedBookings();
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : getInitialSeedBookings();
  } catch {
    return getInitialSeedBookings();
  }
}

export function saveBookings(bookings: BookingRequest[]): void {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // Storage quota or private browsing fallback
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_USER_PROFILE));
      return DEFAULT_USER_PROFILE;
    }
    return { ...DEFAULT_USER_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Storage quota or private browsing fallback
  }
}

export function loadInquiries(): ProviderInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiries(inquiries: ProviderInquiry[]): void {
  try {
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries));
  } catch {
    // Storage quota or private browsing fallback
  }
}
