"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix missing marker icons in leaflet
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const pickerMarkerIcon = L.divIcon({
  className: 'picker-custom-marker',
  html: `
    <div style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; position: relative;">
      <div style="width: 24px; height: 24px; background: #00897b; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3); z-index: 2;"></div>
      <div style="position: absolute; bottom: 0; width: 4px; height: 16px; background: #00897b; z-index: 1;"></div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});


interface VendorMapPickerProps {
  initialLocation?: { lat: number; lng: number } | null;
  onLocationSelect: (lat: number, lng: number) => void;
}

function LocationPickerMarker({ onLocationSelect, initialLocation }: VendorMapPickerProps) {
  const [position, setPosition] = useState<[number, number] | null>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : null
  );

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={pickerMarkerIcon} />
  );
}

export default function VendorMapPicker({ initialLocation, onLocationSelect }: VendorMapPickerProps) {
  const defaultCenter: [number, number] = initialLocation 
    ? [initialLocation.lat, initialLocation.lng] 
    : [12.823, 80.044]; // Fallback

  return (
    <div className="h-full w-full rounded-[2rem] overflow-hidden shadow-inner border border-gray-200 z-0 bg-[#F8F9FC] relative group">
      <style>{`
        .leaflet-container {
          background: #F8F9FC !important;
          font-family: inherit !important;
        }
        .picker-custom-marker { background: transparent; border: none; }
      `}</style>
      <div className="absolute top-4 left-0 right-0 z-[400] flex justify-center pointer-events-none">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-md border border-gray-100 text-xs font-bold text-gray-700 pointer-events-auto">
          Tap anywhere on the map to set location
        </div>
      </div>
      <MapContainer 
        center={defaultCenter} 
        zoom={16} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <LocationPickerMarker initialLocation={initialLocation} onLocationSelect={onLocationSelect} />
      </MapContainer>
    </div>
  );
}
