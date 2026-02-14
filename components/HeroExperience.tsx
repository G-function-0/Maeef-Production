import React, { useRef, useMemo, useState, useEffect, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, createPortal, extend } from '@react-three/fiber';
import { useVideoTexture, useFBO, useScroll, useGLTF, Environment } from '@react-three/drei';
import { EraserMaterial } from './EraserMaterial';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

// Register the custom material
extend({ EraserMaterial });

// --- 1. HERO SECTION (Video + Eraser) ---
const HeroSection = () => {
  const { viewport, size, pointer } = useThree();
  const scroll = useScroll();
  const groupRef = useRef<THREE.Group>(null);
  
  const videoUrl = "https://res.cloudinary.com/du6jz3jgz/video/upload/v1771101121/maeef_rcrt0b.mp4";
  const videoTexture = useVideoTexture(videoUrl, {
    unsuspend: 'canplay',
    muted: true,
    loop: true,
    start: true,
    crossOrigin: 'Anonymous',
  });
  videoTexture.colorSpace = THREE.SRGBColorSpace;

  const eraserFbo = useFBO(size.width, size.height, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    format: THREE.RedFormat, stencilBuffer: false, depthBuffer: false,
  });
  
  const eraserScene = useMemo(() => new THREE.Scene(), []);
  const eraserCamera = useMemo(() => new THREE.OrthographicCamera(-size.width/2, size.width/2, size.height/2, -size.height/2, 0, 10), [size]);
  
  useMemo(() => {
    eraserCamera.left = -size.width/2; eraserCamera.right = size.width/2;
    eraserCamera.top = size.height/2; eraserCamera.bottom = -size.height/2;
    eraserCamera.updateProjectionMatrix();
  }, [size, eraserCamera]);

  const brushMeshRef = useRef<THREE.Mesh>(null);
  const brushMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), transparent: true, opacity: 0.15 }), []);
  const bgTint = useMemo(() => new THREE.Color('#1a0000'), []);

  useFrame((state) => {
    if (brushMeshRef.current) {
        brushMeshRef.current.position.set(pointer.x * (size.width/2), pointer.y * (size.height/2), 0);
        brushMeshRef.current.rotation.z += 0.1;
    }
    state.gl.setRenderTarget(eraserFbo);
    state.gl.autoClear = false;
    state.gl.render(eraserScene, eraserCamera);
    state.gl.autoClear = true;
    state.gl.setRenderTarget(null);

    if (groupRef.current) {
        const scrollY = scroll.offset * viewport.height * (scroll.pages - 1);
        groupRef.current.position.y = scrollY;
        groupRef.current.position.z = 0;
        groupRef.current.visible = scroll.offset < 0.6;
    }
  });

  return (
    <group ref={groupRef}>
      {createPortal(
        <mesh ref={brushMeshRef} material={brushMaterial}>
            <circleGeometry args={[80, 64]} /> 
        </mesh>,
        eraserScene
      )}
      <mesh scale={[viewport.width, viewport.height, 1]}>
        <planeGeometry />
        <eraserMaterial
          transparent={false}
          uVideo={videoTexture}
          uMask={eraserFbo.texture}
          uBlurStrength={2.5}
          uResolution={[size.width, size.height]}
          uColorTint={bgTint} 
        />
      </mesh>
    </group>
  );
};

