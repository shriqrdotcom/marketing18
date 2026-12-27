"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { SplitTextReveal } from "@/components/atoms/SplitTextReveal";
import { ScrollIndicator } from "@/components/molecules/ScrollIndicator";
import { HOME_COPY } from "@/data/homeContent";

export interface HeroSectionProps {
  revealed: boolean;
  onScrollToReel: () => void;
}

/**
 * Builds a hollow-bore thick-walled tubular arm with outward-facing normals
 * and a subtle chamfered rim.
 */
function createHollowArmGeometry(
  outerR: number,
  innerR: number,
  startY: number,
  length: number
): THREE.LatheGeometry {
  const bevel = 0.045;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(outerR, startY),
    new THREE.Vector2(outerR, length - bevel),
    new THREE.Vector2(outerR - bevel, length),
    new THREE.Vector2(innerR + bevel, length),
    new THREE.Vector2(innerR, length - bevel),
    new THREE.Vector2(innerR, startY + 0.16),
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

function createCrossJack(
  armGeo: THREE.LatheGeometry,
  hubGeo: THREE.BoxGeometry,
  boreCapGeo: THREE.CircleGeometry,
  material: THREE.Material,
  boreCapMat: THREE.Material
): THREE.Group {
  const group = new THREE.Group();

  const hub = new THREE.Mesh(hubGeo, material);
  group.add(hub);

  const rotations: ReadonlyArray<[number, number, number]> = [
    [0, 0, 0],
    [Math.PI, 0, 0],
    [0, 0, Math.PI / 2],
    [0, 0, -Math.PI / 2],
    [Math.PI / 2, 0, 0],
    [-Math.PI / 2, 0, 0],
  ];

  for (const [rx, ry, rz] of rotations) {
    const pivot = new THREE.Group();
    pivot.rotation.set(rx, ry, rz);

    const arm = new THREE.Mesh(armGeo, material);
    pivot.add(arm);

    const cap = new THREE.Mesh(boreCapGeo, boreCapMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = 0.56;
    pivot.add(cap);

    group.add(pivot);
  }

  return group;
}

export function HeroSection({ revealed, onScrollToReel }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const rect = stage.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    const stageBgHex = 0x555a66; // --prim-color-hero-stage (#555A66)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(stageBgHex, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(stageBgHex, 11.5, 22.5);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0, 10.6);

    // Balanced studio lighting tuned for slate-grey #555A66 stage & crisp silhouette separation
    const hemi = new THREE.HemisphereLight(0xf6f8ff, 0x262a34, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.15);
    key.position.set(5, 7, 9);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x9cb2ff, 0.88);
    fill.position.set(-7, 2.5, 6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x495fe8, 1.35);
    rim.position.set(2.5, -6, 4.5);
    scene.add(rim);

    const backRim = new THREE.DirectionalLight(0xffffff, 0.68);
    backRim.position.set(-3, 5, -6);
    scene.add(backRim);

    // Studio finishes: matte off-white, glossy white, cobalt #1A2FFB, periwinkle #495FE8, charcoal #1C1E26
    const whiteMatte = new THREE.MeshStandardMaterial({
      color: 0xe4e6ef,
      roughness: 0.72,
      metalness: 0.02,
    });
    const whiteGloss = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const cobaltGloss = new THREE.MeshPhysicalMaterial({
      color: 0x1a2ffb,
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    });
    const periwinkleMatte = new THREE.MeshStandardMaterial({
      color: 0x495fe8,
      roughness: 0.62,
      metalness: 0.04,
    });
    const charcoalMatte = new THREE.MeshPhysicalMaterial({
      color: 0x1c1e26,
      roughness: 0.38,
      metalness: 0.16,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });
    const boreCapMat = new THREE.MeshBasicMaterial({ color: 0x0b0d14 });

    const armGeo = createHollowArmGeometry(0.42, 0.145, 0.22, 1.24);
    const hubGeo = new THREE.BoxGeometry(0.84, 0.84, 0.84);
    const boreCapGeo = new THREE.CircleGeometry(0.15, 24);

    const cluster = new THREE.Group();
    scene.add(cluster);

    const placements: ReadonlyArray<{
      pos: [number, number, number];
      scale: number;
      rot: [number, number, number];
      mat: THREE.Material;
      speed: [number, number];
      phase: number;
    }> = [
      // Foreground hero cluster
      { pos: [-1.0, 0.15, 1.85], scale: 1.24, rot: [0.55, 0.45, 0.25], mat: whiteMatte, speed: [0.16, 0.2], phase: 0.2 },
      { pos: [1.55, 1.4, 1.65], scale: 1.18, rot: [0.35, -0.55, 0.3], mat: whiteGloss, speed: [-0.14, 0.19], phase: 1.4 },
      { pos: [1.25, -1.25, 1.4], scale: 1.22, rot: [-0.42, 0.38, 0.18], mat: periwinkleMatte, speed: [0.18, -0.15], phase: 2.3 },
      { pos: [-3.9, 0.25, 1.35], scale: 1.16, rot: [0.6, 0.65, -0.35], mat: charcoalMatte, speed: [0.15, 0.21], phase: 0.9 },
      { pos: [3.2, -0.5, 1.15], scale: 1.15, rot: [-0.3, -0.55, 0.4], mat: cobaltGloss, speed: [-0.16, -0.14], phase: 3.1 },

      // Midground interlocking layer
      { pos: [-1.1, 1.85, 0.3], scale: 1.12, rot: [0.2, 0.1, 0.1], mat: charcoalMatte, speed: [0.12, 0.14], phase: 4.0 },
      { pos: [-3.8, -1.7, 0.4], scale: 1.18, rot: [0.28, -0.45, 0.2], mat: periwinkleMatte, speed: [-0.13, 0.17], phase: 1.9 },
      { pos: [-1.85, -2.15, 0.6], scale: 1.1, rot: [-0.5, 0.25, 0.35], mat: whiteMatte, speed: [0.14, -0.18], phase: 2.8 },
      { pos: [0.6, -2.35, -0.1], scale: 1.08, rot: [0.4, 0.4, -0.2], mat: charcoalMatte, speed: [-0.12, -0.11], phase: 0.5 },
      { pos: [3.9, 1.75, -0.2], scale: 1.12, rot: [-0.25, 0.6, 0.25], mat: cobaltGloss, speed: [0.15, 0.12], phase: 4.8 },
      { pos: [-4.6, 2.2, -0.4], scale: 1.14, rot: [0.7, -0.35, 0.4], mat: whiteGloss, speed: [-0.14, 0.13], phase: 3.6 },
      { pos: [0.15, 0.1, -0.35], scale: 1.06, rot: [0.5, 0.2, -0.5], mat: whiteMatte, speed: [0.11, -0.15], phase: 1.1 },

      // Background depth fill
      { pos: [-2.6, 1.0, -1.6], scale: 1.05, rot: [0.4, 0.5, 0.1], mat: cobaltGloss, speed: [0.09, 0.11], phase: 2.2 },
      { pos: [2.4, 0.25, -1.4], scale: 1.1, rot: [-0.35, -0.2, 0.45], mat: periwinkleMatte, speed: [-0.1, 0.08], phase: 5.2 },
      { pos: [-0.2, 2.55, -1.2], scale: 1.08, rot: [0.15, 0.65, -0.2], mat: cobaltGloss, speed: [0.11, -0.09], phase: 0.7 },
      { pos: [4.95, -1.55, -0.9], scale: 1.12, rot: [0.45, -0.4, 0.3], mat: whiteMatte, speed: [-0.1, 0.12], phase: 4.3 },
    ];

    const jacks = placements.map((p) => {
      const mesh = createCrossJack(armGeo, hubGeo, boreCapGeo, p.mat, boreCapMat);
      mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
      mesh.scale.setScalar(p.scale);
      mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
      cluster.add(mesh);
      return { mesh, ...p };
    });

    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };

    const onPointerMove = (e: MouseEvent) => {
      const r = stage.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const onResize = () => {
      const r = stage.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced) {
        renderer.render(scene, camera);
      }
    };

    stage.addEventListener("mousemove", onPointerMove);
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const startMs = performance.now();

    if (prefersReduced) {
      renderer.render(scene, camera);
    } else {
      const animate = () => {
        const t = (performance.now() - startMs) * 0.001;
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.06;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.06;

        cluster.rotation.y = smoothPointer.x * 0.14 + Math.sin(t * 0.2) * 0.04;
        cluster.rotation.x =
          -smoothPointer.y * 0.1 + Math.cos(t * 0.18) * 0.03;

        jacks.forEach((j) => {
          j.mesh.rotation.x += j.speed[0] * 0.004;
          j.mesh.rotation.y += j.speed[1] * 0.004;
          j.mesh.position.y = j.pos[1] + Math.sin(t * 0.65 + j.phase) * 0.09;
        });

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(animate);
      };

      animate();
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      stage.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("resize", onResize);
      armGeo.dispose();
      hubGeo.dispose();
      boreCapGeo.dispose();
      whiteMatte.dispose();
      whiteGloss.dispose();
      cobaltGloss.dispose();
      periwinkleMatte.dispose();
      charcoalMatte.dispose();
      boreCapMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === stage) {
        stage.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="top"
      aria-label="Hero"
      className="relative z-10 grid min-h-[100svh] w-full grid-cols-12 content-start grid-rows-[auto_1fr] gap-x-[var(--grid-gap)] px-[var(--base-padding-x)] pb-[var(--base-padding-y)] pt-[var(--base-padding-y)]"
    >
      {/* Hero headline: grid-column 4 / span 6 desktop, 3 crisp masked lines */}
      <div className="col-span-12 pt-[60px] md:col-span-6 md:col-start-4 md:pt-0">
        <SplitTextReveal
          as="h1"
          revealed={revealed}
          staggerMs={80}
          className="m-0 text-left text-[clamp(22px,2.25vw,40px)] font-normal leading-[1.1] tracking-[-0.015em] text-black"
          lines={HOME_COPY.hero.lines.map((line, idx) => (
            <span key={idx} className="md:whitespace-nowrap">
              {line}
            </span>
          ))}
        />
      </div>

      {/* Rounded slate-grey #555A66 3D stage packed with hollow-bore tubular jacks */}
      <div
        id="home-hero-visual-container"
        ref={stageRef}
        data-hero-stage=""
        className="relative col-span-12 mt-[calc(var(--base-padding-y)*0.55)] min-h-[340px] w-full cursor-pointer overflow-hidden rounded-[var(--global-border-radius)] bg-[#555A66]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 38% 35%, rgba(255,255,255,0.12) 0%, rgba(26,47,251,0.12) 55%, rgba(28,30,38,0.28) 100%)",
          height: "calc(100svh - 245px)",
          maxHeight: "640px",
          transform: revealed
            ? "scale(1) translate3d(0, 0, 0)"
            : "scale(0.96) translate3d(0, 16px, 0)",
          opacity: revealed ? 1 : 0,
          transition:
            "transform 920ms cubic-bezier(0.16, 1, 0.3, 1) 180ms, opacity 640ms ease 180ms",
        }}
      />

      {/* Bottom scroll indicator bar docked to bottom of Hero viewport */}
      <div
        id="home-hero-scroll-container"
        className="absolute inset-x-0 bottom-0 flex h-[var(--base-padding-y)] items-center px-[var(--base-padding-x)]"
      >
        <ScrollIndicator
          label={HOME_COPY.hero.scrollCue}
          onClick={onScrollToReel}
        />
      </div>
    </section>
  );
}
