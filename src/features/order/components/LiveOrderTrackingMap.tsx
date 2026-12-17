"use client";

import React, { useEffect, useRef, useState } from "react";
import { Phone, Navigation, Loader2, MapPin, Bike, Crosshair, Sparkles, Plus, Minus } from "lucide-react";
import { loadGoogleMaps } from "@/lib/loadGoogleMaps";
import { getPusherClient } from "@/lib/pusherClient";
import { HOTEL_PIN_URL, HOME_PIN_URL, RIDER_ICON_URL } from "./trackingMarkers";
import type { DeliveryBoyInfo } from "@/features/profile/hooks/useProfileHook";

interface LiveOrderTrackingMapProps {
  orderId: number;
  deliveryAddress: string;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  deliveryBoy?: DeliveryBoyInfo | null;
  orderStatus: string;
  onStatusUpdate?: (newStatus: string) => void;
}

// Empire Plaza Kitchen location (Kadavanthra, Kochi)
const STORE_LOCATION = {
  lat: 9.967625,
  lng: 76.304040,
  name: "Empire Plaza Kitchen",
};

// Modern Food Delivery Map Theme: Clean, minimal clutter, soft pastel palette
const MODERN_MAP_STYLES = [
  { featureType: "administrative", elementType: "geometry", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#DCE9F2" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#F7F8FA" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#FDEEC8" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#F5DF9D" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#78716C" }] },
];

export default function LiveOrderTrackingMap({
  orderId,
  deliveryAddress,
  deliveryLat,
  deliveryLng,
  deliveryBoy,
  orderStatus,
  onStatusUpdate,
}: LiveOrderTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const routePolylineRef = useRef<any>(null);
  const routeCasingRef = useRef<any>(null);
  const destinationMarkerRef = useRef<any>(null);
  const storeMarkerRef = useRef<any>(null);
  const riderMarkerRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [riderCoords, setRiderCoords] = useState<{ lat: number; lng: number } | null>(
    deliveryBoy?.latitude && deliveryBoy?.longitude
      ? { lat: Number(deliveryBoy.latitude), lng: Number(deliveryBoy.longitude) }
      : null
  );
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(0);

  const riderId = deliveryBoy?.id;
  const riderLat = deliveryBoy?.latitude;
  const riderLng = deliveryBoy?.longitude;

  // The order API is the only source of rider GPS (Pusher payloads are redacted).
  // A stale fix comes back as null: keep the last known position in that case.
  useEffect(() => {
    if (riderLat == null || riderLng == null) return;
    const lat = Number(riderLat);
    const lng = Number(riderLng);
    if (isNaN(lat) || isNaN(lng)) return;
    setRiderCoords((prev) => (prev?.lat === lat && prev?.lng === lng ? prev : { lat, lng }));
  }, [riderLat, riderLng]);

  useEffect(() => {
    if (!riderId) setRiderCoords(null);
  }, [riderId]);

  // 1. Resolve Delivery Destination Coordinates (Use exact GPS coordinates if available!)
  useEffect(() => {
    if (
      deliveryLat !== undefined &&
      deliveryLat !== null &&
      deliveryLng !== undefined &&
      deliveryLng !== null
    ) {
      const latNum = Number(deliveryLat);
      const lngNum = Number(deliveryLng);
      if (!isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0) {
        setDestCoords({ lat: latNum, lng: lngNum });
        return;
      }
    }

    let isCancelled = false;

    loadGoogleMaps()
      .then((google) => {
        if (isCancelled || !deliveryAddress) return;

        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ address: deliveryAddress }, (results: any[], status: string) => {
          if (isCancelled) return;
          if (status === "OK" && results && results[0]) {
            const loc = results[0].geometry.location;
            setDestCoords({ lat: loc.lat(), lng: loc.lng() });
          } else {
            console.warn("Could not geocode customer address:", status);
            // Default near store in Kochi
            setDestCoords({ lat: 9.967625, lng: 76.304040 });
          }
        });
      })
      .catch((err) => {
        if (!isCancelled) setMapError("Failed to initialize Google Maps");
      });

    return () => {
      isCancelled = true;
    };
  }, [deliveryAddress, deliveryLat, deliveryLng]);

  // Fit bounds helper: Focused and smart zoom
  const fitMapBounds = (map: any, google: any) => {
    if (!map || !google || !destCoords) return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(destCoords);

    if (riderCoords && orderStatus === "out_for_delivery") {
      bounds.extend(riderCoords);
    } else {
      bounds.extend(STORE_LOCATION);
      if (riderCoords) bounds.extend(riderCoords);
    }

    // Don't zoom in to building level when the home is very close to the hotel
    map.setOptions({ maxZoom: 17 });
    google.maps.event.addListenerOnce(map, "idle", () => map.setOptions({ maxZoom: 20 }));
    map.fitBounds(bounds, { top: 100, bottom: 70, left: 60, right: 75 });
  };

  // 2. Initialize Map & Markers
  useEffect(() => {
    if (!destCoords || !mapContainerRef.current) return;

    let isCancelled = false;

    loadGoogleMaps()
      .then((google) => {
        if (isCancelled || !mapContainerRef.current) return;

        setIsLoading(false);

        const initialCenter = riderCoords || destCoords || STORE_LOCATION;

        const map = new google.maps.Map(mapContainerRef.current, {
          center: initialCenter,
          zoom: 15,
          disableDefaultUI: true, // 🚫 Removes ALL default clutter buttons (StreetView, Map/Sat, Terms, etc.)
          gestureHandling: "greedy", // 🚀 One-finger smooth panning & pinch zoom on mobile! No 2-finger popup!
          clickableIcons: false, // 🚫 Disables clicking random POIs/businesses on map
          keyboardShortcuts: false,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControl: false,
          rotateControl: false,
          scaleControl: false,
          styles: MODERN_MAP_STYLES,
        });
        mapInstanceRef.current = map;

        const pinIcon = (url: string) => ({
          url,
          scaledSize: new google.maps.Size(48, 60),
          anchor: new google.maps.Point(24, 56),
        });

        const storeMarker = new google.maps.Marker({
          position: STORE_LOCATION,
          map,
          title: "Empire Plaza Kitchen",
          icon: pinIcon(HOTEL_PIN_URL),
          zIndex: 10,
        });
        storeMarkerRef.current = storeMarker;

        const destMarker = new google.maps.Marker({
          position: destCoords,
          map,
          title: "Your Delivery Location",
          icon: pinIcon(HOME_PIN_URL),
          zIndex: 15,
        });
        destinationMarkerRef.current = destMarker;

        // Route line with a white outline so it stays readable over road labels
        const lineOptions = { path: [], geodesic: true, strokeOpacity: 1, map };
        routeCasingRef.current = new google.maps.Polyline({
          ...lineOptions,
          strokeColor: "#FFFFFF",
          strokeWeight: 8,
          zIndex: 1,
        });
        routePolylineRef.current = new google.maps.Polyline({
          ...lineOptions,
          strokeColor: "#0F3D2E",
          strokeWeight: 4,
          zIndex: 2,
        });

        riderMarkerRef.current?.setMap(null);
        riderMarkerRef.current = null;
        setMapReady((n) => n + 1);
      })
      .catch((err) => {
        if (!isCancelled) {
          setIsLoading(false);
          setMapError("Failed to load map");
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [destCoords]);

  // 3. Delivery partner icon: shown as soon as a partner is assigned.
  // Until we have their GPS, the icon waits just below the hotel pin.
  useEffect(() => {
    const map = mapInstanceRef.current;
    const google = (window as any).google;
    if (!mapReady || !map || !google) return;

    if (!riderId) {
      riderMarkerRef.current?.setMap(null);
      riderMarkerRef.current = null;
      return;
    }

    const icon = {
      url: RIDER_ICON_URL,
      scaledSize: new google.maps.Size(68, 68),
      anchor: riderCoords ? new google.maps.Point(34, 34) : new google.maps.Point(34, -2),
    };
    const position = riderCoords || STORE_LOCATION;
    const title = deliveryBoy?.name ? `${deliveryBoy.name} (Delivery Partner)` : "Delivery Partner";

    if (riderMarkerRef.current) {
      riderMarkerRef.current.setOptions({ position, icon, title });
    } else {
      riderMarkerRef.current = new google.maps.Marker({
        position,
        map,
        title,
        icon,
        zIndex: 30,
        optimized: false, // keeps the SVG pulse animation running
      });
    }
  }, [mapReady, riderId, riderCoords, deliveryBoy?.name]);

  // Route: from the partner once the food is on the way, otherwise from the hotel.
  const routeFromRider = orderStatus === "out_for_delivery" ? riderCoords : null;
  useEffect(() => {
    const map = mapInstanceRef.current;
    const google = (window as any).google;
    if (!mapReady || !map || !google || !destCoords) return;

    let isCancelled = false;
    const start = routeFromRider || STORE_LOCATION;
    const applyPath = (path: { lat: number; lng: number }[]) => {
      if (isCancelled) return;
      routeCasingRef.current?.setPath(path);
      routePolylineRef.current?.setPath(path);
    };

    fetch(
      `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${destCoords.lng},${destCoords.lat}?overview=full&geometries=geojson`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.code === "Ok" && data.routes?.[0]) {
          applyPath(
            data.routes[0].geometry.coordinates.map((c: [number, number]) => ({ lat: c[1], lng: c[0] }))
          );
        } else {
          applyPath([start, destCoords]);
        }
      })
      .catch(() => applyPath([start, destCoords]));

    fitMapBounds(map, google);

    return () => {
      isCancelled = true;
    };
  }, [mapReady, routeFromRider, destCoords]);

  // 4. Pusher Real-time Location & Status Listener
  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return;

    const channel = pusher.subscribe("orders-channel");

    // Rider Location Broadcast
    const handleLocationUpdate = (data: {
      delivery_boy_id?: number;
      latitude: number;
      longitude: number;
      active_order_ids?: number[];
    }) => {
      if (data.latitude == null || data.longitude == null) return;
      if (deliveryBoy?.id && data.delivery_boy_id === deliveryBoy.id) {
        setRiderCoords({ lat: data.latitude, lng: data.longitude });
      }
    };

    // Order Status Update
    const handleStatusUpdate = (data: { order_id?: number; status?: string }) => {
      if (data.order_id === orderId && data.status && onStatusUpdate) {
        onStatusUpdate(data.status);
      }
    };

    channel.bind("delivery-location-updated", handleLocationUpdate);
    channel.bind("order-status-updated", handleStatusUpdate);

    return () => {
      channel.unbind("delivery-location-updated", handleLocationUpdate);
      channel.unbind("order-status-updated", handleStatusUpdate);
    };
  }, [orderId, deliveryBoy?.id, onStatusUpdate]);

  return (
    <div className="w-full rounded-3xl overflow-hidden border border-[#EADBCA] bg-white shadow-[0_12px_36px_-6px_rgba(15,61,46,0.12)] flex flex-col">
      {/* 🌟 Interactive Live Map Container */}
      <div className="relative w-full h-[26rem] sm:h-[30rem] md:h-[34rem] bg-stone-100">
        {isLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-stone-100/90 gap-2">
            <Loader2 size={26} className="animate-spin text-[#0F3D2E]" />
            <span className="text-xs font-bold text-stone-600">Connecting live GPS radar...</span>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-stone-50 p-4 text-center">
            <MapPin size={26} className="text-[#D9A441] mb-1" />
            <span className="text-xs font-bold text-stone-700">{mapError}</span>
          </div>
        )}

        <div
          ref={mapContainerRef}
          className="w-full h-full [&_.gm-style-cc]:hidden [&_.gmnoprint]:hidden [&_a[href^='https://maps.google.com/maps']]:hidden"
        />

        {/* Top Floating Live Status Badge */}
        <div className="absolute top-3 left-3 z-10 pointer-events-none">
          <div className="bg-[#0F3D2E]/95 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full shadow-lg border border-[#D4AF37]/30 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-black tracking-wider uppercase text-[#D4AF37]">
              {orderStatus === "out_for_delivery"
                ? "On the Way • Live GPS"
                : orderStatus === "ready_for_pickup"
                ? "Food Ready • Assigning Partner"
                : "Cooking in Kitchen"}
            </span>
          </div>
        </div>

        {/* Floating Minimal Controls (Re-center & Smooth Zoom) */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 pointer-events-auto">
          {/* Re-center button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current && (window as any).google) {
                fitMapBounds(mapInstanceRef.current, (window as any).google);
              }
            }}
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md text-stone-700 hover:text-[#0F3D2E] shadow-md border border-[#EADBCA] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Re-center on Route"
            aria-label="Re-center map"
          >
            <Crosshair size={17} />
          </button>

          {/* Zoom In button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) {
                const z = mapInstanceRef.current.getZoom() || 15;
                mapInstanceRef.current.setZoom(Math.min(z + 1, 20));
              }
            }}
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md text-stone-700 hover:text-[#0F3D2E] shadow-md border border-[#EADBCA] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Zoom In"
            aria-label="Zoom in"
          >
            <Plus size={16} />
          </button>

          {/* Zoom Out button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) {
                const z = mapInstanceRef.current.getZoom() || 15;
                mapInstanceRef.current.setZoom(Math.max(z - 1, 10));
              }
            }}
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md text-stone-700 hover:text-[#0F3D2E] shadow-md border border-[#EADBCA] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Zoom Out"
            aria-label="Zoom out"
          >
            <Minus size={16} />
          </button>
        </div>
      </div>

      {/* 🛵 Sleek Delivery Partner Action Card */}
      <div className="p-4 bg-gradient-to-b from-[#FDFBF7] to-white border-t border-[#EADBCA] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-[#D4AF37] flex items-center justify-center font-bold text-sm shrink-0 shadow-md">
            <Bike size={24} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-extrabold text-[#0F3D2E] truncate">
                {deliveryBoy?.name || "Empire Plaza Delivery Fleet"}
              </h4>
            </div>
            <p className="text-xs text-stone-500 font-medium truncate mt-0.5">
              {deliveryBoy
                ? riderCoords
                  ? "Rider is driving to your location with your food"
                  : "Partner assigned • Heading to kitchen for pickup"
                : "Connecting nearest delivery partner for swift dispatch"}
            </p>
          </div>
        </div>

        {deliveryBoy?.phone && (
          <a
            href={`tel:${deliveryBoy.phone}`}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0F3D2E] hover:bg-[#16533F] text-[#D4AF37] text-xs font-bold transition-all shadow-md active:scale-95 shrink-0"
          >
            <Phone size={14} className="text-[#D4AF37]" />
            <span>Call Partner</span>
          </a>
        )}
      </div>
    </div>
  );
}
