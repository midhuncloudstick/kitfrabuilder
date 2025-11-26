import React, { useEffect, useRef, useMemo } from "react";
import { MapContainer, GeoJSON, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getProjects } from "@/redux/slices/projectSlice";
import { getDistricts } from "@/redux/slices/regionSlice";

// Fix for default marker icons in Leaflet
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Kerala bounds
const KERALA_BOUNDS: [[number, number], [number, number]] = [
  [8.17, 74.85], // Southwest [lat, lng]
  [12.85, 77.36], // Northeast [lat, lng]
];

// Very light green colors for districts (default state - low opacity)
const DISTRICT_COLORS_LIGHT = {
  // North districts (very light green)
  north: ["#e6f7ed", "#d1f2df", "#b8e6d1"],
  // Central districts (very light green)
  central: ["#c8f0d8", "#b0e8c8", "#9ae0b8"],
  // South districts (very light green)
  south: ["#a8dcc0", "#9dd4b5", "#92cca8"],
};

// Better green colors for hover state
const DISTRICT_COLORS_HOVER = {
  // North districts (lighter green)
  north: ["#a7f3d0", "#86efac", "#6ee7b7"],
  // Central districts (medium green)
  central: ["#4ade80", "#34d399", "#22c55e"],
  // South districts (darker green)
  south: ["#16a34a", "#15803d", "#166534"],
};

// Function to get district color based on position (light version for default)
const getDistrictColor = (districtName: string, index: number, total: number, hover: boolean = false): string => {
  const normalizedIndex = index / total;
  const colorSet = hover ? DISTRICT_COLORS_HOVER : DISTRICT_COLORS_LIGHT;
  
  if (normalizedIndex < 0.33) {
    // North districts
    const colors = colorSet.north;
    return colors[index % colors.length];
  } else if (normalizedIndex < 0.66) {
    // Central districts
    const colors = colorSet.central;
    return colors[index % colors.length];
  } else {
    // South districts
    const colors = colorSet.south;
    return colors[index % colors.length];
  }
};

// Component to fit map bounds
const FitBounds = ({ bounds }: { bounds: [[number, number], [number, number]] }) => {
  const map = useMap();
  
  useEffect(() => {
    map.fitBounds(bounds, { padding: [20, 20] });
  }, [map, bounds]);
  
  return null;
};

