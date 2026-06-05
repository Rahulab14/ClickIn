"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Store, MapPin, Zap, ArrowRight, Navigation, LocateFixed, Map } from "lucide-react";
import type { VendorShop } from "@/lib/types/vendor";
import { cn } from "@/lib/utils";
import { getDistance } from "@/lib/location-utils";

// Refined styles for modern, dark app-like Leaflet popups
const leafletStyles = `
  .leaflet-popup-content-wrapper {
    background: #1c1c1e;
    border-radius: 20px !important;
    padding: 0 !important;
    overflow: hidden;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4) !important;
    border: 1px solid rgba(255,255,255,0.05);
  }
  .leaflet-popup-content {
    margin: 0 !important; 
    width: 320px !important; 
  }
  .leaflet-popup-tip-container {
    display: none; 
  }
  .leaflet-popup-close-button {
    color: #9ca3af !important;
    padding: 14px 14px 0 0 !important;
    font-size: 18px !important;
    z-index: 10;
  }
  .leaflet-popup-close-button:hover {
    color: #ffffff !important;
    background: transparent !important;
  }
  .leaflet-tooltip {
    background: rgba(17, 24, 39, 0.95) !important;
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.1) !important;
    border-radius: 9999px !important;
    color: white !important;
    padding: 6px 14px !important;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5) !important;
    font-family: inherit;
  }
  .leaflet-tooltip-top:before {
    display: none; 
  }
  .leaflet-container {
    font-family: inherit !important;
    outline: none !important;
    background: #F8F9FC !important;
  }
  .custom-shop-marker {
    background: transparent;
    border: none;
  }
`;

// Fix missing marker icons in leaflet
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Helper for custom image markers
const getShopMarkerIcon = (shop: VendorShop) => {
  const imageUrl = shop.logo || shop.banner || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100";
  const borderColor = shop.isOnline ? '#10B981' : '#EF4444'; 
  const shadowColor = shop.isOnline ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)';

  return L.divIcon({
    className: 'custom-shop-marker',
    html: `
      <div style="width: 48px; height: 48px; border-radius: 50%; border: 3px solid ${borderColor}; overflow: hidden; background: #1f2937; box-shadow: 0 8px 16px ${shadowColor}; position: relative; transition: transform 0.2s;">
        <img src="${imageUrl}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100'"/>
        ${shop.isOnline ? `<div style="position: absolute; bottom: 0; right: 0; width: 12px; height: 12px; background: #10B981; border-radius: 50%; border: 2px solid #1f2937;"></div>` : ''}
      </div>
    `,
    iconSize: [48, 48],
    iconAnchor: [24, 48],
    popupAnchor: [0, -48],
  });
};

const userMarkerIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [0, -34],
  shadowSize: [41, 41]
});


function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom());
    
    // Listen for custom event to pan to user location
    const handlePan = (e: Event) => {
      const customEvent = e as CustomEvent<[number, number]>;
      map.flyTo(customEvent.detail, 18, { animate: true, duration: 1.5 });
    };
    
    window.addEventListener("panToUserLocation", handlePan);
    return () => window.removeEventListener("panToUserLocation", handlePan);
  }, [center, map]);
  return null;
}

