"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import type { GoalTunnelCanvasProps } from "@/types/home";

function createAstronautGroup(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): THREE.Group {
  const astronaut = new THREE.Group();

  const suitWhite = new THREE.MeshStandardMaterial({
    color: 0xf4f6ff,
    roughness: 0.34,
    metalness: 0.12,
  });
  const suitTrim = new THREE.MeshStandardMaterial({
    color: 0xd0d6ec,
    roughness: 0.45,
    metalness: 0.25,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1026,
    roughness: 0.08,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    emissive: 0x102868,
    emissiveIntensity: 0.45,
  });
  const accentBlue = new THREE.MeshBasicMaterial({ color: 0x36c2ff });

  materials.push(suitWhite, suitTrim, visorMat, accentBlue);

  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Helmet + reflective visor
  const helmet = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.42, 28, 24)),
    suitWhite
  );
  helmet.position.set(0, 0.92, 0);
  astronaut.add(helmet);

  const visor = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.35, 24, 20, 0, Math.PI * 1.15, 0.4, 1.8)),
    visorMat
  );
  visor.rotation.y = -Math.PI * 0.08;
  visor.position.set(0, 0.92, 0.11);
  astronaut.add(visor);

  const collar = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.28, 0.055, 12, 24)),
    suitTrim
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.56, 0);
  astronaut.add(collar);

  // Sculpted torso + life-support backpack
  const torso = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.34, 0.52, 12, 24)),
    suitWhite
  );
  torso.scale.set(1.08, 1, 0.82);
  torso.position.set(0, 0.12, 0);
  astronaut.add(torso);

  const backpack = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.66, 0.28)),
    suitTrim
  );
  backpack.position.set(0, 0.18, -0.32);
  astronaut.add(backpack);

  const chestPanel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.18, 0.06)),
    suitTrim
  );
  chestPanel.position.set(0, 0.22, 0.28);
  astronaut.add(chestPanel);

  const chestIndicator = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.1, 0.03, 0.02)),
    accentBlue
  );
  chestIndicator.position.set(0, 0.24, 0.315);
  astronaut.add(chestIndicator);

  // Articulated arms (floating pose)
  const armGeo = track(new THREE.CapsuleGeometry(0.115, 0.44, 8, 16));
  const gloveGeo = track(new THREE.SphereGeometry(0.125, 14, 14));

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 0.34, 0.04);
  leftArm.rotation.set(-0.45, 0.18, 0.58);
  const leftLimb = new THREE.Mesh(armGeo, suitWhite);
  leftLimb.position.y = -0.22;
  const leftGlove = new THREE.Mesh(gloveGeo, suitTrim);
  leftGlove.position.y = -0.5;
  leftArm.add(leftLimb, leftGlove);
  astronaut.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 0.34, 0.04);
  rightArm.rotation.set(-0.65, -0.24, -0.72);
  const rightLimb = new THREE.Mesh(armGeo, suitWhite);
  rightLimb.position.y = -0.22;
  const rightGlove = new THREE.Mesh(gloveGeo, suitTrim);
  rightGlove.position.y = -0.5;
  rightArm.add(rightLimb, rightGlove);
  astronaut.add(rightArm);

  // Articulated legs + boots (weightless kick)
  const legGeo = track(new THREE.CapsuleGeometry(0.135, 0.52, 8, 16));
  const bootGeo = track(new THREE.BoxGeometry(0.24, 0.18, 0.34));

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, -0.38, 0);
  leftLeg.rotation.set(0.32, 0.08, 0.14);
  const leftLegMesh = new THREE.Mesh(legGeo, suitWhite);
  leftLegMesh.position.y = -0.3;
  const leftBoot = new THREE.Mesh(bootGeo, suitTrim);
  leftBoot.position.set(0, -0.66, 0.06);
  leftLeg.add(leftLegMesh, leftBoot);
  astronaut.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, -0.38, 0);
  rightLeg.rotation.set(-0.18, -0.06, -0.16);
  const rightLegMesh = new THREE.Mesh(legGeo, suitWhite);
  rightLegMesh.position.y = -0.3;
  const rightBoot = new THREE.Mesh(bootGeo, suitTrim);
  rightBoot.position.set(0, -0.66, 0.06);
  rightLeg.add(rightLegMesh, rightBoot);
  astronaut.add(rightLeg);

  return astronaut;
}

