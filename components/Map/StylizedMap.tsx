
import React, { useEffect, useRef, useState } from 'react';
import { Location, RideStatus } from '../../types';
import { Crosshair } from 'lucide-react';

// Declare Leaflet global type
declare const L: any;

interface StylizedMapProps {
  pickup: Location | null;
  dropoff: Location | null;
  currentCarPosition?: Location;
  status: RideStatus;
  availableLocations: Location[];
  onLocationSelect: (loc: Location) => void;
  selectionMode: 'pickup' | 'dropoff' | 'none';
}

const StylizedMap: React.FC<StylizedMapProps> = ({
  pickup,
  dropoff,
  currentCarPosition,
  status,
  onLocationSelect,
  selectionMode
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const routeLineRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<Location | null>(null);

  // --- Initialize Map & Handle Resize ---
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (typeof L === 'undefined') {
        console.error("Leaflet not loaded");
        return;
    }

    // 1. Initialize Map
    // Check if map already exists (react strict mode safety)
    if (mapInstanceRef.current) {
        // We reuse the instance if possible, or destroy it properly
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
    }

    const defaultLat = 12.9716;
    const defaultLng = 77.5946;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false,
      center: [defaultLat, defaultLng],
      zoom: 13
    });

    // Add CartoDB Voyager Tiles (Clean, good for apps)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 20,
      subdomains: 'abcd',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    mapInstanceRef.current = map;

    // 2. Click Handler
    map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      // Only allow selection if mode is not none
      if (selectionMode !== 'none') {
        onLocationSelect({
            lat,
            lng,
            name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        });
      }
    });

    // 3. Geolocation (Initial)
    map.locate({ setView: true, maxZoom: 16 });
    
    map.on('locationfound', (e: any) => {
        const { lat, lng } = e.latlng;
        setUserLocation({ lat, lng, name: 'My Location' });
        
        // Add User Dot (Only if we don't have a car position already acting as "User")
        // If currentCarPosition is provided, that usually takes precedence as the "Active Entity"
        if (!currentCarPosition) {
             if (markersRef.current['user']) {
                 map.removeLayer(markersRef.current['user']);
            }
            markersRef.current['user'] = L.circleMarker([lat, lng], {
                radius: 8,
                fillColor: "#3b82f6",
                color: "#fff",
                weight: 3,
                opacity: 1,
                fillOpacity: 1
            }).addTo(map);
        }
    });

    // 4. Resize Observer to fix "Grey Map" issue when layout changes
    const resizeObserver = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
        }
    });
    resizeObserver.observe(mapContainerRef.current);

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      resizeObserver.disconnect();
    };
  }, []); // Run once on mount

  // --- Handle Markers & Routes ---
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Helper to add/update marker
    const updateMarker = (type: 'pickup' | 'dropoff' | 'car', loc: Location | null | undefined, iconColor: string) => {
      if (loc) {
        // Remove existing if any
        if (markersRef.current[type]) {
            map.removeLayer(markersRef.current[type]);
        }

        const iconHtml = type === 'car' 
           ? `<div style="font-size: 24px; line-height: 1; transform: translate(-2px, -2px);">🚕</div>`
           : `<div style="color: ${iconColor}; filter: drop-shadow(0px 2px 2px rgba(0,0,0,0.3));">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" stroke="white" stroke-width="2.5">
                   <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"></path>
                </svg>
              </div>`;
        
        const icon = L.divIcon({
            className: 'custom-pin',
            html: iconHtml,
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -36]
        });

        const marker = L.marker([loc.lat, loc.lng], { icon }).addTo(map);
        markersRef.current[type] = marker;
      } else {
        if (markersRef.current[type]) {
          map.removeLayer(markersRef.current[type]);
          delete markersRef.current[type];
        }
      }
    };

    updateMarker('pickup', pickup, '#16a34a'); // Green
    updateMarker('dropoff', dropoff, '#dc2626'); // Red
    updateMarker('car', currentCarPosition, '#ca8a04'); // Yellow/Car

    // Draw Route
    if (routeLineRef.current) {
        map.removeLayer(routeLineRef.current);
        routeLineRef.current = null;
    }

    if (pickup && dropoff) {
      const bounds = L.latLngBounds([pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]);
      map.fitBounds(bounds, { padding: [80, 80] });

      routeLineRef.current = L.polyline([[pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]], {
          color: '#0284c7', // Sky 600
          weight: 5,
          opacity: 0.8,
          lineCap: 'round',
          dashArray: '1, 10' // Dots while waiting, solid if real routing was implemented
      }).addTo(map);
    } 
    // Logic for Driver View: If no route, but we have a car position, center on car (if tracking)
    // But be careful not to jerk map around if user is panning.
    // We only center initially or if a specific 're-center' trigger happens.
    // For now, we leave manual panning.
    else if (pickup && !dropoff && status === RideStatus.IDLE) {
        map.flyTo([pickup.lat, pickup.lng], 15);
    }

  }, [pickup, dropoff, currentCarPosition, status]);

  const handleLocateMe = () => {
      const map = mapInstanceRef.current;
      if (map) {
          map.locate({ setView: true, maxZoom: 16 });
      }
  };

  return (
    <div className="relative w-full h-full group">
        <div ref={mapContainerRef} className="w-full h-full z-0 bg-slate-100" />
        
        {/* Instruction Overlay */}
       {selectionMode !== 'none' && (
           <div className="absolute top-6 left-0 right-0 flex justify-center z-[400] pointer-events-none">
               <div className="bg-slate-900/90 text-white px-5 py-2.5 rounded-full text-sm font-medium animate-bounce shadow-xl backdrop-blur-sm border border-slate-700">
                   Tap map to set <span className="text-sky-400 font-bold uppercase">{selectionMode}</span>
               </div>
           </div>
       )}

       {/* Locate Me Button */}
       <button 
         onClick={handleLocateMe}
         className="absolute bottom-6 right-6 z-[400] bg-white p-3 rounded-full shadow-lg text-slate-700 hover:bg-sky-50 hover:text-sky-600 transition-colors border border-slate-200"
         title="Locate Me"
       >
           <Crosshair size={24} />
       </button>
    </div>
  );
};

export default StylizedMap;
