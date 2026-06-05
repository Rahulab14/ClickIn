"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { MapPin, Navigation, Star, Clock, History, Flame, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { subscribeToAllShops, subscribeToGlobalMenuItems } from "@/lib/vendor-service";
import type { VendorShop, VendorMenuItem } from "@/lib/types/vendor";

export function SmartDiscovery() {
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [timeCategory, setTimeCategory] = useState({ title: "Cheap Meals Near You", subtitle: "Affordable options right now" });
  
  const [shops, setShops] = useState<VendorShop[]>([]);
  const [menuItems, setMenuItems] = useState<(VendorMenuItem & { shopName?: string })[]>([]);

  useEffect(() => {
    // 1. Live Data Subscription
    const unsubShops = subscribeToAllShops((allShops) => {
        setShops(allShops);
    });

    const unsubMenu = subscribeToGlobalMenuItems((items) => {
        setMenuItems(items);
    });

    // 2. Time-based Logic
    const hour = new Date().getHours();
    if (hour >= 8 && hour < 10) {
      setTimeCategory({ title: "Breakfast & Nearby Cheap", subtitle: "Start your day right" });
    } else if (hour >= 10 && hour < 12) {
      setTimeCategory({ title: "Cheap Snacks", subtitle: "Mid-morning cravings" });
    } else if (hour >= 12 && hour < 16) {
      setTimeCategory({ title: "Cheap Meals Near You", subtitle: "Lunch time deals" });
    } else if (hour >= 16 && hour < 18) {
      setTimeCategory({ title: "Evening Snacks", subtitle: "Chai & bites" });
    } else if (hour >= 18 && hour < 22) {
      setTimeCategory({ title: "Dinner Specials", subtitle: "Affordable dinner options" });
    } else {
      setTimeCategory({ title: "Late Night Bites", subtitle: "Midnight cravings" });
    }

    // 3. Recent Searches
    const loadSearches = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('clickin_recent_searches') || '[]');
        setRecentSearches(stored);
      } catch (e) { }
    };
    
    loadSearches();
    window.addEventListener('recentSearchesUpdated', loadSearches);
    
    return () => {
        unsubShops();
        unsubMenu();
        window.removeEventListener('recentSearchesUpdated', loadSearches);
    };
  }, []);

  // Compute Live Top Shops
  const topShops = useMemo(() => {
      return [...shops]
        .filter(s => s.isOnline)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);
  }, [shops]);

  // Compute Live Nearby Places
  // For now, assigning dummy distance based on ID length or just showing all online shops
  const nearbyPlaces = useMemo(() => {
      return [...shops]
        .filter(s => s.isOnline)
        .slice(0, 5)
        .map(s => ({
            ...s,
            dist: "150m", // Mock distance
            time: "5 min" // Mock time
        }));
  }, [shops]);

  // Compute Cheap Foods based on time-based logic and price
  const cheapFoods = useMemo(() => {
      return [...menuItems]
        .filter(item => item.available && item.price <= 100)
        .sort(() => 0.5 - Math.random()) // Randomize slightly
        .slice(0, 4);
  }, [menuItems]);

  return (
    <div className="w-full space-y-8 py-6 pb-24 font-sans">
      
      {/* 1. Recently Searched (Horizontal Scroll) */}
      {recentSearches.length > 0 && (
        <section>
          <div className="px-4 md:px-6 lg:px-8 flex items-center gap-2 mb-3">
            <History className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-black text-slate-800 tracking-tight">Recently Searched</h2>
          </div>
          <div className="flex overflow-x-auto custom-scrollbar px-4 md:px-6 lg:px-8 pb-4 gap-3 snap-x">
            {recentSearches.map((item, idx) => (
              <Link 
                key={idx} 
                href={`/shop/${item.shopId}`}
                className="flex-shrink-0 w-60 bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center gap-3 snap-start hover:shadow-md hover:border-emerald-100 transition-all active:scale-95 group"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform">
                  {item.image && item.image.startsWith('http') ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    item.image || "🍔"
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-800 text-[14px] truncate">{item.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate">{item.shopName}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Nearby You Places (Horizontal Scroll) */}
      {nearbyPlaces.length > 0 && (
        <section>
          <div className="px-4 md:px-6 lg:px-8 flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-500" />
              <h2 className="text-lg font-black text-slate-800 tracking-tight">Nearby You</h2>
            </div>
            <Link href="/map" className="text-[12px] font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1 rounded-full transition-colors active:scale-95">
              See All Map
            </Link>
          </div>
          <div className="flex overflow-x-auto custom-scrollbar px-4 md:px-6 lg:px-8 pb-4 gap-4 snap-x">
            {nearbyPlaces.map((place) => (
              <Link href={`/shop/${place.id}`} key={place.id} className="flex-shrink-0 w-64 snap-start group cursor-pointer block">
                <div className="relative h-36 rounded-2xl overflow-hidden mb-3 shadow-sm group-hover:shadow-md transition-all border border-slate-100/50">
                  <img src={place.logo || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"} alt={place.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
                    <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm border border-white/20">
                      <Navigation className="w-3 h-3 text-emerald-600" />
                      <span className="text-[11px] font-black text-slate-800">{place.dist}</span>
                    </div>
                    <div className="bg-slate-900/80 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 border border-slate-700/50">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span className="text-[11px] font-bold text-white">{place.time}</span>
                    </div>
                  </div>
                </div>
                <div className="px-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-black text-[16px] text-slate-800 leading-tight group-hover:text-blue-600 transition-colors truncate">{place.name}</h3>
                    <div className="flex items-center gap-0.5 bg-emerald-50 px-1.5 py-0.5 rounded text-emerald-700 shrink-0">
                      <span className="text-[11px] font-bold">{place.rating || "New"}</span>
                      <Star className="w-3 h-3 fill-emerald-600" />
                    </div>
                  </div>
                  <p className="text-[12px] font-semibold text-slate-500 mt-1 truncate">{place.category || place.cuisineType?.join(", ") || "General"}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Grid Layout for Top Shops & Time-based Foods on larger screens */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4 md:px-6 lg:px-8">
        
        {/* 3. Top 3 Shops (Vertical) */}
        {topShops.length > 0 && (
            <section>
            <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-rose-500" />
                <h2 className="text-lg font-black text-slate-800 tracking-tight">Top Shops Around</h2>
            </div>
            <div className="flex flex-col gap-3">
                {topShops.map((shop, idx) => (
                <Link href={`/shop/${shop.id}`} key={shop.id} className="bg-white rounded-[20px] p-3 shadow-sm border border-slate-100 flex items-center gap-4 hover:border-rose-100 hover:shadow-md transition-all cursor-pointer group">
                    <div className="relative">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0">
                        <img src={shop.logo || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"} alt={shop.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="absolute -top-2 -left-2 w-7 h-7 bg-slate-900 text-white rounded-full flex items-center justify-center font-black text-[12px] border-2 border-white shadow-sm">
                        #{idx + 1}
                    </div>
                    </div>
                    <div className="flex-1 min-w-0">
                    <h3 className="font-black text-[16px] text-slate-800 group-hover:text-rose-600 transition-colors truncate">{shop.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-[12px] font-bold text-slate-700">{shop.rating || "New"}</span>
                        </div>
                        <span className="text-slate-300">•</span>
                        <span className="text-[12px] font-semibold text-slate-500">{shop.ratingCount || 0} reviews</span>
                    </div>
                    <div className="flex gap-1.5 mt-2 overflow-hidden flex-wrap">
                        {shop.tags?.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md truncate">
                            {tag}
                        </span>
                        ))}
                    </div>
                    </div>
                </Link>
                ))}
            </div>
            </section>
        )}

        {/* 4. Time-based Cheap Foods */}
        {cheapFoods.length > 0 && (
            <section>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <div>
                    <h2 className="text-lg font-black text-slate-800 tracking-tight leading-tight">{timeCategory.title}</h2>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{timeCategory.subtitle}</p>
                </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {cheapFoods.map((food) => (
                <Link href={`/shop/${food.shopId}`} key={food.id} className="bg-white rounded-2xl p-2 shadow-sm border border-slate-100 hover:border-orange-200 hover:shadow-md hover:shadow-orange-100/50 transition-all cursor-pointer group flex flex-col h-full">
                    <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-2.5 relative">
                        {food.image && food.image.startsWith('http') ? (
                            <img src={food.image} alt={food.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-50 text-4xl group-hover:scale-110 transition-transform duration-500">
                                {food.image || "🥘"}
                            </div>
                        )}
                        <div className="absolute top-2 left-2 bg-white/95 backdrop-blur-md px-2 py-1 rounded-lg font-black text-[12px] text-slate-900 shadow-sm border border-white/20 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-400 transition-colors">
                            ₹{food.price}
                        </div>
                    </div>
                    <div className="px-1 flex-1 flex flex-col justify-end">
                        <h3 className="font-bold text-[14px] text-slate-800 leading-tight line-clamp-1 group-hover:text-orange-600 transition-colors">{food.name}</h3>
                        <p className="text-[11px] font-semibold text-slate-400 mt-1 line-clamp-1">{food.shopName || "Nearby Shop"}</p>
                    </div>
                </Link>
                ))}
            </div>
            </section>
        )}
      </div>
    </div>
  );
}
