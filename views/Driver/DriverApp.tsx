
import React, { useState, useEffect } from 'react';
import { Driver, RideRequest, RideStatus, Location } from '../../types';
import { MOCK_DRIVER } from '../../constants';
import StylizedMap from '../../components/Map/StylizedMap';
import { searchRealPlaces, reverseGeocode } from '../../services/mapService'; // Re-use geocoding if needed
import { MapPin, Navigation, Power, Banknote, CheckCircle, Crosshair } from 'lucide-react';

interface DriverAppProps {
  onLogout: () => void;
}

const DriverApp: React.FC<DriverAppProps> = ({ onLogout }) => {
  const [driver, setDriver] = useState<Driver>(MOCK_DRIVER);
  const [activeRequest, setActiveRequest] = useState<RideRequest | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [myLocation, setMyLocation] = useState<Location | null>(null);

  // 1. Track Real Driver Location
  useEffect(() => {
    // Get initial
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            setMyLocation({ 
                lat: pos.coords.latitude, 
                lng: pos.coords.longitude, 
                name: 'My Vehicle' 
            });
        },
        (err) => console.error("Driver Location Error:", err),
        { enableHighAccuracy: true }
    );

    // Watch for updates (simulating driving)
    const watchId = navigator.geolocation.watchPosition(
        (pos) => {
            setMyLocation({ 
                lat: pos.coords.latitude, 
                lng: pos.coords.longitude, 
                name: 'My Vehicle' 
            });
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Helper to get random nearby coordinates
  const getRandomNearby = (baseLat: number, baseLng: number, radiusKm: number) => {
      const r = radiusKm / 111; // approx degrees
      const u = Math.random();
      const v = Math.random();
      const w = r * Math.sqrt(u);
      const t = 2 * Math.PI * v;
      const x = w * Math.cos(t);
      const y = w * Math.sin(t);
      const newLat = x + baseLat;
      const newLng = y + baseLng; // approx, ignores cos(lat) shrinking but fine for small distances
      return { lat: newLat, lng: newLng };
  };

  // Simulate incoming request when online
  const toggleOnline = () => {
    const newState = !isOnline;
    setIsOnline(newState);

    if (newState && !activeRequest) {
        // Generate a request NEAR the driver's current location
        const baseLat = myLocation?.lat || 12.9716;
        const baseLng = myLocation?.lng || 77.5946;

        // Pickup is 0.5 - 1.5 km away
        const pickupCoords = getRandomNearby(baseLat, baseLng, 1.5);
        // Dropoff is 3 - 8 km away from Pickup
        const dropoffCoords = getRandomNearby(pickupCoords.lat, pickupCoords.lng, 5.0);

        setTimeout(async () => {
            // Try to get real names if possible, else fallback
            let pickupName = "Pickup Point";
            let dropoffName = "Drop Destination";
            
            try {
               const pName = await reverseGeocode(pickupCoords.lat, pickupCoords.lng);
               const dName = await reverseGeocode(dropoffCoords.lat, dropoffCoords.lng);
               pickupName = pName.name;
               dropoffName = dName.name;
            } catch(e) {}

            setActiveRequest({
                id: 'REQ-' + Math.floor(Math.random() * 9000),
                pickup: { name: pickupName, lat: pickupCoords.lat, lng: pickupCoords.lng },
                dropoff: { name: dropoffName, lat: dropoffCoords.lat, lng: dropoffCoords.lng },
                fare: Math.floor(150 + Math.random() * 300),
                distance: parseFloat((Math.random() * 5 + 2).toFixed(1)),
                status: RideStatus.SEARCHING,
                otp: Math.floor(1000 + Math.random() * 9000).toString(),
                riderName: ['Rahul', 'Priya', 'Amit', 'Sneha'][Math.floor(Math.random() * 4)],
                vehicleType: 'Sedan'
            });
        }, 3000);
    } else if (!newState) {
        setActiveRequest(null);
    }
  };

  const acceptRide = () => {
    if (activeRequest) {
        setActiveRequest({ ...activeRequest, status: RideStatus.CONFIRMED });
    }
  };

  const completeRide = () => {
      if(activeRequest) {
          setDriver(prev => ({
              ...prev,
              totalEarnings: prev.totalEarnings + activeRequest.fare,
              todayRides: prev.todayRides + 1
          }));
          setActiveRequest(null);
      }
  };

  return (
    <div className="h-full w-full bg-slate-100 flex flex-col relative">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 shadow-md z-30 relative">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold">Vrooom Partner</h1>
                    <p className="text-xs text-slate-400">{driver.vehicle} • {driver.vehicleNumber}</p>
                </div>
                <div className="flex items-center gap-3">
                     <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${isOnline ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                         <Power size={12} /> {isOnline ? 'ONLINE' : 'OFFLINE'}
                     </div>
                     <button onClick={onLogout} className="text-xs underline text-slate-400">Logout</button>
                </div>
            </div>
        </div>

        {/* Map Layer */}
        <div className="absolute inset-0 top-16 z-0">
             <StylizedMap 
                pickup={activeRequest?.pickup || null}
                dropoff={activeRequest?.dropoff || null}
                currentCarPosition={myLocation || undefined}
                status={activeRequest?.status || RideStatus.IDLE}
                selectionMode="none" // Drivers don't select points
                onLocationSelect={() => {}} 
                availableLocations={[]}
            />
        </div>

        {/* Content Overlay */}
        <div className="flex-1 relative z-10 pointer-events-none">
             
             {/* Offline Overlay */}
             {!isOnline && (
                 <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white pointer-events-auto">
                     <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-700">
                         <Power size={40} className="text-slate-400" />
                     </div>
                     <h2 className="text-2xl font-bold mb-2">You are Offline</h2>
                     <p className="text-slate-400 mb-6">Go online to start receiving rides</p>
                     <button onClick={toggleOnline} className="bg-green-500 text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-green-600 shadow-lg shadow-green-900/50 transition-transform hover:scale-105 active:scale-95">
                         GO ONLINE
                     </button>
                 </div>
             )}

             {/* Ride Request Card - Incoming */}
             {isOnline && activeRequest && activeRequest.status === RideStatus.SEARCHING && (
                 <div className="absolute bottom-4 left-4 right-4 bg-white p-6 rounded-2xl shadow-2xl animate-slide-up border-l-8 border-yellow-400 pointer-events-auto">
                     <div className="flex justify-between items-start mb-4">
                         <div>
                            <h3 className="text-2xl font-bold text-slate-900">New Request</h3>
                            <p className="text-slate-500 text-sm">{activeRequest.distance} km trip • {activeRequest.vehicleType}</p>
                         </div>
                         <div className="text-right">
                             <h2 className="text-3xl font-bold text-slate-900">₹{activeRequest.fare}</h2>
                             <p className="text-xs text-slate-400">Est. Earning</p>
                         </div>
                     </div>
                     
                     <div className="space-y-4 mb-6">
                         <div className="flex items-center gap-3">
                             <div className="w-8 flex flex-col items-center">
                                 <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                 <div className="h-8 w-0.5 bg-slate-200"></div>
                                 <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                             </div>
                             <div className="flex-1 space-y-4">
                                 <div>
                                     <p className="text-xs text-slate-400 uppercase font-bold">Pickup</p>
                                     <p className="font-bold text-slate-800 truncate">{activeRequest.pickup.name}</p>
                                 </div>
                                 <div>
                                     <p className="text-xs text-slate-400 uppercase font-bold">Dropoff</p>
                                     <p className="font-bold text-slate-800 truncate">{activeRequest.dropoff.name}</p>
                                 </div>
                             </div>
                         </div>
                     </div>

                     <div className="flex gap-3">
                         <button onClick={() => setActiveRequest(null)} className="flex-1 py-4 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200">
                             DECLINE
                         </button>
                         <button onClick={acceptRide} className="flex-1 py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 relative overflow-hidden group">
                             <span className="relative z-10 group-hover:tracking-wider transition-all">ACCEPT RIDE</span>
                             <div className="absolute inset-0 bg-green-500/20 animate-pulse"></div>
                         </button>
                     </div>
                 </div>
             )}

             {/* Active Ride UI - In Progress */}
             {isOnline && activeRequest && activeRequest.status === RideStatus.CONFIRMED && (
                 <div className="absolute bottom-0 left-0 w-full bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] pointer-events-auto">
                     <div className="p-6">
                         <div className="flex justify-between items-center mb-6">
                             <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-xl">
                                     {activeRequest.riderName.charAt(0)}
                                 </div>
                                 <div>
                                     <h3 className="font-bold text-lg">{activeRequest.riderName}</h3>
                                     <p className="text-green-600 text-sm font-medium flex items-center gap-1">
                                         <CheckCircle size={12}/> Verified Payment
                                     </p>
                                 </div>
                             </div>
                             <a href={`https://www.google.com/maps/dir/?api=1&destination=${activeRequest.dropoff.lat},${activeRequest.dropoff.lng}`} target="_blank" rel="noreferrer" className="bg-sky-100 p-3 rounded-full text-sky-600 hover:bg-sky-200 transition-colors">
                                 <Navigation size={24} />
                             </a>
                         </div>

                         <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 flex justify-between items-center">
                             <span className="text-slate-500 font-medium">Collect OTP</span>
                             <span className="text-3xl font-mono font-bold tracking-wider text-slate-800">{activeRequest.otp}</span>
                         </div>

                         <button onClick={completeRide} className="w-full bg-green-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-green-600 transition-all flex items-center justify-center gap-2">
                             COMPLETE RIDE
                         </button>
                     </div>
                 </div>
             )}
        </div>
    </div>
  );
};

export default DriverApp;
