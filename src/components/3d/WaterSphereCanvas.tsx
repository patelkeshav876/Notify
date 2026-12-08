"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface WaterCanvasProps {
  isMotorOn: boolean;
}

export default function WaterSphereCanvas({ isMotorOn }: WaterCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const motorStateRef = useRef(isMotorOn);

  useEffect(() => {
    motorStateRef.current = isMotorOn;
  }, [isMotorOn]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth || 320;
    const height = mount.clientHeight || 320;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // Liquid Sphere Geometry
    const geometry = new THREE.IcosahedronGeometry(1.6, 32);
    const originalPositions = geometry.attributes.position.clone();

    // Material with custom crisp water wireframe / physical look for daylight theme
    const material = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      roughness: 0.2,
      metalness: 0.6,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Water Droplet Particles
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * 6;
      particlePos[i + 1] = (Math.random() - 0.5) * 6;
      particlePos[i + 2] = (Math.random() - 0.5) * 4;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xd95338,
      size: 0.055,
      transparent: true,
      opacity: 0.75,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x0ea5e9, 2.5, 50);
    pointLight.position.set(3, 4, 3);
    scene.add(pointLight);

    const backLight = new THREE.PointLight(0xf59e0b, 1.8, 50);
    backLight.position.set(-3, -3, -2);
    scene.add(backLight);

    // Mouse movement interaction
    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / width) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / height) * 2 - 1);
    };
    window.addEventListener("mousemove", onMouseMove);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const active = motorStateRef.current;
      const speed = active ? 2.8 : 0.8;
      const waveHeight = active ? 0.35 : 0.12;

      // Color Shift based on state
      if (active) {
        material.color.setHex(0x0284c7);
        material.emissive.setHex(0x0ea5e9);
        material.opacity = 0.92;
        particleMat.color.setHex(0x0284c7);
      } else {
        material.color.setHex(0x7d947e);
        material.emissive.setHex(0x486149);
        material.opacity = 0.65;
        particleMat.color.setHex(0xd95338);
      }

      // Deform sphere vertices for dynamic liquid ripple
      const posAttr = geometry.attributes.position;
      const origAttr = originalPositions;

      for (let i = 0; i < posAttr.count; i++) {
        const u = origAttr.getX(i);
        const v = origAttr.getY(i);
        const w = origAttr.getZ(i);

        const wave = Math.sin(u * 3 + elapsed * speed) *
                     Math.cos(v * 3 + elapsed * speed) *
                     Math.sin(w * 3 + elapsed * speed);

        const factor = 1 + wave * waveHeight;
        posAttr.setXYZ(i, u * factor, v * factor, w * factor);
      }
      posAttr.needsUpdate = true;

      // Rotate sphere & respond to mouse
      sphere.rotation.y += active ? 0.025 : 0.008;
      sphere.rotation.x += (mouseY * 0.4 - sphere.rotation.x) * 0.05;
      sphere.rotation.y += (mouseX * 0.4 - sphere.rotation.y) * 0.05;

      // Rotate particles
      particles.rotation.y -= active ? 0.015 : 0.004;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mount) return;
      const newW = mount.clientWidth;
      const newH = mount.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", handleResize);
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-72 h-72 sm:w-80 sm:h-80 mx-auto flex items-center justify-center cursor-pointer pointer-events-auto"
    />
  );
}
