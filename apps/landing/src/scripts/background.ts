import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShadowMaterial,
  Timer,
  Vector2,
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
  // Pixels to move down on screens at least 1440px wide, down to none at 1280px, where the pods would cover the model
  drop?: number
  // Pixels to move left on screens at least 1720px wide, down to none at 1440px, for the same reason
  left?: number
  // Selector of an element to stay level with, instead of `y`. Its position depends on how the text wraps
  levelWith?: string
}

type ModelName = 'telescope' | 'skateboard' | 'd20' | 'book'
// Models without a placement are hidden
type Layout = Partial<Record<ModelName, Placement>>

const TELESCOPE_ROTATION: Placement['rotation'] = [0.15, -0.35, 0]
const SKATEBOARD_ROTATION: Placement['rotation'] = [0.6, -0.45, 0.12]
const D20_ROTATION: Placement['rotation'] = [0.2, 0.2, 0.15]
const BOOK_ROTATION: Placement['rotation'] = [0.4, -0.55, 0.2]

// Hero and pods side by side: above and below them
const LANDSCAPE: Layout = {
  telescope: { x: 0.11, y: 0.88, size: 0.185, rotation: TELESCOPE_ROTATION, raise: 50 },
  skateboard: { x: 0.37, y: 0.12, size: 0.296, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.945, y: 0.11, size: 0.155, rotation: D20_ROTATION, drop: 180, left: 80 },
  book: { x: 0.77, y: 0.895, size: 0.165, rotation: BOOK_ROTATION }
}

// Too short to have room above the hero
const SHORT: Layout = {
  telescope: { x: 0.42, y: 0.85, size: 0.3, rotation: TELESCOPE_ROTATION },
  skateboard: { x: 0.49, y: 0.2, size: 0.256, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.975, y: 0.3, size: 0.26, rotation: D20_ROTATION },
  book: { x: 0.54, y: 0.56, size: 0.18, rotation: BOOK_ROTATION }
}

// Hero and pods stacked, on a phone: next to the logo, at the right of the hero, and behind the button of the pods
const PHONE: Layout = {
  telescope: { x: 0.15, y: 0.94, size: 0.24, rotation: TELESCOPE_ROTATION, levelWith: '#create-pod' },
  d20: { x: 0.82, y: 0.375, size: 0.22, rotation: D20_ROTATION, levelWith: '#create-account' },
  book: { x: 0.15, y: 0.045, size: 0.15, rotation: BOOK_ROTATION }
}

// Hero and pods stacked, on a tablet: there is also room between them
const TABLET: Layout = {
  telescope: { x: 0.24, y: 0.42, size: 0.31, rotation: TELESCOPE_ROTATION },
  skateboard: { x: 0.82, y: 0.135, size: 0.272, rotation: SKATEBOARD_ROTATION },
  d20: { x: 0.92, y: 0.047, size: 0.11, rotation: D20_ROTATION },
  book: { x: 0.82, y: 0.39, size: 0.22, rotation: BOOK_ROTATION }
}

// The movement is slow, so drawing more often would only use more battery
const FRAME_MS = 1000 / 30

// Height of the visible area at the depth of the models, in scene units
const VIEW_HEIGHT = 10

/** How far `value` is between two others, from 0 to 1 */
const between = (value: number, from: number, to: number) => Math.min(Math.max((value - from) / (to - from), 0), 1)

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
    for (const name of names) {
      const placement = current[name]
      models[name].object.visible = !!placement
      if (placement) models[name].object.scale.setScalar(placement.size * shortSide)
    }
  }

  function place(object: Group, { x, y, rotation, raise = 0, drop = 0, left = 0, levelWith }: Placement, time: number) {
    const { clientWidth: width, clientHeight: height } = canvas
    const down = drop * between(width, 1280, 1440) - raise * between(height, 650, 900)
    const centerX = x - (left * between(width, 1440, 1720)) / width
    const box = levelWith && document.querySelector(levelWith)?.getBoundingClientRect()
    const top = (box ? (box.top + box.height / 2) / height : y) + down / height
    object.position.set((centerX - 0.5) * VIEW_HEIGHT * camera.aspect, (0.5 - top) * VIEW_HEIGHT + Math.sin(time * 0.7) * 0.08, 0)
    object.rotation.set(
      rotation[0] + Math.sin(time * 0.4) * 0.06,
      rotation[1] + Math.sin(time * 0.3) * 0.25,
      rotation[2] + Math.sin(time * 0.5) * 0.05
    )
  }

  let lastTime = 0

  /** Draws the models after `time` seconds of slow floating and turning */
  function render(time: number) {
    // Limited, so that nothing jumps after a pause
    const delta = Math.min(Math.max(time - lastTime, 0), 0.1)
    lastTime = time
    names.forEach((name, i) => {
      const placement = current[name]
      if (!placement) return
      // Each model is at a different point of the movement
      place(models[name].object, placement, models[name].still ? 0 : time + i * 3)
      models[name].animate?.(time, delta)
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

  const raycaster = new Raycaster()
  const clickable = names.filter((name) => models[name].click)

  /** The clickable model under the pointer, unless a pod, a link or a button covers it */
  function modelAt({ target, clientX, clientY }: MouseEvent) {
    if (target instanceof Element && target.closest('a, button, li')) return
    const { left, top, width, height } = canvas.getBoundingClientRect()
    const point = new Vector2(((clientX - left) / width) * 2 - 1, 1 - ((clientY - top) / height) * 2)
    raycaster.setFromCamera(point, camera)
    return clickable.find((name) => current[name] && raycaster.intersectObject(models[name].object).length > 0)
  }

  // The canvas is behind the page, so it doesn't get any events itself. Safari on iOS may not send
  // clicks for elements that aren't interactive, so a click is a press and a release on the same model
  let pressed: ModelName | undefined
  addEventListener('pointerdown', (event) => {
    pressed = event.isPrimary && event.button === 0 ? modelAt(event) : undefined
  })
  addEventListener('pointercancel', () => {
    pressed = undefined
  })
  addEventListener('pointerup', (event) => {
    if (!event.isPrimary || !pressed) return
    if (modelAt(event) === pressed) {
      models[pressed].click?.(reducedMotion.matches)
      if (reducedMotion.matches) render(timer.getElapsed())
    }
    pressed = undefined
  })
  // Clicking a model several times shouldn't select the text next to it
  addEventListener('mousedown', (event) => {
    if (modelAt(event)) event.preventDefault()
  })

  // Resizing clears the canvas, so it is drawn again right away
  new ResizeObserver(() => {
    layout()
    render(timer.getElapsed())
  }).observe(canvas)
  reducedMotion.addEventListener('change', start)
  layout()
  start()
}
