import type { Database } from './database.types';

export type RequestRow = Database['public']['Tables']['service_requests']['Row'];
export type ProviderRow = Database['public']['Tables']['providers']['Row'];

export const nextStatus: Record<string, RequestRow['status'] | undefined> = {
  accepted: 'enroute',
  enroute: 'arrived',
  arrived: 'in_progress',
  in_progress: 'completed',
};

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const radiusKm = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const term = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * radiusKm * Math.asin(Math.sqrt(term));
}
