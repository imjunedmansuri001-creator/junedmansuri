import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  RefreshCw,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react';
import {
  FINISH_OPTIONS,
  formatINR,
  getFinishById,
  getProductByModel3D,
  type CameraPreset,
  type Model3DId,
  type Product,
} from '../data/products';
import { createStudioTextures, type StudioTextures } from '../three/proceduralTextures';
import { createProductModel, type ProductModelHandle } from '../three/models';

interface Studio3DStageProps {
  activeModel: Model3DId;
  activeFinishId: string;
  onModelChange: (model: Model3DId) => void;
  onFinishChange: (finishId: string) => void;
  onAddToBag: (product: Product, finishId: string) => void;
  onInspectProduct: (product: Product) => void;
}

const MODEL_TABS: Array<{ id: Model3DId; label: string }> = [
  { id: 'headphones', label: 'Headphones' },
  { id: 'earbuds', label: 'Earbuds' },
  { id: 'speaker', label: 'Speaker' },
];

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'hero', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
];

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function getPresetCamera(
  modelId: Model3DId,
  preset: CameraPreset,
  defaultPos: [number, number, number],
  defaultTarget: [number, number, number]
): { pos: [number, number, number]; target: [number, number, number] } {
  const dist = modelId === 'earbuds' ? 4.2 : modelId === 'speaker' ? 4.9 : 4.75;
  const ty = defaultTarget[1];
  switch (preset) {
    case 'front':
      return { pos: [0, ty + 0.15, dist], target: defaultTarget };
    case 'side':
      return { pos: [dist, ty + 0.1, 0.15], target: defaultTarget };
    case 'top':
      return { pos: [0.01, ty + dist * 0.92, dist * 0.36], target: defaultTarget };
    case 'hero':
    default:
      return { pos: defaultPos, target: defaultTarget };
  }
}

const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

