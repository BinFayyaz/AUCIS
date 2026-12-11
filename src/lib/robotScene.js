/**
 * The AUCIS robot mascot (three.js, no React).
 *
 * - Recoloured to the AUCIS palette.
 * - Idle loop + short professional gestures (wave, thumbs-up, nod),
 *   always blended with smooth cross-fades.
 * - Head and body turn gently towards the pointer.
 * - Only renders while it is on screen and the tab is visible.
 *
 * This file pulls in three.js, so it is loaded with a dynamic import()
 * after the page has painted.
 */
import {
  ACESFilmicToneMapping,
  AnimationMixer,
  Box3,
  CanvasTexture,
  Clock,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  LoopOnce,
  LoopRepeat,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  RepeatWrapping,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const PALETTE = {
  Main: { color: '#f4f7fc', roughness: 0.34, metalness: 0.04 }, // white ceramic shell
  Grey: { color: '#0755be', roughness: 0.3, metalness: 0.2 }, // AUCIS blue bands & joints
  Black: { color: '#13233a', roughness: 0.22, metalness: 0.3 }, // navy eyes / details
}

const FADE = 0.4 // seconds for every cross-fade
const BASE_YAW = -0.32 // turned a little towards the page text
const GESTURES = ['Wave', 'ThumbsUp', 'Yes']

// Cheat-code dance: a routine of short sections, each with its own tempo and
// move, so the robot never settles into one repeating loop.
const DANCE_MOVES = {
  // The signature move: profile view, feet sliding back while the body travels forward.
  moonwalk: { speed: 0.9, length: 4.2, x: () => (Math.random() < 0.5 ? -0.62 : 0.62), spin: () => 0 },
  glide: { speed: 1.05, length: 2.4, x: () => (Math.random() < 0.5 ? -0.55 : 0.55), spin: () => 0 },
  spin: { speed: 1.25, length: 1.7, x: () => 0, spin: () => (Math.random() < 0.5 ? -1 : 1) * Math.PI * 2 },
  slow: { speed: 0.6, length: 2.9, x: () => (Math.random() - 0.5) * 0.7, spin: () => 0 }, // slow-motion groove
  burst: { speed: 1.5, length: 1.1, x: () => (Math.random() - 0.5) * 0.45, spin: () => 0 }, // fast feet
  sway: { speed: 0.85, length: 2.2, x: () => (Math.random() - 0.5) * 0.3, spin: () => 0 },
}
const DANCE_KINDS = Object.keys(DANCE_MOVES)
const DISCO_HUES = [330, 190, 275, 48]

/** Mirror-ball floor + orbiting coloured lights for the cheat-code dance. */
function buildDisco(height) {
  const group = new Group()

  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#04060f'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 110; i += 1) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 5 + Math.random() * 16
    const hue = DISCO_HUES[i % DISCO_HUES.length]
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `hsla(${hue}, 100%, 72%, 0.9)`)
    g.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(4, 4)

  const floor = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.002
  floor.scale.setScalar(height * 18)
  group.add(floor)

  const lights = DISCO_HUES.map((hue, i) => {
    const light = new PointLight(new Color(`hsl(${hue}, 100%, 62%)`), 1.35, 0, 0)
    light.userData.phase = (i / DISCO_HUES.length) * Math.PI * 2
    group.add(light)
    return light
  })

  return { group, floor, lights }
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
// Frame-rate independent smoothing.
const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt))

