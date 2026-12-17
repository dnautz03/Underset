/**
 * The hero record in WebGL. Loaded on demand (code-split), only when WebGL is
 * available and the device is not low-powered; otherwise the SVG poster stays.
 *
 * - Geometry: two faces (planar UVs, so the artwork maps 1:1) and a real edge,
 *   1.5 % of the diameter thick.
 * - Face: the exact Underset artwork from vinyl-spec.ts, drawn to a canvas.
 *   Fine grooves live in the material only (normal, roughness and anisotropy
 *   maps), so the artwork itself is not redrawn: the record catches light the
 *   way real vinyl does, a bright streak that runs around the grooves.
 * - Light: RoomEnvironment (no HDR download) + one key light.
 * - Renders on demand: one frame per scroll change, nothing while idle.
 */
import {
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  NoColorSpace,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
  type Texture,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { VINYL as V } from '@/components/brand/vinyl-spec'

export type Pose = { x: number; y: number; scale: number; rotY: number; rotX: number; spin: number }
export type Vinyl = {
  /** viewport size in CSS px, and the record's diameter at scale 1 */
  resize(width: number, height: number, diameter: number): void
  render(pose: Pose): void
  dispose(): void
}

const FOV = 26
const THICKNESS = 0.03 // world units; the disc's radius is 1

/** The face artwork, the same drawing as VinylArt, at `size` px. */
function drawFace(size: number): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const g = cv.getContext('2d')!
  const k = size / 2 / V.discRadius // the disc fills the texture's inscribed circle
  const c = size / 2
  g.translate(c, c)
  g.scale(k, k)

  const circle = (r: number) => {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
  }
  circle(V.discRadius)
  g.fillStyle = V.discColor
  g.fill()
  g.strokeStyle = V.grooveColor
  g.lineWidth = V.grooveWidth
  for (const r of V.grooves) {
    circle(r)
    g.stroke()
  }
  circle(V.labelRadius)
  g.fillStyle = V.labelColor
  g.fill()

  // Text on the ring, like the SVG's textPath: starts at 9 o'clock, runs clockwise
  // over the top, squeezed to textLength (lengthAdjust="spacingAndGlyphs").
  g.fillStyle = V.textColor
  g.font = `700 ${V.textSize}px "JetBrains Mono Variable", monospace`
  g.textBaseline = 'alphabetic'
  g.textAlign = 'center'
  const chars = [...V.text]
  const widths = chars.map((ch) => g.measureText(ch).width)
  const squeeze = V.textLength / widths.reduce((a, b) => a + b, 0)
  let run = 0
  chars.forEach((ch, i) => {
    const s = (run + widths[i] / 2) * squeeze
    run += widths[i]
    const a = Math.PI + s / V.textRadius
    g.save()
    g.translate(Math.cos(a) * V.textRadius, Math.sin(a) * V.textRadius)
    g.rotate(a + Math.PI / 2)
    g.scale(squeeze, 1)
    g.fillText(ch, 0, 0)
    g.restore()
  })

  circle(V.holeRadius)
  g.fillStyle = V.holeColor
  g.fill()
  return cv
}

/**
 * Material maps at `size` px, in UV space (v up):
 *   surface: R = clearcoat (0 on the paper label), G = roughness
 *   aniso:   RG = groove direction (tangential), B = strength
 *   normal:  the 26 grooves as faint ridges, plus micro-grooves
 */
async function drawMaps(size: number) {
  const surface = new ImageData(size, size)
  const aniso = new ImageData(size, size)
  const normal = new ImageData(size, size)
  const label = V.labelRadius / V.discRadius
  const runIn = V.grooves[0] / V.discRadius - 0.012
  const ridges = V.grooves.map((r) => r / V.discRadius)
  const half = size / 2
  const px = 1 / half // one pixel, in disc radii
  const yieldNow = () => new Promise<void>((r) => setTimeout(r, 0))
  for (let y = 0; y < size; y++) {
    // keep the main thread free: give it back every few rows
    if (y % 48 === 47) await yieldNow()
    const v = (size - 1 - y + 0.5 - half) / half // up
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5 - half) / half
      const r = Math.hypot(u, v)
      const i = (y * size + x) * 4
      let coat = 1
      let rough = 0.3
      let strength = 0.95
      let slope = 0
      if (r <= label) {
        coat = 0
        rough = 0.62
        strength = 0
      } else if (r < runIn || r > 0.985) {
        rough = 0.2 // the smooth run-out and lead-in bands
        strength = 0.35
      } else {
        // micro-grooves: a faint, slightly irregular ripple across the playing surface
        const ring = Math.floor(r * 520)
        const jitter = ((Math.sin(ring * 12.9898) * 43758.5453) % 1 + 1) % 1
        rough = 0.26 + jitter * 0.09
        slope = Math.sin(r * 3100) * 0.06
      }
      for (const g of ridges) {
        const d = (r - g) / (px * 1.6)
        if (d > -3 && d < 3) {
          slope += -d * Math.exp(-d * d) * 0.55
          rough += Math.exp(-d * d) * 0.12
        }
      }
      surface.data[i] = coat * 255
      surface.data[i + 1] = Math.min(1, rough) * 255
      surface.data[i + 3] = 255

      const t = r > 0 ? [-v / r, u / r] : [1, 0]
      aniso.data[i] = (t[0] * 0.5 + 0.5) * 255
      aniso.data[i + 1] = (t[1] * 0.5 + 0.5) * 255
      aniso.data[i + 2] = strength * 255
      aniso.data[i + 3] = 255

      const n = r > 0 ? [-(u / r) * slope, -(v / r) * slope, 1] : [0, 0, 1]
      const len = Math.hypot(n[0], n[1], n[2])
      normal.data[i] = (n[0] / len * 0.5 + 0.5) * 255
      normal.data[i + 1] = (n[1] / len * 0.5 + 0.5) * 255
      normal.data[i + 2] = (n[2] / len * 0.5 + 0.5) * 255
      normal.data[i + 3] = 255
    }
  }
  const toCanvas = (img: ImageData) => {
    const cv = document.createElement('canvas')
    cv.width = cv.height = size
    cv.getContext('2d')!.putImageData(img, 0, 0)
    return cv
  }
  return { surface: toCanvas(surface), aniso: toCanvas(aniso), normal: toCanvas(normal) }
}

