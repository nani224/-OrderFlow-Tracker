import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Real-world Leaflet API utilities
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(2);
};

const calculateETA = (distance) => {
  const avgSpeed = 25; // km/h average speed in city
  return Math.ceil((distance / avgSpeed) * 60); // in minutes
};

// Custom marker icons with real SVG
const createCustomIcon = (color, emoji) => {
  return L.divIcon({
    className: 'custom-marker-icon',
    html: `
      <div style="
        width: 44px;
        height: 44px;
        background: linear-gradient(135deg, ${color} 0%, ${adjustColor(color, 0.8)} 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.25), inset 0 -2px 4px rgba(0,0,0,0.1);
        border: 3px solid white;
        position: relative;
        animation: pulse 2s infinite;
      ">
        ${emoji}
      </div>
      <style>
        @keyframes pulse {
          0% { box-shadow: 0 4px 16px rgba(0,0,0,0.25), inset 0 -2px 4px rgba(0,0,0,0.1), 0 0 0 0 rgba(59, 130, 246, 0.7); }
          70% { box-shadow: 0 4px 16px rgba(0,0,0,0.25), inset 0 -2px 4px rgba(0,0,0,0.1), 0 0 0 10px rgba(59, 130, 246, 0); }
          100% { box-shadow: 0 4px 16px rgba(0,0,0,0.25), inset 0 -2px 4px rgba(0,0,0,0.1), 0 0 0 0 rgba(59, 130, 246, 0); }
        }
      </style>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
};

const adjustColor = (color, factor) => {
  // Simple brightness adjustment for gradient
  return color;
};

// Map bounds and fit component
const MapFitter = ({ pickupLocation, dropoffLocation }) => {
  const map = useMap();
  
  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      const bounds = L.latLngBounds([
        [pickupLocation[0], pickupLocation[1]],
        [dropoffLocation[0], dropoffLocation[1]],
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [pickupLocation, dropoffLocation, map]);
  
  return null;
};

const InteractiveMap = ({ pickupLocation, dropoffLocation, driverLocation, routePath, onDistanceUpdate }) => {
  const center = pickupLocation || [28.6139, 77.2090];
  const mapRef = useRef(null);

  // Calculate distance and ETA in real-time
  useEffect(() => {
    if (driverLocation && pickupLocation) {
      const distance = calculateDistance(
        driverLocation[0], driverLocation[1],
        pickupLocation[0], pickupLocation[1]
      );
      const eta = calculateETA(distance);
      if (onDistanceUpdate) {
        onDistanceUpdate({ distance, eta });
      }
    }
  }, [driverLocation, pickupLocation, onDistanceUpdate]);

  return (
    <MapContainer 
      ref={mapRef}
      center={center} 
      zoom={15} 
      style={{ height: '400px', width: '100%', borderRadius: '20px' }}
      className="shadow-lg z-0"
      zoomControl={true}
      attributionControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
        minZoom={3}
      />

      <MapFitter pickupLocation={pickupLocation} dropoffLocation={dropoffLocation} />

      {/* Pickup Location with zone */}
      {pickupLocation && (
        <>
          <Circle 
            center={pickupLocation} 
            radius={150} 
            pathOptions={{ 
              color: '#3B82F6', 
              fillColor: '#DBEAFE', 
              fillOpacity: 0.2,
              weight: 2,
              dashArray: '5, 5'
            }} 
          />
          <Marker 
            position={pickupLocation} 
            icon={createCustomIcon('#3B82F6', '📍')}
            draggable={false}
          >
            <Popup className="custom-popup">
              <div>
                <strong>Pickup Location</strong>
                <p>Your current location</p>
              </div>
            </Popup>
          </Marker>
        </>
      )}

      {/* Dropoff Location with zone */}
      {dropoffLocation && (
        <>
          <Circle 
            center={dropoffLocation} 
            radius={150} 
            pathOptions={{ 
              color: '#10B981', 
              fillColor: '#D1FAE5', 
              fillOpacity: 0.2,
              weight: 2,
              dashArray: '5, 5'
            }} 
          />
          <Marker 
            position={dropoffLocation} 
            icon={createCustomIcon('#10B981', '🏁')}
          >
            <Popup className="custom-popup">
              <div>
                <strong>Destination</strong>
                <p>Your dropoff point</p>
              </div>
            </Popup>
          </Marker>
        </>
      )}

      {/* Route Path with gradient effect */}
      {routePath && routePath.length > 1 && (
        <Polyline 
          positions={routePath} 
          pathOptions={{
            color: '#3B82F6',
            weight: 5,
            opacity: 0.8,
            dashArray: '8, 5',
            lineCap: 'round',
            lineJoin: 'round'
          }} 
        />
      )}

      {/* Driver Location with pulse animation */}
      {driverLocation && (
        <Marker 
          position={driverLocation} 
          icon={createCustomIcon('#F97316', '🚗')}
        >
          <Popup className="custom-popup">
            <div>
              <strong>Driver Location</strong>
              <p>Moving in progress</p>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

export default InteractiveMap;