// --- 2. STORY CAR (Solid Model) ---
const StoryCar = () => {
    const scroll = useScroll();
    const ref = useRef<THREE.Group>(null);
    const modelRef = useRef<THREE.Group>(null);
    const { viewport } = useThree(); // Added to check for mobile scaling
    
    // Using same GLB
    const glbUrl = "https://res.cloudinary.com/du6jz3jgz/image/upload/v1771059062/pp_no_bg_3d_fzgqtd.glb";
    const { scene } = useGLTF(glbUrl);

    useMemo(() => {
        scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const m = child as THREE.Mesh;
                m.castShadow = true;
                m.receiveShadow = true;
                if (m.material) {
                    (m.material as THREE.MeshStandardMaterial).envMapIntensity = 2.0; 
                }
            }
        });
    }, [scene]);

    useFrame((state) => {
        if (!ref.current || !modelRef.current) return;

        const offset = scroll.offset;
        
        // Visibility Logic: 
        // 0.0 - 0.63: Visible
        // 0.63: INSTANT CUT to Particles
        let isVisible = false;
        
        if (offset <= 0.635) {
            isVisible = true;
        }

        ref.current.visible = isVisible;
        
        if (ref.current.visible) {
            // Adjust base scale for mobile
            // Mobile viewport width is roughly < 5
            const isMobile = viewport.width < 5;
            const maxScale = isMobile ? 3.5 : 5.5; // Reduce scale on mobile
            const minScale = isMobile ? 3.0 : 4.5;

            // Scale
            const revealProgress = Math.min(offset * 3, 1);
            const scale = THREE.MathUtils.lerp(minScale, maxScale, revealProgress);
            modelRef.current.scale.setScalar(scale);

            // Spin logic - MUST MATCH PARTICLE LOGIC
            const spin = offset * Math.PI; 
            modelRef.current.rotation.y = spin + Math.PI / 4; 
            modelRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
            modelRef.current.rotation.x = 0.1 + Math.sin(offset * Math.PI) * 0.05;
            
            ref.current.position.set(0, -0.8, -2);
        }
    });

    return (
        <group ref={ref} position={[0, -0.8, -2]}> 
            <spotLight position={[5, 5, 5]} angle={0.5} penumbra={1} intensity={80} color="#ff1f1f" castShadow />
            <spotLight position={[-5, 5, 5]} angle={0.5} penumbra={1} intensity={80} color="#ff8888" />
            <spotLight position={[0, -5, 5]} angle={0.5} penumbra={1} intensity={50} color="#ffffff" />
            <ambientLight intensity={0.5} />
            <Environment preset="city" />
            <group ref={modelRef}>
                <primitive object={scene} />
            </group>
        </group>
    )
}

