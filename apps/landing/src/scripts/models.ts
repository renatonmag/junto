import {
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  Vector3
} from 'three'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Toy-like models, made of rounded parts. Each one is about 1 unit big, around its centre

const plastic = (color: string, roughness = 0.38) =>
  new MeshPhysicalMaterial({ color, roughness, clearcoat: 0.7, clearcoatRoughness: 0.2 })

const cream = plastic('#fff8ee')
const mint = plastic('#3fcfb4')
const yellow = plastic('#ffdb3d')
const paper = plastic('#efd9c4', 0.7)
const navy = plastic('#2b2f63')
const lilac = plastic('#8d78f2')
const glass = plastic('#28308a', 0.08)

function part(geometry: BufferGeometry, material: MeshPhysicalMaterial, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

/** Outline of half a cylinder with round edges, from the bottom to the top. `rings` divides the flat ends */
function roundedProfile(radius: number, height: number, bevel: number, rings = 1) {
  const points: Vector2[] = []
  const inner = radius - bevel
  const middle = height / 2 - bevel
  for (let i = 0; i < rings; i++) points.push(new Vector2((inner * i) / rings, -height / 2))
  for (let i = 0; i <= 10; i++) {
    const angle = -Math.PI / 2 + (i / 10) * (Math.PI / 2)
    points.push(new Vector2(inner + Math.cos(angle) * bevel, -middle + Math.sin(angle) * bevel))
  }
  for (let i = 0; i <= 10; i++) {
    const angle = (i / 10) * (Math.PI / 2)
    points.push(new Vector2(inner + Math.cos(angle) * bevel, middle + Math.sin(angle) * bevel))
  }
  for (let i = rings - 1; i >= 0; i--) points.push(new Vector2((inner * i) / rings, height / 2))
  return points
}

const cylinder = (radius: number, height: number, bevel = 0.015) =>
  new LatheGeometry(roundedProfile(radius, height, bevel), 64)

function rod(from: Vector3, to: Vector3, radius: number, material: MeshPhysicalMaterial) {
  const direction = to.clone().sub(from)
  const mesh = part(new CapsuleGeometry(radius, direction.length(), 8, 24), material)
  mesh.position.copy(from).add(to).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())
  return mesh
}

export interface Model {
  object: Group
  /** Doesn't float or turn */
  still?: boolean
  /** Moves the parts of the model. `time` and `delta`, the time since the last frame, are in seconds */
  animate?: (time: number, delta: number) => void
  /** Reacts to a click. With `reducedMotion`, any change happens at once */
  click?: (reducedMotion: boolean) => void
}

export function createTelescope(): Model {
  const object = new Group()

  // The tube is built upright, looking along y, and then tilted towards the sky
  const tube = new Group()
  tube.position.y = 0.15
  const lens = part(new SphereGeometry(0.135, 48, 32), glass, 0, 0.405)
  lens.scale.y = 0.3
  tube.add(
    part(cylinder(0.14, 0.42), cream, 0, 0.06),
    part(cylinder(0.178, 0.17, 0.03), mint, 0, 0.325),
    part(cylinder(0.186, 0.045, 0.02), yellow, 0, 0.245),
    lens,
    part(cylinder(0.15, 0.045, 0.02), yellow, 0, -0.13),
    part(cylinder(0.105, 0.14, 0.025), mint, 0, -0.2),
    part(cylinder(0.07, 0.12, 0.025), navy, 0, -0.31),
    // The small finder on top
    part(cylinder(0.038, 0.2, 0.015), mint, -0.2, 0.06),
    part(cylinder(0.046, 0.035, 0.014), yellow, -0.2, 0.15),
    part(new RoundedBoxGeometry(0.08, 0.05, 0.04, 4, 0.012), navy, -0.155, 0.06)
  )

  const top = new Vector3(0, -0.07, 0)
  object.add(tube, part(cylinder(0.065, 0.13, 0.03), navy, 0, -0.04))
  for (const angle of [0.35, 2.45, 4.54]) {
    const foot = new Vector3(Math.cos(angle) * 0.29, -0.49, Math.sin(angle) * 0.29)
    object.add(rod(top, foot, 0.03, cream), part(new SphereGeometry(0.046, 32, 24), yellow, foot.x, foot.y, foot.z))
  }

  return {
    object,
    // Looks around the sky
    animate: (time) => {
      tube.rotation.z = -1.05 + Math.sin(time * 0.5) * 0.1
    }
  }
}

