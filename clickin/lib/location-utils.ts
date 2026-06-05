import { useState, useEffect } from 'react';

/**
 * Calculates the great-circle distance between two points on a sphere
 * using the Haversine formula.
 * @returns Distance in meters
 */
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = 
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Formats distance logically for the UI.
 * If distance < 1000m -> shows meters (e.g., "120m away")
 * If distance >= 1000m -> shows km (e.g., "1.2km away")
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * React Hook to access and track the user's current live location.
 */
export function useUserLocation() {
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    // Try to get cached position quickly first
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLoc([pos.coords.latitude, pos.coords.longitude]),
      (err) => console.warn("Initial location fetch failed:", err.message),
      { maximumAge: 60000, timeout: 5000 }
    );

    // Set up watcher for live updates
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLoc([pos.coords.latitude, pos.coords.longitude]);
        setError(null);
      },
      (err) => {
        console.warn("Geolocation error:", err.message);
        setError("Location access denied or unavailable");
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return { userLoc, error };
}
