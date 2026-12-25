import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Timer,
  VSMShadowMap,
  WebGLRenderer
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createBook, createD20, createSkateboard, createTelescope, type Model, NUMBER_FONT } from './models'

interface Placement {
  // Centre on the screen, from 0 to 1, from the top left
  x: number
  y: number
  // Share of the shorter side of the screen
  size: number
  rotation: [number, number, number]
  // Pixels to move up on screens at least 900px high. Shorter ones have less room, down to none at 650px
  raise?: number
}

type ModelName = 'telescope' | 'skateboard' | 'd20' | 'book'
type Layout = Record<ModelName, Placement>

const TELESCOPE_ROTATION: Placement['rotation'] = [0.15, -0.35, 0]
const SKATEBOARD_ROTATION: Placement['rotation'] = [0.6, -0.45, 0.12]
const D20_ROTATION: Placement['rotation'] = [0.2, 0.2, 0.15]
const BOOK_ROTATION: Placement['rotation'] = [0.4, -0.55, 0.2]

// Hero and pods side by side: above and below them
const LANDSCAPE: Layout = {
  telescope: { x: 0.11, y: 0.88, size: 0.185, rotation: TELESCOPE_ROTATION, raise: 50 },
  skateboard: { x: 0.37, y: 0.12, size: 0.37, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.945, y: 0.11, size: 0.155, rotation: D20_ROTATION },
  book: { x: 0.77, y: 0.895, size: 0.165, rotation: BOOK_ROTATION }
}

// Too short to have room above the hero
const SHORT: Layout = {
  telescope: { x: 0.42, y: 0.85, size: 0.3, rotation: TELESCOPE_ROTATION },
  skateboard: { x: 0.49, y: 0.2, size: 0.32, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.975, y: 0.3, size: 0.26, rotation: D20_ROTATION },
  book: { x: 0.54, y: 0.56, size: 0.18, rotation: BOOK_ROTATION }
}

// Hero and pods stacked, on a phone: next to the logo, and at the right of the hero
const PHONE: Layout = {
  telescope: { x: 0.82, y: 0.375, size: 0.32, rotation: TELESCOPE_ROTATION },
  skateboard: { x: 0.82, y: 0.135, size: 0.34, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.85, y: 0.047, size: 0.15, rotation: D20_ROTATION },
  book: { x: 0.15, y: 0.045, size: 0.15, rotation: BOOK_ROTATION }
}

// Hero and pods stacked, on a tablet: there is also room between them
const TABLET: Layout = {
  ...PHONE,
  telescope: { x: 0.24, y: 0.42, size: 0.31, rotation: TELESCOPE_ROTATION },
  d20: { x: 0.92, y: 0.047, size: 0.11, rotation: D20_ROTATION },
  book: { x: 0.82, y: 0.39, size: 0.22, rotation: BOOK_ROTATION }
}

// The movement is slow, so drawing more often would only use more battery
const FRAME_MS = 1000 / 30

// Height of the visible area at the depth of the models, in scene units
const VIEW_HEIGHT = 10

export async function renderBackground(canvas: HTMLCanvasElement) {
  // For the numbers of the die. They fall back to another font
  await document.fonts.load(NUMBER_FONT).catch(() => {})

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.4
  pmrem.dispose()

  const camera = new PerspectiveCamera(20, 1, 1, 100)
  camera.position.z = VIEW_HEIGHT / 2 / Math.tan((camera.fov * Math.PI) / 360)

  const light = new DirectionalLight('#fff4ec', 2.4)
  light.position.set(-8, 12, 14)
  light.castShadow = true
  light.shadow.mapSize.set(512, 512)
  light.shadow.radius = 9
  light.shadow.blurSamples = 12
  light.shadow.bias = -0.0005
  scene.add(light)
  // The coral background shines back on the undersides
  scene.add(new HemisphereLight('#fff0ea', '#ff5a66', 1.3))

  // Only shows the shadows, over the background colour of the page
  const wall = new Mesh(new PlaneGeometry(200, 200), new ShadowMaterial({ color: '#8f1030', opacity: 0.22 }))
  wall.position.z = -1.1
  wall.receiveShadow = true
  scene.add(wall)

  const models: Record<ModelName, Model> = {
    telescope: createTelescope(),
    skateboard: createSkateboard(),
    d20: createD20(),
    book: createBook()
  }
  const names = Object.keys(models) as ModelName[]
  for (const name of names) scene.add(models[name].object)
  let current = LANDSCAPE

  function layout() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    const aspect = width / height
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(width, height, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()

    const viewWidth = VIEW_HEIGHT * aspect
    const shadow = light.shadow.camera
    shadow.left = -viewWidth / 2 - 3
    shadow.right = viewWidth / 2 + 3
    shadow.top = VIEW_HEIGHT / 2 + 3
    shadow.bottom = -VIEW_HEIGHT / 2 - 3
    shadow.near = 1
    shadow.far = 50
    shadow.updateProjectionMatrix()

    current = aspect < 1 ? (width < 640 ? PHONE : TABLET) : height <= 600 ? SHORT : LANDSCAPE
    const shortSide = Math.min(viewWidth, VIEW_HEIGHT)
    for (const name of names) models[name].object.scale.setScalar(current[name].size * shortSide)
  }

  function place(object: Group, { x, y, rotation, raise = 0 }: Placement, time: number) {
    const height = canvas.clientHeight
    const room = Math.min(Math.max((height - 650) / 250, 0), 1)
    const top = y - (raise * room) / height
    object.position.set((x - 0.5) * VIEW_HEIGHT * camera.aspect, (0.5 - top) * VIEW_HEIGHT + Math.sin(time * 0.7) * 0.08, 0)
    object.rotation.set(
      rotation[0] + Math.sin(time * 0.4) * 0.06,
      rotation[1] + Math.sin(time * 0.3) * 0.25,
      rotation[2] + Math.sin(time * 0.5) * 0.05
    )
  }

  /** Draws the models after `time` seconds of slow floating and turning */
  function render(time: number) {
    names.forEach((name, i) => {
      // Each model is at a different point of the movement
      place(models[name].object, current[name], models[name].still ? 0 : time + i * 3)
      models[name].animate?.(time)
    })
    renderer.render(scene, camera)
  }

  const timer = new Timer()
  timer.connect(document)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  let lastFrame = -Infinity

  function start() {
    if (reducedMotion.matches) {
      renderer.setAnimationLoop(null)
      render(0)
    } else {
      renderer.setAnimationLoop((now) => {
        // Screens don't refresh at exact intervals, so allow a frame to come slightly early
        if (now - lastFrame < FRAME_MS - 4) return
        lastFrame = now
        timer.update(now)
        render(timer.getElapsed())
      })
    }
  }

  // Resizing clears the canvas, so it is drawn again right away
  new ResizeObserver(() => {
    layout()
    render(timer.getElapsed())
  }).observe(canvas)
  reducedMotion.addEventListener('change', start)
  layout()
  start()
}