/** A flat board with round ends that curve up */
function deck(radius: number, thickness: number, y: number) {
  const straight = 0.35
  const geometry = new LatheGeometry(roundedProfile(radius, thickness, thickness * 0.45, 12), 96)
  const position = geometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    if (Math.abs(x) < 1e-6) continue
    // Pulls the two halves of a disc apart
    position.setX(i, x + Math.sign(x) * straight)
    position.setY(i, position.getY(i) + x * x * 4)
  }
  geometry.computeVertexNormals()
  geometry.translate(0, y, 0)
  return geometry
}

export function createSkateboard(): Model {
  const object = new Group()
  object.add(part(deck(0.155, 0.04, 0), navy), part(deck(0.14, 0.02, 0.019), navy))

  for (const x of [-0.27, 0.27]) {
    object.add(
      part(new RoundedBoxGeometry(0.12, 0.05, 0.1, 4, 0.015), navy, x, -0.04),
      rod(new Vector3(x, -0.085, -0.14), new Vector3(x, -0.085, 0.14), 0.02, navy)
    )
    for (const z of [-0.135, 0.135]) {
      const wheel = part(cylinder(0.07, 0.085, 0.018), cream, x, -0.095, z)
      const hub = part(cylinder(0.032, 0.1, 0.012), yellow, x, -0.095, z)
      wheel.rotation.x = hub.rotation.x = Math.PI / 2
      object.add(wheel, hub)
    }
  }
  return { object, still: true }
}

export const NUMBER_FONT = '700 84px "Bricolage Grotesque"'

