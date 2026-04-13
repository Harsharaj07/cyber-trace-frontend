import React, { useEffect, useState, useRef, useCallback } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import axios from 'axios';
import { Activity, Target } from 'lucide-react';
import * as THREE from 'three';


export default function NetworkGraph() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  const fgRef = useRef();

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/network/graph');
        setGraphData(res.data);
      } catch (error) {
        console.error("Failed to load 3D graph", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGraph();
  }, []);

  // Set up the scene: Cyber Grid + Gentle Auto-Rotate
  useEffect(() => {
    if (!loading && fgRef.current) {
      const scene = fgRef.current.scene();
      
      // Inject the Cyberpunk Grid Floor
      if (!scene.getObjectByName('cyberGrid')) {
        const gridHelper = new THREE.GridHelper(2000, 100, 0x00f3ff, 0x001133);
        gridHelper.position.y = -250;
        gridHelper.name = 'cyberGrid';
        gridHelper.material.opacity = 0.3;
        gridHelper.material.transparent = true;
        scene.add(gridHelper);
      }

      // Native auto-rotate (Allows user to interrupt and drag/zoom!)
      const controls = fgRef.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.8;
    }
  }, [loading]);

  // --- CAMERA TRACKING FEATURE ---
  const focusOnGroup = useCallback((targetGroup) => {
    if (!fgRef.current) return;

    // Stop auto-rotation when user takes control
    fgRef.current.controls().autoRotate = false;

    // Find all nodes that match the group (e.g., 'fraud' or 'normal')
    const targetNodes = graphData.nodes.filter(n => n.group === targetGroup);

    if (targetNodes.length === 0) {
      alert(`SYSTEM NOTIFICATION: No ${targetGroup === 'fraud' ? 'Money Mule Rings' : 'Verified Transfers'} found in the current database.`);
      return;
    }

    // Calculate the center of the target nodes to point the camera at
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    
    targetNodes.forEach(node => {
      if (node.x !== undefined) {
        minX = Math.min(minX, node.x); maxX = Math.max(maxX, node.x);
        minY = Math.min(minY, node.y); maxY = Math.max(maxY, node.y);
        minZ = Math.min(minZ, node.z); maxZ = Math.max(maxZ, node.z);
      }
    });

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;

    // Fly the camera to the nodes
    const distance = targetGroup === 'fraud' ? 150 : 600; // Zoom in closer for fraud
    fgRef.current.cameraPosition(
      { x: centerX, y: centerY, z: centerZ + distance }, // New position
      { x: centerX, y: centerY, z: centerZ }, // Look at target
      2000 // Animation duration in milliseconds
    );
  }, [graphData]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#00f3ff]">
        <Activity className="animate-spin mb-4" size={40} />
        <p className="uppercase tracking-widest font-bold">Rendering GNN Topology...</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-1000 bg-black rounded-3xl overflow-hidden border border-slate-800 relative h-[700px] shadow-2xl shadow-blue-900/20">
      
      {/* Interactive HUD / Legend */}
      <div className="absolute top-6 left-6 z-10 bg-black/80 backdrop-blur-md p-5 rounded-xl border border-slate-700 shadow-xl">
        <h3 className="text-white font-black uppercase tracking-widest mb-1 text-sm flex items-center gap-2">
          <Target size={16} className="text-blue-500"/> GNN Spatial Tracker
        </h3>
        <p className="text-slate-400 text-xs font-mono mb-4 border-b border-slate-800 pb-4">
          Nodes: {graphData.nodes.length} | Edges: {graphData.links.length}
        </p>
        
        <div className="space-y-2">
          {/* Track Normal Nodes Button */}
          <button 
            onClick={() => focusOnGroup('normal')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-700 text-left"
          >
            <div className="w-3 h-3 rounded-full bg-[#00f3ff] shadow-[0_0_10px_rgba(0,243,255,0.8)]"></div>
            <span className="text-xs text-[#00f3ff] font-bold uppercase tracking-wider">Locate Verified Transfers</span>
          </button>

          {/* Track Fraud Nodes Button */}
          <button 
            onClick={() => focusOnGroup('fraud')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-red-950/30 transition-colors cursor-pointer border border-transparent hover:border-red-900/50 text-left"
          >
            <div className="w-3 h-3 rounded-full bg-[#ff003c] shadow-[0_0_15px_rgba(255,0,60,1)]"></div>
            <span className="text-xs text-[#ff003c] font-bold uppercase tracking-wider">Lock On Money Mule Ring</span>
          </button>
        </div>
      </div>

      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        backgroundColor="#000000"
        
        // --- NEW FEATURE: Hover Tooltips with Cyberpunk Styling ---
        nodeLabel={node => `
          <div style="background: rgba(0,0,0,0.9); padding: 10px; border-radius: 8px; border: 1px solid ${node.group === 'fraud' ? '#ff003c' : '#00f3ff'}; box-shadow: 0 0 10px ${node.group === 'fraud' ? 'rgba(255,0,60,0.5)' : 'rgba(0,243,255,0.3)'}; color: white; font-family: monospace; font-size: 12px; pointer-events: none;">
            <div style="color: ${node.group === 'fraud' ? '#ff003c' : '#00f3ff'}; font-weight: 900; margin-bottom: 4px; letter-spacing: 1px;">
              ${node.group === 'fraud' ? '⚠️ IDENTIFIED MULE' : '✔️ VERIFIED ACCOUNT'}
            </div>
            Node ID: <span style="color: #cbd5e1;">${node.id}</span>
          </div>
        `}
        
        // AESTHETICS: Neon Cyan for normal, Bright Neon Red for Fraud
        nodeColor={node => node.group === 'fraud' ? '#ff003c' : '#00f3ff'}
        nodeResolution={16}
        
        // Make the fraud nodes HUGE
        nodeVal={node => node.group === 'fraud' ? 20 : 1}

        // AESTHETICS: Transparent cyan lines for background data, thick red for fraud
        linkColor={link => link.isFraud ? '#ff003c' : 'rgba(0, 243, 255, 0.15)'}
        linkWidth={link => link.isFraud ? 3 : 0.5}
        
        // Directional Particles (Shows money moving!)
        linkDirectionalParticles={link => link.isFraud ? 6 : 2}
        linkDirectionalParticleWidth={link => link.isFraud ? 5 : 1.5}
        linkDirectionalParticleColor={link => link.isFraud ? '#ffffff' : '#00f3ff'} 
        linkDirectionalParticleSpeed={link => link.isFraud ? 0.015 : 0.003}
      />
    </div>
  );
}