import React from 'react';
import { Circle, CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import { PUNE_CENTER, PUNE_SAFE_ZONES } from '@/data/puneGeoData';
import {
  BlockedRoad,
  DisasterIncident,
  GovtComplexRecord,
  HospitalRecord,
  NgoRecord,
  RehabCenterRecord,
  RescueMission,
  SdrfTeam,
} from '@/types';

interface DisasterMapProps {
  incidents?: DisasterIncident[];
  hospitals?: HospitalRecord[];
  rehabCenters?: RehabCenterRecord[];
  ngos?: NgoRecord[];
  govtComplexes?: GovtComplexRecord[];
  teams?: SdrfTeam[];
  missions?: RescueMission[];
  blockedRoads?: BlockedRoad[];
  showSafeZones?: boolean;
  showHazardCircles?: boolean;
  routeLine?: [number, number][];
  height?: string;
  center?: [number, number];
  zoom?: number;
  onSelectIncident?: (incident: DisasterIncident) => void;
}

export const DisasterMap: React.FC<DisasterMapProps> = ({
  incidents = [],
  hospitals = [],
  rehabCenters = [],
  ngos = [],
  govtComplexes = [],
  teams = [],
  missions = [],
  blockedRoads = [],
  showSafeZones = true,
  showHazardCircles = true,
  routeLine,
  height = '380px',
  center = [PUNE_CENTER.lat, PUNE_CENTER.lng],
  zoom = 11,
  onSelectIncident,
}) => {
  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100" style={{ height }}>
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {showHazardCircles &&
          incidents
            .filter((i) => i.status !== 'Resolved' && i.status !== 'Rejected')
            .map((inc) => (
              <Circle
                key={`hz-${inc.id}`}
                center={[inc.latitude, inc.longitude]}
                radius={inc.severity === 'Critical' ? 1400 : 800}
                pathOptions={{
                  color: inc.severity === 'Critical' ? '#DC2626' : '#F59E0B',
                  fillColor: inc.severity === 'Critical' ? '#EF4444' : '#F59E0B',
                  fillOpacity: 0.16,
                  weight: 1.5,
                }}
              />
            ))}

        {incidents.map((inc) => (
          <CircleMarker
            key={inc.id}
            center={[inc.latitude, inc.longitude]}
            radius={9}
            pathOptions={{
              color: '#FFFFFF',
              weight: 2,
              fillColor: inc.severity === 'Critical' ? '#DC2626' : inc.severity === 'High' ? '#EA580C' : '#D97706',
              fillOpacity: 0.95,
            }}
            eventHandlers={onSelectIncident ? { click: () => onSelectIncident(inc) } : undefined}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <p className="font-bold text-rose-700">
                  {inc.reportCode} • {inc.category}
                </p>
                <p className="font-semibold text-slate-900">{inc.title}</p>
                <p className="text-slate-600">{inc.area}, {inc.city}</p>
                <p className="text-slate-700">
                  Severity: <strong>{inc.severity}</strong> | Status: <strong>{inc.status}</strong>
                </p>
                <p className="text-slate-600">Affected: {inc.affectedPeople} | Need Help: {inc.immediateAssistanceCount}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {hospitals.map((h) => (
          <CircleMarker
            key={h.id}
            center={[h.address.latitude, h.address.longitude]}
            radius={8}
            pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#2563EB', fillOpacity: 0.95 }}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <p className="font-bold text-blue-700">Hospital • {h.category}</p>
                <p className="font-semibold text-slate-900">{h.name}</p>
                <p className="text-slate-600">
                  ER Beds: <strong>{h.infrastructure.emergencyBedsAvailable}</strong> | ICU:{' '}
                  <strong>{h.infrastructure.icuBedsAvailable}</strong>
                </p>
                <p className="text-slate-600">Ambulances Free: {h.infrastructure.ambulancesAvailable}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {rehabCenters.map((r) => (
          <CircleMarker
            key={r.id}
            center={[r.address.latitude, r.address.longitude]}
            radius={8}
            pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#059669', fillOpacity: 0.95 }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-emerald-700">Rehabilitation Shelter</p>
                <p className="font-semibold text-slate-900">{r.name}</p>
                <p className="text-slate-600">
                  Available Capacity: <strong>{r.totalCapacity - r.occupiedCapacity}</strong> / {r.totalCapacity}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {ngos.map((n) => (
          <CircleMarker
            key={n.id}
            center={[n.address.latitude, n.address.longitude]}
            radius={7}
            pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#10B981', fillOpacity: 0.9 }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-emerald-700">NGO Relief Hub</p>
                <p className="font-semibold text-slate-900">{n.name}</p>
                <p className="text-slate-600">Volunteers: {n.volunteers.length}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {govtComplexes.map((g) => (
          <CircleMarker
            key={g.id}
            center={[g.address.latitude, g.address.longitude]}
            radius={8}
            pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#4F46E5', fillOpacity: 0.95 }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-indigo-700">Govt Complex Shelter</p>
                <p className="font-semibold text-slate-900">{g.name}</p>
                <p className="text-slate-600">
                  Open Capacity: {g.totalCapacity - g.occupiedCapacity} / {g.totalCapacity}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {teams.map((t) => (
          <CircleMarker
            key={t.id}
            center={[t.latitude, t.longitude]}
            radius={8}
            pathOptions={{ color: '#0F172A', weight: 2, fillColor: '#F97316', fillOpacity: 1 }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-orange-700">SDRF Team ({t.availability})</p>
                <p className="font-semibold text-slate-900">{t.name}</p>
                <p className="text-slate-600">Commander: {t.leaderName}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {missions
          .filter((m) => m.status !== 'Completed')
          .map((m) => (
            <CircleMarker
              key={`msn-${m.id}`}
              center={[m.latitude + 0.0025, m.longitude + 0.0025]}
              radius={6}
              pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#7C3AED', fillOpacity: 0.95 }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-purple-700">
                    {m.missionCode} • {m.status}
                  </p>
                  <p className="font-semibold text-slate-900">{m.title}</p>
                  <p className="text-slate-600">Team: {m.assignedTeamName}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {blockedRoads
          .filter((b) => !b.cleared)
          .map((b) => (
            <CircleMarker
              key={b.id}
              center={[b.latitude, b.longitude]}
              radius={7}
              pathOptions={{ color: '#1E293B', weight: 2, fillColor: '#EAB308', fillOpacity: 1 }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-amber-700">Blocked Road ({b.severity})</p>
                  <p className="font-semibold text-slate-900">{b.roadName}</p>
                  <p className="text-slate-600">{b.reason}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {showSafeZones &&
          PUNE_SAFE_ZONES.map((sz) => (
            <CircleMarker
              key={sz.id}
              center={[sz.lat, sz.lng]}
              radius={6}
              pathOptions={{ color: '#FFFFFF', weight: 1.5, fillColor: '#14B8A6', fillOpacity: 0.9 }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-teal-700">Designated Safe Zone</p>
                  <p className="font-medium text-slate-900">{sz.name}</p>
                  <p className="text-slate-600">Capacity: {sz.capacity}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {routeLine && routeLine.length > 1 && (
          <Polyline positions={routeLine} pathOptions={{ color: '#2563EB', weight: 4, dashArray: '8 6' }} />
        )}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-2 left-2 z-[400] flex flex-wrap gap-1.5 rounded-lg bg-white/90 backdrop-blur-xs px-2.5 py-1.5 border border-slate-200 text-[10px] font-medium text-slate-700 shadow-xs">
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Incident</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Hospital</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Shelter/NGO</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> SDRF</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Blocked Rd</span>
        <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-teal-500" /> Safe Zone</span>
      </div>
    </div>
  );
};

const ClickHandler: React.FC<{ onPick: (lat: number, lng: number) => void }> = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick(Number(e.latlng.lat.toFixed(4)), Number(e.latlng.lng.toFixed(4)));
    },
  });
  return null;
};

export const LocationPickerMap: React.FC<{
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
}> = ({ latitude, longitude, onChange, height = '240px' }) => (
  <div className="rounded-xl overflow-hidden border border-slate-300" style={{ height }}>
    <MapContainer center={[latitude || PUNE_CENTER.lat, longitude || PUNE_CENTER.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <ClickHandler onPick={onChange} />
      <CircleMarker
        center={[latitude || PUNE_CENTER.lat, longitude || PUNE_CENTER.lng]}
        radius={9}
        pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#DC2626', fillOpacity: 1 }}
      />
    </MapContainer>
  </div>
);