function numberMaterial(value: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff8ee'
  context.font = `${NUMBER_FONT}, sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'alphabetic'
  context.fillText(String(value), 64, 94)
  // Tells 6 and 9 apart
  if (value === 6 || value === 9) context.fillRect(42, 104, 44, 8)

  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return new MeshPhysicalMaterial({ map, transparent: true, depthWrite: false, roughness: 0.5 })
}

/** A 20-sided die with round edges, showing the 20 */
export function createD20(): Model {
  const radius = 0.5
  const bevel = 0.05
  const faces = new IcosahedronGeometry(radius - bevel, 0).getAttribute('position')
  const triangles = Array.from({ length: faces.count / 3 }, (_, i) =>
    [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(faces, i * 3 + j))
  )
  const centers = triangles.map(([a, b, c]) => new Vector3().add(a).add(b).add(c).divideScalar(3))
  const normals = centers.map((center) => center.clone().normalize())

  const corners: Vector3[] = []
  for (const corner of triangles.flat()) {
    if (!corners.some((other) => other.distanceTo(corner) < 0.01)) corners.push(corner)
  }

  // The die is the hull of a small ball in each corner. The balls have a point in the direction of
  // every face, so that the faces come out flat
  const directions = [...normals]
  const ball = new IcosahedronGeometry(1, 3).getAttribute('position')
  for (let i = 0; i < ball.count; i++) {
    const direction = new Vector3().fromBufferAttribute(ball, i).normalize()
    if (!directions.some((other) => other.distanceTo(direction) < 0.01)) directions.push(direction)
  }
  const geometry = new ConvexGeometry(
    corners.flatMap((corner) => directions.map((direction) => corner.clone().addScaledVector(direction, bevel)))
  )
  // Smooth shading: each point faces away from the ball that it is on
  const position = geometry.getAttribute('position')
  const normal = geometry.getAttribute('normal')
  for (let i = 0; i < position.count; i++) {
    const point = new Vector3().fromBufferAttribute(position, i)
    const corner = corners.reduce((a, b) => (point.distanceToSquared(a) < point.distanceToSquared(b) ? a : b))
    point.sub(corner).normalize()
    normal.setXYZ(i, point.x, point.y, point.z)
  }

  const die = new Group()
  die.add(part(geometry, lilac))

  /** Turns something that looks along z towards a face, with its top at a corner of the face */
  const facing = (face: number) => {
    const z = normals[face]
    const y = triangles[face][0].clone().sub(centers[face]).normalize()
    return new Matrix4().makeBasis(y.clone().cross(z), y, z)
  }

  // Like on a real die, opposite faces add up to 21
  const values: number[] = []
  let next = 20
  normals.forEach((direction, i) => {
    if (values[i]) return
    values[i] = next
    values[normals.findIndex((other) => other.dot(direction) < -0.99)] = 21 - next
    next--
  })
  const plane = new PlaneGeometry(0.26, 0.26)
  values.forEach((value, i) => {
    const label = new Mesh(plane, numberMaterial(value))
    label.quaternion.setFromRotationMatrix(facing(i))
    label.position.copy(centers[i]).addScaledVector(normals[i], bevel + 0.002)
    label.receiveShadow = true
    die.add(label)
  })

  die.quaternion.setFromRotationMatrix(facing(values.indexOf(20))).invert()
  const spinner = new Group()
  spinner.add(die)
  const object = new Group()
  object.add(spinner)

  const axis = new Vector3(0.35, 1, 0.15).normalize()
  // Turns left to make. They are whole at first, so the die stops where it was, showing the 20
  let turns = 0
  return {
    object,
    animate: (_time, delta) => {
      turns = turns < 0.0005 ? 0 : turns * Math.exp(-delta * 1.8)
      spinner.quaternion.setFromAxisAngle(axis, -turns * Math.PI * 2)
    },
    click: (reducedMotion) => {
      if (!reducedMotion) turns = Math.min(turns + 2, 4)
    }
  }
}

/** A thick book, with the spine at the left. A click opens it in the middle, and another one closes it */
export function createBook(): Model {
  const object = new Group()
  const book = new Group()
  object.add(book)
  const box = (width: number, height: number, depth: number, radius: number) =>
    new RoundedBoxGeometry(width, height, depth, 5, radius)

  // The origin of each part is where the pages meet the spine, which is what they turn around
  const hinge = -0.3
  const spine = new Group()
  const front = new Group()
  const back = new Group()
  spine.scale.x = 0.5
  for (const group of [front, back]) group.position.x = hinge
  book.add(spine, front, back)

  spine.add(
    part(cylinder(0.13, 0.94, 0.02), yellow),
    part(cylinder(0.138, 0.06, 0.015), navy, 0, 0.3),
    part(cylinder(0.138, 0.06, 0.015), navy, 0, -0.3)
  )
  for (const [half, side] of [[front, 1], [back, -1]] as const) {
    half.add(
      part(box(0.68, 0.94, 0.045, 0.02), yellow, 0.32, 0, side * 0.108),
      part(box(0.62, 0.86, 0.09, 0.01), cream, 0.31, 0, side * 0.045)
    )
    // Sheets that stick out a little draw lines on the sides of the pages
    for (const z of [0.03, 0.06]) half.add(part(box(0.626, 0.866, 0.008, 0.003), paper, 0.31, 0, side * z))
    // Lines of text, only visible when the book is open
    for (let i = 0; i < 5; i++) {
      const width = i === 4 ? 0.26 : 0.42
      // Both pages start at the left, which is the outer side of the front half
      const x = side === 1 ? 0.52 - width / 2 : 0.1 + width / 2
      half.add(part(box(width, 0.03, 0.008, 0.003), paper, x, 0.2 - i * 0.12))
    }
  }
  // The bookmark, which sticks out of the top
  back.add(part(box(0.075, 0.3, 0.016, 0.007), mint, 0.44, 0.45))

  let open = false
  // From 0, closed, to 1, open
  let progress = 0

  return {
    object,
    animate: (_time, delta) => {
      const step = delta / 0.9
      progress = open ? Math.min(progress + step, 1) : Math.max(progress - step, 0)
      const amount = progress * progress * (3 - 2 * progress)
      const angle = amount * 2.8

      front.rotation.y = -angle
      // The spine turns half as much, and goes behind the pages
      const distance = 0.02 + amount * 0.08
      spine.rotation.y = -angle / 2
      spine.position.set(hinge - Math.cos(angle / 2) * distance, 0, -Math.sin(angle / 2) * distance)
      // An open book is centred on the spine, and both pages face the front
      book.position.x = -hinge * amount
      book.rotation.y = amount * 0.2
    },
    click: (reducedMotion) => {
      open = !open
      if (reducedMotion) progress = open ? 1 : 0
    }
  }
}
