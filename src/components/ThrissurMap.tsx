
import React, { useEffect, useRef , useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { toast } from 'sonner';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { district, DistrictByRegion, getDistrictsByRegion } from '@/redux/slices/regionSlice';
import 'mapbox-gl/dist/mapbox-gl.css';
import { getProjects } from '@/redux/slices/projectSlice';
import { Project } from '@/types/project';


const ThrissurMap = () => {
  const dispatch = useDispatch<AppDispatch>()
  const currentUser = useAppSelector((state)=>state.auth.user)
  
  const districtDataList = useAppSelector((state)=>state.region.districtByRegion)
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapStyle, setMapStyle] = useState("mapbox://styles/mapbox/streets-v12");


  const projectList = useAppSelector((state) => state.project?.projects);
  
  const nonDraftProjects = [...projectList?.Completed, ...projectList?.InProgress, ...projectList?.OnHold];





const getProjectsData = async () => {
  try {
    await dispatch(getProjects()).unwrap();
  } catch (error) {
    console.error('Failed to fetch projects:', error);
  }
};

useEffect(() => {
  getProjectsData();
}, [dispatch]);



  const RegionData = async() =>{
    try {
      await dispatch(getDistrictsByRegion(currentUser.zoneId?.toString()))
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      toast.error("Error fetching tasks: " + (error.error || error));
    }
  }

  // Parse and transform the coordinates
function parseCoordinates(districtData: district) {
  try {
    // Parse the string into a JavaScript array
    const parsed = JSON.parse(districtData.district_coordinates);
    
    // The data appears to be a triple-nested array, so we need to extract the inner coordinates
    // Based on the structure, it looks like the first element of the array contains the coordinates we want
    const coordinatesArray = parsed[0][0];
    
    // Transform into Position[] format (array of [number, number] tuples)
    return coordinatesArray.map((coord: number[]) => [coord[0], coord[1]]);
  } catch (error) {
    console.error('Error parsing coordinates:', error);
    return [];
  }
}

  useEffect(()=>{
    RegionData()
  },[currentUser])
  



useEffect(() => {
  
  if (!mapContainer.current || !districtDataList?.districts?.length) return;

    // Initialize map
    mapboxgl.accessToken = 'pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ'; // Replace with your Mapbox token
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: mapStyle,
      center: [76.310858,10.363249], // Thrissur coordinates
      zoom: 8,
      pitch: 0,
    
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl(),
      'top-right'
    );
    map.current.on('load', () => {
       nonDraftProjects?.forEach((project) => {
        const { latitude, longitude, status, ID, name } = project?.project ?? {};
      
        // ✅ Skip if coordinates are missing
        if (!latitude || !longitude) return;
      
        // ✅ Skip if status is "Draft"
        if (status === "Draft") return;
      
        // ✅ Determine marker color
        const statusColorMap: Record<string, string> = {
          Completed: "#00FF00",   // Green
          InProgress: "#FFA500",  // Yellow
          OnHold: "#FF0000",      // Red
          "In Progress": "#FFA500",  // Yellow
          "On Hold": "#BF0A0A",      // Red
        };
      
        const markerColor = statusColorMap[status] || "#808080"; // default to gray if unknown status
      
        // ✅ Create the marker
        new mapboxgl.Marker({ color: markerColor })
          .setLngLat([Number(longitude), Number(latitude)])
          .setPopup(
            new mapboxgl.Popup().setHTML(
              `<h3 onclick="window.location.href='/projects/${ID}'" style="cursor:pointer;">${name}</h3>`
            )
          )
          .addTo(map.current!);
      });
    });

   // Add Thrissur district boundary
    map.current.on('load', () => {
     districtDataList?.districts?.forEach((districtData) => {
    const districtName = districtData?.districtName?.toLowerCase();
    const coordinates = JSON.parse(districtData?.district_coordinates || '[]');

    if (!coordinates?.length) return;

    const sourceId = `${districtName}-boundary`;
    const fillLayerId = `${districtName}-fill`;
    const borderLayerId = `${districtName}-border`;


    // Add Source
    // map.current?.addSource(sourceId, {
    //   type: 'geojson',
    //   data: {
    //     type: 'Feature',
    //     geometry: {
    //       type: 'Polygon',
    //       coordinates: [coordinates[0]]
    //     }
    //   }
    // });

    // === Mask Outside Boundaries ===
const worldPolygon = [
  [ [-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90] ]
];

const holePolygons = districtDataList?.districts?.map(district => {
  try {
    const coords = JSON.parse(district.district_coordinates);
    return coords[0];
  } catch (err) {
    console.error("Invalid district coordinates", err);
    return null;
  }
}).filter(Boolean);

if (holePolygons?.length) {
  map.current?.addSource('blur-outside-districts', {
    type: 'geojson',
    data: {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [...worldPolygon, ...holePolygons]
      }
    }
  });

  map.current?.addLayer({
    id: 'outside-blur-fill',
    type: 'fill',
    source: 'blur-outside-districts',
    paint: {
      'fill-color': 'rgba(255, 255, 255, 0.8)',
      'fill-opacity': 0.8
    }
  });
}

    // Add Fill Layer
    map.current?.addLayer({
      id: fillLayerId,
      type: 'fill',
      source: sourceId,
      paint: {
        'fill-color': '#F2FCE2',
        'fill-opacity': 0.4
      }
    });

    // Add Border Line Layer
    map.current?.addLayer({
      id: sourceId,
      type: 'line',
      source: sourceId,
      paint: {
        'line-color': '#2F855A',
        'line-width': 3
      }
    });
    
  });
    });

const selectedDistrictCoords = districtDataList?.districts?.map((districtData) => {
  try {
    const coords = JSON.parse(districtData?.district_coordinates || '[]');
    return coords[0]; // Use first ring of polygon
  } catch {
    return [];
  }
}).flat();

if (selectedDistrictCoords?.length) {
  const bounds = selectedDistrictCoords.reduce(
    (b: mapboxgl.LngLatBounds, coord: [number, number]) => b.extend(coord),
    new mapboxgl.LngLatBounds(selectedDistrictCoords[0], selectedDistrictCoords[0])
  );

  map.current?.fitBounds(bounds, {
    padding: 40,
    animate: true,
    duration: 1000
  });
}

    // Cleanup
    return () => map.current?.remove();
  }, [mapStyle,districtDataList,dispatch,nonDraftProjects]); // Re-run when style changes


  return (
    
    <div className="relative w-full h-[400px] md:h-[600px] rounded-lg overflow-hidden shadow-md">
    {/* Dropdown positioned above the map */}
    <div className="absolute top-2 left-2 z-10 bg-white p-2 rounded-md shadow-md">
      <select
        onChange={(e) => setMapStyle(e.target.value)}
        className="p-2 border dark:text-black border-gray-300 rounded-md"
      >
        <option value="mapbox://styles/mapbox/streets-v12">Streets</option>
        <option value="mapbox://styles/mapbox/light-v11">Light</option>
        <option value="mapbox://styles/mapbox/dark-v11">Dark</option>
        <option value="mapbox://styles/mapbox/outdoors-v12">Outdoors</option>
        <option value="mapbox://styles/mapbox/satellite-streets-v12">
          Satellite
        </option>
      </select>
    </div>

    {/* Map Container */}
    <div ref={mapContainer} className="absolute inset-0" />
  </div>
    
  );
};

export default ThrissurMap;
