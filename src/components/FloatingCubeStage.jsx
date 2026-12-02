import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ANCHOR_IDS = [
  'hero-cube-anchor',
  'about-cube-anchor',
  'featured-cube-anchor',
  'projects-cube-anchor',
  'teams-cube-anchor',
];

// Rotation, tilt, and built-in 'Open' animation keyframes per stop (0..4)
const STOP_POSES = [
  { rotY: 0, rotX: 0.16, open: 0 }, // 0: Hero
  { rotY: Math.PI * 1.35, rotX: 0.38, open: 1 }, // 1: About NEEV (fully unfolded)
  { rotY: Math.PI * 2.55, rotX: 0.22, open: 0.55 }, // 2: Featured Innovations
  { rotY: Math.PI * 3.75, rotX: 0.34, open: 0.88 }, // 3: Explore All Projects
  { rotY: Math.PI * 4.9, rotX: 0.18, open: 0.15 }, // 4: Participating Teams
];

/**
 * Builds a high-contrast dark product-photography studio environment map using
 * directional softbox light panels so brushed/chamfered metal reflects razor-sharp highlights.
 */
function createDarkStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060608);

  const addPanel = (color, intensity, position, scale, lookAt = new THREE.Vector3(0, 0, 0)) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(position);
    mesh.scale.copy(scale);
    mesh.lookAt(lookAt);
    envScene.add(mesh);
  };

  // Overhead cool diffused softbox
  addPanel(0xf4f6ff, 4.2, new THREE.Vector3(0, 8, 2), new THREE.Vector3(9, 6, 1));
  // Front-right crisp silver specular strip
  addPanel(0xffffff, 5.5, new THREE.Vector3(7, 3, 5), new THREE.Vector3(2.2, 8, 1));
  // Left electric-orange rim softbox
  addPanel(0xff5500, 4.8, new THREE.Vector3(-7, 1.5, 2), new THREE.Vector3(2.6, 7, 1));
  // Back-right cool architectural rim
  addPanel(0x88b8ff, 3.2, new THREE.Vector3(5, -1, -7), new THREE.Vector3(4, 6, 1));
  // Subtle lime under-bounce strip
  addPanel(0xb8ff29, 1.8, new THREE.Vector3(-2, -7, 1), new THREE.Vector3(6, 2, 1));

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromScene(envScene, 0.035);

  envScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  pmrem.dispose();

  return envTarget;
}

/**
 * Borderless floating 3D Sci-Fi Cube stage powered by Three.js + GSAP ScrollTrigger.
 * Features custom dark-studio HDRI reflections, self-shadowing PBR materials,
 * and an inner energy-core light that intensifies as the cube unfolds.
 */
