
import React, { useEffect, useRef } from 'react';
import ThrissurMap from './ThrissurMap';
import mapboxgl from 'mapbox-gl';
import {
  TooltipProvider,
} from './ui/tooltip';

const ThrissurMapWithGeotags = () => {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const geotags = [
    {
      id: 1,
      location: 'Thrissur North',
      color: '#ea384c',
      coordinates: [76.2144, 10.5867],
      properties: {
        name: 'Thrissur North',
        description: 'Northern region of Thrissur'
      }
    },
    {
      id: 2,
      location: 'Thrissur Central',
      color: '#ea384c',
      coordinates: [76.2344, 10.5267],
      properties: {
        name: 'Thrissur Central',
        description: 'Central region of Thrissur'
      }
    },
    {
      id: 3,
      location: 'Thrissur South',
      color: '#ea384c',
      coordinates: [76.2544, 10.4667],
      properties: {
        name: 'Thrissur South',
        description: 'Southern region of Thrissur'
      }
    }
  ];

  useEffect(() => {
    const initializeMarkers = () => {
      if (!containerRef.current) return;
      
      const mapInstance = containerRef.current.querySelector('.mapboxgl-map');
      if (!mapInstance) {
        setTimeout(initializeMarkers, 100);
        return;
      }

      mapRef.current = (mapInstance as any)._mapboxgl;

      if (!mapRef.current) {
        setTimeout(initializeMarkers, 100);
        return;
      }

      // Clear existing markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];

      // Add markers for each geotag
      geotags.forEach(tag => {
  const markerElement = document.createElement('div');
  markerElement.className = 'marker-pin';

  const animateBounceDiv = document.createElement('div');
  animateBounceDiv.className = 'animate-bounce';

  const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svgElement.setAttribute('width', '24');
  svgElement.setAttribute('height', '24');
  svgElement.setAttribute('viewBox', '0 0 24 24');
  svgElement.setAttribute('fill', 'none');
  svgElement.setAttribute('stroke', tag.color);
  svgElement.setAttribute('stroke-width', '2');
  svgElement.setAttribute('stroke-linecap', 'round');
  svgElement.setAttribute('stroke-linejoin', 'round');

  const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pathElement.setAttribute('d', 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z');

  const circleElement = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circleElement.setAttribute('cx', '12');
  circleElement.setAttribute('cy', '10');
  circleElement.setAttribute('r', '3');

  svgElement.appendChild(pathElement);
  svgElement.appendChild(circleElement);
  animateBounceDiv.appendChild(svgElement);
  markerElement.appendChild(animateBounceDiv);

  const marker = new mapboxgl.Marker({
    element: markerElement,
    anchor: 'bottom',
  })
    .setLngLat(tag.coordinates as [number, number])
    .setPopup(
      new mapboxgl.Popup({ offset: 25 })
        .setHTML(`
          <h3>${tag.location}</h3>
          <p>${tag.properties.description}</p>
        `)
    )
    .addTo(mapRef.current!);

  markersRef.current.push(marker);
});;
    };

    initializeMarkers();

    return () => {
      markersRef.current.forEach(marker => marker.remove());
    };
  }, []);

  return (
    <TooltipProvider>
      <div className="relative h-[600px] rounded-lg overflow-hidden" ref={containerRef}>
        <ThrissurMap />
      </div>
    </TooltipProvider>
  );
};

export default ThrissurMapWithGeotags;
