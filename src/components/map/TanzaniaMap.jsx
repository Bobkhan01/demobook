import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Tooltip } from 'react-leaflet';
import { MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const TZ_REGIONS = [
  { id: 'zanzibar',      label: 'Zanzibar',       lat: -6.165,  lng: 39.202, zoom: 10, color: '#FF385C', radius: 40000 },
  { id: 'serengeti',     label: 'Serengeti',      lat: -2.333,  lng: 34.833, zoom: 9,  color: '#F59E0B', radius: 60000 },
  { id: 'kilimanjaro',   label: 'Kilimanjaro',    lat: -3.065,  lng: 37.353, zoom: 10, color: '#10B981', radius: 35000 },
  { id: 'ngorongoro',    label: 'Ngorongoro',     lat: -3.165,  lng: 35.587, zoom: 10, color: '#8B5CF6', radius: 35000 },
  { id: 'dar-es-salaam', label: 'Dar es Salaam',  lat: -6.792,  lng: 39.208, zoom: 11, color: '#3B82F6', radius: 25000 },
  { id: 'arusha',        label: 'Arusha',         lat: -3.386,  lng: 36.682, zoom: 10, color: '#EF4444', radius: 30000 },
  { id: 'stone-town',    label: 'Stone Town',     lat: -6.163,  lng: 39.191, zoom: 12, color: '#EC4899', radius: 8000  },
  { id: 'pemba',         label: 'Pemba Island',   lat: -5.25,   lng: 39.78,  zoom: 11, color: '#14B8A6', radius: 20000 },
  { id: 'lake-manyara',  label: 'Lake Manyara',   lat: -3.536,  lng: 35.832, zoom: 10, color: '#F97316', radius: 28000 },
  { id: 'ruaha',         label: 'Ruaha',          lat: -7.65,   lng: 35.0,   zoom: 9,  color: '#6366F1', radius: 55000 },
];

// Map matching property city/region to a region id
function matchRegion(property) {
  const haystack = `${property.city || ''} ${property.region || ''} ${property.country || ''} ${property.title || ''}`.toLowerCase();
  if (haystack.includes('zanzibar') || haystack.includes('stone town')) return 'zanzibar';
  if (haystack.includes('serengeti')) return 'serengeti';
  if (haystack.includes('kilimanjaro') || haystack.includes('moshi')) return 'kilimanjaro';
  if (haystack.includes('ngorongoro')) return 'ngorongoro';
  if (haystack.includes('dar es salaam') || haystack.includes('dar')) return 'dar-es-salaam';
  if (haystack.includes('arusha')) return 'arusha';
  if (haystack.includes('pemba')) return 'pemba';
  if (haystack.includes('manyara')) return 'lake-manyara';
  if (haystack.includes('ruaha')) return 'ruaha';
  return null;
}

function createPriceIcon(price, isActive) {
  return L.divIcon({
    className: '',
    html: `<div style="
      background: ${isActive ? '#FF385C' : '#1a1a2e'};
      color: white;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      box-shadow: 0 4px 16px rgba(0,0,0,0.3);
      border: 2px solid white;
      font-family: Inter, sans-serif;
      transform: ${isActive ? 'scale(1.15)' : 'scale(1)'};
      transition: all 0.2s;
      cursor: pointer;
    ">$${price}</div>`,
    iconAnchor: [30, 16],
    popupAnchor: [0, -20],
  });
}

function FlyToRegion({ region }) {
  const map = useMap();
  useEffect(() => {
    if (region) {
      map.flyTo([region.lat, region.lng], region.zoom, { duration: 1.2 });
    } else {
      map.flyTo([-6.0, 35.0], 6, { duration: 1.2 });
    }
  }, [region, map]);
  return null;
}

export default function TanzaniaMap({ properties = [], selectedRegion, onRegionSelect, onPropertyHover }) {
  const [hoveredPin, setHoveredPin] = useState(null);
  const activeRegion = TZ_REGIONS.find(r => r.id === selectedRegion);

  // Assign fake coords to properties that don't have them, based on region
  const mappedProperties = properties.map(p => {
    let lat = p.latitude;
    let lng = p.longitude;
    if (!lat || !lng) {
      const region = TZ_REGIONS.find(r => r.id === matchRegion(p));
      if (region) {
        // Scatter slightly around region center
        const seed = (p.id || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        lat = region.lat + (((seed * 7) % 100) - 50) / 5000 * region.radius / 1000;
        lng = region.lng + (((seed * 13) % 100) - 50) / 5000 * region.radius / 1000;
      }
    }
    return { ...p, _lat: lat, _lng: lng };
  }).filter(p => p._lat && p._lng);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-xl border border-gray-200">
      {/* Region pills overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex flex-wrap gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-2 pointer-events-auto">
          <button
            onClick={() => onRegionSelect(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-md border transition-all duration-200 ${
              !selectedRegion
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white/90 backdrop-blur-sm text-gray-700 border-gray-200 hover:bg-white'
            }`}
          >
            All Tanzania
          </button>
          {TZ_REGIONS.map(r => (
            <button
              key={r.id}
              onClick={() => onRegionSelect(selectedRegion === r.id ? null : r.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-md border transition-all duration-200 ${
                selectedRegion === r.id
                  ? 'text-white border-transparent'
                  : 'bg-white/90 backdrop-blur-sm text-gray-700 border-gray-200 hover:bg-white'
              }`}
              style={selectedRegion === r.id ? { background: r.color, borderColor: r.color } : {}}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Property count badge */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-md text-xs font-bold text-gray-700 border border-gray-200">
        <MapPin className="w-3 h-3 inline mr-1 text-primary" />
        {mappedProperties.length} properties on map
      </div>

      <MapContainer
        center={[-6.0, 35.0]}
        zoom={6}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />

        <FlyToRegion region={activeRegion} />

        {/* Region highlight circles */}
        {TZ_REGIONS.map(r => (
          <Circle
            key={r.id}
            center={[r.lat, r.lng]}
            radius={r.radius}
            pathOptions={{
              color: r.color,
              fillColor: r.color,
              fillOpacity: selectedRegion === r.id ? 0.18 : 0.04,
              weight: selectedRegion === r.id ? 2 : 1,
              opacity: selectedRegion === r.id ? 0.9 : 0.3,
            }}
            eventHandlers={{
              click: () => onRegionSelect(selectedRegion === r.id ? null : r.id),
            }}
          >
            <Tooltip permanent direction="center" className="region-label">
              <span style={{ fontWeight: 700, fontSize: 11, color: r.color }}>{r.label}</span>
            </Tooltip>
          </Circle>
        ))}

        {/* Property pins */}
        {mappedProperties.map(p => (
          <Marker
            key={p.id}
            position={[p._lat, p._lng]}
            icon={createPriceIcon(p.price_per_night, hoveredPin === p.id)}
            eventHandlers={{
              mouseover: () => { setHoveredPin(p.id); onPropertyHover?.(p.id); },
              mouseout: () => { setHoveredPin(null); onPropertyHover?.(null); },
            }}
          >
            <Popup className="property-popup" maxWidth={220}>
              <div className="p-0 rounded-xl overflow-hidden" style={{ width: 220 }}>
                {p.images?.[0] && (
                  <img src={p.images[0]} alt={p.title} className="w-full h-28 object-cover" />
                )}
                <div className="p-3">
                  <p className="font-bold text-sm text-gray-900 truncate">{p.title}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />{p.city}, Tanzania
                  </p>
                  {p.average_rating > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-semibold">{p.average_rating?.toFixed(1)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm font-bold text-gray-900">${p.price_per_night}<span className="text-xs text-gray-400 font-normal">/night</span></p>
                    <Link to={`/property/${p.id}`}>
                      <button className="text-xs bg-primary text-white px-3 py-1 rounded-full font-semibold hover:bg-primary/90 transition-colors">
                        View
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <style>{`
        .leaflet-popup-content-wrapper { border-radius: 12px !important; padding: 0 !important; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.18) !important; border: none !important; }
        .leaflet-popup-content { margin: 0 !important; }
        .leaflet-popup-tip { display: none; }
        .region-label { background: transparent !important; border: none !important; box-shadow: none !important; }
        .leaflet-tooltip.region-label { background: transparent; border: none; box-shadow: none; }
      `}</style>
    </div>
  );
}