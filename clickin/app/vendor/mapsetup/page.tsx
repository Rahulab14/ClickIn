"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useVendor } from "@/context/vendor/VendorContext";
import { updateShop } from "@/lib/vendor-service";
import { MapPin, Save, Navigation, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";

// Dynamically import the map picker to avoid SSR issues
const VendorMapPicker = dynamic(() => import("@/components/map/VendorMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full rounded-3xl bg-gray-100 animate-pulse flex flex-col items-center justify-center border-2 border-dashed border-gray-200 min-h-[400px]">
      <MapPin className="h-10 w-10 text-gray-400 mb-4 animate-bounce" />
      <p className="text-gray-500 font-bold tracking-tight">Initializing Map...</p>
    </div>
  ),
});

export default function VendorMapSetupPage() {
  const { shopId, shop } = useVendor();
  const [selectedLoc, setSelectedLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (shop?.latitude && shop?.longitude) {
      setSelectedLoc({ lat: shop.latitude, lng: shop.longitude });
    }
  }, [shop]);

  const handleSaveLocation = async () => {
    if (!shopId || !selectedLoc) return;
    setSaving(true);
    try {
      await updateShop(shopId, {
        latitude: selectedLoc.lat,
        longitude: selectedLoc.lng,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save location:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-2">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-8 w-1.5 bg-primary rounded-full" />
            <h2 className="text-3xl font-black tracking-tight text-gray-900">
              Map Setup
            </h2>
          </div>
          <p className="text-sm text-gray-500 font-medium">
            Pinpoint your shop on the campus map for customers to find you easily.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saved && (
            <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 px-4 py-2 flex items-center gap-2 animate-in fade-in zoom-in-95">
              <CheckCircle2 className="h-4 w-4" />
              Location Saved!
            </Badge>
          )}
          <Button
            onClick={handleSaveLocation}
            disabled={!selectedLoc || saving}
            className="h-12 px-8 bg-gray-900 text-white rounded-2xl font-bold shadow-lg shadow-gray-200 active:scale-95 transition-all"
          >
            {saving ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Shop Pin
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 aspect-[4/3] md:aspect-video lg:aspect-auto lg:h-[600px] relative">
          <div className="h-full w-full relative z-0">
            <VendorMapPicker 
              initialLocation={selectedLoc} 
              onLocationSelect={(lat, lng) => setSelectedLoc({ lat, lng })} 
            />
          </div>
          
          <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
            <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 text-[11px] font-bold text-gray-500 uppercase tracking-widest max-w-[200px]">
              <p className="mb-2 text-primary">Instructions:</p>
              <p className="normal-case font-medium text-gray-600 mb-2">1. Click anywhere on the map to place your shop marker.</p>
              <p className="normal-case font-medium text-gray-600">2. Once placed, click "Save Shop Pin" above.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Coordinates
            </h3>
            
            <div className="space-y-3">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Latitude</p>
                <p className="text-sm font-mono font-bold text-gray-900">
                  {selectedLoc?.lat.toFixed(6) || "Not Selected"}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Longitude</p>
                <p className="text-sm font-mono font-bold text-gray-900">
                  {selectedLoc?.lng.toFixed(6) || "Not Selected"}
                </p>
              </div>
            </div>

            {!selectedLoc && (
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3">
                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                <p className="text-xs text-amber-700 font-medium">
                  Please click on the map to mark your shop's exact location.
                </p>
              </div>
            )}
          </div>

          <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-100 relative overflow-hidden group">
            <MapPin className="absolute -right-4 -bottom-4 h-32 w-32 opacity-10 group-hover:scale-110 transition-transform duration-500" />
            <h3 className="text-xl font-black mb-2 relative z-10">Pro Tip!</h3>
            <p className="text-blue-100 text-sm font-medium leading-relaxed relative z-10">
              Accurate pinning helps customers find your stall in busy areas like college canteens or festivals.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
