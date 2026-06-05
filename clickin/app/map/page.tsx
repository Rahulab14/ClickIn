"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { subscribeToAllShops } from "@/lib/vendor-service";
import { VendorShop } from "@/lib/types/vendor";
import { MapPin, Search, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/Button";

// Dynamically import the map to avoid SSR window issues
const MapComponent = dynamic(() => import("@/components/map/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full rounded-2xl bg-gray-100 animate-pulse flex flex-col items-center justify-center border border-gray-200">
      <MapPin className="h-10 w-10 text-gray-400 mb-4 animate-bounce" />
      <p className="text-gray-500 font-bold tracking-tight">Loading map...</p>
    </div>
  ),
});

export default function MapPage() {
  const [shops, setShops] = useState<VendorShop[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const unsub = subscribeToAllShops((data) => {
      setShops(data);
    });
    return () => unsub();
  }, []);

  const filteredShops = shops.filter(shop => 
    shop.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (shop.location && shop.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] w-full mx-auto p-4 md:p-6 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 md:pb-6 bg-[#F8F9FC] font-sans">
      <div className="flex flex-col gap-2 max-w-5xl mx-auto w-full">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 flex items-center gap-2 tracking-tighter">
          <MapPin className="h-6 w-6 text-primary drop-shadow-sm" />
          Campus Map
        </h1>
        <p className="text-gray-500 text-sm font-medium">
          Discover nearby canteens and food stalls instantly.
        </p>
      </div>

      <div className="relative max-w-5xl mx-auto w-full group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
          <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
        </div>
        <Input
          type="text"
          placeholder="Search for a shop or location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-11 h-14 bg-white border-transparent shadow-sm rounded-2xl text-[15px] font-bold text-gray-900 placeholder:font-medium placeholder:text-gray-400 focus-visible:ring-primary/20 focus-visible:bg-white transition-all hover:shadow-md"
        />
      </div>

      <div className="flex-1 min-h-[400px] max-w-5xl mx-auto w-full relative rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-lg border border-gray-100 ring-4 ring-white bg-gray-50 group/map">
        <MapComponent shops={filteredShops} />
        
        {/* Enhanced Map Legend Overlay (Top Left) */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-md border border-gray-100 z-[400] flex gap-4 items-center text-[10px] font-black text-gray-600 uppercase tracking-widest">
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm" />
             You
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
             Open
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm" />
             Closed
           </div>
        </div>
      </div>
    </div>
  );
}