function texture(cv: HTMLCanvasElement, color: boolean, anisotropy: number): Texture {
  const t = new CanvasTexture(cv)
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace
  t.anisotropy = anisotropy
  t.minFilter = LinearMipmapLinearFilter
  t.magFilter = LinearFilter
  return t
}

export async function mountVinyl(canvas: HTMLCanvasElement, opts: { mobile: boolean }): Promise<Vinyl> {
  await document.fonts?.load(`700 ${V.textSize}px "JetBrains Mono Variable"`).catch(() => undefined)

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  const dpr = Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.75 : 2)
  renderer.setPixelRatio(dpr)

  const scene = new Scene()
  await new Promise<void>((r) => setTimeout(r, 0))
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const env = pmrem.fromScene(room, 0.035).texture
  scene.environment = env
  scene.environmentIntensity = 0.16
  room.dispose()
  pmrem.dispose()

  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(-2.5, 3, 4)
  scene.add(key)
  const rim = new DirectionalLight(0xffffff, 1.6)
  rim.position.set(3.5, -1, -2)
  scene.add(rim)

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100)

  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const faceSize = opts.mobile ? 1536 : 2048
  const mapSize = opts.mobile ? 768 : 1024
  const face = texture(drawFace(faceSize), true, maxAniso)
  const maps = await drawMaps(mapSize)
  const surface = texture(maps.surface, false, maxAniso)
  const aniso = texture(maps.aniso, false, maxAniso)
  const normal = texture(maps.normal, false, maxAniso)

  const faceMat = new MeshPhysicalMaterial({
    map: face,
    roughness: 1,
    roughnessMap: surface,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatMap: surface,
    clearcoatRoughness: 0.18,
    anisotropy: 0.85,
    anisotropyMap: aniso,
    normalMap: normal,
    normalScale: new Vector2(0.5, 0.5),
    specularIntensity: 0.5,
  })
  const edgeMat = new MeshPhysicalMaterial({
    color: 0x0d0e0c,
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  })

  const front = new CircleGeometry(1, 192)
  front.translate(0, 0, THICKNESS / 2)
  const back = new CircleGeometry(1, 192)
  back.rotateY(Math.PI)
  back.translate(0, 0, -THICKNESS / 2)
  const edge = new CylinderGeometry(1, 1, THICKNESS, 192, 1, true)
  edge.rotateX(Math.PI / 2)

  const record = new Group() // spins on its own axis
  record.add(new Mesh(front, faceMat), new Mesh(back, faceMat), new Mesh(edge, edgeMat))
  const holder = new Group() // moves and turns in space
  holder.rotation.order = 'YXZ'
  holder.add(record)
  scene.add(holder)

  // Upload the textures (and their mipmaps) one per task, before the first frame, so the
  // first render does not do it all at once in the middle of the visitor's first scroll.
  const pause = () => new Promise<void>((r) => setTimeout(r, 0))
  for (const t of [face, surface, aniso, normal]) {
    renderer.initTexture(t)
    await pause()
  }
  await renderer.compileAsync(scene, camera).catch(() => undefined)

  let width = 1
  let height = 1
  let pxToWorld = 0.001

  const vinyl: Vinyl = {
    resize(w, h, diameter) {
      width = Math.max(1, w)
      height = Math.max(1, h)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      const tan = Math.tan((FOV * Math.PI) / 360)
      camera.position.set(0, 0, height / (diameter * tan))
      camera.updateProjectionMatrix()
      pxToWorld = (2 * camera.position.z * tan) / height
    },
    render(p) {
      holder.position.set(p.x * pxToWorld, -p.y * pxToWorld, 0)
      holder.scale.setScalar(p.scale)
      holder.rotation.y = p.rotY
      holder.rotation.x = p.rotX
      record.rotation.z = -p.spin
      renderer.render(scene, camera)
    },
    dispose() {
      for (const t of [face, surface, aniso, normal, env]) t.dispose()
      for (const g of [front, back, edge]) g.dispose()
      faceMat.dispose()
      edgeMat.dispose()
      renderer.dispose()
    },
  }
  return vinyl
}
