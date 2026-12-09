
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function NGORegisterMap({ onLocationSelect }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [locationName, setLocationName] = useState("");
  const [status, setStatus] = useState(
    "Location not selected. Click the map or use Use My Location."
  );
  const [findingLocation, setFindingLocation] = useState(false);

  const onLocationSelectRef = useRef(onLocationSelect);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;

    const map = L.map(mapElement.current).setView(
      [22.5937, 78.9629],
      5
    );

    mapInstance.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const selectLocation = async (lat, lng) => {
      lat = Number(lat);
      lng = Number(lng);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        return;
      }

      setLatitude(lat);
      setLongitude(lng);
      setLocationName("");
      setStatus("Location selected. Finding location name...");

      if (markerRef.current) {
        map.removeLayer(markerRef.current);
      }

      markerRef.current = L.marker([lat, lng], {
        draggable: true,
      }).addTo(map);

      markerRef.current.on("dragend", (event) => {
        const position = event.target.getLatLng();
        selectLocation(position.lat, position.lng);
      });

      map.setView([lat, lng], 12);

      let resolvedName = `Selected Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

      try {
        const params = new URLSearchParams({
          format: "json",
          lat: String(lat),
          lon: String(lng),
          zoom: "18",
          addressdetails: "1",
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

        resolvedName =
          [...new Set(parts)].join(", ") ||
          data.display_name ||
          resolvedName;
      } catch (error) {
        console.error("NGO location lookup failed:", error);
      }

      setLocationName(resolvedName);
      setStatus(`✓ ${resolvedName} selected successfully.`);

      onLocationSelectRef.current?.({
        latitude: lat,
        longitude: lng,
        locationName: resolvedName,
      });
    };

    map.on("click", (event) => {
      selectLocation(event.latlng.lat, event.latlng.lng);
    });

    mapInstance.current.selectNGOLocation = selectLocation;

    return () => {
      map.remove();
      mapInstance.current = null;
      markerRef.current = null;
    };
  }, []);

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation is not supported by this browser.");
      return;
    }

    setFindingLocation(true);
    setStatus("Finding your current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lng } = position.coords;

        mapInstance.current?.selectNGOLocation?.(lat, lng);
        setFindingLocation(false);
      },
      (error) => {
        console.error("Geolocation error:", error);

        setStatus(
          error.code === 1
            ? "Location permission was denied. Please select a point on the map."
            : "Unable to get your location. Please select a point on the map."
        );

        setFindingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  return (
    <div className="ngo-location-map-wrap">
      <div className="ngo-location-toolbar">
        <p>
          Set the exact location where your organization operates
          or can respond. You do not need to enter latitude or
          longitude manually.
        </p>

        <button
          type="button"
          className="ngo-location-btn"
          onClick={handleCurrentLocation}
          disabled={findingLocation}
        >
          {findingLocation ? "Finding Location..." : "📍 Use My Location"}
        </button>
      </div>

      <div
        id="ngoLocationMap"
        ref={mapElement}
        aria-label="Select organization location on map"
      />

      <div className="ngo-location-status">
        {status}
      </div>

      <div className="ngo-coordinates-readonly">
        <div className="ngo-coordinate-value">
          <span>Latitude</span>
          <strong>
            {latitude !== null ? latitude.toFixed(6) : "—"}
          </strong>
        </div>

        <div className="ngo-coordinate-value">
          <span>Longitude</span>
          <strong>
            {longitude !== null ? longitude.toFixed(6) : "—"}
          </strong>
        </div>
      </div>

      <div className="ngo-coordinate-note" style={{ marginTop: 14 }}>
        <strong>📍 Exact map location required</strong>
        <p>
          The selected point is saved automatically and is used by
          the Relief Resolver Control Room to place your organization
          on the coordination map. Click the map again or drag the
          marker to correct the position.
        </p>
      </div>
    </div>
  );
}

export default NGORegisterMap;