function contactShadow() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(10, 30, 70, 0.32)')
  g.addColorStop(0.55, 'rgba(10, 30, 70, 0.12)')
  g.addColorStop(1, 'rgba(10, 30, 70, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  const mesh = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

export async function createRobotScene(container, { url, onGesture, reducedMotion = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;'
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  const camera = new PerspectiveCamera(28, 1, 0.1, 100)

  scene.add(new HemisphereLight(0xffffff, 0xc9d6ea, 2.1))
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(4, 8, 6)
  scene.add(key)
  const rim = new DirectionalLight(new Color('#7cbaff'), 1.6)
  rim.position.set(-5, 4, -5)
  scene.add(rim)

  const gltf = await new GLTFLoader().loadAsync(url)
  const model = gltf.scene

  // Recolour + collect the head mesh for facial expressions.
  let face = null
  model.traverse((obj) => {
    if (!obj.isMesh) return
    obj.frustumCulled = false
    const spec = PALETTE[obj.material?.name]
    if (spec) {
      const m = obj.material.clone()
      m.color.set(spec.color)
      m.roughness = spec.roughness
      m.metalness = spec.metalness
      obj.material = m
    }
    if (obj.morphTargetDictionary?.Surprised !== undefined) face = obj
  })

  // Stand the model on the floor, centred.
  const box = new Box3().setFromObject(model)
  const size = box.getSize(new Vector3())
  const center = box.getCenter(new Vector3())
  model.position.set(-center.x, -box.min.y, -center.z)
  const height = size.y

  const rig = new Group() // turns as a whole towards the pointer
  rig.rotation.y = BASE_YAW
  rig.add(model)
  scene.add(rig)

  const shadow = contactShadow()
  shadow.scale.setScalar(height * 0.9)
  shadow.position.y = 0.01
  scene.add(shadow)

  let head = null
  let torso = null
  model.traverse((obj) => {
    if (!obj.isBone) return
    if (obj.name === 'Head') head = obj
    if (obj.name === 'Torso') torso = obj
  })

  // Leg bones for the moonwalk. three.js strips dots from glTF node names
  // ("UpperLeg.L" -> "UpperLegL"), and the rig repeats a couple of names, so keep
  // the first of each (the parent of the chain) and remember its rest rotation.
  const legBones = {}
  model.traverse((obj) => {
    if (!obj.isBone || legBones[obj.name]) return
    if (obj.name === 'UpperLegL' || obj.name === 'LowerLegL' || obj.name === 'UpperLegR' || obj.name === 'LowerLegR') {
      legBones[obj.name] = obj
    }
  })
  const legRest = Object.fromEntries(Object.entries(legBones).map(([name, bone]) => [name, bone.quaternion.clone()]))
  const MOON_AXIS = new Vector3(1, 0, 0) // every leg bone bends around its own local X
  const moonTarget = new Quaternion()
  const moonOffset = new Quaternion()
  const _relQ = new Quaternion()
  const _pitchQ = new Quaternion()

  // The feet are rigid meshes hung off the armature root, so they never followed
  // the legs. Hang them on the shins and remember their rest angle.
  const footBones = {}
  model.traverse((obj) => {
    if (!obj.isBone || footBones[obj.name]) return
    if (obj.name === 'FootL' || obj.name === 'FootR') footBones[obj.name] = obj
  })
  model.updateMatrixWorld(true)
  const footRest = {}
  const footRestPos = {}
  const footPivot = {} // shoe centre in shin space: the tilt pivots there, so it never pulls off the leg
  for (const side of ['L', 'R']) {
    const key = `Foot${side}`
    const foot = footBones[key]
    const shin = legBones[`LowerLeg${side}`]
    if (!foot || !shin) continue
    shin.attach(foot)
    footRest[key] = foot.quaternion.clone()
    footRestPos[key] = foot.position.clone()
    // Pivot the tilt on the ankle (top of the shoe) so the shoe stays on the leg.
    const shoe = foot.children.find((child) => child.isMesh)
    if (shoe) {
      const box = new Box3().setFromObject(shoe)
      const ankle = box.getCenter(new Vector3())
      ankle.y = box.max.y
      footPivot[key] = shin.worldToLocal(ankle)
    } else {
      footPivot[key] = footRestPos[key].clone()
    }
  }
  const footLift = { L: 0, R: 0 } // moonwalk heel lift per side
  // (debug hook removed)

  // --- Animation ---
  const mixer = new AnimationMixer(model)
  const actions = {}
  for (const clip of gltf.animations) {
    const action = mixer.clipAction(clip)
    if (clip.name === 'Idle' || clip.name === 'Dance') {
      action.setLoop(LoopRepeat, Infinity)
    } else {
      action.setLoop(LoopOnce, 1)
      action.clampWhenFinished = true
    }
    actions[clip.name] = action
  }
  let active = actions.Idle
  active?.play()

  const fadeTo = (name) => {
    const next = actions[name]
    if (!next || next === active) return
    const prev = active
    active = next
    prev?.fadeOut(FADE)
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(FADE).play()
  }

  let busy = false
  let expression = 0
  let expressionTarget = 0
  let nextAutoAt = 0
  let elapsed = 0

  // Cheat-code dance state
  let dancing = false
  let danceTime = 0
  let danceSectionEnd = 0
  let danceKind = ''
  let danceSide = 0
  let danceSpin = 0
  let danceTempo = 1
  let moonBlend = 0 // how much of the moonwalk leg pose is applied
  let moonTime = 0
  let moonFacing = 0
  let disco = null
  let stageEl = null
  const stageView = { halfWidth: 1 }

  mixer.addEventListener('finished', (e) => {
    if (e.action === actions.Idle) return
    busy = false
    expressionTarget = 0
    fadeTo('Idle')
    nextAutoAt = elapsed + 7 + Math.random() * 4
  })

  /** Play a gesture. Ignored while another gesture is still running unless forced. */
  const gesture = (name, { force = false, message } = {}) => {
    if (dancing || !actions[name] || (busy && !force)) return false
    busy = true
    expressionTarget = name === 'Jump' ? 0.7 : 0
    fadeTo(name)
    onGesture?.(name, message)
    requestRender()
    return true
  }

  // --- Pointer follow ---
  let lookX = 0
  let lookY = 0
  let targetX = 0
  let targetY = 0
  let lastPointerAt = -10
  const applied = { headX: 0, headY: 0, torsoY: 0 }
  let glanceAt = 3

  const onPointerMove = (e) => {
    if (reducedMotion) return
    const r = container.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height * 0.3
    targetX = clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1)
    targetY = clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1)
    lastPointerAt = elapsed
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true })

  // --- Size ---
  /** Full-screen framing used while the robot dances on the whole page. */
  const fitDance = () => {
    if (!stageEl) return
    const w = stageEl.clientWidth || window.innerWidth || 1
    const h = stageEl.clientHeight || window.innerHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const halfFov = (camera.fov * Math.PI) / 360
    const dist = height / (2 * 0.78 * Math.tan(halfFov)) // robot fills ~78% of the screen height
    camera.position.set(0, height * 0.52, dist)
    camera.lookAt(0, height * 0.46, 0)
    camera.updateProjectionMatrix()
    stageView.halfWidth = Math.tan(halfFov) * dist * camera.aspect
    requestRender()
  }

  const fit = () => {
    if (dancing) {
      fitDance()
      return
    }
    const w = container.clientWidth || 1
    const h = container.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const halfFov = (camera.fov * Math.PI) / 360
    // Leave head-room for raised arms; widen the shot on narrow boxes.
    const byHeight = (height * 0.7) / Math.tan(halfFov)
    const byWidth = (height * 0.8) / (Math.tan(halfFov) * camera.aspect)
    const dist = Math.max(byHeight, byWidth)
    camera.position.set(0, height * 0.6, dist)
    camera.lookAt(0, height * 0.5, 0)
    camera.updateProjectionMatrix()
    requestRender()
  }
  const ro = new ResizeObserver(fit)
  ro.observe(container)

  // --- Render loop (runs only while visible) ---
  const clock = new Clock(false)
  let running = false
  let wanted = false
  let renderQueued = false

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05)
    elapsed += dt

    if (!reducedMotion) {
      // Undo last frame's look offsets first, so they never pile up on bones
      // that the current clip does not key.
      if (head) {
        head.rotation.x -= applied.headX
        head.rotation.y -= applied.headY
      }
      if (torso) torso.rotation.y -= applied.torsoY
      mixer.update(dt)

      if (dancing) {
        // No pointer chasing on stage: face the crowd and work the choreography.
        lookX = damp(lookX, 0, 4, dt)
        lookY = damp(lookY, 0, 4, dt)
        updateDance(dt)
      } else {
        // When the pointer has been still for a while, glance around now and then.
        if (elapsed - lastPointerAt > 4) {
          if (elapsed > glanceAt) {
            targetX = (Math.random() - 0.5) * 0.8
            targetY = (Math.random() - 0.6) * 0.3
            glanceAt = elapsed + 2.5 + Math.random() * 3
          }
        }

        const follow = busy ? 0.35 : 1
        lookX = damp(lookX, targetX * follow, 4, dt)
        lookY = damp(lookY, targetY * follow, 4, dt)
        rig.rotation.y = BASE_YAW + lookX * 0.35
      }

      applied.torsoY = lookX * 0.18
      applied.headY = lookX * 0.55
      applied.headX = lookY * 0.28
      if (torso) torso.rotation.y += applied.torsoY
      if (head) {
        head.rotation.y += applied.headY
        head.rotation.x += applied.headX
      }

      expression = damp(expression, expressionTarget, 6, dt)
      if (face) face.morphTargetInfluences[face.morphTargetDictionary.Surprised] = expression

      if (!busy && nextAutoAt && elapsed > nextAutoAt) {
        gesture(GESTURES[Math.floor(Math.random() * GESTURES.length)])
      }
    } else if (!frame.posed) {
      mixer.update(0.8) // one calm idle pose
      frame.posed = true
    }

    applyFeet()

    renderer.render(scene, camera)
  }

  /** Pick the next routine section: new tempo, new move, never the same twice in a row. */
  function nextDanceSection() {
    let kind = danceKind
    while (kind === danceKind) kind = DANCE_KINDS[Math.floor(Math.random() * DANCE_KINDS.length)]
    danceKind = kind
    const move = DANCE_MOVES[kind]
    danceTempo = move.speed
    danceSide = move.x()
    danceSpin += move.spin()
    danceSectionEnd = danceTime + move.length * (0.85 + Math.random() * 0.3)
    actions.Dance?.setEffectiveTimeScale(danceTempo)
    if (kind === 'moonwalk') {
      moonTime = 0
      moonFacing = -Math.sign(danceSide) * (Math.PI / 2) // profile view, facing against the glide
    }
  }

  /**
   * Moonwalk legs for one side at cycle position q (0 = trailing behind, 0.5 = under the body).
   * The hip swings back and the knee bends on the return, so the foot slides along the floor.
   */
  function poseMoonLeg(upperName, lowerName, q) {
    const turn = q * Math.PI * 2
    const hip = 0.24 * Math.cos(turn)
    const knee = 0.05 + 0.28 * Math.max(0, Math.sin(turn))
    // Heel up on the ball of the foot while the leg swings through.
    footLift[upperName.endsWith('L') ? 'L' : 'R'] = moonBlend * 0.3 * Math.max(0, Math.sin(turn))
    const upper = legBones[upperName]
    const lower = legBones[lowerName]
    if (upper) {
      moonTarget.copy(legRest[upperName]).multiply(moonOffset.setFromAxisAngle(MOON_AXIS, hip))
      upper.quaternion.slerp(moonTarget, moonBlend)
    }
    if (lower) {
      moonTarget.copy(legRest[lowerName]).multiply(moonOffset.setFromAxisAngle(MOON_AXIS, knee))
      lower.quaternion.slerp(moonTarget, moonBlend)
    }
  }

  /**
   * Ankle work: cancel the leg's pitch so the sole stays flat on the floor, then
   * roll the heel up by the current lift. Also keeps the feet tracking the legs.
   */
  function applyFeet() {
    for (const side of ['L', 'R']) {
      const foot = footBones[`Foot${side}`]
      const thigh = legBones[`UpperLeg${side}`]
      const shin = legBones[`LowerLeg${side}`]
      if (!foot || !thigh || !shin) continue
      _relQ.copy(legRest[`UpperLeg${side}`]).invert().multiply(thigh.quaternion)
      const thighPitch = 2 * Math.atan2(_relQ.x, _relQ.w)
      _relQ.copy(legRest[`LowerLeg${side}`]).invert().multiply(shin.quaternion)
      const shinPitch = 2 * Math.atan2(_relQ.x, _relQ.w)
      const pitch = -(thighPitch + shinPitch) + footLift[side]
      const key = `Foot${side}`
      _pitchQ.setFromAxisAngle(MOON_AXIS, pitch)
      foot.quaternion.copy(footRest[key]).premultiply(_pitchQ)
      foot.position.copy(footRestPos[key]).sub(footPivot[key]).applyQuaternion(_pitchQ).add(footPivot[key])
    }
  }

  /** Move the robot across the whole page and keep the disco lights running. */
  function updateDance(dt) {
    danceTime += dt
    if (danceTime >= danceSectionEnd) nextDanceSection()

    const moon = danceKind === 'moonwalk'
    moonBlend = damp(moonBlend, moon ? 1 : 0, 5, dt)
    if (moon) moonTime += dt

    const maxX = Math.max(0, stageView.halfWidth - height * 0.34)
    rig.position.x = damp(rig.position.x, danceSide * maxX, moon ? 1.6 : 2.4, dt)
    rig.rotation.y = damp(rig.rotation.y, moon ? moonFacing : danceSpin, moon ? 3 : 2.2, dt)
    rig.rotation.z = damp(rig.rotation.z, moon ? 0 : -danceSide * 0.07, 2.6, dt)

    let dip = 0.03 * moonBlend
    if (moonBlend > 0.01) {
      const cycle = (moonTime / 1.15) % 1
      poseMoonLeg('UpperLegL', 'LowerLegL', cycle)
      poseMoonLeg('UpperLegR', 'LowerLegR', (cycle + 0.5) % 1)
    } else {
      footLift.L = 0
      footLift.R = 0
      // Keep the legs working between the big moves: the knees pump on the beat
      // and the body dips with them, so the feet stay on the floor.
      const bend = 0.06 + 0.4 * (0.5 + 0.5 * Math.sin(danceTime * 6 * danceTempo))
      for (const name of ['LowerLegL', 'LowerLegR']) {
        const lower = legBones[name]
        if (!lower) continue
        moonTarget.copy(legRest[name]).multiply(moonOffset.setFromAxisAngle(MOON_AXIS, bend))
        lower.quaternion.slerp(moonTarget, 0.85)
      }
      dip = 0.88 * (1 - Math.cos(bend)) // shin length: a bent knee lifts the foot, so drop the body by it
    }
    rig.position.y = damp(rig.position.y, -dip, 6, dt)

    if (!disco) return
    const radius = height * 2.6
    disco.lights.forEach((light, i) => {
      const angle = danceTime * 1.7 * danceTempo + light.userData.phase
      light.position.set(
        Math.cos(angle) * radius,
        height * (1.7 + 0.45 * Math.sin(angle * 1.7 + i)),
        Math.sin(angle) * radius,
      )
      light.color.setHSL((danceTime * 0.22 + i * 0.25) % 1, 1, 0.6)
    })
    disco.floor.rotation.z += dt * 0.22 * danceTempo
  }

  /** Cheat code: dance on the whole page. Returns false when it cannot start. */
  const dance = () => {
    if (reducedMotion || dancing || !actions.Dance) return false
    dancing = true
    busy = true
    expressionTarget = 0.6
    danceTime = 0
    danceKind = 'moonwalk' // the show opens with the signature move
    danceSide = Math.random() < 0.5 ? -0.62 : 0.62
    moonTime = 0
    moonBlend = 0
    moonFacing = -Math.sign(danceSide) * (Math.PI / 2)
    danceSectionEnd = DANCE_MOVES.moonwalk.length
    danceSpin = 0
    danceTempo = DANCE_MOVES.moonwalk.speed
    rig.position.x = 0
    rig.position.y = 0
    rig.rotation.z = 0
    fadeTo('Dance')
    actions.Dance.setEffectiveTimeScale(danceTempo)

    if (!disco) disco = buildDisco(height)
    scene.add(disco.group)

    // The robot leaves its card: the canvas moves to a full-page stage.
    stageEl = document.createElement('div')
    stageEl.className = 'robot-dance-stage'
    stageEl.appendChild(renderer.domElement)
    document.body.appendChild(stageEl)
    fitDance()
    window.addEventListener('resize', fitDance)
    sync()
    requestRender()
    return true
  }

  const stopDance = () => {
    if (!dancing) return
    dancing = false
    busy = false
    expressionTarget = 0
    nextAutoAt = elapsed + 6
    fadeTo('Idle')

    if (disco) scene.remove(disco.group)
    window.removeEventListener('resize', fitDance)
    if (stageEl) {
      container.appendChild(renderer.domElement)
      stageEl.remove()
      stageEl = null
    }
    rig.position.x = 0
    rig.position.y = 0
    rig.rotation.set(0, BASE_YAW, 0)
    fit()
    requestRender()
  }

  function start() {
    if (running || reducedMotion) return
    running = true
    clock.start()
    renderer.setAnimationLoop(frame)
  }

  function stop() {
    if (!running) return
    running = false
    clock.stop()
    renderer.setAnimationLoop(null)
  }

  function requestRender() {
    if (running || renderQueued) return
    renderQueued = true
    requestAnimationFrame(() => {
      renderQueued = false
      if (!running) frame()
    })
  }

  const sync = () => ((dancing || wanted) && !document.hidden ? start() : stop())
  document.addEventListener('visibilitychange', sync)

  fit()
  frame()

  return {
    gesture,
    /** Call with true when the robot is on screen, false when it is not. */
    setActive(on) {
      wanted = on
      sync()
    },
    /** Opening wave, a moment after the robot first appears. */
    greet(message) {
      nextAutoAt = elapsed + 9
      if (reducedMotion) return
      setTimeout(() => gesture('Wave', { force: true, message }), 350)
    },
    dance,
    stopDance,
    isDancing: () => dancing,
    dispose() {
      if (dancing) stopDance()
      if (disco && !disco.group.parent) scene.add(disco.group) // let the sweep below free it too
      stop()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', sync)
      mixer.stopAllAction()
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
        mats.forEach((m) => {
          m.map?.dispose()
          m.dispose()
        })
      })
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
