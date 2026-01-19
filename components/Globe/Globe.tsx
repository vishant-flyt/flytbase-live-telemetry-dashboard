import React, { useRef, useEffect, useMemo, useCallback, useState } from 'react';
import GlobeGL from 'globe.gl';
import * as THREE from 'three';
import { SiteLocation } from '../../types';

// Earth texture URLs
const EARTH_IMAGE = '//unpkg.com/three-globe/example/img/earth-night.jpg';
const EARTH_BUMP = '//unpkg.com/three-globe/example/img/earth-topology.png';

// Drone 3D model as a simple geometry group
const createDroneObject = (color: string) => {
  const group = new THREE.Group();
  
  // Drone body (flattened sphere)
  const bodyGeometry = new THREE.SphereGeometry(0.3, 8, 6);
  bodyGeometry.scale(1, 0.4, 1);
  const bodyMaterial = new THREE.MeshBasicMaterial({ 
    color: color,
    transparent: true,
    opacity: 0.9
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  group.add(body);
  
  // Drone arms (4 arms extending outward)
  const armGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6);
  const armMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Mesh(armGeometry, armMaterial);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = (i * Math.PI) / 2;
    arm.position.set(
      Math.cos((i * Math.PI) / 2) * 0.25,
      0,
      Math.sin((i * Math.PI) / 2) * 0.25
    );
    group.add(arm);
    
    // Rotor at the end of each arm
    const rotorGeometry = new THREE.RingGeometry(0.08, 0.15, 12);
    const rotorMaterial = new THREE.MeshBasicMaterial({ 
      color: '#00ffff',
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    const rotor = new THREE.Mesh(rotorGeometry, rotorMaterial);
    rotor.rotation.x = Math.PI / 2;
    rotor.position.set(
      Math.cos((i * Math.PI) / 2) * 0.5,
      0.05,
      Math.sin((i * Math.PI) / 2) * 0.5
    );
    rotor.userData.isRotor = true;
    group.add(rotor);
  }
  
  // LED lights on drone
  const ledGeometry = new THREE.SphereGeometry(0.05, 6, 6);
  const ledMaterial = new THREE.MeshBasicMaterial({ 
    color: '#ff0000',
    transparent: true,
    opacity: 1
  });
  const led1 = new THREE.Mesh(ledGeometry, ledMaterial);
  led1.position.set(0.3, 0, 0);
  led1.userData.isLED = true;
  group.add(led1);
  
  const led2Material = new THREE.MeshBasicMaterial({ 
    color: '#00ff00',
    transparent: true,
    opacity: 1
  });
  const led2 = new THREE.Mesh(ledGeometry, led2Material);
  led2.position.set(-0.3, 0, 0);
  led2.userData.isLED = true;
  group.add(led2);
  
  return group;
};

// Simple blinking marker for active locations
interface BlinkingMarker {
  lat: number;
  lng: number;
  color: string;
  altitude: number;
}

// Arc data for drone flight paths
interface ArcData {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string;
}

// Point data for location markers
interface PointData {
  lat: number;
  lng: number;
  size: number;
  color: string;
  label: string;
  isActive: boolean;
}

// Flying drone data
interface FlyingDrone {
  object: THREE.Group;
  site: SiteLocation;
  angle: number;
  orbitRadius: number;
  speed: number;
  altitude: number;
}

export const Globe = ({ sites }: { sites: SiteLocation[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<any>(null);
  const dronesRef = useRef<FlyingDrone[]>([]);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [hoveredSite, setHoveredSite] = useState<SiteLocation | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  // Generate points data from sites with better visibility and hover area
  const pointsData = useMemo((): PointData[] => {
    const points = sites.map(site => ({
      lat: site.coordinates.lat,
      lng: site.coordinates.lng,
      size: site.isActive ? 0.35 : 0.18,  // Even larger for easier hovering
      color: site.isActive ? '#00ff88' : '#ff3333',  // Brighter colors
      label: site.name,
      isActive: site.isActive,
      // Store full site data for hover
      siteData: site
    }));
    console.log('Generated points data:', points.length);
    return points;
  }, [sites]);

  // Generate HTML elements for blinking markers
  // Shows at sites with active drones
  const blinkingMarkers = useMemo((): BlinkingMarker[] => {
    return sites
      .filter(site => site.isActive && site.activeDrones > 0)
      .map(site => ({
        lat: site.coordinates.lat,
        lng: site.coordinates.lng,
        color: '#00ff88', // Green for active sites
        altitude: 0.02
      }));
  }, [sites]);

  // Generate a few arcs between select active sites (simulating drone routes)
  // DISABLED: No arcs for cleaner display on video wall
  const arcsData = useMemo((): ArcData[] => {
    return []; // Return empty array to disable arc animations
  }, [sites]);

  // Convert lat/lng to 3D position
  const latLngToVector3 = useCallback((lat: number, lng: number, altitude: number) => {
    const globe = globeRef.current;
    if (!globe) return new THREE.Vector3();
    
    const globeRadius = globe.getGlobeRadius();
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
    
    const radius = globeRadius + altitude;
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    
  return new THREE.Vector3(x, y, z);
  }, []);

  // Initialize drones
  const initDrones = useCallback(() => {
    if (!globeRef.current) return;
    
    const scene = globeRef.current.scene();
    
    // Remove existing drones
    dronesRef.current.forEach(drone => {
      scene.remove(drone.object);
    });
    dronesRef.current = [];
    
    // Create drones for active sites
    const activeSites = sites.filter(s => s.isActive && s.activeDrones > 0);
    activeSites.forEach(site => {
      const numDrones = Math.min(site.activeDrones, 3); // Max 3 visible drones per site
      
      for (let i = 0; i < numDrones; i++) {
        const drone = createDroneObject('#00ff88');
        drone.scale.set(0.8, 0.8, 0.8);
        
        const flyingDrone: FlyingDrone = {
          object: drone,
          site: site,
          angle: (i * 2 * Math.PI) / numDrones + Math.random() * 0.5,
          orbitRadius: 2 + Math.random() * 1.5,
          speed: 0.005 + Math.random() * 0.01,
          altitude: 3 + Math.random() * 2
        };
        
        dronesRef.current.push(flyingDrone);
        scene.add(drone);
      }
    });
  }, [sites]);

  // Animate drones
  const animateDrones = useCallback(() => {
    if (!globeRef.current) return;
    
    const time = Date.now() * 0.001;
    
    dronesRef.current.forEach(drone => {
      // Update angle for orbit
      drone.angle += drone.speed;
      
      // Calculate position around the site
      const centerPos = latLngToVector3(
        drone.site.coordinates.lat,
        drone.site.coordinates.lng,
        drone.altitude
      );
      
      // Orbit offset
      const orbitX = Math.cos(drone.angle) * drone.orbitRadius;
      const orbitZ = Math.sin(drone.angle) * drone.orbitRadius;
      
      // Add some vertical bobbing
      const bobbing = Math.sin(time * 2 + drone.angle) * 0.3;
      
      drone.object.position.set(
        centerPos.x + orbitX,
        centerPos.y + bobbing,
        centerPos.z + orbitZ
      );
      
      // Make drone face direction of travel
      const nextAngle = drone.angle + 0.1;
      const nextX = Math.cos(nextAngle) * drone.orbitRadius;
      const nextZ = Math.sin(nextAngle) * drone.orbitRadius;
      drone.object.lookAt(
        centerPos.x + nextX,
        centerPos.y,
        centerPos.z + nextZ
      );
      
      // Animate rotors and LEDs
      drone.object.children.forEach(child => {
        if (child.userData.isRotor) {
          child.rotation.z = time * 20;
        }
        if (child.userData.isLED) {
          const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          material.opacity = 0.5 + Math.sin(time * 8) * 0.5;
        }
      });
    });
    
    animationFrameRef.current = requestAnimationFrame(animateDrones);
  }, [latLngToVector3]);

  // Initialize globe
  useEffect(() => {
    if (!containerRef.current) return;

    // Create globe instance
    const globe = GlobeGL()
      .globeImageUrl(EARTH_IMAGE)
      .bumpImageUrl(EARTH_BUMP)
      .backgroundImageUrl('//unpkg.com/three-globe/example/img/night-sky.png')
      .showAtmosphere(true)
      .atmosphereColor('#00a8ff')
      .atmosphereAltitude(0.25)
      // Points layer - location markers with enhanced hover
      .pointsData(pointsData)
      .pointLat('lat')
      .pointLng('lng')
      .pointColor('color')
      .pointRadius('size')
      .pointAltitude(0.01)
      .pointsMerge(false)
      .pointResolution(12)  // Higher resolution for smoother circles
      // HTML Elements layer - subtle blinking markers
      .htmlElementsData(blinkingMarkers)
      .htmlLat('lat')
      .htmlLng('lng')
      .htmlAltitude('altitude')
      .htmlElement((d: any) => {
        const el = document.createElement('div');
        el.className = 'blinking-marker';
        el.innerHTML = `
          <div style="
            width: 14px;
            height: 14px;
            background: ${d.color};
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.3);
            box-shadow: 0 0 8px ${d.color}, 0 0 16px ${d.color};
            animation: blink 2s ease-in-out infinite;
          "></div>
        `;
        return el;
      })
      // Arcs layer - flight paths
      .arcsData(arcsData)
      .arcStartLat('startLat')
      .arcStartLng('startLng')
      .arcEndLat('endLat')
      .arcEndLng('endLng')
      .arcColor('color')
      .arcAltitude(0.1)
      .arcStroke(0.3)
      .arcDashLength(0.3)
      .arcDashGap(0.15)
      .arcDashAnimateTime(3000)
      // Labels layer - disabled, only show info on hover
      .labelsData([])  // Empty array = no permanent labels

    // Mount to container
    globe(containerRef.current);
    globeRef.current = globe;

    // Configure camera and controls
    const controls = globe.controls();
    controls.enableZoom = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.3;  // Slower rotation
    controls.minDistance = 150;
    controls.maxDistance = 500;
    
    // Stop auto-rotate on user interaction
    let autoRotateTimeout: NodeJS.Timeout;
    const stopAutoRotate = () => {
      controls.autoRotate = false;
      clearTimeout(autoRotateTimeout);
      // Resume after 5 seconds of no interaction
      autoRotateTimeout = setTimeout(() => {
        controls.autoRotate = true;
      }, 5000);
    };
    
    globe.controls().addEventListener('start', stopAutoRotate);

    // Set initial view
    globe.pointOfView({ lat: 20, lng: 0, altitude: 2.5 });

    // Note: Hover handlers will be re-attached in the update effect when sites load
    globe
      .onPointClick((point: any) => {
        console.log('🖱️ Point clicked:', point);
        if (point && sites.length > 0) {
          const site = sites.find(s => 
            Math.abs(s.coordinates.lat - point.lat) < 0.001 && 
            Math.abs(s.coordinates.lng - point.lng) < 0.001
          );
          if (site) {
            console.log('🎯 Clicked site:', site.name);
            // Stop auto-rotation when clicking on a point
            controls.autoRotate = false;
            clearTimeout(autoRotateTimeout);
            
            // Zoom to the site
            globe.pointOfView({
              lat: site.coordinates.lat,
              lng: site.coordinates.lng,
              altitude: 1.5
            }, 1000);
            
            // Resume auto-rotate after 10 seconds
            autoRotateTimeout = setTimeout(() => {
              controls.autoRotate = true;
            }, 10000);
          }
        }
      });

    // Add custom lighting
    const scene = globe.scene();
    
    // Remove default lights and add custom ones
    scene.children
      .filter((obj: THREE.Object3D) => obj instanceof THREE.Light)
      .forEach((light: THREE.Object3D) => scene.remove(light));
    
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);
    
    // Main directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(100, 100, 100);
    scene.add(directionalLight);
    
    // Accent light for atmosphere effect
    const accentLight = new THREE.PointLight(0x00a8ff, 2, 300);
    accentLight.position.set(-100, 50, -100);
    scene.add(accentLight);

    // Handle resize
    const handleResize = () => {
      if (containerRef.current && globe) {
        globe.width(containerRef.current.clientWidth);
        globe.height(containerRef.current.clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Initialize drones after globe is ready
    setTimeout(() => {
      initDrones();
      animateDrones();
    }, 1000);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Cleanup drones
      dronesRef.current.forEach(drone => {
        if (scene) scene.remove(drone.object);
      });
      dronesRef.current = [];
    };
  }, []);

  // Update globe data AND hover handlers when sites change
  useEffect(() => {
    if (!globeRef.current) return;

    const globe = globeRef.current;

    globe
      .pointsData(pointsData)
      .htmlElementsData(blinkingMarkers)
      .arcsData(arcsData)
      .labelsData([]);  // No permanent labels

    // Re-attach hover handlers with updated sites data
    globe
      .onPointHover((point: any) => {
        console.log('🎯 Point hover event:', point ? 'POINT DETECTED' : 'NO POINT');
        if (point) {
          console.log('📍 Point coords:', point.lat, point.lng);
          console.log('🗺️ Searching in sites array:', sites.length, 'sites');
          
          const site = sites.find(s => {
            const latMatch = Math.abs(s.coordinates.lat - point.lat) < 0.001;
            const lngMatch = Math.abs(s.coordinates.lng - point.lng) < 0.001;
            console.log(`Checking ${s.name}: lat=${latMatch}, lng=${lngMatch}`);
            return latMatch && lngMatch;
          });
          
          console.log('✅ Found site:', site ? site.name : 'NOT FOUND');
          
          if (site) {
            setHoveredSite(site);
            if (containerRef.current) {
              containerRef.current.style.cursor = 'pointer';
            }
          }
        } else {
          setHoveredSite(null);
          if (containerRef.current) {
            containerRef.current.style.cursor = 'default';
          }
        }
      });

    // Re-initialize drones when sites change
    initDrones();
  }, [pointsData, blinkingMarkers, arcsData, sites, initDrones]);

  // Track mouse position for tooltip
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setTooltipPosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      {/* CSS for subtle blinking animation */}
      <style>{`
        @keyframes blink {
          0%, 100% { 
            opacity: 0.9; 
            transform: scale(1);
          }
          50% { 
            opacity: 0.4; 
            transform: scale(0.9);
          }
        }
        .blinking-marker {
          pointer-events: none;
        }
      `}</style>
      
      <div ref={containerRef} className="w-full h-full" />
      
      {/* Cinematic Vignette Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,transparent_10%,#0f1522_95%)] opacity-80" />
      
      {/* Scan line effect */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,255,0.1) 2px, rgba(0,255,255,0.1) 4px)'
        }}
      />
      
      {/* Enhanced Hover Tooltip - Shows on dot hover */}
      {hoveredSite ? (
        <div 
          className="fixed pointer-events-none"
          style={{
            left: Math.min(tooltipPosition.x + 20, window.innerWidth - 240),
            top: Math.min(tooltipPosition.y + 20, window.innerHeight - 200),
            zIndex: 999999
          }}
        >
          <div className="bg-[#1a1f35] border-2 rounded-xl px-5 py-4 shadow-2xl min-w-[220px]"
               style={{
                 borderColor: hoveredSite.isActive ? '#00ff88' : '#ff3333',
                 backdropFilter: 'blur(12px)'
               }}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2.5 h-2.5 rounded-full ${hoveredSite.isActive ? 'bg-[#00ff88] animate-pulse' : 'bg-[#ff3333]'}`} />
              <span className="text-white font-bold text-xs uppercase tracking-wider">
                {hoveredSite.isActive ? 'Active Site' : 'Inactive Site'}
              </span>
            </div>
            
            <div className="space-y-2.5">
              <div>
                <div className="text-[#00D4FF] text-[10px] uppercase tracking-wider font-semibold mb-1">Site Name</div>
                <div className="text-white font-semibold text-[15px]">{hoveredSite.name || 'Unknown'}</div>
              </div>
              
              <div className="border-t border-white/10 pt-2.5">
                <div className="text-[#00D4FF] text-[10px] uppercase tracking-wider font-semibold mb-1">Organization</div>
                <div className="text-white font-medium text-[13px] leading-tight">
                  {hoveredSite.organizationName || 'Unknown Organization'}
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                <div className="text-slate-400 text-xs font-medium">Active Devices</div>
                <div className="font-bold text-2xl font-mono" style={{
                  color: hoveredSite.isActive ? '#00ff88' : '#ff3333'
                }}>
                  {hoveredSite.activeDrones || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