export const Studio3DStage: React.FC<Studio3DStageProps> = ({
  activeModel,
  activeFinishId,
  onModelChange,
  onFinishChange,
  onAddToBag,
  onInspectProduct,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodeTarget, setExplodeTarget] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  // Refs synced to the imperative Three.js scene so React state updates never recreate WebGL
  const stateRef = useRef({
    modelId: activeModel,
    finishId: activeFinishId,
    explodeTarget: 0,
    explodeCurrent: 0,
    autoRotate: true,
    camTransitionActive: false,
    camPosGoal: new THREE.Vector3(2.9, 1.65, 4.1),
    camTargetGoal: new THREE.Vector3(0, 1.12, 0),
    pendingPreset: null as CameraPreset | null,
    resetRequested: false,
  });

  const apiRef = useRef<{
    swapModel?: (id: Model3DId) => void;
    applyFinish?: (finishId: string) => void;
    triggerPreset?: (preset: CameraPreset) => void;
    setAutoRotate?: (enabled: boolean) => void;
    requestWake?: () => void;
  }>({});

  const activeProduct = getProductByModel3D(activeModel);
  const activeFinish = getFinishById(activeFinishId);

  // Keyboard shortcut H to collapse/expand controls dock for clean inspection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Main Three.js scene mount (runs once)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Scene with professional seamless architectural gray cyclorama
    const stageColor = new THREE.Color('#CFD4DC');
    const scene = new THREE.Scene();
    scene.background = stageColor;
    scene.fog = new THREE.Fog('#CFD4DC', 9, 24);

    // Environment reflection map (mandatory for brushed anodized metal & copper)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);

    // OrbitControls — 360 degree smooth drag & zoom
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 8.2;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minPolarAngle = 0.18;
    controls.autoRotate = !isSoftwareGl && !prefersReducedMotion && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 1.15;

    controls.addEventListener('start', () => {
      stateRef.current.camTransitionActive = false;
      renderer.domElement.style.cursor = 'grabbing';
    });
    controls.addEventListener('end', () => {
      renderer.domElement.style.cursor = 'grab';
    });

    // Balanced 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#eef3fb', '#8c929d', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff8ef', 2.05);
    keyLight.position.set(4.5, 6.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -3.6;
      keyLight.shadow.camera.right = 3.6;
      keyLight.shadow.camera.top = 3.6;
      keyLight.shadow.camera.bottom = -3.6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d8e6f8', 1.1);
    rimLight.position.set(-4.8, 4.2, -5.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#e9ecf2', 0.65);
    fillLight.position.set(-4.2, 2.2, 4.0);
    scene.add(fillLight);

    // Studio softboxes for realistic elongated specular highlights on metal bevels
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxTop = new THREE.RectAreaLight('#ffffff', 2.2, 5.5, 2.6);
      softboxTop.position.set(0, 5.2, 1.5);
      softboxTop.lookAt(0, 1, 0);
      scene.add(softboxTop);

      const softboxLeft = new THREE.RectAreaLight('#eef2f9', 1.6, 2.5, 4.0);
      softboxLeft.position.set(-4.8, 2.5, 2.2);
      softboxLeft.lookAt(0, 1.1, 0);
      scene.add(softboxLeft);
    }

    // Procedural PBR textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures: StudioTextures = createStudioTextures(maxAniso);

    // Studio cyclorama floor disc
    const floorGeo = new THREE.CircleGeometry(14, 72);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#c9ced7',
      roughness: 0.92,
      metalness: 0.04,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle concentric studio turntable ring etched into floor
    const ringGeo = new THREE.RingGeometry(1.78, 1.805, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#9aa2af',
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const turntableRing = new THREE.Mesh(ringGeo, ringMat);
    turntableRing.rotation.x = -Math.PI / 2;
    turntableRing.position.y = 0.002;
    scene.add(turntableRing);

    // Soft radial contact shadow plane beneath active model
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    const contactShadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
    contactShadowPlane.rotation.x = -Math.PI / 2;
    contactShadowPlane.position.y = 0.004;
    scene.add(contactShadowPlane);

    // Active product model management
    let currentModel: ProductModelHandle | null = null;
    const modelContainer = new THREE.Group();
    scene.add(modelContainer);

    const mountModel = (modelId: Model3DId) => {
      if (currentModel) {
        modelContainer.remove(currentModel.group);
        currentModel.dispose();
      }
      const built = createProductModel(modelId, textures);
      built.applyFinish(getFinishById(stateRef.current.finishId));
      built.updateAnimation(stateRef.current.explodeCurrent, 0);
      modelContainer.add(built.group);
      contactShadowPlane.scale.set(built.shadowScale[0], built.shadowScale[1], 1);
      currentModel = built;

      // Reset camera smoothly toward the model's ideal hero framing
      stateRef.current.camPosGoal.set(...built.defaultCameraPos);
      stateRef.current.camTargetGoal.set(...built.defaultTarget);
      if (!isSoftwareGl) {
        stateRef.current.camTransitionActive = true;
      } else {
        camera.position.set(...built.defaultCameraPos);
        controls.target.set(...built.defaultTarget);
        controls.update();
      }
    };

    mountModel(stateRef.current.modelId);
    // Ensure initial camera position is placed cleanly right at load
    if (currentModel) {
      const m = currentModel as ProductModelHandle;
      camera.position.set(...m.defaultCameraPos);
      controls.target.set(...m.defaultTarget);
      controls.update();
      stateRef.current.camTransitionActive = false;
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ResizeObserver for crisp responsive framing
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Paced animation loop (uses afterDraw on software WebGL to avoid main-thread stalls)
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      // Smoothly damp exploded view separation
      if (Math.abs(st.explodeCurrent - st.explodeTarget) > 0.0008) {
        st.explodeCurrent = THREE.MathUtils.damp(
          st.explodeCurrent,
          st.explodeTarget,
          isSoftwareGl ? 18 : 6.5,
          dt
        );
      } else {
        st.explodeCurrent = st.explodeTarget;
      }

      // Apply continuous idle/exploded animation
      if (currentModel) {
        currentModel.updateAnimation(st.explodeCurrent, prefersReducedMotion ? 0 : elapsed);
      }

      // Smooth camera preset transition
      if (st.camTransitionActive) {
        _camGoalPos.copy(st.camPosGoal);
        _camGoalTarget.copy(st.camTargetGoal);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 5.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6.0, dt);

        if (
          camera.position.distanceTo(_camGoalPos) < 0.025 &&
          controls.target.distanceTo(_camGoalTarget) < 0.025
        ) {
          st.camTransitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    // Wire external imperative controls
    apiRef.current = {
      swapModel: (id) => {
        stateRef.current.modelId = id;
        mountModel(id);
      },
      applyFinish: (finishId) => {
        stateRef.current.finishId = finishId;
        currentModel?.applyFinish(getFinishById(finishId));
      },
      triggerPreset: (preset) => {
        if (!currentModel) return;
        const { pos, target } = getPresetCamera(
          stateRef.current.modelId,
          preset,
          currentModel.defaultCameraPos,
          currentModel.defaultTarget
        );
        stateRef.current.camPosGoal.set(...pos);
        stateRef.current.camTargetGoal.set(...target);
        if (isSoftwareGl) {
          camera.position.set(...pos);
          controls.target.set(...target);
          controls.update();
        } else {
          stateRef.current.camTransitionActive = true;
        }
      },
      setAutoRotate: (enabled) => {
        stateRef.current.autoRotate = enabled;
        controls.autoRotate = !isSoftwareGl && !prefersReducedMotion && enabled;
      },
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      if (currentModel) currentModel.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowMat.dispose();
      contactShadowPlane.geometry.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Sync React props to imperative scene without remounting WebGL
  useEffect(() => {
    if (stateRef.current.modelId !== activeModel) {
      apiRef.current.swapModel?.(activeModel);
      setCameraPreset('hero');
    }
  }, [activeModel]);

  useEffect(() => {
    apiRef.current.applyFinish?.(activeFinishId);
  }, [activeFinishId]);

  useEffect(() => {
    stateRef.current.explodeTarget = explodeTarget;
  }, [explodeTarget]);

  useEffect(() => {
    apiRef.current.setAutoRotate?.(autoRotate);
  }, [autoRotate]);

  const handlePreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    apiRef.current.triggerPreset?.(preset);
  };

  const handleReset = () => {
    setExplodeTarget(0);
    setCameraPreset('hero');
    setAutoRotate(true);
    apiRef.current.triggerPreset?.('hero');
    apiRef.current.setAutoRotate?.(true);
  };

  return (
    <section
      id="studio"
      className="relative w-full h-[640px] lg:h-[78vh] lg:min-h-[600px] lg:max-h-[820px] bg-[#CFD4DC] border-b border-[#C3C8D1] overflow-hidden"
    >
      {/* Dedicated isolated WebGL canvas mount */}
      {!webglError ? (
        <div
          ref={mountRef}
          className="absolute inset-0 w-full h-full"
          aria-label={`Interactive 360-degree 3D viewer for ${activeProduct.name}`}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#D8DCE3]">
          <img
            src={activeProduct.image}
            alt={activeProduct.name}
            referrerPolicy="no-referrer"
            className="max-h-[75%] w-auto object-contain"
          />
        </div>
      )}

      {/* Minimal Top-Left Semantic DOM Title Overlay (unobstructed center viewport) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 max-w-[1320px] mx-auto px-6 lg:px-10 pt-7 lg:pt-10 flex items-start justify-between">
        <div className="pointer-events-auto max-w-sm">
          <p className="text-[12px] font-medium tracking-[0.06em] uppercase text-[#565C67]">
            360° Interactive Studio · {activeFinish.name}
          </p>
          <h1 className="mt-1.5 text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#181A1F] text-balance">
            {activeProduct.name}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#474D57] max-w-[30ch]">
            {activeProduct.subtitle}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="font-mono-num text-[17px] font-medium text-[#181A1F]">
              {formatINR(activeProduct.price)}
            </span>
            <button
              type="button"
              onClick={() => onAddToBag(activeProduct, activeFinishId)}
              className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-[#181A1F] rounded-md hover:bg-[#2E323B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181A1F]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Bag
            </button>
            <button
              type="button"
              onClick={() => onInspectProduct(activeProduct)}
              className="inline-flex items-center gap-1 px-2 py-2 text-[13px] font-medium text-[#181A1F] hover:text-[#474D57] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Specs
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Quiet Top-Right Drag Hint */}
        <p className="hidden md:block text-[12px] font-medium text-[#565C67] tracking-wide whitespace-nowrap select-none">
          Drag to orbit 360° · Scroll to zoom
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock (no backdrop-filter over WebGL) */}
      <div
        className="absolute left-1/2 bottom-5 z-20 -translate-x-1/2 flex flex-col items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: 'min(960px, 94vw)',
          transform: controlsOpen ? 'translate(-50%, 0)' : 'translate(-50%, calc(100% - 34px))',
        }}
      >
        <button
          type="button"
          onClick={() => setControlsOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-medium text-[#373C45] bg-[#F2F3F6] border border-b-0 border-[#C6CBD4] rounded-t-md hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
          aria-expanded={controlsOpen}
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Show Controls
            </>
          )}
        </button>

        <div className="w-full bg-[#F4F5F7] border border-[#C6CBD4] rounded-md shadow-[0_12px_32px_rgba(24,26,31,0.10)] px-4 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-5 gap-y-3">
          {/* 1. Product Model Switcher */}
          <div className="flex items-center gap-1 p-1 bg-[#E4E7EC] rounded-md shrink-0">
            {MODEL_TABS.map((tab) => {
              const isActive = activeModel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onModelChange(tab.id)}
                  className={`px-3 py-1.5 text-[12px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#181A1F] text-white'
                      : 'text-[#474D57] hover:text-[#181A1F]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 2. Material Finish Swatches */}
          <div className="flex items-center gap-2 shrink-0" role="group" aria-label="Finish color">
            <span className="text-[11px] font-medium text-[#666D79] hidden sm:inline">Finish</span>
            <div className="flex items-center gap-1.5">
              {FINISH_OPTIONS.map((finish) => {
                const selected = finish.id === activeFinishId;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    onClick={() => onFinishChange(finish.id)}
                    title={finish.name}
                    aria-label={finish.name}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform border ${
                      selected
                        ? 'scale-110 border-[#181A1F] ring-2 ring-[#181A1F]/25'
                        : 'border-[#9BA2AE] hover:scale-105'
                    }`}
                    style={{ backgroundColor: finish.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* 3. Exploded View / Open Case Slider */}
          <div className="flex items-center gap-2.5 flex-1 min-w-[160px] max-w-[230px]">
            <label
              htmlFor="explode-slider"
              className="text-[11px] font-medium text-[#474D57] whitespace-nowrap shrink-0"
            >
              {activeModel === 'earbuds' ? 'Open & Split' : 'Explode'}
            </label>
            <input
              id="explode-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(explodeTarget * 100)}
              onChange={(e) => setExplodeTarget(Number(e.target.value) / 100)}
              className="studio-slider w-full"
            />
            <span className="font-mono-num text-[11px] text-[#474D57] w-8 text-right shrink-0">
              {Math.round(explodeTarget * 100)}%
            </span>
          </div>

          {/* 4. Camera Views & 360 Spin */}
          <div className="flex items-center gap-1 shrink-0">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset.id)}
                className={`px-2 py-1.5 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cameraPreset === preset.id
                    ? 'bg-[#DDE1E8] text-[#181A1F]'
                    : 'text-[#5C6370] hover:text-[#181A1F] hover:bg-[#ECEEF2]'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              title="Toggle 360° Auto-Rotate"
              aria-label="Toggle 360-degree auto-rotation"
              className={`ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-[#181A1F] text-white'
                  : 'text-[#474D57] bg-[#E4E7EC] hover:bg-[#D8DCE3]'
              }`}
            >
              <RefreshCw className="w-3 h-3" />
              360°
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset view"
              aria-label="Reset camera and model"
              className="p-1.5 text-[#5C6370] hover:text-[#181A1F] hover:bg-[#E4E7EC] rounded-sm transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
