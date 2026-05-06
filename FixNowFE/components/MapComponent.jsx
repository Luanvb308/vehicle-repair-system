"use client";

import { useMemo, useState, useCallback, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

// Default center: roughly center of user's typical region, or just fallback
const defaultCenter = {
  lat: 40.7128,
  lng: -74.0060 
};

export default function MapComponent({ onLocationSelect, selectedLocation, markers = [] }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''
  });

  const [map, setMap] = useState(null);
  const [center, setCenter] = useState(defaultCenter);

  const reverseGeocode = useCallback((lat, lng) => {
    if (!window.google) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results[0]) {
        if (onLocationSelect) {
          onLocationSelect({ 
            lat, 
            lng, 
            address: results[0].formatted_address 
          });
        }
      } else {
        console.error("Geocoder failed due to: " + status);
        if (onLocationSelect) {
          onLocationSelect({ lat, lng, address: "Không xác định được địa chỉ" });
        }
      }
    });
  }, [onLocationSelect]);

  // Get user's current location on mount
  useEffect(() => {
    if (navigator.geolocation && !selectedLocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCenter(loc);
          reverseGeocode(loc.lat, loc.lng);
        },
        () => {
          console.warn("Geolocation denied or failed. Using default center.");
        }
      );
    }
  }, [selectedLocation, reverseGeocode]);

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  const handleMapClick = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    reverseGeocode(lat, lng);
  };

  if (!isLoaded) return <div className="w-full h-full bg-slate-100 dark:bg-slate-800 animate-pulse flex items-center justify-center rounded-xl"><span className="text-slate-400">Loading Map...</span></div>;

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={selectedLocation || center}
        zoom={selectedLocation ? 15 : 12}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={handleMapClick}
        options={{
          disableDefaultUI: false,
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
        }}
      >
        {/* Render a marker for the selected location */}
        {selectedLocation && (
          <Marker 
            position={selectedLocation} 
            animation={window.google.maps.Animation.DROP}
          />
        )}

        {/* Render additional markers (e.g. mechanics) */}
        {markers.map((m, idx) => (
          <Marker 
            key={idx}
            position={{ lat: m.lat, lng: m.lng }}
            icon={{
              url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
            }}
            title={m.title}
          />
        ))}
      </GoogleMap>
    </div>
  );
}
