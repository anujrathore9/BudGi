import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

export default function WealthOrb({ score = 50 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Setup Scene, Camera, Renderer
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // 2. Setup Geometry & Material
    // Determine color based on score
    let targetColor = 0xF5A623; // Amber
    if (score >= 80) targetColor = 0x30D68C; // Green
    else if (score >= 60) targetColor = 0x4D9CF5; // Blue
    else if (score < 40) targetColor = 0xF5616A; // Red

    const geometry = new THREE.IcosahedronGeometry(1.2, 4);
    
    // Create a wireframe + glowing solid look
    const material = new THREE.MeshStandardMaterial({
      color: targetColor,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
      emissive: targetColor,
      emissiveIntensity: 0.5,
    });
    
    const coreMaterial = new THREE.MeshPhongMaterial({
      color: 0x1a1a2e,
      emissive: targetColor,
      emissiveIntensity: 0.2,
      shininess: 100,
    });

    const orbWireframe = new THREE.Mesh(geometry, material);
    const orbCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 3), coreMaterial);
    
    const orbGroup = new THREE.Group();
    orbGroup.add(orbCore);
    orbGroup.add(orbWireframe);
    scene.add(orbGroup);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(targetColor, 2, 10);
    pointLight.position.set(2, 2, 2);
    scene.add(pointLight);

    // 4. Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    
    const windowHalfX = width / 2;
    const windowHalfY = height / 2;

    const onDocumentMouseMove = (event) => {
      if (!mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      mouseX = (event.clientX - rect.left) - windowHalfX;
      mouseY = (event.clientY - rect.top) - windowHalfY;
    };
    
    mountRef.current.addEventListener('mousemove', onDocumentMouseMove);

    // 5. Animation Loop
    let animationFrameId;
    let startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      const time = (performance.now() - startTime) / 1000;

      // Smooth mouse follow
      targetX = mouseX * 0.001;
      targetY = mouseY * 0.001;
      
      orbGroup.rotation.y += 0.05 * (targetX - orbGroup.rotation.y);
      orbGroup.rotation.x += 0.05 * (targetY - orbGroup.rotation.x);
      
      // Auto idle rotation
      orbGroup.rotation.y += 0.005;
      orbGroup.rotation.z += 0.002;
      
      // Pulse effect
      const scale = 1 + Math.sin(time * 2) * 0.03;
      orbGroup.scale.set(scale, scale, scale);
      
      // Dynamic wireframe deformation for a "data/tech" feel
      const positionAttribute = geometry.attributes.position;
      const vertex = new THREE.Vector3();
      for (let i = 0; i < positionAttribute.count; i++) {
        vertex.fromBufferAttribute(positionAttribute, i);
        vertex.normalize().multiplyScalar(1.2 + Math.sin(time * 5 + vertex.y * 3) * 0.02);
        positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }
      positionAttribute.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 6. Resize Handler
    const handleResize = () => {
      if (!mountRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      renderer.setSize(newWidth, newHeight);
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    // 7. Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) {
        mountRef.current.removeEventListener('mousemove', onDocumentMouseMove);
        if (renderer.domElement && mountRef.current.contains(renderer.domElement)) {
          mountRef.current.removeChild(renderer.domElement);
        }
      }
      cancelAnimationFrame(animationFrameId);
      geometry.dispose();
      material.dispose();
      coreMaterial.dispose();
      renderer.dispose();
    };
  }, [score]);

  return (
    <div 
      ref={mountRef} 
      style={{ width: '100%', height: '100%', minHeight: '180px', position: 'relative', cursor: 'grab', zIndex: 10 }}
      title={`Health Score: ${score}`}
    />
  );
}
