"use client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { LocationMapProps } from "../types";
import styles from "./ProjectLiveView.module.css";

const TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const LABELS = "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";

const pin = L.divIcon({
  className: styles.locationPin,
  iconSize: [28, 38],
  iconAnchor: [14, 38],
  tooltipAnchor: [0, -34],
  html: '<svg width="28" height="38" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1C5.9 1 1 5.8 1 11.8 1 20 12 31 12 31s11-11 11-19.2C23 5.8 18.1 1 12 1z" fill="#d9463b" stroke="#fff" stroke-width="2"/><circle cx="12" cy="11.6" r="4.2" fill="#fff"/></svg>',
});

const FitOnResize = ({ position }: Pick<LocationMapProps, "position">) => {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
      map.setView(position);
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, position]);
  return null;
};

const LocationMap = ({ position, label }: LocationMapProps) => (
  <MapContainer className={styles.locationMap} center={position} zoom={15} scrollWheelZoom={false}>
    <TileLayer url={TILES} attribution="Tiles &copy; Esri" maxZoom={18} />
    <TileLayer url={LABELS} maxZoom={18} />
    <FitOnResize position={position} />
    <Marker position={position} icon={pin}>
      <Tooltip direction="top">{label}</Tooltip>
    </Marker>
  </MapContainer>
);

export default LocationMap;
