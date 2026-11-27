import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';

export interface NightValleyHandle {
  startHoverTransition: () => void;
  stopHoverTransition: () => void;
  toggleMute: () => boolean;
}

interface NightValleyCanvasProps {
  onLoaded: () => void;
  onIntroDone: () => void;
}

// Procedural soft flower & leaf sprite textures on offscreen canvas
function createFlowerTexture(isLeaf: boolean): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  if (!isLeaf) {
    // Soft glowing 5-petal night flower
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.48);
    glow.addColorStop(0, 'rgba(245, 239, 226, 0.95)');
    glow.addColorStop(0.35, 'rgba(225, 210, 185, 0.45)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      const grad = ctx.createRadialGradient(0, -18, 2, 0, -18, 22);
      grad.addColorStop(0, 'rgba(255, 250, 240, 0.95)');
      grad.addColorStop(0.6, 'rgba(218, 200, 175, 0.5)');
      grad.addColorStop(1, 'rgba(180, 160, 130, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -18, 11, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Soft botanical leaf silhouette with subtle bioluminescent edge
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.45);
    grad.addColorStop(0, 'rgba(145, 175, 140, 0.65)');
    grad.addColorStop(0.55, 'rgba(80, 115, 85, 0.35)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.22, size * 0.42, Math.PI * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function terrainHeight(x: number, z: number): number {
  const valley = Math.pow(Math.abs(x) * 0.045, 1.55) * 4.2;
  const hills =
    Math.sin(x * 0.08 + z * 0.04) * 1.8 +
    Math.cos(z * 0.06 - x * 0.05) * 1.4 +
    Math.sin(x * 0.18 + z * 0.14) * 0.55;
  return valley + hills - 4.5;
}

const NightValleyCanvas = forwardRef<NightValleyHandle, NightValleyCanvasProps>(
  ({ onLoaded, onIntroDone }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const hoverRef = useRef(0);
    const hoverTargetRef = useRef(0);

    // Web Audio ambient drone state
    const audioRef = useRef<{
      ctx: AudioContext | null;
      masterGain: GainNode | null;
      filter: BiquadFilterNode | null;
      muted: boolean;
      initialized: boolean;
    }>({
      ctx: null,
      masterGain: null,
      filter: null,
      muted: true,
      initialized: false,
    });

    const initAudio = () => {
      if (audioRef.current.initialized) return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Warm night ambient chord (A2, E3, B3, C#4)
      const freqs = [110, 164.81, 246.94, 277.18];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        oscGain.gain.value = 0.035 / (idx + 1);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
      });

      audioRef.current = { ctx, masterGain, filter, muted: true, initialized: true };
    };

    useImperativeHandle(ref, () => ({
      startHoverTransition: () => {
        hoverTargetRef.current = 1;
        const a = audioRef.current;
        if (a.ctx && a.filter) {
          a.filter.frequency.setTargetAtTime(260, a.ctx.currentTime, 0.25);
        }
      },
      stopHoverTransition: () => {
        hoverTargetRef.current = 0;
        const a = audioRef.current;
        if (a.ctx && a.filter) {
          a.filter.frequency.setTargetAtTime(1800, a.ctx.currentTime, 0.35);
        }
      },
      toggleMute: () => {
        initAudio();
        const a = audioRef.current;
        if (!a.ctx || !a.masterGain) return true;
        if (a.ctx.state === 'suspended') {
          a.ctx.resume();
        }
        a.muted = !a.muted;
        a.masterGain.gain.setTargetAtTime(a.muted ? 0 : 0.45, a.ctx.currentTime, 0.35);
        return a.muted;
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.FogExp2(0x030404, 0.0175);

      const camera = new THREE.PerspectiveCamera(
        52,
        window.innerWidth / window.innerHeight,
        0.1,
        260
      );

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      // Camera spline path through the night valley
      const pathPoints: THREE.Vector3[] = [];
      const loopLength = 240;
      const segments = 24;
      for (let i = 0; i < segments; i++) {
        const t = (i / segments) * Math.PI * 2;
        const x = Math.sin(t) * 14 + Math.sin(t * 2) * 5;
        const z = -((i / segments) * loopLength);
        const y = terrainHeight(x, z) + 3.8 + Math.sin(t * 3) * 0.9;
        pathPoints.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(pathPoints, true);

      // Build glowing flowers & leaves particle system
      const flowerCount = 5200;
      const leafCount = 3200;
      const dustCount = 700;

      const flowerTex = createFlowerTexture(false);
      const leafTex = createFlowerTexture(true);

      const buildField = (
        count: number,
        texture: THREE.CanvasTexture,
        isLeaf: boolean
      ) => {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const seeds = new Float32Array(count);

        const palette = isLeaf
          ? [new THREE.Color('#5a7a5c'), new THREE.Color('#7c9c78'), new THREE.Color('#3b5240')]
          : [
              new THREE.Color('#f5efe2'),
              new THREE.Color('#e8d9be'),
              new THREE.Color('#d8b98a'),
              new THREE.Color('#b8c7b4'),
            ];

        for (let i = 0; i < count; i++) {
          const z = -Math.random() * loopLength;
          const t = (-z / loopLength) % 1;
          const pathPos = curve.getPointAt(t);
          const spreadX = (Math.random() - 0.5) * 76;
          const x = pathPos.x + spreadX;
          const y = terrainHeight(x, z) + (isLeaf ? 0.15 : 0.45 + Math.random() * 0.9);

          positions[i * 3] = x;
          positions[i * 3 + 1] = y;
          positions[i * 3 + 2] = z;

          const col = palette[Math.floor(Math.random() * palette.length)];
          colors[i * 3] = col.r;
          colors[i * 3 + 1] = col.g;
          colors[i * 3 + 2] = col.b;

          sizes[i] = isLeaf ? 1.8 + Math.random() * 2.2 : 1.1 + Math.random() * 2.4;
          seeds[i] = Math.random() * Math.PI * 2;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
            uTexture: { value: texture },
            uMouse: { value: new THREE.Vector2(99, 99) },
            uHover: { value: 0 },
            uIsLeaf: { value: isLeaf ? 1.0 : 0.0 },
            uFogColor: { value: new THREE.Color(0x030404) },
            uFogDensity: { value: 0.0175 },
          },
          vertexShader: `
            attribute float aSize;
            attribute float aSeed;
            varying vec3 vColor;
            varying float vAlpha;
            varying float vGlow;
            varying float vFogDepth;
            uniform float uTime;
            uniform float uPixelRatio;
            uniform vec2 uMouse;
            uniform float uHover;
            uniform float uIsLeaf;

            void main() {
              vColor = color;
              vec3 pos = position;

              // Gentle organic sway
              pos.x += sin(uTime * 0.7 + aSeed) * 0.18;
              pos.y += cos(uTime * 0.9 + aSeed * 1.3) * 0.12;

              // Hover dispersion outward into floating glowing particles
              if (uHover > 0.001) {
                vec3 disperse = vec3(
                  sin(aSeed * 12.3) * 14.0,
                  (cos(aSeed * 7.7) * 0.5 + 0.65) * 12.0,
                  cos(aSeed * 9.1) * 10.0
                );
                pos += disperse * uHover;
              }

              vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
              vec4 clipPos = projectionMatrix * mvPosition;
              vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);

              // Screen-space mouse repulsion + cursor proximity glow
              vec2 diff = ndc - uMouse;
              float dist = length(diff);
              float pushRadius = 0.34;
              float push = smoothstep(pushRadius, 0.0, dist);
              if (dist > 0.0001 && push > 0.0) {
                vec2 dir = normalize(diff);
                mvPosition.xy += dir * push * 2.1;
              }

              vGlow = push * 0.9 + uHover * 0.35;

              float depth = -mvPosition.z;
              vFogDepth = depth;

              // Flowers bloom as they approach; leaves grow further back
              float bloomScale = uIsLeaf > 0.5
                ? smoothstep(5.0, 26.0, depth)
                : smoothstep(75.0, 12.0, depth) * 1.15 + 0.25;

              float pointSize = aSize * bloomScale * (1.0 + push * 0.45) * uPixelRatio * (115.0 / max(depth, 1.0));
              gl_PointSize = clamp(pointSize, 0.0, 96.0);
              vAlpha = smoothstep(2.0, 7.0, depth) * smoothstep(130.0, 35.0, depth);

              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            uniform sampler2D uTexture;
            uniform vec3 uFogColor;
            uniform float uFogDensity;
            varying vec3 vColor;
            varying float vAlpha;
            varying float vGlow;
            varying float vFogDepth;

            void main() {
              vec4 tex = texture2D(uTexture, gl_PointCoord);
              if (tex.a < 0.03) discard;

              vec3 col = vColor * (1.0 + vGlow * 1.4);
              float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
              col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

              gl_FragColor = vec4(col, tex.a * vAlpha);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          vertexColors: true,
        });

        const points = new THREE.Points(geo, mat);
        points.frustumCulled = false;
        return { points, mat };
      };

      const flowers = buildField(flowerCount, flowerTex, false);
      const leaves = buildField(leafCount, leafTex, true);
      scene.add(leaves.points);
      scene.add(flowers.points);

      // Subtle floating dust particles
      const dustGeo = new THREE.BufferGeometry();
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 60;
        dustPos[i * 3 + 1] = Math.random() * 16 - 2;
        dustPos[i * 3 + 2] = -Math.random() * loopLength;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xf5efe2,
        size: 0.14,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dust = new THREE.Points(dustGeo, dustMat);
      dust.frustumCulled = false;
      scene.add(dust);

      // Virtual scroller state
      let scrollProgress = 0.05;
      let scrollVelocity = 0;
      const mouseNdc = new THREE.Vector2(99, 99);
      const smoothMouse = new THREE.Vector2(0, 0);
      let touchY = 0;

      const onWheel = (e: WheelEvent) => {
        scrollVelocity += e.deltaY * 0.000018;
      };
      const onTouchStart = (e: TouchEvent) => {
        if (e.touches[0]) touchY = e.touches[0].clientY;
      };
      const onTouchMove = (e: TouchEvent) => {
        if (!e.touches[0]) return;
        const dy = touchY - e.touches[0].clientY;
        touchY = e.touches[0].clientY;
        scrollVelocity += dy * 0.00036; // 20x touch multiplier
      };
      const onPointerMove = (e: PointerEvent) => {
        mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      };
      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        const pr = Math.min(window.devicePixelRatio, 2);
        renderer.setPixelRatio(pr);
        flowers.mat.uniforms.uPixelRatio.value = pr;
        leaves.mat.uniforms.uPixelRatio.value = pr;
      };

      window.addEventListener('wheel', onWheel, { passive: true });
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('resize', onResize);

      // Notify loaded immediately & intro done after short camera settle
      onLoaded();
      let introTimer = window.setTimeout(() => {
        onIntroDone();
      }, 650);

      let rafId = 0;
      const clock = new THREE.Clock();

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        // Smooth hover transition
        hoverRef.current += (hoverTargetRef.current - hoverRef.current) * 0.06;
        const flightScale = 1 - hoverRef.current;

        // Idle drift + scroll velocity
        const idleDrift = 0.0038 * dt * flightScale;
        scrollProgress = (scrollProgress + idleDrift + scrollVelocity * flightScale + 1) % 1;
        scrollVelocity *= 0.92;

        const lookAhead = (scrollProgress + 0.015) % 1;
        const camPos = curve.getPointAt(scrollProgress);
        const targetPos = curve.getPointAt(lookAhead);

        // Subtle camera tilt toward mouse
        if (mouseNdc.x < 10) {
          smoothMouse.x += (mouseNdc.x - smoothMouse.x) * 0.05;
          smoothMouse.y += (mouseNdc.y - smoothMouse.y) * 0.05;
        }

        camera.position.copy(camPos);
        camera.lookAt(
          targetPos.x + smoothMouse.x * 2.2,
          targetPos.y + smoothMouse.y * 1.4,
          targetPos.z
        );

        flowers.mat.uniforms.uTime.value = elapsed;
        leaves.mat.uniforms.uTime.value = elapsed;
        flowers.mat.uniforms.uMouse.value.copy(mouseNdc);
        leaves.mat.uniforms.uMouse.value.copy(mouseNdc);
        flowers.mat.uniforms.uHover.value = hoverRef.current;
        leaves.mat.uniforms.uHover.value = hoverRef.current;

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(introTimer);
        window.removeEventListener('wheel', onWheel);
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        renderer.dispose();
        flowerTex.dispose();
        leafTex.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, [onLoaded, onIntroDone]);

    return (
      <div id="valley" aria-hidden="true">
        <div ref={containerRef} className="js-canvas-container" />
      </div>
    );
  }
);

NightValleyCanvas.displayName = 'NightValleyCanvas';
export default NightValleyCanvas;
