import React, { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getProjects } from "@/redux/slices/projectSlice";

const KERALA_GEOJSON = {
  "type": "Feature",
  "geometry": {
    "type": "Polygon",
    // This is a rough boundary; for precise mask use more vertices
    "coordinates": [
      [
        [74.85, 12.85], // northwest
        [77.36, 12.85], // northeast
        [77.36, 8.17],  // southeast
        [74.85, 8.17],  // southwest
        [74.85, 12.85], // close polygon
      ]
    ]
  }
};

const OUTER_BOUNDS = [
  [74.85, 8.17], // southwest
  [77.36, 12.85], // northeast
];

const ProjectMap = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);

  const projectList = useAppSelector((state) => state.project?.projects);
  const nonDraftProjects = [
    ...(projectList?.Completed || []),
    ...(projectList?.InProgress || []),
    ...(projectList?.OnHold || []),
  ];
  const dispatch = useDispatch();

  const getProjectsData = async () => {
    try {
      await dispatch(getProjects()).unwrap();
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  // Fetch projects once
  useEffect(() => {
    getProjectsData();
  }, [dispatch]);

  // Initialize map once
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    mapboxgl.accessToken = "pk.eyJ1IjoiYXN3aW5jbG91ZGhvdXNlIiwiYSI6ImNtNm9kbjBjdjB0ZGkya29pdW1iNnRtZjIifQ.Kajty1beKSWA3dSGqbC4RQ";

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [76.2711, 10.85],
      zoom: 7,
      maxBounds: OUTER_BOUNDS,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Wait for the map to load before adding the blur mask
    map.current.on("load", () => {
      // Add source for Kerala polygon
      map.current.addSource("kerala", {
        type: "geojson",
        data: KERALA_GEOJSON,
      });

      // Full-screen rectangle (big box over the whole world)
      map.current.addSource("world-mask", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              geometry: {
                type: "Polygon",
                coordinates: [[
                  [-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90]
                ]],
              }
            }
          ]
        }
      });

      // Draw the world mask, but cut out Kerala using "difference"
      map.current.addLayer({
        id: "mask-blur",
        type: "fill",
        source: "world-mask",
        layout: {},
        paint: {
          "fill-color": "rgba(240,240,240,0.88)", // Gray with opacity, simulates blur
        },
        filter: [
          "all",
          // Exclude inside Kerala polygon
          ["within", KERALA_GEOJSON.geometry]
        ]
      });

      // Instead we want to fill OUTSIDE Kerala, so we'll use a workaround:
      // Use a background grey color and add Kerala as an "exclusion" (draw Kerala on top again)
      map.current.addLayer({
        id: "kerala-area",
        type: "fill",
        source: "kerala",
        layout: {},
        paint: {
          "fill-color": "rgba(0,0,0,0)",
        }
      });

    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Add markers when project list changes
  useEffect(() => {
    if (!map.current) return;

    // Remove existing markers
    const markerElements = document.getElementsByClassName("mapboxgl-marker");
    while (markerElements.length > 0) {
      markerElements[0].parentNode?.removeChild(markerElements[0]);
    }

    nonDraftProjects?.forEach((project) => {
      const { latitude, longitude, status, schedule_status, ID, name } =
        project?.project ?? {};

      if (!latitude || !longitude) return;
      if (status === "Draft") return;

      const statusColorMap = {
        "On Schedule": "#00FF00",
        "Behind Schedule": "#FF0000",
        "At Risk": "#FFA500",
      };

      const markerColor = statusColorMap[schedule_status] || "#808080";

      new mapboxgl.Marker({ color: markerColor })
        .setLngLat([Number(longitude), Number(latitude)])
        .setPopup(
          new mapboxgl.Popup().setHTML(
            `<h3 onclick="window.location.href='/projects/${ID}'" style="cursor:pointer;">${name}</h3>`
          )
        )
        .addTo(map.current);
    });
  }, [nonDraftProjects]);

  return (
    <div className="flex justify-center items-center h-[800px] !w-[100%] !rounded-lg overflow-hidden">
      <div ref={mapContainer} className="md:w-full w-[85vw] h-full" />
    </div>
  );
};

export default ProjectMap;