export function GoalTunnelCanvas({
  progressRef,
  className = "",
}: GoalTunnelCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFallback(true));
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.022);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 140);
    camera.position.set(0, 0, 5.2);

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0x88ccff, 0x120624, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x36c2ff, 8, 28, 1.5);
    cyanRim.position.set(-3.5, 2.2, 2.0);
    scene.add(cyanRim);

    const magentaRim = new THREE.PointLight(0xff2a9d, 6, 30, 1.5);
    magentaRim.position.set(3.5, -2.2, -4.0);
    scene.add(magentaRim);

    // -------------------------------------------------------------------------
    // Stage 1 (0.00 - 0.28): Space Portal Halo + Starfield + 3D Astronaut
    // -------------------------------------------------------------------------
    const astronaut = createAstronautGroup(geometries, materials);
    astronaut.position.set(0, -0.15, 1.1);
    astronaut.scale.setScalar(0.92);
    scene.add(astronaut);

    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, -9.5);
    scene.add(portalGroup);

    const haloOuterMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x1a2ffb,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloCyanMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x36c2ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    const haloMagentaMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff2a9d,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
      })
    );

    const haloOuter = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.4, 0.22, 16, 72)),
      haloOuterMat
    );
    const haloInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.85, 0.1, 16, 72)),
      haloCyanMat
    );
    const haloChroma = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.75, 0.08, 12, 72)),
      haloMagentaMat
    );
    portalGroup.add(haloOuter, haloInner, haloChroma);

    // Starfield particles
    const starCount = 460;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 3.2 + ((i * 73) % 100) * 0.14;
      const angle = (i * 2.39996) % (Math.PI * 2);
      starPositions[i * 3] = Math.cos(angle) * r;
      starPositions[i * 3 + 1] = Math.sin(angle) * r;
      starPositions[i * 3 + 2] = -((i * 19) % 60);
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    const starMat = trackMat(
      new THREE.PointsMaterial({
        color: 0xdbeafe,
        size: 0.085,
        transparent: true,
        opacity: 0.85,
      })
    );
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // -------------------------------------------------------------------------
    // Stage 2 (0.28 - 0.56): Greeble Rectangular Metallic Lattice Corridor
    // -------------------------------------------------------------------------
    const greebleGroup = new THREE.Group();
    scene.add(greebleGroup);

    const metalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b4252,
        metalness: 0.82,
        roughness: 0.28,
        transparent: true,
        opacity: 0,
      })
    );
    const metalAccentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8ea4c8,
        metalness: 0.88,
        roughness: 0.2,
        emissive: 0x0b2545,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0,
      })
    );

    const barHorizGeo = trackGeo(new THREE.BoxGeometry(6.8, 0.16, 0.22));
    const barVertGeo = trackGeo(new THREE.BoxGeometry(0.16, 4.6, 0.22));
    const strutGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.24, 2.2));

    const greebleFrames: THREE.Group[] = [];
    const greebleCount = 16;
    const greebleSpan = 48;

    for (let i = 0; i < greebleCount; i++) {
      const frame = new THREE.Group();
      const top = new THREE.Mesh(barHorizGeo, metalMat);
      top.position.y = 2.25;
      const bottom = new THREE.Mesh(barHorizGeo, metalMat);
      bottom.position.y = -2.25;
      const left = new THREE.Mesh(barVertGeo, metalMat);
      left.position.x = -3.35;
      const right = new THREE.Mesh(barVertGeo, metalMat);
      right.position.x = 3.35;

      // Corner greeble brackets
      const c1 = new THREE.Mesh(strutGeo, metalAccentMat);
      c1.position.set(-2.95, 1.9, 0);
      const c2 = new THREE.Mesh(strutGeo, metalAccentMat);
      c2.position.set(2.95, -1.9, 0);
      const c3 = new THREE.Mesh(strutGeo, metalAccentMat);
      c3.position.set(2.95, 1.9, 0);
      const c4 = new THREE.Mesh(strutGeo, metalAccentMat);
      c4.position.set(-2.95, -1.9, 0);

      frame.add(top, bottom, left, right, c1, c2, c3, c4);
      frame.userData.baseZ = -i * (greebleSpan / greebleCount);
      frame.position.z = frame.userData.baseZ;
      greebleGroup.add(frame);
      greebleFrames.push(frame);
    }

    // -------------------------------------------------------------------------
    // Stage 3 (0.56 - 0.82): Neon Hyper-Tunnel (Magenta #FF2A9D + Cyan #36C2FF)
    // -------------------------------------------------------------------------
    const neonGroup = new THREE.Group();
    scene.add(neonGroup);

    const magentaMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff2a9d,
        wireframe: true,
        transparent: true,
        opacity: 0,
      })
    );
    const cyanMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x36c2ff,
        wireframe: true,
        transparent: true,
        opacity: 0,
      })
    );
    const neonGlowRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x36c2ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );

    const polyGeo = trackGeo(new THREE.TorusGeometry(3.8, 0.24, 4, 8));
    const innerPolyGeo = trackGeo(new THREE.TorusGeometry(2.95, 0.06, 6, 8));

    const neonRings: THREE.Group[] = [];
    const neonCount = 20;
    const neonSpan = 56;

    for (let i = 0; i < neonCount; i++) {
      const ringWrap = new THREE.Group();
      const outer = new THREE.Mesh(
        polyGeo,
        i % 2 === 0 ? magentaMat : cyanMat
      );
      const inner = new THREE.Mesh(innerPolyGeo, neonGlowRingMat);
      ringWrap.add(outer, inner);
      ringWrap.userData.baseZ = -i * (neonSpan / neonCount);
      ringWrap.userData.rotOffset = i * 0.24;
      ringWrap.position.z = ringWrap.userData.baseZ;
      neonGroup.add(ringWrap);
      neonRings.push(ringWrap);
    }

    // -------------------------------------------------------------------------
    // Stage 4 (0.82 - 1.00): Shattered Glass Electric-Blue Portal -> #000000
    // -------------------------------------------------------------------------
    const shardGroup = new THREE.Group();
    scene.add(shardGroup);

    const bluePortalRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x1a2ffb,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    const bluePortalCoreMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x36c2ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );

    const vaultedArch = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.6, 0.36, 16, 48)),
      bluePortalRingMat
    );
    vaultedArch.position.z = -5.5;
    const vaultedInner = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.15, 0.12, 12, 48)),
      bluePortalCoreMat
    );
    vaultedInner.position.z = -5.2;
    shardGroup.add(vaultedArch, vaultedInner);

    const shardGeo = trackGeo(new THREE.OctahedronGeometry(0.45, 0));
    const shardBlueMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x36c2ff,
        emissive: 0x1a2ffb,
        emissiveIntensity: 0.85,
        roughness: 0.08,
        metalness: 0.25,
        transparent: true,
        opacity: 0,
      })
    );
    const shardVioletMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe,
        emissive: 0x6d28d9,
        emissiveIntensity: 0.7,
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0,
      })
    );

    interface ShardItem {
      mesh: THREE.Mesh;
      angle: number;
      baseRadius: number;
      zOffset: number;
      spin: [number, number, number];
    }

    const shards: ShardItem[] = [];
    for (let i = 0; i < 42; i++) {
      const mesh = new THREE.Mesh(
        shardGeo,
        i % 3 === 0 ? shardVioletMat : shardBlueMat
      );
      mesh.scale.set(
        0.45 + (i % 4) * 0.22,
        1.1 + (i % 3) * 0.45,
        0.16 + (i % 2) * 0.1
      );
      const angle = (i / 42) * Math.PI * 2 + (i % 5) * 0.15;
      const baseRadius = 0.8 + (i % 6) * 0.42;
      const zOffset = -6.5 + (i % 7) * 0.7;
      shardGroup.add(mesh);
      shards.push({
        mesh,
        angle,
        baseRadius,
        zOffset,
        spin: [
          0.6 + (i % 4) * 0.35,
          0.8 + (i % 3) * 0.4,
          0.5 + (i % 5) * 0.25,
        ],
      });
    }

    const onResize = () => {
      const r = container.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    const startMs = performance.now();

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const bell = (v: number, start: number, end: number) => {
      if (v <= start || v >= end) return 0;
      const t = (v - start) / (end - start);
      return Math.sin(t * Math.PI);
    };

    const animate = () => {
      const elapsed = prefersReduced ? 0 : (performance.now() - startMs) * 0.001;
      const p = clamp01(progressRef.current ?? 0);

      // Smoothly drive tunnel travel & stage visibility
      // Stage 1 (0.00-0.28): Space Portal + Astronaut front-center
      const spaceOpacity = clamp01(1 - (p - 0.18) / 0.18);
      haloOuterMat.opacity = spaceOpacity * 0.72;
      haloCyanMat.opacity = spaceOpacity * 0.85;
      haloMagentaMat.opacity = spaceOpacity * 0.45;

      portalGroup.scale.setScalar(1 + p * 2.8);
      portalGroup.rotation.z = elapsed * 0.14 + p * 1.4;

      // Astronaut gently floats and tumbles forward into the tunnel before clearing
      const astroFade = clamp01(1 - (p - 0.76) / 0.18);
      astronaut.visible = astroFade > 0.02;
      astronaut.position.y = -0.15 + Math.sin(elapsed * 1.1) * 0.12 - p * 0.25;
      astronaut.position.x = Math.sin(elapsed * 0.65) * 0.14;
      astronaut.position.z = 1.1 - p * 1.6;
      astronaut.rotation.y = Math.sin(elapsed * 0.5) * 0.28 + p * 1.8;
      astronaut.rotation.x = Math.cos(elapsed * 0.45) * 0.14 + p * 0.65;
      astronaut.rotation.z = Math.sin(elapsed * 0.4) * 0.12 - p * 0.35;
      astronaut.scale.setScalar(0.92 * Math.max(0.01, astroFade));

      // Starfield streams forward with progress
      stars.rotation.z = elapsed * 0.03 + p * 0.5;
      const starPositionsAttr = starGeo.getAttribute(
        "position"
      ) as THREE.BufferAttribute;
      for (let i = 0; i < starCount; i++) {
        const baseZ = -((i * 19) % 60);
        const travel = (p * 42 + elapsed * 1.6) % 60;
        let z = baseZ + travel;
        if (z > 6) z -= 60;
        starPositionsAttr.setZ(i, z);
      }
      starPositionsAttr.needsUpdate = true;
      starMat.opacity = clamp01(1 - (p - 0.88) / 0.12) * 0.85;

      // Stage 2 (0.28-0.56): Greeble Corridor
      const greebleAlpha = bell(p, 0.2, 0.66);
      greebleGroup.visible = greebleAlpha > 0.01;
      metalMat.opacity = greebleAlpha * 0.92;
      metalAccentMat.opacity = greebleAlpha * 0.95;

      if (greebleGroup.visible) {
        const travel = p * 85 + elapsed * 0.6;
        for (const frame of greebleFrames) {
          let z = ((frame.userData.baseZ as number) + travel) % greebleSpan;
          if (z > 5) z -= greebleSpan;
          frame.position.z = z;
          frame.rotation.z = Math.sin(p * 4 + z * 0.06) * 0.12;
        }
      }

      // Stage 3 (0.56-0.82): Neon Hyper-Tunnel (#FF2A9D + #36C2FF)
      const neonAlpha = bell(p, 0.48, 0.9);
      neonGroup.visible = neonAlpha > 0.01;
      magentaMat.opacity = neonAlpha * 0.9;
      cyanMat.opacity = neonAlpha * 0.9;
      neonGlowRingMat.opacity = neonAlpha * 0.48;

      if (neonGroup.visible) {
        const travel = p * 110 + elapsed * 1.2;
        for (const ring of neonRings) {
          let z = ((ring.userData.baseZ as number) + travel) % neonSpan;
          if (z > 5) z -= neonSpan;
          ring.position.z = z;
          ring.rotation.z =
            (ring.userData.rotOffset as number) + p * 5.2 + elapsed * 0.45;
        }
      }

      // Stage 4 (0.82-1.00): Shattered Glass Electric-Blue Portal -> Pure #000000
      const portalAlpha = bell(p, 0.72, 1.0);
      const endFadeOut = clamp01(1 - (p - 0.92) / 0.08);
      shardGroup.visible = portalAlpha > 0.01;
      bluePortalRingMat.opacity = portalAlpha * 0.92 * endFadeOut;
      bluePortalCoreMat.opacity = portalAlpha * 0.85 * endFadeOut;
      shardBlueMat.opacity = portalAlpha * 0.9 * endFadeOut;
      shardVioletMat.opacity = portalAlpha * 0.85 * endFadeOut;

      if (shardGroup.visible) {
        const burst = clamp01((p - 0.78) / 0.22);
        vaultedArch.scale.setScalar(0.85 + burst * 1.65);
        vaultedInner.scale.setScalar(0.85 + burst * 1.85);
        vaultedArch.rotation.z = p * 2.2;

        for (const s of shards) {
          const rad = s.baseRadius + burst * 6.8;
          s.mesh.position.set(
            Math.cos(s.angle + burst * 0.4) * rad,
            Math.sin(s.angle + burst * 0.4) * rad,
            s.zOffset + burst * 12.5
          );
          s.mesh.rotation.set(
            s.spin[0] * (p * 6 + elapsed * 0.5),
            s.spin[1] * (p * 6 + elapsed * 0.4),
            s.spin[2] * (p * 6)
          );
        }
      }

      // Subtle dynamic lighting shift per stage
      cyanRim.intensity = 5 + neonAlpha * 8 + portalAlpha * 10;
      magentaRim.intensity = 2 + neonAlpha * 12;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );

      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={mountRef}
      className={`relative h-full w-full overflow-hidden bg-black ${className}`.trim()}
    >
      {webglFallback ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-black"
        >
          <Image
            src="/images/tunnel/earth_landscape.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(54,194,255,0.42) 0%, rgba(26,47,251,0.28) 32%, rgba(0,0,0,0.92) 72%)",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
