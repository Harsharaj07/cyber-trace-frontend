import { useState, useEffect } from 'react';
import Globe from 'react-globe.gl';

export default function ThreatMap({ transactions }) {
  const [globeData, setGlobeData] = useState([]);

  useEffect(() => {
    // Only show FLAGGED transactions on the threat map
    const threats = transactions.filter(t => t.status === 'FLAGGED');
    setGlobeData(threats);
  }, [transactions]);

  return (
    <div className="bg-[#0f172a] rounded-3xl shadow-xl overflow-hidden relative flex flex-col h-[650px] border border-slate-800">
      
      {/* High-Tech HUD Overlay */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h3 className="font-black text-white text-xl tracking-widest uppercase mb-1">Global Threat Matrix</h3>
        <p className="text-red-400 font-mono text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          {globeData.length} Active Laundering Nodes Detected
        </p>
      </div>

      <div className="flex-1 cursor-grab active:cursor-grabbing">
        <Globe
          // High-Res Earth Textures
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
          backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
          
          // Data Points
          ringsData={globeData}
          ringLat="lat"
          ringLng="lng"
          ringColor={() => '#ef4444'} // Red color for threats
          ringMaxRadius={5}
          ringPropagationSpeed={2}
          ringRepeatPeriod={1000}
          
          // Hover interactions
          labelsData={globeData}
          labelLat="lat"
          labelLng="lng"
          labelDotRadius={0.5}
          labelDotOrientation="bottom"
          labelColor={() => 'white'}
          labelText="location"
          labelSize={1.5}
          labelResolution={2}
        />
      </div>
    </div>
  );
}