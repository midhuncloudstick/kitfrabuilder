import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card } from '@/components/ui/card';

interface LocationPickerProps {
  onLocationSelect: (location: {
    lngLat: [number, number];
    address?: string;
    city?: string;
    district?: string;
    state?: string;
    country?:string;
    postalCode?: string;
  }) => void;
}

const LocationPicker = ({ onLocationSelect }: LocationPickerProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = 'pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ';
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [76.2711, 10.8505], // Kerala coordinates
      zoom: 7
    });

    marker.current = new mapboxgl.Marker({
      draggable: true,
      color: "#fbbf24"
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.addControl(new mapboxgl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true
      },
      trackUserLocation: true
    }));

    const updateLocation = async (lngLat: mapboxgl.LngLat) => {
      try {
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${lngLat.lng},${lngLat.lat}.json?access_token=${mapboxgl.accessToken}`
        );
        const data = await response.json();
        const features = data.features[0];
        
        if (features) {
          
          const context = features.context || [];
          const address = features.place_name;

          const city = context.find((c: any) => c.id.includes('place'))?.text;
          const district = context.find((c: any) => c.id.includes('district'))?.text;
          const state = context.find((c: any) => c.id.includes('region'))?.text;
          const country = context.find((c: any) => c.id.includes('country'))?.text;

          const postalCode = context.find((c: any) => c.id.includes('postcode'))?.text;

          onLocationSelect({
            lngLat: [lngLat.lng, lngLat.lat],
            address,
            city,
            district,
            state,
            country,
            postalCode
          });
        }
      } catch (error) {
        console.error('Error fetching location details:', error);
      }
    };

    map.current.on('click', (e) => {
      const lngLat = e.lngLat;
      marker.current?.setLngLat(lngLat).addTo(map.current!);
      updateLocation(lngLat);
    });

    marker.current.on('dragend', () => {
      const lngLat = marker.current?.getLngLat();
      if (lngLat) {
        updateLocation(lngLat);
      }
    });

    return () => map.current?.remove();
  }, [onLocationSelect]);

  return (
    <Card className="relative w-full h-[400px] overflow-hidden mb-6">
      <div ref={mapContainer} className="absolute inset-0" />
    </Card>
  );
};

export default LocationPicker;