export default function MapComponent({ shops }: { shops: VendorShop[] }) {
  const router = useRouter();
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null);
  
  const defaultCenter: [number, number] = (shops.length > 0 && typeof shops[0].latitude === 'number' && typeof shops[0].longitude === 'number')
    ? [shops[0].latitude as number, shops[0].longitude as number] 
    : [12.823, 80.044];

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLoc([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.warn("Geolocation denied or failed")
      );
    }
  }, []);

  const validShops = shops.filter((s): s is VendorShop & { latitude: number; longitude: number } => 
    typeof s.latitude === 'number' && typeof s.longitude === 'number'
  );

  return (
    <div className="h-full w-full rounded-[2rem] md:rounded-[3rem] overflow-hidden z-0 relative group bg-gray-50 shadow-inner">
      <style>{leafletStyles}</style>
      <MapContainer 
        center={userLoc || defaultCenter} 
        zoom={18} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
        zoomControl={false} // Optional: hide default zoom controls for a cleaner look
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Floating "Show My Location" Button - Bottom Right */}
        <div className="absolute bottom-6 right-6 z-[400]">
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (userLoc) {
                const event = new CustomEvent("panToUserLocation", { detail: userLoc });
                window.dispatchEvent(event);
              } else {
                alert("Location not available yet. Please wait or enable permissions.");
              }
            }}
            className="bg-white hover:bg-gray-50 text-gray-900 p-3.5 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 transition-all active:scale-95 group/loc"
            title="Show My Location"
          >
            <LocateFixed className="w-5 h-5 text-blue-600 group-hover/loc:text-blue-700 transition-colors" />
          </button>
        </div>
        
        {userLoc && (
          <>
            <MapUpdater center={userLoc} />
            <Marker position={userLoc} icon={userMarkerIcon}>
              <Popup>
                <div className="px-4 py-3 text-center font-sans">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 mb-2">
                    <Navigation className="w-4 h-4" />
                  </div>
                  <div className="font-bold text-gray-900 text-sm">You are here</div>
                </div>
              </Popup>
            </Marker>
            
            <Circle 
              center={userLoc} 
              radius={10} 
              pathOptions={{ fillColor: '#3B82F6', fillOpacity: 0.2, color: '#3B82F6', weight: 1, dashArray: '4, 4' }} 
            />
            
            <Circle 
              center={userLoc} 
              radius={100} 
              pathOptions={{ fillColor: '#3B82F6', fillOpacity: 0.05, color: '#3B82F6', weight: 0.5 }} 
            />
          </>
        )}

        {validShops.map((shop) => {
          const distance = userLoc ? getDistance(userLoc[0], userLoc[1], shop.latitude, shop.longitude) : null;
          const isNearby = distance !== null && distance <= 10;
          
          return (
            <Marker 
              key={shop.id} 
              position={[shop.latitude, shop.longitude]} 
              icon={getShopMarkerIcon(shop)}
            >
              {/* Refined Tooltip: Sleek Pill Design */}
              <Tooltip direction="top" offset={[0, -50]} opacity={1} permanent={false}>
                <div className="flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", shop.isOnline ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" : "bg-red-400")} />
                  <span className="font-semibold text-xs tracking-wide">{shop.name}</span>
                </div>
              </Tooltip>

              <Popup>
                <div className="flex bg-[#1c1c1e] text-white w-full">
                  {/* Left Details Section */}
                  <div className="flex-1 p-5 pr-2 flex flex-col justify-center">
                    <h3 className="font-bold text-[17px] leading-tight mb-1 text-white line-clamp-2">
                      {shop.name}
                    </h3>
                    
                    {/* Rating if available (mocked for visual fidelity with request) */}
                    {shop.rating && (
                      <div className="flex items-center gap-1 mb-1.5 text-xs">
                        <span className="text-gray-300">{shop.rating}</span>
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className="text-[10px]">★</span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 text-sm text-gray-400 mb-0.5">
                      <span className="truncate max-w-[120px]">{shop.location || "Campus Store"}</span>
                      {distance !== null && (
                        <>
                          <span>·</span>
                          <span className="text-gray-300 font-medium">
                            {distance < 1000 ? `${Math.round(distance)}m` : `${(distance/1000).toFixed(1)}km`}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-sm mt-1">
                      <span className={cn("font-medium", shop.isOnline ? "text-emerald-400" : "text-red-400")}>
                        {shop.isOnline ? "Open" : "Closed"}
                      </span>
                      <span className="text-gray-500">·</span>
                      <button 
                        onClick={() => router.push(`/shop/${shop.id}`)}
                        className="text-blue-400 font-bold hover:text-blue-300 transition-colors"
                      >
                        View Menu
                      </button>
                    </div>
                  </div>

                  {/* Right Action Section */}
                  <div className="flex flex-col items-center justify-center p-4 pl-0 min-w-[90px]">
                    <button
                      onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`, '_blank')}
                      className="bg-[#00897b] hover:bg-[#00796b] transition-colors h-[50px] w-[50px] rounded-full flex items-center justify-center shadow-md active:scale-95 mb-2 relative"
                    >
                      <MapPin className="h-6 w-6 text-white absolute" style={{ marginTop: '-2px' }} />
                      <div className="absolute top-2 right-2.5 bg-[#00897b] rounded-full">
                         <span className="text-white text-[14px] font-black leading-none block">+</span>
                      </div>
                    </button>
                    <span className="text-[13px] font-bold text-[#80cbc4]">Directions</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}