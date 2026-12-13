import {
  AmbientLight,
  AnimationMixer,
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Sphere,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { ModelLayer } from "@/types/project";
import type { LoadedImage } from "@/lib/render/looks/illustration";
import { modelAnimTime, modelPose } from "@/lib/props/model-data";

// The three.js part of 3D model illustrations, loaded only once a model is
// used (see prop-model.ts). One WebGL renderer (browsers allow only a few
// contexts) draws every model from a fixed camera at the pose for the song
// time, then the picture is copied into that model's own 2D canvas, which the
// frame renderer places like any illustration. Same code for preview and export.

import { MODEL_PX } from "./model-size";
const FOV = 30;

let renderer: WebGLRenderer | null = null;

function sharedRenderer(): WebGLRenderer {
  if (!renderer) {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(MODEL_PX, MODEL_PX, false);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
  }
  return renderer;
}

export interface ModelPlayer {
  scene: Scene;
  /** Turns and floats; holds the model centred at the origin, scaled to a unit sphere. */
  pivot: Group;
  camera: PerspectiveCamera;
  canvas: HTMLCanvasElement;
  /** Plays the file's own animations; null when it has none. */
  mixer: AnimationMixer | null;
  /** Seconds of the longest of them (0 without). */
  animDuration: number;
  dispose: () => void;
}

function disposeTree(root: Object3D): void {
  root.traverse((o) => {
    const mesh = o as Object3D & {
      geometry?: { dispose: () => void };
      material?: { dispose: () => void } | Array<{ dispose: () => void }>;
    };
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) {
        if (v && typeof v === "object" && "isTexture" in v) (v as { dispose: () => void }).dispose();
      }
      m.dispose();
    }
  });
}

/** Reads a GLB / glTF (with its buffers inside) and sets up its scene; rejects if it cannot. */
export async function createModelPlayer(url: string): Promise<ModelPlayer> {
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;
  // Centre the model and fit it in a unit sphere so any file frames the same
  const box = new Box3().setFromObject(model);
  if (box.isEmpty()) throw new Error("empty model");
  const sphere = box.getBoundingSphere(new Sphere());
  model.position.sub(sphere.center);
  const fit = new Group();
  fit.add(model);
  fit.scale.setScalar(1 / Math.max(1e-6, sphere.radius));
  const pivot = new Group();
  pivot.add(fit);

  const scene = new Scene();
  scene.add(pivot);
  scene.add(new HemisphereLight(0xffffff, 0x445566, 1.6));
  scene.add(new AmbientLight(0xffffff, 0.4));
  const key = new DirectionalLight(0xffffff, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);

  const camera = new PerspectiveCamera(FOV, 1, 0.01, 100);
  // Far enough that the unit sphere fills the frame with a little room while it floats
  const dist = 1.15 / Math.sin(((FOV / 2) * Math.PI) / 180);
  camera.position.set(0, 0, dist);
  camera.lookAt(new Vector3(0, 0, 0));

  const canvas = document.createElement("canvas");
  canvas.width = MODEL_PX;
  canvas.height = MODEL_PX;
  // The file's own animations all play together, looping on the longest
  const clips = gltf.animations.filter((c) => c.duration > 0);
  const mixer = clips.length ? new AnimationMixer(model) : null;
  if (mixer) for (const c of clips) mixer.clipAction(c).play();
  const animDuration = clips.reduce((d, c) => Math.max(d, c.duration), 0);
  return {
    scene,
    pivot,
    camera,
    canvas,
    mixer,
    animDuration,
    dispose: () => {
      mixer?.stopAllAction();
      mixer?.uncacheRoot(model);
      disposeTree(model);
    },
  };
}

/** Draws the model at `local` seconds into its clip and returns its picture. */
export function drawModelAt(
  p: ModelPlayer,
  m: Pick<ModelLayer, "spin" | "tilt" | "float" | "animDuration" | "anim">,
  local: number,
): LoadedImage {
  const pose = modelPose(m, local);
  if (p.mixer) {
    // Without its animation the model holds its first pose
    p.mixer.setTime(modelAnimTime({ animDuration: p.animDuration, anim: m.anim }, local) ?? 0);
  }
  p.pivot.rotation.set(pose.pitch, pose.yaw, 0, "XYZ");
  p.pivot.position.y = pose.lift;
  const r = sharedRenderer();
  r.render(p.scene, p.camera);
  const ctx = p.canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, MODEL_PX, MODEL_PX);
    ctx.drawImage(r.domElement, 0, 0);
  }
  return { source: p.canvas, width: MODEL_PX, height: MODEL_PX };
}

/** A still of a model for lists and lanes (turned a little so it reads as 3D), and how long its own animation runs. */
export async function modelInfo(url: string, px = 96): Promise<{ poster: string; animDuration: number }> {
  const player = await createModelPlayer(url);
  try {
    // 5 turns a minute for 1 s = a 30° turn
    drawModelAt(player, { spin: 5, tilt: 15, float: 0 }, 1);
    const out = document.createElement("canvas");
    out.width = px;
    out.height = px;
    out.getContext("2d")?.drawImage(player.canvas, 0, 0, px, px);
    return { poster: out.toDataURL("image/png"), animDuration: player.animDuration };
  } finally {
    player.dispose();
  }
}