export default function FloatingCubeStage() {
  const canvasHostRef = useRef(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTarget = createDarkStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const fov = 38;
    const camZ = 6;
    const camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, camZ);

    // Physical 3-point + rim studio light rig with real self-shadowing
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x09090b, 0.35));

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.6);
    keyLight.position.set(4.5, 6.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    const d = 2.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const orangeRim = new THREE.PointLight(0xff5500, 14, 15, 1.7);
    orangeRim.position.set(-3.6, 1.8, 2.8);
    scene.add(orangeRim);

    const limeFill = new THREE.PointLight(0xb8ff29, 7, 13, 1.7);
    limeFill.position.set(3.2, -2.5, -1.6);
    scene.add(limeFill);

    const cubeGroup = new THREE.Group();
    const spinGroup = new THREE.Group();
    cubeGroup.add(spinGroup);
    scene.add(cubeGroup);

    // Inner core illumination that brightens the unfolded interior panels
    const coreLight = new THREE.PointLight(0x38bdf8, 0.5, 4.5, 1.5);
    spinGroup.add(coreLight);

    let mixer = null;
    let openAction = null;
    let openDuration = 0;
    let loadedRoot = null;
    let emissionMat = null;
    let disposed = false;

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const loader = new GLTFLoader();
    loader.load(
      '/models/sci-fi-cube.glb',
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const baseScale = 1.45 / maxDim;

        model.scale.setScalar(baseScale);
        model.position.sub(center.multiplyScalar(baseScale));

        // Enhance PBR micro-surface realism & shadows on loaded materials
        model.traverse((child) => {
          if (!child.isMesh) return;
          child.castShadow = true;
          child.receiveShadow = true;

          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => {
            if (!mat) return;
            [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap, mat.aoMap].forEach(
              (tex) => {
                if (tex) {
                  tex.anisotropy = maxAnisotropy;
                  tex.needsUpdate = true;
                }
              }
            );

            if (mat.name === 'Emission' || (mat.emissive && mat.emissive.getHex() > 0)) {
              mat.emissiveIntensity = 1.25;
              mat.toneMapped = false;
              emissionMat = mat;
            } else {
              mat.envMapIntensity = 1.85;
              if (mat.normalScale) mat.normalScale.set(1.25, 1.25);
              if (mat.aoMap) mat.aoMapIntensity = 1.35;
            }
            mat.needsUpdate = true;
          });
        });

        spinGroup.add(model);
        loadedRoot = model;

        if (gltf.animations && gltf.animations.length > 0) {
          const clip =
            gltf.animations.find((a) => a.name.toLowerCase() === 'open') ||
            gltf.animations[0];
          mixer = new THREE.AnimationMixer(model);
          openAction = mixer.clipAction(clip);
          openAction.play();
          openAction.paused = true;
          openDuration = clip.duration || 1;
        }
      },
      undefined,
      () => {
        // Silent fail if asset cannot be fetched
      }
    );

    const scrollState = {
      seg0: 0,
      seg1: 0,
      seg2: 0,
      seg3: 0,
      opacity: 1,
      exitScale: 1,
    };

    const ctx = gsap.context(() => {
      ANCHOR_IDS.slice(0, -1).forEach((startId, i) => {
        const endId = ANCHOR_IDS[i + 1];
        gsap.to(scrollState, {
          [`seg${i}`]: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: `#${startId}`,
            start: i === 0 ? 'center 55%' : 'center 48%',
            endTrigger: `#${endId}`,
            end: 'center 48%',
            scrub: 0.75,
            invalidateOnRefresh: true,
          },
        });
      });

      gsap.to(scrollState, {
        opacity: 0,
        exitScale: 0.7,
        ease: 'none',
        scrollTrigger: {
          trigger: '#teams-cube-anchor',
          start: 'bottom 30%',
          endTrigger: '#gallery',
          end: 'top 52%',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    });

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (disposed) return;
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize, { passive: true });

    let refreshTimer = 0;
    const mainEl = document.querySelector('main');
    const resizeObserver = mainEl
      ? new ResizeObserver(() => {
          clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => {
            if (!disposed) ScrollTrigger.refresh();
          }, 120);
        })
      : null;
    if (mainEl && resizeObserver) resizeObserver.observe(mainEl);

    const rectToWorld = (rect, visW, visH) => {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const ndcX = (cx / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ndcY = -(cy / Math.max(window.innerHeight, 1)) * 2 + 1;
      return {
        x: (ndcX * visW) / 2,
        y: (ndcY * visH) / 2,
        sizeRatio: Math.min(rect.width, rect.height) / Math.max(window.innerHeight, 1),
      };
    };

    let rafId = 0;
    let currentOpen = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const vw = window.innerWidth;
      const vh = Math.max(window.innerHeight, 1);
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * camZ;
      const visW = visH * (vw / vh);

      const totalProgress = THREE.MathUtils.clamp(
        scrollState.seg0 + scrollState.seg1 + scrollState.seg2 + scrollState.seg3,
        0,
        ANCHOR_IDS.length - 1
      );

      const segIndex = Math.min(Math.floor(totalProgress), ANCHOR_IDS.length - 2);
      const localT = totalProgress - segIndex;
      const eased = localT * localT * (3 - 2 * localT);

      const poseA = STOP_POSES[segIndex];
      const poseB = STOP_POSES[segIndex + 1];
      const targetOpen = THREE.MathUtils.lerp(poseA.open, poseB.open, eased);

      const fromEl = document.getElementById(ANCHOR_IDS[segIndex]);
      const toEl = document.getElementById(ANCHOR_IDS[segIndex + 1]);

      if (fromEl && toEl) {
        const fromPos = rectToWorld(fromEl.getBoundingClientRect(), visW, visH);
        const toPos = rectToWorld(toEl.getBoundingClientRect(), visW, visH);
        const arcZ = Math.sin(eased * Math.PI) * 0.55;

        cubeGroup.position.x = THREE.MathUtils.lerp(fromPos.x, toPos.x, eased);
        cubeGroup.position.y = THREE.MathUtils.lerp(fromPos.y, toPos.y, eased);
        cubeGroup.position.z = arcZ;

        const ratio = THREE.MathUtils.lerp(fromPos.sizeRatio, toPos.sizeRatio, eased);
        const targetScale =
          THREE.MathUtils.clamp(ratio * 2.0, 0.46, 0.9) * scrollState.exitScale;
        cubeGroup.scale.setScalar(targetScale);
      }

      const scrollRotY = THREE.MathUtils.lerp(poseA.rotY, poseB.rotY, eased);
      const scrollRotX = THREE.MathUtils.lerp(poseA.rotX, poseB.rotX, eased);

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      if (!reducedMotion) {
        spinGroup.rotation.y = elapsed * 0.24 + scrollRotY + pointer.x * 0.24;
        spinGroup.rotation.x = scrollRotX + pointer.y * 0.16 + Math.sin(elapsed * 0.7) * 0.04;
        spinGroup.position.y = Math.sin(elapsed * 1.25) * 0.05;
      } else {
        spinGroup.rotation.y = scrollRotY;
        spinGroup.rotation.x = scrollRotX;
      }

      // Update animation & internal core illumination based on how open the cube is
      currentOpen += (targetOpen - currentOpen) * 0.12;
      if (mixer && openAction && openDuration > 0) {
        openAction.time = THREE.MathUtils.clamp(currentOpen, 0, 0.995) * openDuration;
        mixer.update(0);
      }

      const pulse = reducedMotion ? 1 : 0.9 + Math.sin(elapsed * 3.0) * 0.1;
      coreLight.intensity = (0.4 + currentOpen * 9.5) * pulse;
      if (emissionMat) {
        emissionMat.emissiveIntensity = (1.1 + currentOpen * 1.6) * pulse;
      }

      const finalOpacity = THREE.MathUtils.clamp(scrollState.opacity, 0, 1);
      host.style.opacity = String(finalOpacity);
      host.style.visibility = finalOpacity <= 0.01 ? 'hidden' : 'visible';

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(refreshTimer);
      resizeObserver?.disconnect();
      ctx.revert();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      if (loadedRoot) {
        loadedRoot.traverse((child) => {
          if (child.isMesh) {
            child.geometry?.dispose();
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => m?.dispose());
          }
        });
      }

      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={canvasHostRef}
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}
