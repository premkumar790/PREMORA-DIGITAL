import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface HeroScene3DProps {
  theme: 'light' | 'dark';
  backdropImageUrl?: string;
}

export function HeroScene3D({ theme, backdropImageUrl }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const themeRef = useRef(theme);
  const [webglFailed, setWebglFailed] = useState(false);

  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL cleanly without touching userAgent
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeRef.current === 'dark' ? 0x04060c : 0xf8fafc, 0.055);

    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 8.2);

    // Studio environment reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // 3-point balanced studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7c3aed, 2.4);
    rimLight.position.set(-6, -3, -4);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x06b6d4, 3.2, 18);
    accentPoint.position.set(3.2, -1.5, 4);
    scene.add(accentPoint);

    // Composite multi-part 3D architectural sculpture group
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(1.6, 0, 0);
    scene.add(sculptureGroup);

    // Part 1: Core faceted metallic icosahedron
    const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.25,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    // Part 2: Outer glowing wireframe lattice
    const cageGeo = new THREE.IcosahedronGeometry(1.42, 1);
    const cageMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.95,
      wireframe: true,
      roughness: 0.45,
      metalness: 0.3,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    sculptureGroup.add(cageMesh);

    // Part 3: Primary orbital brushed-titanium ring
    const ring1Geo = new THREE.TorusGeometry(2.15, 0.045, 20, 96);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      metalness: 0.92,
      roughness: 0.16,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    sculptureGroup.add(ring1Mesh);

    // Part 4: Secondary neon-violet orbital ring
    const ring2Geo = new THREE.TorusGeometry(2.65, 0.03, 16, 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      metalness: 0.65,
      roughness: 0.35,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.75,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.set(-Math.PI / 4, Math.PI / 5, Math.PI / 8);
    sculptureGroup.add(ring2Mesh);

    // Part 5: Tertiary cyan equatorial ring
    const ring3Geo = new THREE.TorusGeometry(1.78, 0.024, 16, 80);
    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      metalness: 0.78,
      roughness: 0.25,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.65,
    });
    const ring3Mesh = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3Mesh.rotation.set(Math.PI / 2.2, -Math.PI / 5, 0);
    sculptureGroup.add(ring3Mesh);

    // Part 6: Instanced satellite micro-cubes around orbit
    const nodeCount = 32;
    const nodeGeo = new THREE.OctahedronGeometry(0.065, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.6,
    });
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < nodeCount; i++) {
      const theta = (i / nodeCount) * Math.PI * 2;
      const radius = 2.4 + (i % 3) * 0.35;
      dummy.position.set(
        Math.cos(theta) * radius,
        Math.sin(theta * 2) * 0.85,
        Math.sin(theta) * radius
      );
      const scale = 0.8 + (i % 4) * 0.2;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, dummy.matrix);
    }
    nodeInstances.computeBoundingSphere();
    sculptureGroup.add(nodeInstances);

    // Procedural radial particle sprite texture (sRGB)
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(96,165,250,0.85)');
      grad.addColorStop(1, 'rgba(96,165,250,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const particleTex = new THREE.CanvasTexture(spriteCanvas);
    particleTex.colorSpace = THREE.SRGBColorSpace;

    const particleCount = 220;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTex,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTargetRef.current.x = nx;
      pointerTargetRef.current.y = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // Center sculpture cleanly on narrow mobile viewports
      sculptureGroup.position.x = w < 900 ? 0 : 1.75;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    let frameId = 0;
    let disposed = false;
    const timer = new THREE.Timer();
    timer.connect(document);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const renderFrame = () => {
      if (disposed) return;
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      if (!prefersReducedMotion) {
        coreMesh.rotation.y += delta * 0.25;
        coreMesh.rotation.x += delta * 0.12;
        cageMesh.rotation.y -= delta * 0.18;
        ring1Mesh.rotation.z += delta * 0.22;
        ring2Mesh.rotation.x += delta * 0.16;
        ring3Mesh.rotation.y -= delta * 0.28;
        nodeInstances.rotation.y += delta * 0.14;
        particles.rotation.y = elapsed * 0.025;

        const targetRotX = pointerTargetRef.current.y * 0.22;
        const targetRotY = pointerTargetRef.current.x * 0.3;
        sculptureGroup.rotation.x = THREE.MathUtils.damp(sculptureGroup.rotation.x, targetRotX, 4.5, delta);
        sculptureGroup.rotation.y = THREE.MathUtils.damp(sculptureGroup.rotation.y, targetRotY, 4.5, delta);
      }

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(themeRef.current === 'dark' ? 0x04060c : 0xf1f5f9);
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      timer.dispose();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTex.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="absolute inset-0 overflow-hidden bg-[#04060C]" aria-hidden="true">
        {backdropImageUrl && (
          <img
            src={backdropImageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-[#04060C]/90 via-[#0A0F1F]/70 to-[#1E1B4B]/60" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {backdropImageUrl && (
        <img
          src={backdropImageUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-15 dark:opacity-20 mix-blend-luminosity"
        />
      )}
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}
