import React, { useMemo, useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Rectangle, Popup, useMap, useMapEvents, Marker } from 'react-leaflet';
import L from 'leaflet';
import { generateGrid, predictAQIForGrid, getColorForAQI } from '../../core/sim/Grid';
import './AQIMap.css';

const customPin = L.divIcon({
  className: 'custom-pin-icon',
  html: `<div style="background-color: #3b82f6; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 12px rgba(59, 130, 246, 0.8);"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

const MAP_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const MAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>';

// Flies the map to a new center whenever centerLat/centerLng props change
function MapFlyTo({ lat, lng }) {
  const map = useMap();
  const prevRef = useRef({ lat, lng });

  useEffect(() => {
    const prev = prevRef.current;
    if (prev.lat !== lat || prev.lng !== lng) {
      map.flyTo([lat, lng], 12, { duration: 1.2 });
      prevRef.current = { lat, lng };
    }
  }, [lat, lng, map]);

  return null;
}

function GridGenerator({ setGridCenter }) {
  useMapEvents({
    moveend: (e) => {
      const center = e.target.getCenter();
      setGridCenter({ lat: center.lat, lng: center.lng });
    }
  });
  return null;
}

export default function AQIMap({ timeOffset, onCellClick, centerLat, centerLng }) {
  const [gridCenter, setGridCenter] = useState({ lat: centerLat, lng: centerLng });

  // Sync grid center if user searches a new location
  useEffect(() => {
    setGridCenter({ lat: centerLat, lng: centerLng });
  }, [centerLat, centerLng]);

  const baseGrid = useMemo(() => {
    return generateGrid(gridCenter.lat, gridCenter.lng);
  }, [gridCenter.lat, gridCenter.lng]);

  const activeGrid = useMemo(() => {
    return predictAQIForGrid(baseGrid, timeOffset);
  }, [baseGrid, timeOffset]);

  return (
    <div className="aqi-map-wrapper">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={5}
        scrollWheelZoom={true}
        dragging={true}
        className="leaflet-map"
        zoomControl={true}
        minZoom={3}
        maxBounds={[[-90, -180], [90, 180]]}
      >
        {/* Fly-to handler: re-centers map when location changes */}
        <MapFlyTo lat={centerLat} lng={centerLng} />
        <GridGenerator setGridCenter={setGridCenter} />
        
        {/* Pin the exact location the user searched for */}
        <Marker position={[centerLat, centerLng]} icon={customPin} />

        <TileLayer 
          url={MAP_URL} 
          attribution={MAP_ATTRIBUTION} 
          noWrap={true}
          bounds={[[-90, -180], [90, 180]]}
        />

        {activeGrid.map((cell) => {
          const color = getColorForAQI(cell.currentAqi);

          return (
            <Rectangle
              key={cell.id}
              bounds={cell.bounds}
              pathOptions={{
                color: 'transparent',
                fillColor: color,
                fillOpacity: 0.5,
                weight: 0,
                className: 'heatmap-blob'
              }}
              eventHandlers={{ click: () => onCellClick(cell) }}
            >
              <Popup>
                <div className="custom-popup">
                  <h4>Area Details</h4>
                  <div style={{ fontSize: '2rem', color, fontWeight: 'bold' }}>
                    {cell.currentAqi} AQI
                  </div>
                  <p>Predicted for: {timeOffset === 0 ? 'Now' : `+${timeOffset} Hrs`}</p>
                </div>
              </Popup>
            </Rectangle>
          );
        })}
      </MapContainer>
    </div>
  );
}
