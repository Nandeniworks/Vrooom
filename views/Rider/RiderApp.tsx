
import React, { useState, useEffect, useRef } from 'react';
import { Location, RideStatus, VehicleOption, RideRequest } from '../../types';
import { VEHICLES } from '../../constants';
import StylizedMap from '../../components/Map/StylizedMap';
import { Search, MapPin, CreditCard, Clock, Star, Phone, MessageSquare, ShieldCheck, LogOut, Car, Navigation, AlertCircle } from 'lucide-react';
import { getSmartRideSuggestion, correctLocationWithAI } from '../../services/gemini';
import { searchRealPlaces, reverseGeocode } from '../../services/mapService';

interface RiderAppProps {
  onLogout: () => void;
}

const RiderApp: React.FC<RiderAppProps> = ({ onLogout }) => {
  // Ride State
  const [pickup, setPickup] = useState<Location | null>(null);
  const [dropoff, setDropoff] = useState<Location | null>(null);
  const [status, setStatus] = useState<RideStatus>(RideStatus.IDLE);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption | null>(null);
  const [rideDetails, setRideDetails] = useState<RideRequest | null>(null);
  const [carPos, setCarPos] = useState<Location | null>(null);
  
  // Input State
  const [pickupInput, setPickupInput] = useState('');
  const [dropoffInput, setDropoffInput] = useState('');
  const [activeInput, setActiveInput] = useState<'pickup' | 'dropoff' | null>(null);
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // User Real Location
  const [userRealLocation, setUserRealLocation] = useState<{lat: number, lng: number} | null>(null);

  // AI State
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Initialize: Get Real User Location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserRealLocation({ lat: latitude, lng: longitude });
        
        // Initial Reverse Geocode for Pickup
        reverseGeocode(latitude, longitude).then(loc => {
            if (!pickup) {
                setPickup({ ...loc, name: "Current Location" });
                setPickupInput("Current Location");
            }
        });
      },
      (err) => console.error("Location access denied", err),
      { enableHighAccuracy: true }
    );
  }, []);

  // Determine current selection mode
  const selectionMode = activeInput 
    ? activeInput 
    : (!pickup ? 'pickup' : (!dropoff ? 'dropoff' : 'none'));

  const calculateDistance = (loc1: Location, loc2: Location) => {
    const R = 6371; 
    const dLat = (loc2.lat - loc1.lat) * (Math.PI / 180);
    const dLon = (loc2.lng - loc1.lng) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(loc1.lat * (Math.PI / 180)) * Math.cos(loc2.lat * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
    return R * c; 
  };

  const isTypingRef = useRef(false);

  // Sync state changes to inputs
  useEffect(() => {
    if (!isTypingRef.current && pickup) {
        // Don't overwrite if user typed something specific unless it matches coord
        if (pickup.name === "Current Location" || pickup.name.includes(",")) {
             setPickupInput(pickup.name);
        }
    }
  }, [pickup]);

  useEffect(() => {
    if (!isTypingRef.current && dropoff) {
        setDropoffInput(dropoff.name);
    }
  }, [dropoff]);

  // Handle Typing with Debounce
  useEffect(() => {
      const timer = setTimeout(async () => {
          if (activeInput && isTypingRef.current) {
              const query = activeInput === 'pickup' ? pickupInput : dropoffInput;
              if (query.length > 2) {
                  setIsSearching(true);
                  // "Use the user’s live coordinates to determine the closest correct location."
                  const results = await searchRealPlaces(query, userRealLocation?.lat, userRealLocation?.lng);
                  setSuggestions(results);
                  setIsSearching(false);
              } else {
                  setSuggestions([]);
              }
          }
      }, 500); // 500ms debounce
      return () => clearTimeout(timer);
  }, [pickupInput, dropoffInput, activeInput, userRealLocation]);

  const handleInputChange = (type: 'pickup' | 'dropoff', value: string) => {
    isTypingRef.current = true;
    if (type === 'pickup') {
        setPickupInput(value);
        if (value === '') setPickup(null);
    } else {
        setDropoffInput(value);
        if (value === '') setDropoff(null);
    }
  };

  const handleSuggestionSelect = (loc: Location) => {
    isTypingRef.current = false;
    
    // "Never auto-correct to another city... unless the coordinates match."
    // We trust the selected suggestion from the filtered list.
    
    if (activeInput === 'pickup') {
        setPickup(loc);
        setPickupInput(loc.name);
    } else if (activeInput === 'dropoff') {
        if (pickup && calculateDistance(pickup, loc) < 0.05) {
             alert("Pickup and Dropoff are too close.");
             return;
        }
        setDropoff(loc);
        setDropoffInput(loc.name);
    }
    
    setActiveInput(null);
    setSuggestions([]);
  };

  const handleKeyDown = async (e: React.KeyboardEvent, type: 'pickup' | 'dropoff') => {
      if (e.key === 'Enter') {
          e.preventDefault();
          isTypingRef.current = false;
          
          const inputValue = type === 'pickup' ? pickupInput : dropoffInput;
          if (!inputValue.trim()) return;

          // If no suggestions selected, do a best-effort search
          setIsSearching(true);
          const results = await searchRealPlaces(inputValue, userRealLocation?.lat, userRealLocation?.lng);
          setIsSearching(false);

          if (results.length > 0) {
              // Pick the best one (closest to user if possible)
              const bestMatch = results[0];
              if (type === 'pickup') setPickup(bestMatch);
              else setDropoff(bestMatch);
              
              // Optional: Run through Gemini for "Validation"
              const context = `User Lat: ${userRealLocation?.lat}, User Lng: ${userRealLocation?.lng}`;
              correctLocationWithAI(inputValue, context).then(res => console.log("AI Correction Check:", res));

          } else {
              alert("Location not found. Please try a different name or pin on map.");
          }
          
          setActiveInput(null);
          setSuggestions([]);
      }
  };

  // Handle Map Click (Reverse Geocode)
  const handleMapLocationSelect = async (loc: Location) => {
      isTypingRef.current = false;
      
      // Fetch real address for this pin
      const realAddress = await reverseGeocode(loc.lat, loc.lng);
      
      if (selectionMode === 'pickup') {
          setPickup(realAddress);
          setPickupInput(realAddress.name);
          setActiveInput(null); 
      } else if (selectionMode === 'dropoff') {
           if (pickup && calculateDistance(pickup, realAddress) < 0.05) {
              alert("Pickup and Dropoff are too close.");
              return;
          }
          setDropoff(realAddress);
          setDropoffInput(realAddress.name);
          setActiveInput(null);
      }
  };

  const handleUseCurrentLocation = () => {
      navigator.geolocation.getCurrentPosition((pos) => {
          const loc = {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              name: "Current Location"
          };
          setPickup(loc);
          setPickupInput("Current Location");
          setActiveInput(null);
          setUserRealLocation({ lat: loc.lat, lng: loc.lng });
      }, (err) => {
          console.error(err);
          alert("Could not get your location. Please enable permissions.");
      });
  };

  const calculateFare = (vehicle: VehicleOption) => {
    if (!pickup || !dropoff) return 0;
    const dist = calculateDistance(pickup, dropoff);
    const fare = Math.round(vehicle.basePrice + (dist * vehicle.pricePerKm));
    return Math.max(fare, vehicle.basePrice);
  };

  const handleBookRide = () => {
    if (!pickup || !dropoff || !selectedVehicle) return;
    setStatus(RideStatus.SEARCHING);
    
    setTimeout(() => {
        const dist = calculateDistance(pickup, dropoff);
        const newRide: RideRequest = {
            id: 'RIDE-' + Math.floor(Math.random() * 10000),
            pickup,
            dropoff,
            fare: calculateFare(selectedVehicle),
            distance: parseFloat(dist.toFixed(2)),
            status: RideStatus.CONFIRMED,
            otp: Math.floor(1000 + Math.random() * 9000).toString(),
            riderName: 'You',
            vehicleType: selectedVehicle.type
        };
        setRideDetails(newRide);
        setStatus(RideStatus.CONFIRMED);
        setCarPos(pickup); 
    }, 2500);
  };

  const handleStartRide = () => {
    setStatus(RideStatus.IN_PROGRESS);
    let progress = 0;
    const interval = setInterval(() => {
        progress += 0.05;
        if (progress >= 1) {
            clearInterval(interval);
            setStatus(RideStatus.COMPLETED);
            setCarPos(dropoff);
        } else {
            if (pickup && dropoff) {
                setCarPos({
                    lat: pickup.lat + (dropoff.lat - pickup.lat) * progress,
                    lng: pickup.lng + (dropoff.lng - pickup.lng) * progress,
                    name: 'Moving'
                });
            }
        }
    }, 200);
  };

  const handleAiAsk = async () => {
    if(!aiQuery.trim()) return;
    setIsAiLoading(true);
    const res = await getSmartRideSuggestion(aiQuery);
    setAiResponse(res);
    setIsAiLoading(false);
  };

  const resetRide = () => {
      setStatus(RideStatus.IDLE);
      setPickup(null);
      setDropoff(null);
      setPickupInput("");
      setDropoffInput("");
      setRideDetails(null);
      setCarPos(null);
      setSelectedVehicle(null);
  };

  return (
    <div className="relative h-full w-full flex flex-col md:flex-row">
      {/* Map Area */}
      <div className={`relative h-1/2 md:h-full transition-all duration-300 ${status === RideStatus.IDLE ? 'md:w-2/3' : 'md:w-1/2'} w-full`}>
        <StylizedMap 
            pickup={pickup} 
            dropoff={dropoff} 
            availableLocations={[]} // Not used anymore as we use real search
            onLocationSelect={handleMapLocationSelect}
            selectionMode={selectionMode} 
            status={status}
            currentCarPosition={carPos || undefined}
        />
        
        {/* Top Controls */}
        <div className="absolute top-4 left-4 z-[400] flex gap-2">
            <button onClick={onLogout} className="bg-white p-2 rounded-full shadow-lg hover:bg-red-50 text-red-500">
                <LogOut size={20} />
            </button>
        </div>
      </div>

      {/* Control Panel */}
      <div className="relative h-1/2 md:h-full bg-white shadow-2xl z-20 flex flex-col overflow-y-auto w-full md:w-1/2 lg:w-1/3">
        
        {/* Header */}
        <div className="p-4 bg-sky-500 text-white shadow-md flex justify-between items-center sticky top-0 z-30">
            <h1 className="text-xl font-bold tracking-tight">Vrooom</h1>
            <div className="flex items-center gap-1 text-xs bg-sky-600 px-2 py-1 rounded">
                <ShieldCheck size={12} />
                <span>Verified</span>
            </div>
        </div>

        {/* Content Stages */}
        <div className="flex-1 p-6 space-y-6">
            
            {/* STAGE 1: Selection */}
            {status === RideStatus.IDLE && (
                <>
                   {/* Location Inputs */}
                   <div className="relative bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                       {/* Connecting Line */}
                       <div className="absolute left-8 top-10 bottom-10 w-0.5 bg-slate-300 border-l border-dashed border-slate-400 z-0"></div>

                       {/* Pickup Input */}
                       <div className="relative z-20 mb-4">
                           <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0 border border-green-200 relative z-10">
                                   <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                               </div>
                               <div className="flex-1 relative">
                                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Pickup</label>
                                   <div className="relative">
                                     <input 
                                          type="text"
                                          value={pickupInput}
                                          onChange={(e) => handleInputChange('pickup', e.target.value)}
                                          onFocus={() => { setActiveInput('pickup'); }}
                                          onKeyDown={(e) => handleKeyDown(e, 'pickup')}
                                          placeholder="Enter pickup location"
                                          className={`w-full bg-transparent border-b-2 font-semibold text-slate-800 focus:outline-none pb-1 pr-8 ${activeInput === 'pickup' ? 'border-sky-500' : 'border-slate-200'}`}
                                     />
                                     {activeInput === 'pickup' && (
                                         <button
                                            type="button"
                                            onClick={handleUseCurrentLocation}
                                            title="Use Current Location"
                                            className="absolute right-0 top-1 text-sky-500 hover:text-sky-600 cursor-pointer animate-pulse bg-transparent border-none p-0 flex items-center justify-center"
                                         >
                                            <Navigation size={14} />
                                         </button>
                                     )}
                                   </div>
                               </div>
                           </div>
                           {/* Suggestions Dropdown for Pickup */}
                           {activeInput === 'pickup' && (
                               <div className="absolute top-full left-11 right-0 bg-white shadow-xl rounded-lg border border-slate-100 mt-1 max-h-48 overflow-y-auto z-50">
                                    <div 
                                        onMouseDown={handleUseCurrentLocation}
                                        className="p-3 hover:bg-sky-50 cursor-pointer flex items-center gap-2 border-b border-slate-50 text-sky-600 font-medium"
                                    >
                                        <Navigation size={14} />
                                        <span className="text-sm">Use Current Location</span>
                                    </div>
                                    {isSearching && <div className="p-3 text-xs text-slate-400">Searching places...</div>}
                                    {suggestions.map((loc, i) => (
                                        <div 
                                            key={i} 
                                            onMouseDown={() => handleSuggestionSelect(loc)} 
                                            className="p-3 hover:bg-sky-50 cursor-pointer flex items-center gap-2 border-b border-slate-50 last:border-none"
                                        >
                                            <MapPin size={14} className="text-slate-400" />
                                            <div className="overflow-hidden">
                                                <p className="text-sm text-slate-700 truncate">{loc.name}</p>
                                                <p className="text-[10px] text-slate-400 truncate">{loc.address}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {pickupInput.length > 0 && suggestions.length === 0 && !isSearching && (
                                        <div className="p-3 text-xs text-slate-400 italic">No matches found. Press Enter to use text.</div>
                                    )}
                               </div>
                           )}
                       </div>

                       {/* Dropoff Input */}
                       <div className="relative z-10">
                           <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 border border-red-200 relative z-10">
                                   <div className="w-3 h-3 bg-red-600 rounded-sm"></div>
                               </div>
                               <div className="flex-1 relative">
                                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Dropoff</label>
                                   <input 
                                        type="text"
                                        value={dropoffInput}
                                        onChange={(e) => handleInputChange('dropoff', e.target.value)}
                                        onFocus={() => { setActiveInput('dropoff'); }}
                                        onKeyDown={(e) => handleKeyDown(e, 'dropoff')}
                                        placeholder="Where to?"
                                        className={`w-full bg-transparent border-b-2 font-semibold text-slate-800 focus:outline-none pb-1 ${activeInput === 'dropoff' ? 'border-sky-500' : 'border-slate-200'}`}
                                   />
                               </div>
                           </div>
                           {/* Suggestions Dropdown for Dropoff */}
                           {activeInput === 'dropoff' && (
                               <div className="absolute top-full left-11 right-0 bg-white shadow-xl rounded-lg border border-slate-100 mt-1 max-h-48 overflow-y-auto z-50">
                                    {isSearching && <div className="p-3 text-xs text-slate-400">Searching places...</div>}
                                    {suggestions.map((loc, i) => (
                                        <div 
                                            key={i} 
                                            onMouseDown={() => handleSuggestionSelect(loc)}
                                            className="p-3 hover:bg-sky-50 cursor-pointer flex items-center gap-2 border-b border-slate-50 last:border-none"
                                        >
                                            <MapPin size={14} className="text-slate-400" />
                                            <div className="overflow-hidden">
                                                <p className="text-sm text-slate-700 truncate">{loc.name}</p>
                                                <p className="text-[10px] text-slate-400 truncate">{loc.address}</p>
                                            </div>
                                        </div>
                                    ))}
                                     {dropoffInput.length > 0 && suggestions.length === 0 && !isSearching && (
                                        <div className="p-3 text-xs text-slate-400 italic">No matches found. Press Enter to use text.</div>
                                    )}
                               </div>
                           )}
                       </div>
                   </div>

                   {/* AI Helper - Moved Below Inputs */}
                   <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <span className="bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">AI Support</span>
                            <span className="text-indigo-800 text-xs">Need help picking a ride?</span>
                        </div>
                        <div className="flex gap-2">
                            <input 
                                value={aiQuery}
                                onChange={(e) => setAiQuery(e.target.value)}
                                placeholder="E.g., I have 3 large bags..."
                                className="flex-1 text-sm p-2 rounded border border-indigo-200 focus:outline-none focus:border-indigo-500"
                            />
                            <button onClick={handleAiAsk} disabled={isAiLoading} className="bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700">
                                {isAiLoading ? <span className="animate-spin text-xs">⌛</span> : <MessageSquare size={16}/>}
                            </button>
                        </div>
                        {aiResponse && <p className="text-xs text-indigo-700 bg-white p-2 rounded border border-indigo-100 shadow-sm">{aiResponse}</p>}
                   </div>

                   {pickup && dropoff && (
                       <div className="mt-4 animate-fade-in">
                           <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">Select Ride</h3>
                           <div className="space-y-3">
                               {VEHICLES.map(v => (
                                   <div 
                                       key={v.id} 
                                       onClick={() => setSelectedVehicle(v)}
                                       className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer hover:shadow-md transition-all ${selectedVehicle?.id === v.id ? 'border-sky-500 bg-sky-50 ring-1 ring-sky-500' : 'border-slate-200'}`}
                                   >
                                       <div className="flex items-center gap-4">
                                           <div className="text-3xl">{v.image}</div>
                                           <div>
                                               <p className="font-bold text-slate-800">{v.type}</p>
                                               <p className="text-xs text-slate-500 flex items-center gap-1"><Clock size={10} /> {v.eta} min away</p>
                                           </div>
                                       </div>
                                       <div className="text-right">
                                           <p className="font-bold text-lg">₹{calculateFare(v)}</p>
                                       </div>
                                   </div>
                               ))}
                           </div>
                           <button 
                               onClick={handleBookRide}
                               disabled={!selectedVehicle}
                               className="w-full bg-sky-500 text-white py-4 rounded-xl font-bold text-lg mt-6 shadow-lg shadow-sky-200 hover:bg-sky-600 disabled:bg-slate-300 disabled:shadow-none transition-all"
                           >
                               Book {selectedVehicle?.type || 'Ride'}
                           </button>
                       </div>
                   )}
                </>
            )}

            {/* STAGE 2: Searching */}
            {status === RideStatus.SEARCHING && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6 animate-fade-in">
                    <div className="relative">
                        <div className="w-20 h-20 bg-sky-100 rounded-full animate-ping absolute"></div>
                        <div className="w-20 h-20 bg-sky-500 rounded-full flex items-center justify-center relative z-10 text-white">
                            <Search size={32} />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Finding your captain...</h2>
                        <p className="text-slate-500">Connecting to nearby drivers</p>
                    </div>
                </div>
            )}

            {/* STAGE 3: Confirmed / Arrived */}
            {status === RideStatus.CONFIRMED && rideDetails && (
                <div className="space-y-6">
                    <div className="bg-green-50 border border-green-200 p-4 rounded-xl text-center">
                        <h2 className="text-green-700 font-bold text-lg mb-1">Driver Found!</h2>
                        <p className="text-green-600 text-sm">Arriving in 2 mins</p>
                    </div>

                    <div className="flex items-center gap-4 p-4 border border-slate-100 rounded-xl shadow-sm">
                        <div className="w-14 h-14 bg-slate-200 rounded-full flex items-center justify-center text-2xl">👨🏽‍✈️</div>
                        <div className="flex-1">
                            <h3 className="font-bold text-lg">Rajesh Kumar</h3>
                            <div className="flex items-center gap-1 text-slate-500 text-sm">
                                <Star size={12} className="text-yellow-400 fill-yellow-400" /> 4.8 • White Etios
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="bg-slate-100 px-2 py-1 rounded font-mono font-bold text-slate-700">KA-05-MG</div>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-xl text-center border-2 border-dashed border-slate-200">
                        <p className="text-slate-500 text-sm mb-2">Share OTP with Driver</p>
                        <div className="text-4xl font-mono font-bold tracking-widest text-slate-800">{rideDetails.otp}</div>
                    </div>
                    
                    <div className="flex gap-3">
                         <button className="flex-1 bg-white border border-slate-200 py-3 rounded-lg flex items-center justify-center gap-2 text-slate-700 font-medium hover:bg-slate-50">
                             <Phone size={18} /> Call
                         </button>
                         <button className="flex-1 bg-white border border-slate-200 py-3 rounded-lg flex items-center justify-center gap-2 text-slate-700 font-medium hover:bg-slate-50">
                             <MessageSquare size={18} /> Chat
                         </button>
                    </div>

                    {/* Simulation Button for Demo */}
                    <button onClick={handleStartRide} className="w-full bg-slate-900 text-white py-3 rounded-lg font-medium text-sm mt-4">
                        (Simulate) Driver Enters OTP
                    </button>
                </div>
            )}

            {/* STAGE 4: In Progress */}
            {status === RideStatus.IN_PROGRESS && (
                <div className="flex flex-col items-center justify-center h-full space-y-6">
                     <div className="w-24 h-24 rounded-full bg-sky-50 border-4 border-sky-100 flex items-center justify-center">
                         <Car size={40} className="text-sky-600 animate-bounce" />
                     </div>
                     <div className="text-center">
                         <h2 className="text-2xl font-bold text-slate-800 mb-2">Ride in Progress</h2>
                         <p className="text-slate-500">Heading to {dropoff?.name}</p>
                     </div>
                     <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                         <div className="h-full bg-sky-500 animate-pulse w-full"></div>
                     </div>
                </div>
            )}

            {/* STAGE 5: Completed / Payment */}
            {status === RideStatus.COMPLETED && rideDetails && (
                <div className="text-center space-y-6 py-6 animate-slide-up">
                    <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                        <MapPin size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">You've Arrived!</h2>
                        <p className="text-slate-500">at {dropoff?.name}</p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-2xl mx-4">
                        <p className="text-slate-500 text-sm">Total Fare</p>
                        <p className="text-4xl font-bold text-slate-900 my-2">₹{rideDetails.fare}</p>
                        <div className="flex items-center justify-center gap-2 text-sm text-green-600 bg-green-50 w-fit mx-auto px-3 py-1 rounded-full">
                            <CreditCard size={14} /> Paid via UPI
                        </div>
                    </div>

                    <div className="px-8">
                        <p className="text-sm font-bold text-slate-700 mb-3">Rate Driver</p>
                        <div className="flex justify-center gap-2 mb-6">
                             {[1,2,3,4,5].map(s => (
                                 <Star key={s} className="text-yellow-400 fill-yellow-400 cursor-pointer hover:scale-110 transition-transform" size={32} />
                             ))}
                        </div>
                        <button onClick={resetRide} className="w-full bg-sky-500 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-sky-600">
                            Book Another Ride
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default RiderApp;
