
import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function RequestMap() {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);
  const radiusRef = useRef(50);

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;

    const map = L.map(mapElement.current).setView(
      [22.9734, 78.6569],
      5
    );

    mapInstance.current = map;

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }
    ).addTo(map);

    // Select a location on the map
    const selectLocation = async (latitude, longitude) => {
      latitude = Number(latitude);
      longitude = Number(longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return;
      }

      const latInput = document.getElementById("lat");
      const lngInput = document.getElementById("lng");
      const nameInput = document.getElementById("shelterName");
      const status = document.getElementById("locationStatus");

      if (latInput) latInput.value = latitude.toFixed(6);
      if (lngInput) lngInput.value = longitude.toFixed(6);

      if (nameInput) nameInput.value = "Finding location...";
      if (status) status.textContent = "Location selected. Finding the location name...";

      // Remove previous marker and radius
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
      }

      if (circleRef.current) {
        map.removeLayer(circleRef.current);
      }

      const icon = L.divIcon({
        className: "",
        html: '<div class="priority-map-marker low"></div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      markerRef.current = L.marker(
        [latitude, longitude],
        { icon }
      ).addTo(map);

      circleRef.current = L.circle(
        [latitude, longitude],
        {
          radius: radiusRef.current * 1000,
          color: "#b43b32",
          fillColor: "#b43b32",
          fillOpacity: 0.08,
          weight: 2,
        }
      ).addTo(map);

      map.setView([latitude, longitude], 12);

      // Reverse geocode coordinates into a location name
      try {
        const params = new URLSearchParams({
          format: "json",
          lat: latitude,
          lon: longitude,
          zoom: 18,
          addressdetails: 1,
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?${params}`
        );

        if (!response.ok) {
          throw new Error("Location lookup failed");
        }

        const data = await response.json();
        const address = data.address || {};

        const parts = [
          address.village ||
            address.town ||
            address.city ||
            address.municipality ||
            address.county ||
            address.state_district,
          address.state,
          address.country,
        ].filter(Boolean);

        const locationName =
          [...new Set(parts)].join(", ") ||
          data.display_name ||
          "Selected Location";

        if (nameInput) nameInput.value = locationName;
        if (status) status.textContent = `✓ ${locationName} selected successfully.`;
      } catch (error) {
        console.error("Reverse geocoding failed:", error);

        const fallback =
          `Selected Location (${latitude.toFixed(5)}, ${longitude.toFixed(5)})`;

        if (nameInput) nameInput.value = fallback;
        if (status) status.textContent = "✓ Location selected. Coordinates recorded.";
      }
    };

    map.on("click", (event) => {
      selectLocation(event.latlng.lat, event.latlng.lng);
    });

    // Expose selection for the current-location button
    window.reliefSelectRequestLocation = selectLocation;

    // Draw active disaster zones saved by the Control Room
    const renderDisasterZones = () => {
      try {
        const stored = localStorage.getItem("relief_disaster_zones");
        const zones = stored ? JSON.parse(stored) : [];

        if (!Array.isArray(zones)) return;

        zones.forEach((zone) => {
          if (
            !zone ||
            zone.active === false ||
            !Array.isArray(zone.coordinates) ||
            zone.coordinates.length < 3
          ) {
            return;
          }

          const coordinates = zone.coordinates
            .map((point) => {
              if (!Array.isArray(point) || point.length < 2) return null;

              const lat = Number(point[0]);
              const lng = Number(point[1]);

              if (
                !Number.isFinite(lat) ||
                !Number.isFinite(lng) ||
                lat < -90 ||
                lat > 90 ||
                lng < -180 ||
                lng > 180
              ) {
                return null;
              }

              return [lat, lng];
            })
            .filter(Boolean);

          if (coordinates.length < 3) return;

          const polygon = L.polygon(coordinates, {
            color: "#a92822",
            weight: 3,
            opacity: 0.95,
            fillColor: "#d94b45",
            fillOpacity: 0.3,
            dashArray: "7 5",
          }).addTo(map);

          const popup = document.createElement("div");
          popup.className = "disaster-zone-popup";

          const heading = document.createElement("strong");
          heading.textContent = zone.name || "Active Disaster Zone";

          const type = document.createElement("p");
          type.textContent = zone.type || "Disaster";

          const severity = document.createElement("p");
          severity.textContent = `Severity: ${zone.severity || "Unknown"}`;

          popup.append(heading, type, severity);
          polygon.bindPopup(popup);

          polygon.on("click", (event) => {
            L.DomEvent.stopPropagation(event);
            selectLocation(event.latlng.lat, event.latlng.lng);
          });

          const center = polygon.getBounds().getCenter();

          L.marker(center, {
            interactive: false,
            icon: L.divIcon({
              className: "disaster-zone-label",
              html: `<span>⚠ ${String(zone.name || "Active Zone").replace(/[&<>"]/g, "")}</span>`,
              iconSize: null,
            }),
          }).addTo(map);
        });
      } catch (error) {
        console.error("Unable to load disaster zones:", error);
      }
    };

    renderDisasterZones();

    // Cleanup when React leaves this page
    return () => {
      delete window.reliefSelectRequestLocation;
      map.remove();
      mapInstance.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, []);

  // Update relief radius without recreating the map
  useEffect(() => {
    const slider = document.getElementById("radiusSlider");
    const value = document.getElementById("radiusValue");

    if (!slider) return;

    const updateRadius = () => {
      const radius = Math.max(
        5,
        Math.min(50, Number(slider.value) || 50)
      );

      radiusRef.current = radius;
      slider.value = String(radius);

      if (value) value.textContent = `${radius} km`;

      if (circleRef.current) {
        circleRef.current.setRadius(radius * 1000);
      }
    };

    slider.min = "5";
    slider.max = "50";
    updateRadius();

    slider.addEventListener("input", updateRadius);

    return () => {
      slider.removeEventListener("input", updateRadius);
    };
  }, []);

  return <div id="disasterMap" ref={mapElement} />;
}

export default RequestMap;
