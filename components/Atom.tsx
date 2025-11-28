import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import { AtomState, ElectronConfig } from '../types';
import { SHELL_RADII, ELECTRON_COUNTS, ELECTRON_SIZE, NUCLEUS_SIZE, SHELL_SPEEDS } from '../constants';

// Add missing type definitions for React Three Fiber intrinsic elements
declare global {
  namespace JSX {
    interface IntrinsicElements {
      group: any;
      mesh: any;
      sphereGeometry: any;
      meshStandardMaterial: any;
      ringGeometry: any;
      meshBasicMaterial: any;
      ambientLight: any;
      pointLight: any;
    }
  }
}

// --- Helper Components ---

const Nucleus: React.FC<{ label: string }> = ({ label }) => {
  return (
    <group>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        {/* Main Nucleus Sphere */}
        <mesh>
          <sphereGeometry args={[NUCLEUS_SIZE, 32, 32]} />
          <meshStandardMaterial 
            color="#ef4444" 
            roughness={0.3} 
            metalness={0.8} 
            emissive="#7f1d1d"
            emissiveIntensity={0.4}
          />
        </mesh>
        
        {/* Protons/Neutrons detail effect (bumps) */}
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
          ].map(v => v * 0.8) as [number, number, number]}>
            <sphereGeometry args={[NUCLEUS_SIZE * 0.4, 16, 16]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#dc2626" : "#b91c1c"} />
          </mesh>
        ))}

        {/* Text Label */}
        <Text
          position={[0, 0, NUCLEUS_SIZE + 0.5]}
          fontSize={1.5}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.1}
          outlineColor="#7f1d1d"
        >
          {label}
        </Text>
      </Float>
    </group>
  );
};

interface ElectronProps {
  config: ElectronConfig;
  radius: number;
}

const Electron: React.FC<ElectronProps> = ({ config, radius }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [position] = useState(() => new THREE.Vector3());
  
  // Random orbital plane inclination to make it look 3D
  const axis = useMemo(() => {
    if (config.isLeaving) return new THREE.Vector3(0, 1, 0); // Leaving goes Up
    return new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5
    ).normalize();
  }, [config.isLeaving]);

  const planeNormal = useMemo(() => {
      // Create a vector orthogonal to the random axis for the orbit plane
      const vec = new THREE.Vector3(0, 1, 0);
      if (Math.abs(axis.y) > 0.9) vec.set(1, 0, 0);
      return new THREE.Vector3().crossVectors(axis, vec).normalize();
  }, [axis]);


  useFrame((state) => {
    if (!meshRef.current) return;

    const time = state.clock.getElapsedTime();
    
    if (config.isLeaving) {
      // Fly away animation
      // We want it to start from its last orbital position and fly OUT and UP
      
      // Speed reduced by 50%
      meshRef.current.position.y += 0.075; // Move up (was 0.15)
      meshRef.current.position.x += 0.025; // Move right (was 0.05)
      meshRef.current.position.z += 0.025; // Move fwd (was 0.05)
      
      // Fade out effect if far away
      if (meshRef.current.position.y > 20) {
          meshRef.current.scale.setScalar(Math.max(0, 1 - (meshRef.current.position.y - 20) / 10));
      }
    } else {
      // Orbital animation
      const angle = config.startAngle + time * config.speed;
      
      // Calculate position on the circle defined by radius and planeNormal
      // A simple way to rotate a point around the origin
      
      // Base position on flat plane
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      position.set(x, 0, z);
      // Apply rotation to match the random orbital plane
      position.applyAxisAngle(axis, 1.5); // Tilt it slightly
      
      meshRef.current.position.copy(position);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[ELECTRON_SIZE, 16, 16]} />
      <meshStandardMaterial 
        color="#38bdf8" 
        emissive="#0ea5e9"
        emissiveIntensity={2}
        toneMapped={false}
      />
      {config.isLeaving && (
        <Text position={[0, 0.8, 0]} fontSize={0.8} color="#38bdf8">e-</Text>
      )}
    </mesh>
  );
};

const OrbitPath: React.FC<{ radius: number }> = ({ radius }) => {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius - 0.05, radius + 0.05, 64]} />
      <meshBasicMaterial color="#ffffff" opacity={0.1} transparent side={THREE.DoubleSide} />
    </mesh>
  );
};

// --- Main Scene Component ---

interface AtomSceneProps {
  isIonized: boolean;
}

export const AtomScene: React.FC<AtomSceneProps> = ({ isIonized }) => {
  // Generate electrons
  const electrons = useMemo(() => {
    const list: ElectronConfig[] = [];
    let idCounter = 0;

    ELECTRON_COUNTS.forEach((count, shellIdx) => {
      for (let i = 0; i < count; i++) {
        list.push({
          id: `e-${shellIdx}-${i}`,
          shellIndex: shellIdx,
          startAngle: (i / count) * Math.PI * 2, // Distribute evenly
          speed: SHELL_SPEEDS[shellIdx] * (Math.random() * 0.5 + 0.8), // Slight speed variation
          isLeaving: false
        });
        idCounter++;
      }
    });
    return list;
  }, []);

  // Determine which electron leaves
  // We want an electron from the outermost shell (index 3)
  const renderElectrons = electrons.map(e => {
    // If ionized and this is the specific electron we want to eject
    // Let's pick the last one in the list (which is in the outer shell)
    const isTarget = e.shellIndex === 3 && e.id.endsWith('-1'); // The second electron of the outer shell
    
    return {
      ...e,
      isLeaving: isIonized && isTarget
    };
  });

  return (
    <div className="w-full h-full relative bg-slate-900">
      <Canvas camera={{ position: [0, 5, 25], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="blue" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Nucleus label={isIonized ? "Fe+" : "Fe"} />
        
        {/* Render Orbits */}
        <group rotation={[0, 0, Math.PI / 8]}> {/* Slight global tilt */}
            {SHELL_RADII.map((r, i) => (
            <OrbitPath key={i} radius={r} />
            ))}
        </group>

        {/* Render Electrons */}
        {renderElectrons.map((config) => (
          <Electron 
            key={config.id} 
            config={config} 
            radius={SHELL_RADII[config.shellIndex]} 
          />
        ))}

        <OrbitControls enablePan={false} maxDistance={50} minDistance={10} />
      </Canvas>
      
      {/* Legend overlay inside component if needed, but handled in App */}
    </div>
  );
};