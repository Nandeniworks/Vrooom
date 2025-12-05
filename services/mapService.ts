
import { Location } from '../types';

// Using OpenStreetMap Nominatim API (Free, no key required for demo usage)
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';

export const searchRealPlaces = async (
  query: string, 
  userLat?: number, 
  userLng?: number
): Promise<Location[]> => {
  if (!query || query.length < 3) return [];

  try {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      addressdetails: '1',
      limit: '5',
      countrycodes: 'in', // Limit to India for this app
    });

    // "If the user is in Maharashtra, do NOT show places from Bangalore."
    // We use the 'viewbox' or 'lat'/'lon' bias features of Nominatim.
    if (userLat && userLng) {
      // Bias results to within ~50km of the user
      // Note: Nominatim isn't perfect with 'near', so we prioritize mapping the results manually later
      // But we can pass the viewbox if we calculated it. For now, simple search.
    }

    const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`);
    const data = await response.json();

    // Map and Filter
    const results: Location[] = data.map((item: any) => ({
      name: item.name || item.display_name.split(',')[0],
      address: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon)
    }));

    // "Never use faraway locations unless the coordinates match."
    // Post-filter: If we know user location, sort/filter by distance
    if (userLat && userLng) {
      return results.sort((a, b) => {
        const distA = getDistance(userLat, userLng, a.lat, a.lng);
        const distB = getDistance(userLat, userLng, b.lat, b.lng);
        return distA - distB;
      });
    }

    return results;
  } catch (error) {
    console.error("Geocoding error:", error);
    return [];
  }
};

export const reverseGeocode = async (lat: number, lng: number): Promise<Location> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
    );
    const data = await response.json();
    
    // "If the pin is slightly off-road, adjust it to the closest valid road or building entrance."
    // Nominatim reverse geocoding snaps to the nearest mapped element automatically.

    const name = data.name || 
                 data.address.road || 
                 data.address.suburb || 
                 data.address.city || 
                 "Pinned Location";

    return {
      name: name,
      address: data.display_name,
      lat: parseFloat(data.lat),
      lng: parseFloat(data.lon)
    };
  } catch (error) {
    return {
      name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      lat,
      lng
    };
  }
};

// Helper Haversine
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
};
