import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card } from '@/components/ui/card';

type ProjectLocation = {
  lngLat: [number, number];
  name: string;
  color: string;
};

const ReportsMap = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = 'pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ';
    
    // Kerala's bounds [west, south, east, north]
    const keralaBounds: [[number, number], [number, number]] = [
      [74.8520, 8.2791],  // Southwest coordinates
      [77.4174, 12.7972]  // Northeast coordinates
    ];
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [76.2711, 10.8505], // Center of Kerala
      zoom: 7, // Adjusted zoom level
      maxBounds: keralaBounds
    });

    const projects: ProjectLocation[] = [
      { lngLat: [75.3704, 11.8745], name: "Kannur Project", color: "#ea384c" },     // Red
      { lngLat: [76.2144, 10.5276], name: "Thrissur Project", color: "#22c55e" },   // Green
      { lngLat: [76.9366, 8.5241], name: "Trivandrum Project", color: "#F97316" },  // Orange
    ];

    // Wait for the map to load before adding markers
    map.current.on('load', () => {
      projects.forEach(project => {
        // Create a marker element
        const markerElement = document.createElement('div');
        markerElement.className = 'custom-marker';
        markerElement.style.width = '24px';
        markerElement.style.height = '24px';
        markerElement.style.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${project.color}'%3E%3Cpath d='M12 0C7.802 0 4 3.403 4 7.602C4 11.8 7.469 16.812 12 24C16.531 16.812 20 11.8 20 7.602C20 3.403 16.199 0 12 0Z'/%3E%3C/svg%3E")`;
        markerElement.style.backgroundSize = 'cover';
        markerElement.style.cursor = 'pointer';

        // Create and add the marker
        const marker = new mapboxgl.Marker({ element: markerElement })
          .setLngLat(project.lngLat)
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`
            <div style="padding: 8px; font-family: system-ui;">
              <strong>${project.name}</strong>
            </div>
          `))
          .addTo(map.current!);

        // Add hover events
        markerElement.addEventListener('mouseenter', () => {
          marker.togglePopup();
        });
        markerElement.addEventListener('mouseleave', () => {
          marker.togglePopup();
        });
      });
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    return () => map.current?.remove();
  }, []);

  return (
    <Card className="relative w-full h-[400px] overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0" />
    </Card>
  );
};

export default ReportsMap;