// --- 2.5 AMBIENT PARTICLES (Dots & Boxes for Section 2) ---
const AmbientParticles = () => {
    const scroll = useScroll();
    const boxRef = useRef<THREE.InstancedMesh>(null);
    const pointsRef = useRef<THREE.Points>(null);
    
    const boxCount = 80;
    const pointsCount = 400;

    const dummy = useMemo(() => new THREE.Object3D(), []);
    
    // Initial Data for Boxes
    const boxData = useMemo(() => {
        const data = [];
        for(let i=0; i<boxCount; i++) {
            data.push({
                position: new THREE.Vector3(
                    (Math.random() - 0.5) * 15, // Spread wide X
                    (Math.random() - 0.5) * 8,  // Spread Y
                    (Math.random() - 0.5) * 6 - 2 // Behind and around car
                ),
                rotation: new THREE.Vector3(
                    Math.random() * Math.PI,
                    Math.random() * Math.PI,
                    Math.random() * Math.PI
                ),
                scale: Math.random() * 0.2 + 0.05,
                speed: Math.random() * 0.2 + 0.1
            });
        }
        return data;
    }, []);

    // Initialize box colors once
    useLayoutEffect(() => {
        if(boxRef.current) {
             for(let i=0; i<boxCount; i++) {
                const isRed = i % 3 === 0;
                boxRef.current.setColorAt(i, isRed ? new THREE.Color('#ff1f1f') : new THREE.Color('#ffffff'));
             }
             if(boxRef.current.instanceColor) boxRef.current.instanceColor.needsUpdate = true;
        }
    }, [boxCount]);

    // Initial Data for Points
    const pointsData = useMemo(() => {
        const pos = new Float32Array(pointsCount * 3);
        const sizes = new Float32Array(pointsCount);
        for(let i=0; i<pointsCount; i++) {
            pos[i*3] = (Math.random() - 0.5) * 20;
            pos[i*3+1] = (Math.random() - 0.5) * 12;
            pos[i*3+2] = (Math.random() - 0.5) * 10;
            sizes[i] = Math.random();
        }
        return { pos, sizes };
    }, []);

    useFrame((state) => {
        const offset = scroll.offset;
        const time = state.clock.elapsedTime;
        
        // VISIBILITY / PRESENCE LOGIC
        // Match Car Reveal: 0 to 0.33
        
        // 1. Entry (Grow with Car)
        // Start almost immediately to avoid pop, grow smoothly
        const entry = THREE.MathUtils.smoothstep(offset, 0.01, 0.35);
        
        // 2. Exit (Shrink/Burst)
        // Must clear before 0.635 (Burst threshold)
        const exit = 1 - THREE.MathUtils.smoothstep(offset, 0.60, 0.635);
        
        const presence = entry * exit;
        const isVisible = presence > 0.001;

        if (boxRef.current) boxRef.current.visible = isVisible;
        if (pointsRef.current) pointsRef.current.visible = isVisible;

        if (isVisible) {
            // Animate Boxes
            if (boxRef.current) {
                boxData.forEach((box, i) => {
                    // Floating motion
                    const yOffset = Math.sin(time * box.speed + i) * 0.5;
                    const rotOffset = time * box.speed;

                    dummy.position.copy(box.position);
                    dummy.position.y += yOffset;
                    dummy.position.x += Math.cos(time * 0.1 + i) * 0.2; // Slight drift
                    
                    dummy.rotation.set(
                        box.rotation.x + rotOffset,
                        box.rotation.y + rotOffset,
                        box.rotation.z
                    );
                    
                    // SCALE with presence (Eliminates pop)
                    dummy.scale.setScalar(box.scale * presence);
                    dummy.updateMatrix();
                    
                    boxRef.current!.setMatrixAt(i, dummy.matrix);
                });
                boxRef.current.instanceMatrix.needsUpdate = true;
            }

            // Animate Points
            if (pointsRef.current) {
                pointsRef.current.rotation.y = time * 0.05;
                pointsRef.current.rotation.x = Math.sin(time * 0.05) * 0.1;
                
                // Fade opacity
                const mat = pointsRef.current.material as THREE.PointsMaterial;
                mat.opacity = 0.6 * presence;
            }
        }
    });

    return (
        <group>
            {/* BOXES */}
            <instancedMesh ref={boxRef} args={[undefined, undefined, boxCount]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial 
                    roughness={0.2} 
                    metalness={0.8} 
                    transparent
                    opacity={0.8}
                />
            </instancedMesh>

            {/* DOTS */}
            <points ref={pointsRef}>
                <bufferGeometry>
                    <bufferAttribute 
                        attach="attributes-position" 
                        count={pointsCount} 
                        array={pointsData.pos} 
                        itemSize={3} 
                    />
                </bufferGeometry>
                <pointsMaterial 
                    size={0.03} 
                    color="white" 
                    transparent 
                    opacity={0.6} 
                    sizeAttenuation 
                />
            </points>
        </group>
    );
};

// --- 3. EXPLODING BOXES (InstancedMesh) ---
const ExplodingBoxes = () => {
    const scroll = useScroll();
    const { viewport } = useThree(); // Get viewport for responsive scaling
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const count = 1500; // Reduced count for 3D cubes performance
    const dummy = useMemo(() => new THREE.Object3D(), []);

    const glbUrl = "https://res.cloudinary.com/du6jz3jgz/image/upload/v1771059062/pp_no_bg_3d_fzgqtd.glb";
    const { scene } = useGLTF(glbUrl);

    // Data Computation
    const { carPositions, targetPositions, randomOffsets, randomRotations } = useMemo(() => {
        const carPos = new Float32Array(count * 3);
        const targetPos = new Float32Array(count * 3);
        const rndOff = new Float32Array(count * 3);
        const rndRot = new Float32Array(count * 3);

        // A. Sample Car Mesh
        const tempPos = new THREE.Vector3();
        let sampler: MeshSurfaceSampler | null = null;
        
        scene.traverse((child) => {
            if (!sampler && (child as THREE.Mesh).isMesh) {
                 const m = child as THREE.Mesh;
                 // Ensure geometry is readable
                 if (m.geometry) {
                    sampler = new MeshSurfaceSampler(m).build();
                 }
            }
        });

        for(let i=0; i<count; i++) {
            // Sampling Fallback: If no sampler, random distribution in box
            if (sampler) {
                sampler.sample(tempPos);
                carPos[i*3] = tempPos.x;
                carPos[i*3+1] = tempPos.y;
                carPos[i*3+2] = tempPos.z;
            } else {
                carPos[i*3] = (Math.random() - 0.5) * 4;
                carPos[i*3+1] = (Math.random() - 0.5) * 2;
                carPos[i*3+2] = (Math.random() - 0.5) * 6;
            }

            // Random Offsets
            rndOff[i*3] = (Math.random() - 0.5) * 2;
            rndOff[i*3+1] = (Math.random() - 0.5) * 2;
            rndOff[i*3+2] = (Math.random() - 0.5) * 2;

            // Random Rotations
            rndRot[i*3] = Math.random() * Math.PI;
            rndRot[i*3+1] = Math.random() * Math.PI;
            rndRot[i*3+2] = Math.random() * Math.PI;

            // B. "M" Shape Targets
            // We want a clear M shape centered
            const mPointsCount = Math.floor(count * 0.7); 
            
            if (i < mPointsCount) {
                const segment = Math.floor((i / mPointsCount) * 4);
                let tx = 0, ty = 0;
                // t goes 0 -> 1 for each segment
                const t = (i % (mPointsCount/4)) / (mPointsCount/4); 

                const w = 2.0; 
                const h = 2.5; 
                const noise = 0.3; // Scatter amount

                // Draw M segments
                if (segment === 0) { // Left leg (Bottom to Top)
                     tx = -1.5;
                     ty = -1.5 + (t * 3.0);
                } else if (segment === 1) { // Left diag (Top to Center)
                     tx = -1.5 + (t * 1.5);
                     ty = 1.5 - (t * 1.5);
                } else if (segment === 2) { // Right diag (Center to Top)
                     tx = 0 + (t * 1.5);
                     ty = 0 + (t * 1.5);
                } else { // Right leg (Top to Bottom)
                     tx = 1.5;
                     ty = 1.5 - (t * 3.0);
                }
                
                targetPos[i * 3] = tx + (Math.random() - 0.5) * noise;
                targetPos[i * 3 + 1] = ty + (Math.random() - 0.5) * noise;
                targetPos[i * 3 + 2] = (Math.random() - 0.5) * noise; 
            } else {
                // Ambient dust around the M
                targetPos[i * 3] = (Math.random() - 0.5) * 12;
                targetPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
                targetPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
            }
        }

        return { carPositions: carPos, targetPositions: targetPos, randomOffsets: rndOff, randomRotations: rndRot };
    }, [scene]);


    useFrame((state) => {
        if (!meshRef.current) return;
        
        const offset = scroll.offset;
        const burstThreshold = 0.635;
        
        // Visibility
        const visible = offset >= burstThreshold;
        meshRef.current.visible = visible;

        if (visible) {
             // Progress Calculations
             let burstProgress = 0;
             if (offset > burstThreshold) {
                burstProgress = (offset - burstThreshold) / (0.75 - burstThreshold);
             }
             burstProgress = THREE.MathUtils.clamp(burstProgress, 0, 1);
             burstProgress = THREE.MathUtils.smoothstep(burstProgress, 0, 1);

             let formationProgress = 0;
             if (offset > 0.75) {
                formationProgress = (offset - 0.75) / 0.20;
             }
             formationProgress = THREE.MathUtils.clamp(formationProgress, 0, 1);
             // Elastic ease out for formation
             // formationProgress = 1 - Math.pow(1 - formationProgress, 3);

             // Car Replication Params
             // RESPONSIVE SCALING for Car (match StoryCar logic)
             const isMobile = viewport.width < 5;
             const carMaxScale = isMobile ? 3.5 : 5.5; 
             const carMinScale = isMobile ? 3.0 : 4.5;
             
             const carScale = THREE.MathUtils.lerp(carMinScale, carMaxScale, Math.min(offset * 3, 1));
             const spin = offset * Math.PI;
             const carRotY = spin + Math.PI / 4;
             const carRotX = 0.1 + Math.sin(offset * Math.PI) * 0.05;
             const carPosY = Math.sin(state.clock.elapsedTime) * 0.1 - 0.8;
             const carPosZ = -2;

             // RESPONSIVE SCALING for "M" Logo
             // M is approx 3.5 units wide.
             const logoTargetWidth = 3.5;
             
             // UPDATED: Reduce width factor on mobile to 0.6 to make it significantly smaller as requested
             const widthFactor = isMobile ? 0.6 : 0.9;
             
             const availableWidth = viewport.width * widthFactor; 
             const mScale = Math.min(1.0, availableWidth / logoTargetWidth);

             // UPDATED: Start Color is now light reddish
             const startColor = new THREE.Color('#ffb5b5'); // Light Red
             const red = new THREE.Color('#ff1f1f');
             const tempColor = new THREE.Color();
             const time = state.clock.elapsedTime;

             for(let i=0; i<count; i++) {
                 // 1. CAR SPACE POS
                 let cx = carPositions[i*3];
                 let cy = carPositions[i*3+1];
                 let cz = carPositions[i*3+2];

                 cx *= carScale; cy *= carScale; cz *= carScale;

                 const cosY = Math.cos(carRotY); const sinY = Math.sin(carRotY);
                 let x1 = cx * cosY - cz * sinY;
                 let z1 = cx * sinY + cz * cosY;
                 let y1 = cy;

                 const cosX = Math.cos(carRotX); const sinX = Math.sin(carRotX);
                 let y2 = y1 * cosX - z1 * sinX;
                 let z2 = y1 * sinX + z1 * cosX;
                 let x2 = x1;

                 x2 += 0; y2 += carPosY; z2 += carPosZ;

                 // 2. EXPLOSION POS
                 const explosionFactor = 6.0 * burstProgress;
                 const ex = x2 + randomOffsets[i*3] * explosionFactor;
                 const ey = y2 + randomOffsets[i*3+1] * explosionFactor;
                 const ez = z2 + randomOffsets[i*3+2] * explosionFactor;

                 // 3. TARGET POS
                 // Apply responsive scale (mScale) to the target positions
                 const tx = targetPositions[i*3] * mScale;
                 const ty = targetPositions[i*3+1] * mScale;
                 const tz = targetPositions[i*3+2] + 1.0; // Bring forward to z=1

                 // 4. BLEND
                 let fx, fy, fz;
                 if (formationProgress <= 0.01) {
                    fx = THREE.MathUtils.lerp(x2, ex, burstProgress);
                    fy = THREE.MathUtils.lerp(y2, ey, burstProgress);
                    fz = THREE.MathUtils.lerp(z2, ez, burstProgress);
                    // LERP from light reddish start color to full red
                    tempColor.lerpColors(startColor, red, burstProgress);
                 } else {
                    fx = THREE.MathUtils.lerp(ex, tx, formationProgress);
                    fy = THREE.MathUtils.lerp(ey, ty, formationProgress);
                    fz = THREE.MathUtils.lerp(ez, tz, formationProgress);
                    
                    // Idle Animation in M shape
                    fy += Math.sin(time * 2 + fx) * 0.05;
                    tempColor.copy(red);
                 }

                 dummy.position.set(fx, fy, fz);
                 
                 // Rotation
                 dummy.rotation.set(
                    randomRotations[i*3] + time,
                    randomRotations[i*3+1] + time,
                    randomRotations[i*3+2]
                 );
                 
                 // Scale down particles
                 const baseSize = 0.05;
                 dummy.scale.setScalar(baseSize * (1 - burstProgress * 0.2)); // Slight shrink on burst

                 dummy.updateMatrix();
                 meshRef.current.setMatrixAt(i, dummy.matrix);
                 meshRef.current.setColorAt(i, tempColor);
             }
             
             meshRef.current.instanceMatrix.needsUpdate = true;
             if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
        }
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial 
                roughness={0.4} 
                metalness={0.6}
            />
        </instancedMesh>
    );
}

export const HeroExperience: React.FC = () => {
  return (
    <>
      <HeroSection />
      <StoryCar />
      <AmbientParticles />
      <ExplodingBoxes />
    </>
  );
};