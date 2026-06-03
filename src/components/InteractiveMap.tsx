import { useState, useEffect } from "react";
import { MapPin, Users, Activity, Eye, Compass, Heart } from "lucide-react";
import { motion } from "motion/react";
import { ProjectLocation } from "../types";
import { api } from "../utils/api";

export default function InteractiveMap() {
  const [locations, setLocations] = useState<ProjectLocation[]>([]);
  const [selectedLoc, setSelectedLoc] = useState<ProjectLocation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLocations() {
      try {
        const data = await api.getLocations();
        setLocations(data);
        if (data.length > 0) {
          setSelectedLoc(data[0]); // Default selection
        }
      } catch (err) {
        console.error("Error fetching map locations:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLocations();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-gray-100 min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2E7D32]"></div>
        <p className="mt-4 text-sm text-gray-500 font-mono">Loading geographic camp dataset...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Dynamic Interactive SVG Vector Map Vector */}
      <div className="lg:col-span-7 bg-slate-50 border border-slate-100 rounded-3xl p-6 flex flex-col items-center justify-between min-h-[420px] relative overflow-hidden shadow-sm">
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
            Camp Vector Map
          </span>
          <p className="text-xs text-slate-500 font-sans font-medium flex items-center gap-1">
            <Compass className="w-3.5 h-3.5" /> Kakuma 3, Zone 3, Turkana County, Kenya
          </p>
        </div>

        {/* SVG camp visualization grid */}
        <div className="w-full flex-1 flex items-center justify-center py-6 px-4">
          <svg
            viewBox="0 0 500 350"
            className="w-full max-w-[440px] h-auto drop-shadow-md select-none"
            style={{ filter: "drop-shadow(0px 8px 16px rgba(0,0,0,0.03))" }}
          >
            {/* Background grids */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" rx="16" />

            {/* General camp area boundary block */}
            <rect
              x="30"
              y="40"
              width="440"
              height="270"
              rx="20"
              fill="none"
              stroke="#e2e8f0"
              strokeDasharray="4 4"
              strokeWidth="2"
            />

            {/* Kakuma refugee camps general sectors */}
            <path d="M 30,120 C 150,110 320,130 470,110" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
            <path d="M 30,225 C 180,240 300,210 470,230" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />

            {/* Kakuma 3 zone label block */}
            <text x="50" y="80" fill="#94a3b8" className="text-[10px] font-mono font-bold tracking-wider">
              KAKUMA 1 (SECTOR SOUTH)
            </text>
            <text x="50" y="170" fill="#2E7D32" className="text-[11px] font-mono font-bold tracking-widest opacity-80">
              [ KAKUMA 3 - PRIMARY ZONE 3 ]
            </text>
            <text x="50" y="275" fill="#94a3b8" className="text-[10px] font-mono font-bold tracking-wider">
              KAKUMA 4 (SECTOR NORTH)
            </text>

            {/* Zone 3 boundary polygon highlighted area */}
            <polygon
              points="110,130 380,140 350,215 130,215"
              fill="rgba(129, 199, 132, 0.12)"
              stroke="#81C784"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <text x="140" y="205" fill="#1b5e20" className="text-[8px] font-mono font-bold tracking-wider">
              BLOCK 3 OPERATIONS BOUNDARY
            </text>

            {/* Locations pins mapping inside vector space */}
            {locations.find(l => l.id === "loc_1") && (
              <g
                className="cursor-pointer group"
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc_1") || null)}
              >
                {/* Pulse circle */}
                <circle
                  cx="150"
                  cy="170"
                  r={selectedLoc?.id === "loc_1" ? "14" : "6"}
                  fill="rgba(46, 125, 50, 0.2)"
                  className={`${selectedLoc?.id === "loc_1" ? "animate-ping" : "group-hover:scale-125 transition-transform"}`}
                />
                <circle
                  cx="150"
                  cy="170"
                  r="6"
                  fill={selectedLoc?.id === "loc_1" ? "#2E7D32" : "#81C784"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text x="160" y="173" fill="#263238" className="text-[10px] font-sans font-bold select-none">
                  Learning Centre
                </text>
              </g>
            )}

            {locations.find(l => l.id === "loc_2") && (
              <g
                className="cursor-pointer group"
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc_2") || null)}
              >
                <circle
                  cx="280"
                  cy="160"
                  r={selectedLoc?.id === "loc_2" ? "14" : "6"}
                  fill="rgba(255, 152, 0, 0.2)"
                  className={`${selectedLoc?.id === "loc_2" ? "animate-ping" : "group-hover:scale-125 transition-transform"}`}
                />
                <circle
                  cx="280"
                  cy="160"
                  r="6"
                  fill={selectedLoc?.id === "loc_2" ? "#FF9800" : "#ffb74d"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text x="290" y="163" fill="#263238" className="text-[10px] font-sans font-bold select-none">
                  Poultry Pavilion
                </text>
              </g>
            )}

            {locations.find(l => l.id === "loc_3") && (
              <g
                className="cursor-pointer group"
                onClick={() => setSelectedLoc(locations.find(l => l.id === "loc_3") || null)}
              >
                <circle
                  cx="210"
                  cy="195"
                  r={selectedLoc?.id === "loc_3" ? "14" : "6"}
                  fill="rgba(76, 175, 80, 0.2)"
                  className={`${selectedLoc?.id === "loc_3" ? "animate-ping" : "group-hover:scale-125 transition-transform"}`}
                />
                <circle
                  cx="210"
                  cy="195"
                  r="6"
                  fill={selectedLoc?.id === "loc_3" ? "#2E7D32" : "#81C784"}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text x="220" y="198" fill="#263238" className="text-[10px] font-sans font-bold select-none">
                  VSLA Yard
                </text>
              </g>
            )}

            {/* Custom Admin mapped locations rendering at random center coordinate */}
            {locations.filter(l => !["loc_1", "loc_2", "loc_3"].includes(l.id)).map((loc, idx) => {
              const cx = 170 + (idx * 30) % 150;
              const cy = 145 + (idx * 25) % 60;
              return (
                <g
                  key={loc.id}
                  className="cursor-pointer group"
                  onClick={() => setSelectedLoc(loc)}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={selectedLoc?.id === loc.id ? "14" : "6"}
                    fill="rgba(46, 125, 50, 0.2)"
                    className={`${selectedLoc?.id === loc.id ? "animate-ping" : "group-hover:scale-125 transition-transform"}`}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r="6"
                    fill="#1B5E20"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text x={cx + 10} y={cy + 3} fill="#263238" className="text-[9px] font-sans font-semibold select-none">
                    {loc.name.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full flex justify-center gap-6 mt-2 pt-4 border-t border-slate-100 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-sans">
            <span className="w-3 h-3 rounded-full bg-[#2E7D32]"></span>
            <span>Education Hub</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-sans">
            <span className="w-3 h-3 rounded-full bg-[#FF9800]"></span>
            <span>Poultry Cooperative</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-sans">
            <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
            <span>VSLA Yard / Admin Unit</span>
          </div>
        </div>
      </div>

      {/* Selected Location Card details */}
      <div className="lg:col-span-5 flex flex-col justify-between">
        {selectedLoc ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              {/* Card visual banner representing the camp */}
              <div className="w-full h-44 rounded-2xl overflow-hidden relative">
                <img
                  src={selectedLoc.imageUrl}
                  alt={selectedLoc.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm shadow-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-slate-800 font-sans font-bold text-xs">
                  <Users className="w-3.5 h-3.5 text-[#2E7D32]" />
                  <span>{selectedLoc.beneficiaryCount}+ served</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-[#FF9800] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100 inline-block">
                  {selectedLoc.intervention}
                </span>
                <h3 className="font-display font-bold text-xl text-[#263238] mt-2 leading-snug">
                  {selectedLoc.name}
                </h3>
                <p className="text-sm text-slate-600 font-sans leading-relaxed mt-2.5">
                  {selectedLoc.description}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-mono text-slate-500">
              <div className="flex items-center gap-1 text-[#2E7D32]">
                <Activity className="w-3.5 h-3.5" />
                <span className="font-sans font-bold uppercase tracking-wider">{selectedLoc.status}</span>
              </div>
              <div>
                <span>Lat: {selectedLoc.coordinates[0]}° N | Lng: {selectedLoc.coordinates[1]}° E</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-100 text-slate-400 rounded-3xl p-6 flex flex-col items-center justify-center h-full text-center">
            <Compass className="w-10 h-10 text-slate-300 animate-pulse" />
            <p className="mt-2 text-sm">Click a coordinate point on the camp vector map to show localized support details.</p>
          </div>
        )}

        {/* Inline list navigation for quick scrolling */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          {locations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => setSelectedLoc(loc)}
              className={`text-[11px] font-sans font-medium px-2 py-2.5 rounded-xl border text-center cursor-pointer truncate transition-all ${
                selectedLoc?.id === loc.id
                  ? "bg-[#2E7D32] border-[#2E7D32] text-white font-semibold shadow-md"
                  : "bg-white border-gray-200 text-[#263238] hover:bg-gray-50"
              }`}
            >
              {loc.name.replace("Community ", "").replace("Eco-", "").split(" ")[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