const KeralaMap = () => {
  const dispatch = useDispatch<AppDispatch>();
  const projectList = useAppSelector((state) => state.project?.projects);
  const districts = useAppSelector((state) => state.region?.districts);
  
  const nonDraftProjects = useMemo(() => {
    return [
      ...(projectList?.Completed || []),
      ...(projectList?.InProgress || []),
      ...(projectList?.OnHold || []),
    ];
  }, [projectList]);

  // Fetch projects and districts
  useEffect(() => {
    dispatch(getProjects());
    dispatch(getDistricts());
  }, [dispatch]);

  // Parse district coordinates and create GeoJSON features
  const districtFeatures = useMemo(() => {
    if (!districts || districts.length === 0) return [];

    return districts.map((district, index) => {
      try {
        const coordinates = JSON.parse(district.district_coordinates || "[]");
        if (!coordinates || !coordinates.length) return null;

        // Handle different coordinate formats
        let processedCoordinates = coordinates;
        
        // If coordinates is a single array of [lng, lat] pairs
        if (Array.isArray(coordinates) && coordinates.length > 0) {
          // Check if first element is an array (multi-polygon or polygon with holes)
          if (Array.isArray(coordinates[0])) {
            // Check if first element of first array is a number (it's [lng, lat])
            if (typeof coordinates[0][0] === 'number') {
              // Single polygon: wrap in array
              processedCoordinates = [coordinates];
            } else {
              // Already in correct format
              processedCoordinates = coordinates;
            }
          }
        }

        return {
          type: "Feature",
          properties: {
            name: district.districtName,
            districtID: district.districtID,
            color: getDistrictColor(district.districtName, index, districts.length, false),
            hoverColor: getDistrictColor(district.districtName, index, districts.length, true),
          },
          geometry: {
            type: "Polygon",
            coordinates: processedCoordinates,
          },
        };
      } catch (error) {
        console.error(`Error parsing coordinates for ${district.districtName}:`, error);
        return null;
      }
    }).filter(Boolean);
  }, [districts]);

  // Style function for districts (very light with low opacity)
  const districtStyle = (feature: any) => {
    return {
      fillColor: feature.properties.color,
      fillOpacity: 0.15, // Very low opacity for default state
      color: "#94a3b8", // Light gray border
      weight: 1,
      opacity: 0.6,
      dashArray: undefined,
    };
  };

  // Create custom marker icons
  const createMarkerIcon = (color: string) => {
    return L.divIcon({
      className: "custom-marker",
      html: `<div style="
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background-color: ${color};
        border: 2px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        cursor: pointer;
      "></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
  };

  const statusColorMap: Record<string, string> = {
    "On Schedule": "#22c55e", // Green
    "Behind Schedule": "#ef4444", // Red
    "At Risk": "#f59e0b", // Amber
  };

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={[10.85, 76.2711]} // Center of Kerala [lat, lng]
        zoom={7}
        minZoom={6}
        maxZoom={9}
        style={{ height: "100%", width: "100%", zIndex: 1 }}
        zoomControl={true}
        attributionControl={false}
        className="kerala-map-container"
      >
        <FitBounds bounds={KERALA_BOUNDS} />
        
        {/* Render districts */}
        {districtFeatures.map((feature: any, index: number) => (
          <GeoJSON
            key={feature.properties.districtID || index}
            data={feature}
            style={districtStyle}
            onEachFeature={(feature, layer) => {
              layer.bindTooltip(feature.properties.name, {
                permanent: false,
                direction: "center",
                className: "district-tooltip",
              });
              
              // Add hover event handlers
              layer.on({
                mouseover: (e) => {
                  const layer = e.target;
                  layer.setStyle({
                    fillColor: feature.properties.hoverColor,
                    fillOpacity: 0.7,
                    color: "#1f2937",
                    weight: 2,
                    opacity: 1,
                  });
                },
                mouseout: (e) => {
                  const layer = e.target;
                  layer.setStyle({
                    fillColor: feature.properties.color,
                    fillOpacity: 0.15,
                    color: "#94a3b8",
                    weight: 1,
                    opacity: 0.6,
                  });
                },
              });
            }}
          />
        ))}

        {/* Render project markers */}
        {nonDraftProjects?.map((project) => {
          const { latitude, longitude, status, schedule_status, ID, name } =
            project?.project ?? {};

          if (!latitude || !longitude || status === "Draft") return null;

          const markerColor = statusColorMap[schedule_status] || "#6b7280";

          return (
            <Marker
              key={ID}
              position={[Number(latitude), Number(longitude)]}
              icon={createMarkerIcon(markerColor)}
            >
              <Popup>
                <div
                  onClick={() => {
                    window.location.href = `/projects/${ID}`;
                  }}
                  style={{ cursor: "pointer", fontWeight: 600 }}
                >
                  {name}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* CSS for 3D shadow effect */}
      <style>{`
        .kerala-map-container {
          filter: drop-shadow(12px 12px 24px rgba(0, 0, 0, 0.2));
          border-radius: 8px;
          overflow: hidden;
        }
        
        .leaflet-container {
          background: transparent !important;
          font-family: inherit;
        }
        
        .leaflet-pane {
          z-index: 400;
        }
        
        .leaflet-tile-pane {
          z-index: 200;
        }
        
        .leaflet-overlay-pane {
          z-index: 400;
        }
        
        .leaflet-shadow-pane {
          z-index: 500;
        }
        
        .leaflet-marker-pane {
          z-index: 600;
        }
        
        .leaflet-tooltip-pane {
          z-index: 650;
        }
        
        .leaflet-popup-pane {
          z-index: 700;
        }
        
        .district-tooltip {
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid #1f2937;
          border-radius: 4px;
          padding: 4px 8px;
          font-size: 12px;
          font-weight: 600;
          color: #1f2937;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        
        .leaflet-interactive {
          cursor: pointer;
          transition: fill-opacity 0.3s ease, fill-color 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default KeralaMap;
