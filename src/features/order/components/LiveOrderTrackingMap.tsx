"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, Clock, Phone, Loader2, MapPin, LocateFixed, Plus, Minus } from "lucide-react";
import { ScooterIcon } from "./ScooterIcon";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";
import { loadGoogleMaps } from "@/lib/loadGoogleMaps";
import { getPusherClient } from "@/lib/pusherClient";
import { minutesToDoor, useDeliveryTimeSettings } from "../deliveryTime";
import { HOTEL_PIN_URL, HOME_PIN_URL, riderIconUrl } from "./trackingMarkers";
import type { DeliveryBoyInfo } from "@/features/profile/hooks/useProfileHook";

interface LiveOrderTrackingMapProps {
  orderId: number;
  deliveryAddress: string;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  deliveryBoy?: DeliveryBoyInfo | null;
  orderStatus: string;
  orderCreatedAt?: string | null;
  onStatusUpdate?: (newStatus: string) => void;
  onRiderMoved?: () => void;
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

type LatLng = { lat: number; lng: number };

function distanceMeters(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}

// Compass direction from a to b, rounded so tiny GPS wobble doesn't redraw the icon
function bearing(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const dLng = (b.lng - a.lng) * rad;
  const y = Math.sin(dLng) * Math.cos(b.lat * rad);
  const x =
    Math.cos(a.lat * rad) * Math.sin(b.lat * rad) -
    Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos(dLng);
  return (Math.round(((Math.atan2(y, x) / rad + 360) % 360) / 10) * 10) % 360;
}

export default function LiveOrderTrackingMap({
  orderId,
  deliveryAddress,
  deliveryLat,
  deliveryLng,
  deliveryBoy,
  orderStatus,
  orderCreatedAt,
  onStatusUpdate,
  onRiderMoved,
}: LiveOrderTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const routePolylineRef = useRef<any>(null);
  const routeCasingRef = useRef<any>(null);
  const destinationMarkerRef = useRef<any>(null);
  const storeMarkerRef = useRef<any>(null);
  const riderMarkerRef = useRef<any>(null);
  // Once the customer pans or zooms, live updates must not move their view
  const userMovedMapRef = useRef(false);
  const glideFrameRef = useRef<number>(0);
  const prevRiderCoordsRef = useRef<LatLng | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [trip, setTrip] = useState<{ km: number } | null>(null);
  const timeSettings = useDeliveryTimeSettings();
  // Re-render twice a minute so the countdown to pickup keeps moving
  const [, setClock] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setClock((n) => n + 1), 30000);
    return () => clearInterval(timer);
  }, []);
  const etaMinutes = trip && timeSettings ? minutesToDoor(timeSettings, trip.km, orderStatus, orderCreatedAt) : null;

  const [isLoading, setIsLoading] = useState(true);
  const [riderCoords, setRiderCoords] = useState<{ lat: number; lng: number } | null>(
    deliveryBoy?.latitude && deliveryBoy?.longitude
      ? { lat: Number(deliveryBoy.latitude), lng: Number(deliveryBoy.longitude) }
      : null
  );
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(0);
  const [isCalling, setIsCalling] = useState(false);

  // Masked call: our server asks Exotel to ring the customer and bridge the rider in.
  const handleCallPartner = async () => {
    if (isCalling) return;
    setIsCalling(true);
    try {
      await axiosInstance.post(`/delivery/orders/${orderId}/call-rider`);
      toast.success("You'll get a call in a moment. Pick up to talk to your delivery partner.");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Could not start the call. Please try again.");
    } finally {
      setIsCalling(false);
    }
  };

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

        userMovedMapRef.current = false;
        const markUserMoved = () => {
          userMovedMapRef.current = true;
        };
        map.addListener("dragstart", markUserMoved);
        for (const type of ["wheel", "touchstart", "dblclick"]) {
          mapContainerRef.current.addEventListener(type, markUserMoved, { passive: true, capture: true });
        }

        // Anchored on the dot under the pin, which is where the route line ends
        const pinIcon = (url: string) => ({
          url,
          scaledSize: new google.maps.Size(60, 84),
          anchor: new google.maps.Point(30, 69),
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
          strokeColor: "#015A41",
          strokeWeight: 5,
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

  // Direction of travel, from the last two positions that are far enough apart
  useEffect(() => {
    if (!riderCoords) {
      prevRiderCoordsRef.current = null;
      setHeading(null);
      return;
    }
    const prev = prevRiderCoordsRef.current;
    if (!prev) {
      prevRiderCoordsRef.current = riderCoords;
    } else if (distanceMeters(prev, riderCoords) > 8) {
      setHeading(bearing(prev, riderCoords));
      prevRiderCoordsRef.current = riderCoords;
    }
  }, [riderCoords]);

  // 3. Delivery partner icon: shown as soon as a partner is assigned.
  // Until we have their GPS, the icon waits just below the hotel pin.
  useEffect(() => {
    const map = mapInstanceRef.current;
    const google = (window as any).google;
    if (!mapReady || !map || !google) return;

    if (!riderId) {
      cancelAnimationFrame(glideFrameRef.current);
      riderMarkerRef.current?.setMap(null);
      riderMarkerRef.current = null;
      return;
    }

    const icon = {
      url: riderIconUrl(riderCoords ? heading : null),
      scaledSize: new google.maps.Size(58, 58),
      anchor: riderCoords ? new google.maps.Point(29, 29) : new google.maps.Point(29, -2),
    };
    const target = riderCoords || STORE_LOCATION;
    const title = deliveryBoy?.name ? `${deliveryBoy.name} (Delivery Partner)` : "Delivery Partner";

    const marker = riderMarkerRef.current;
    if (!marker) {
      riderMarkerRef.current = new google.maps.Marker({
        position: target,
        map,
        title,
        icon,
        zIndex: 30,
        optimized: false, // keeps the SVG pulse animation running
      });
      return;
    }

    marker.setOptions({ icon, title });

    // Glide to the new position instead of jumping
    cancelAnimationFrame(glideFrameRef.current);
    const at = marker.getPosition();
    const from = { lat: at.lat(), lng: at.lng() };
    const startedAt = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - startedAt) / 1200, 1);
      const e = 1 - Math.pow(1 - p, 3);
      marker.setPosition({
        lat: from.lat + (target.lat - from.lat) * e,
        lng: from.lng + (target.lng - from.lng) * e,
      });
      if (p < 1) glideFrameRef.current = requestAnimationFrame(step);
    };
    glideFrameRef.current = requestAnimationFrame(step);
  }, [mapReady, riderId, riderCoords, heading, deliveryBoy?.name]);

  useEffect(() => () => cancelAnimationFrame(glideFrameRef.current), []);

  // Route + delivery time: from the partner once the food is on the way, otherwise from the hotel.
  const routeFromRider = orderStatus === "out_for_delivery" ? riderCoords : null;
  useEffect(() => {
    const map = mapInstanceRef.current;
    const google = (window as any).google;
    if (!mapReady || !map || !google || !destCoords) return;

    let isCancelled = false;
    const start = routeFromRider || STORE_LOCATION;
    const apply = (path: LatLng[], meters: number) => {
      if (isCancelled) return;
      routeCasingRef.current?.setPath(path);
      routePolylineRef.current?.setPath(path);
      setTrip({ km: meters / 1000 });
    };
    const applyStraightLine = () => {
      // No routing service: roads are ~1.4x the straight line
      apply([start, destCoords], distanceMeters(start, destCoords) * 1.4);
    };

    fetch(
      `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${destCoords.lng},${destCoords.lat}?overview=full&geometries=geojson`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const route = data?.code === "Ok" ? data.routes?.[0] : null;
        if (route) {
          apply(
            route.geometry.coordinates.map((c: [number, number]) => ({ lat: c[1], lng: c[0] })),
            route.distance
          );
        } else {
          applyStraightLine();
        }
      })
      .catch(applyStraightLine);

    if (!userMovedMapRef.current) fitMapBounds(map, google);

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
      is_gps_active?: boolean;
    }) => {
      // Coordinates are stripped from this public channel: a message for our rider
      // only means "they moved", and the parent reads the new position from the API.
      if (!deliveryBoy?.id || data.delivery_boy_id !== deliveryBoy.id) return;
      if (data.is_gps_active === false) return;
      onRiderMoved?.();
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
  }, [orderId, deliveryBoy?.id, onStatusUpdate, onRiderMoved]);

  return (
    <div className="w-full space-y-4">
      <div className="relative w-full h-[24rem] sm:h-[28rem] md:h-[32rem] rounded-3xl overflow-hidden border border-stone-100 bg-stone-100 shadow-[0_4px_20px_-6px_rgba(1,90,65,0.12)] isolate">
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

        {/* Floating Minimal Controls (Re-center & Smooth Zoom) */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2.5 pointer-events-auto">
          {/* Re-center button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current && (window as any).google) {
                userMovedMapRef.current = false;
                fitMapBounds(mapInstanceRef.current, (window as any).google);
              }
            }}
            className="w-11 h-11 rounded-2xl bg-white text-[#0B3B2E] shadow-[0_3px_12px_rgba(0,0,0,0.10)] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Re-center on Route"
            aria-label="Re-center map"
          >
            <LocateFixed size={21} />
          </button>

          {/* Zoom In button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) {
                userMovedMapRef.current = true;
                const z = mapInstanceRef.current.getZoom() || 15;
                mapInstanceRef.current.setZoom(Math.min(z + 1, 20));
              }
            }}
            className="w-11 h-11 rounded-2xl bg-white text-[#0B3B2E] shadow-[0_3px_12px_rgba(0,0,0,0.10)] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Zoom In"
            aria-label="Zoom in"
          >
            <Plus size={22} />
          </button>

          {/* Zoom Out button */}
          <button
            type="button"
            onClick={() => {
              if (mapInstanceRef.current) {
                userMovedMapRef.current = true;
                const z = mapInstanceRef.current.getZoom() || 15;
                mapInstanceRef.current.setZoom(Math.max(z - 1, 10));
              }
            }}
            className="w-11 h-11 rounded-2xl bg-white text-[#0B3B2E] shadow-[0_3px_12px_rgba(0,0,0,0.10)] flex items-center justify-center transition-all active:scale-90 hover:bg-stone-50"
            title="Zoom Out"
            aria-label="Zoom out"
          >
            <Minus size={22} />
          </button>
        </div>
      </div>

      {trip && etaMinutes !== null && !["delivered", "cancelled"].includes(orderStatus) && (
        <div className="flex items-center gap-3.5 rounded-3xl bg-brand-green-dark text-white p-4 shadow-[0_4px_20px_-6px_rgba(1,90,65,0.35)]">
          <span className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <Clock size={22} />
          </span>
          <div className="min-w-0 flex-1">
            {orderStatus === "out_for_delivery" ? (
              <>
                <p className="text-lg font-bold leading-tight">
                  {routeFromRider && trip.km < 0.15 ? "Almost at your door" : `Arriving in about ${etaMinutes} min`}
                </p>
                <p className="text-xs text-white/75 mt-0.5">
                  Expected by{" "}
                  {new Date(Date.now() + etaMinutes * 60000).toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  }).toUpperCase()}
                  {" · "}
                  {trip.km.toFixed(1)} km {routeFromRider ? "away" : "from the kitchen"}
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold leading-tight">Arriving in about {etaMinutes} min</p>
                <p className="text-xs text-white/75 mt-0.5">
                  {trip.km.toFixed(1)} km from the kitchen. Your food is not picked up yet.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3.5 rounded-3xl bg-white border border-stone-100 p-3 pr-4 shadow-[0_4px_20px_-6px_rgba(1,90,65,0.12)]">
        <span className="w-16 h-16 rounded-full bg-[#E4F1E0] text-brand-green-dark flex items-center justify-center shrink-0">
          <ScooterIcon size={42} />
        </span>

        <div className="min-w-0 flex-1">
          <h4 className="text-[15px] font-bold text-[#0B3B2E] leading-snug">
            {deliveryBoy?.name || "Empire Plaza Delivery Fleet"}
          </h4>
          <p className="text-xs text-stone-500 mt-0.5 leading-snug">
            {deliveryBoy
              ? orderStatus === "out_for_delivery"
                ? "On the way to your location with your food"
                : "Partner assigned, heading to the kitchen"
              : "Connecting nearest delivery partner for swift delivery"}
          </p>
        </div>

        {deliveryBoy?.call_available && orderStatus === "out_for_delivery" ? (
          <button
            type="button"
            onClick={handleCallPartner}
            disabled={isCalling}
            className="disabled:opacity-60 flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-green-dark text-white text-xs font-bold transition-all active:scale-95 shrink-0"
          >
            <Phone size={14} />
            <span>{isCalling ? "Calling..." : "Call"}</span>
          </button>
        ) : (
          <button
            type="button"
            aria-label="See order journey"
            onClick={() =>
              document.getElementById("order-journey")?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="w-9 h-9 flex items-center justify-center text-brand-green-dark shrink-0"
          >
            <ChevronRight size={26} />
          </button>
        )}
      </div>
    </div>
  );
}
