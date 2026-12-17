"use client";
import { FileSearch } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Fragment, useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap, ZoomControl } from "react-leaflet";
import { EvaluationOutcome } from "../outcomes";
import styles from "./EvaluationLeafletMap.module.css";

export interface MapPin {
  key: string;
  lat: number;
  lng: number;
  color?: string;
  shape?: "pin" | "diamond";
  kicker: string;
  name: string;
  status?: { label: string; outcome: EvaluationOutcome };
  report?: { title: string; hint: string };
  facts: { label: string; value: string | number }[];
}

export type BaseLayer = "map" | "sat";

const PUNJAB_BOUNDS: [[number, number], [number, number]] = [
  [28.0, 69.6],
  [33.9, 75.3],
];

const esri = (service: string) =>
  `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`;
const ATTRIBUTION = "Tiles &copy; Esri";
const PIN_COLOR = "#2d66b4";

const pinIcon = (color: string) =>
  L.divIcon({
    className: styles.pin,
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    tooltipAnchor: [0, -34],
    html: `<svg width="28" height="38" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1C5.9 1 1 5.8 1 11.8 1 20 12 31 12 31s11-11 11-19.2C23 5.8 18.1 1 12 1z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="11.6" r="4.2" fill="#fff"/></svg>`,
  });

const diamondIcon = (color: string) =>
  L.divIcon({
    className: styles.pin,
    iconSize: [24, 24],
    iconAnchor: [-2, 20],
    tooltipAnchor: [14, -20],
    html: `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 22.5 12 12 22.5 1.5 12z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3.4" fill="#fff"/></svg>`,
  });

const ViewController = () => {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(PUNJAB_BOUNDS, { padding: [40, 40] });
  }, [map]);

  useEffect(() => {
    const resize = () => map.invalidateSize();
    document.addEventListener("fullscreenchange", resize);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("fullscreenchange", resize);
      window.removeEventListener("resize", resize);
    };
  }, [map]);

  return null;
};

const TIP_WIDTH = 300;
const TIP_HEIGHT = 250;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const placeTooltip = (map: L.Map, marker: L.Marker) => {
  const tooltip = marker.getTooltip();
  if (!tooltip) return;
  const point = map.latLngToContainerPoint(marker.getLatLng());
  const size = map.getSize();
  const half = TIP_WIDTH / 2 + 12;
  const anchorY = point.y - 34;
  const sideOffset = clamp(anchorY, TIP_HEIGHT / 2 + 8, Math.max(TIP_HEIGHT / 2 + 8, size.y - TIP_HEIGHT / 2 - 8)) - anchorY;
  let direction: L.Direction = anchorY < TIP_HEIGHT + 12 ? "bottom" : "top";
  let offset: L.PointExpression = direction === "bottom" ? [0, 40] : [0, 0];
  if (point.x < half) {
    direction = "right";
    offset = [16, sideOffset];
  } else if (point.x > size.x - half) {
    direction = "left";
    offset = [-16, sideOffset];
  }
  tooltip.options.direction = direction;
  tooltip.options.offset = offset;
  tooltip.update();
};

const PinMarker = ({ pin }: { pin: MapPin }) => {
  const map = useMap();
  return (
    <Marker
      position={[pin.lat, pin.lng]}
      icon={(pin.shape === "diamond" ? diamondIcon : pinIcon)(pin.color ?? PIN_COLOR)}
      riseOnHover
      eventHandlers={{ tooltipopen: (e) => placeTooltip(map, e.target as L.Marker) }}
    >
      <Tooltip className={styles.tip} direction="top" opacity={1}>
        <div className={styles.tipHead}>
          <div className={styles.tipTop}>
            <small>{pin.kicker}</small>
            {pin.status && (
              <span className={styles.tipStatus} data-outcome={pin.status.outcome}>
                {pin.status.label}
              </span>
            )}
          </div>
          <h4>{pin.name}</h4>
        </div>
        {(pin.report || pin.facts.length > 0) && (
          <div className={styles.tipBody}>
            {pin.report && (
              <div className={styles.tipReport}>
                <span className={styles.tipReportIcon}>
                  <FileSearch size={16} aria-hidden="true" />
                </span>
                <div>
                  <b>{pin.report.title}</b>
                  <small>{pin.report.hint}</small>
                </div>
              </div>
            )}
            {pin.facts.length > 0 && (
              <div className={styles.tipFacts}>
                {pin.facts.map((f) => (
                  <div key={f.label}>
                    <b>{f.value}</b>
                    <small>{f.label}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Tooltip>
    </Marker>
  );
};

interface Props {
  pins: MapPin[];
  baseLayer?: BaseLayer;
  className?: string;
}

const EvaluationLeafletCanvas = ({ pins, baseLayer = "map", className = styles.map }: Props) => {
  const center = useMemo<[number, number]>(() => [31.1704, 72.7097], []);

  return (
    <MapContainer
      className={className}
      center={center}
      zoom={7}
      zoomSnap={0.25}
      zoomControl={false}
      scrollWheelZoom={false}
    >
      {baseLayer === "map" ? (
        <Fragment key="map">
          <TileLayer url={esri("Canvas/World_Light_Gray_Base")} attribution={ATTRIBUTION} maxZoom={16} />
          <TileLayer url={esri("Canvas/World_Light_Gray_Reference")} maxZoom={16} />
        </Fragment>
      ) : (
        <Fragment key="sat">
          <TileLayer url={esri("World_Imagery")} attribution={ATTRIBUTION} maxZoom={18} />
          <TileLayer url={esri("Reference/World_Boundaries_and_Places")} maxZoom={18} />
        </Fragment>
      )}
      <ZoomControl position="bottomright" />
      <ViewController />
      {pins.map((pin) => (
        <PinMarker key={pin.key} pin={pin} />
      ))}
    </MapContainer>
  );
};

export default EvaluationLeafletCanvas;
