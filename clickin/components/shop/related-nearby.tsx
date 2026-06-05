"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MapPin, Zap, Store } from "lucide-react"
import { cn } from "@/lib/utils"
import { VendorShop } from "@/lib/types/vendor"
import { subscribeToAllShops } from "@/lib/vendor-service"
import { useUserLocation, getDistance, formatDistance } from "@/lib/location-utils"

interface RelatedNearbyProps {
    currentShopId: string;
}

export function RelatedNearby({ currentShopId }: RelatedNearbyProps) {
    const [shops, setShops] = useState<VendorShop[]>([]);
    const { userLoc } = useUserLocation();

    useEffect(() => {
        const unsubscribe = subscribeToAllShops((data) => {
            setShops(data);
        });
        return () => unsubscribe();
    }, []);

    // Filter out current shop and shops without location, calculate distance, and sort
    const nearbyShops = shops
        .filter(shop => shop.id !== currentShopId && shop.latitude && shop.longitude && userLoc)
        .map(shop => {
            const distance = getDistance(userLoc![0], userLoc![1], shop.latitude as number, shop.longitude as number);
            return { ...shop, distance };
        })
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 6); // Take top 6 nearest

    if (!userLoc || nearbyShops.length === 0) {
        return null;
    }

    return (
        <div className="py-8 border-t border-gray-100 mt-8 mb-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl md:text-2xl font-black text-gray-900 flex items-center gap-2">
                    <Store className="w-6 h-6 text-emerald-500" />
                    Nearby Alternatives
                </h3>
            </div>

            {/* Horizontal Scroll Container */}
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
                {nearbyShops.map((shop, idx) => (
                    <Link 
                        href={`/shop/${shop.id}`} 
                        key={shop.id}
                        className={cn(
                            "flex-shrink-0 w-[240px] md:w-[280px] bg-white rounded-2xl p-3 shadow-sm border border-gray-100 hover:shadow-lg hover:border-emerald-500/20 transition-all duration-300 group",
                            !shop.isOnline && "opacity-75"
                        )}
                    >
                        <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-gray-50">
                            <img
                                src={shop.image || shop.logo || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"}
                                alt={shop.name}
                                className={cn(
                                    "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105",
                                    !shop.isOnline && "grayscale"
                                )}
                            />
                            
                            {/* Ranking Badge for Top 1 */}
                            {idx === 0 && shop.isOnline && (
                                <div className="absolute top-2 left-2 bg-rose-500 text-white text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider shadow-md flex items-center gap-1 z-10">
                                    <Zap className="w-3 h-3 fill-white" />
                                    Closest
                                </div>
                            )}

                            {!shop.isOnline && (
                                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center text-white font-black tracking-widest text-sm z-10">
                                    CLOSED
                                </div>
                            )}
                        </div>

                        <div className="px-1">
                            <h4 className="font-bold text-gray-900 truncate group-hover:text-emerald-700 transition-colors">
                                {shop.name}
                            </h4>
                            <div className="flex items-center gap-1.5 text-xs font-semibold mt-1">
                                <div className={cn(
                                    "flex items-center gap-1 px-1.5 py-0.5 rounded-md",
                                    shop.isOnline ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                                )}>
                                    <MapPin className="w-3 h-3" />
                                    {formatDistance(shop.distance)}
                                </div>
                                <span className="text-gray-400 truncate max-w-[100px]">
                                    • {shop.location || "Campus"}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
