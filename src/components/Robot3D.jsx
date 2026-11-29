
import { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import './Robot3D.css'
import RobotScroll from './RobotScroll.jsx'
import { ARM_REACH } from '../lib/joinSequence.js'

// ---------------------------------------------------------------------------
// AUCIS Robot Palette — refined ceramic white, blue-grey and royal blue.
// ---------------------------------------------------------------------------
const CERAMIC = '#f1f5fc'
const CERAMIC_WARM = '#bdcce0'
const NAVY = '#102440'
const DEEP = '#16365f'
const SAND = '#91a8c4'
const TEAL = '#1769d2'
const TEAL_LIGHT = '#a4c9f5'

// ---------------------------------------------------------------------------
// Studio reflections
// ---------------------------------------------------------------------------
function StudioEnvironment() {
  const { gl, scene } = useThree()

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const texture = pmrem.fromScene(room, 0.04).texture

    scene.environment = texture
    scene.environmentIntensity = 0.55

    return () => {
      scene.environment = null
      texture.dispose()
      pmrem.dispose()
      room.traverse((node) => {
        node.geometry?.dispose()
        node.material?.dispose()
      })
    }
  }, [gl, scene])

  return null
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)

    sync()
    mq.addEventListener('change', sync)

    return () => mq.removeEventListener('change', sync)
  }, [])

  return reduced
}

// ---------------------------------------------------------------------------
// Reusable materials
// ---------------------------------------------------------------------------
function CeramicMaterial({ color = CERAMIC }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.24}
      metalness={0.12}
      clearcoat={1}
      clearcoatRoughness={0.16}
    />
  )
}

function MechanicalMaterial() {
  return (
    <meshPhysicalMaterial
      color={NAVY}
      roughness={0.27}
      metalness={0.72}
      clearcoat={0.9}
      clearcoatRoughness={0.18}
    />
  )
}

// ---------------------------------------------------------------------------
// Arm
// ---------------------------------------------------------------------------
function Arm({ side = 1, armRef, elbowRef, children }) {
  return (
    <group
      ref={armRef}
      position={[0.56 * side, 0.4, 0]}
      rotation={[0, 0, -0.26 * side]}
    >
      {/* Shoulder cap */}
      <mesh>
        <sphereGeometry args={[0.17, 48, 48]} />
        <MechanicalMaterial />
      </mesh>

      {/* Shoulder accent ring */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.17, 0.014, 16, 64]} />
        <meshStandardMaterial
          color={TEAL}
          emissive={TEAL}
          emissiveIntensity={0.55}
          toneMapped={false}
        />
      </mesh>

      {/* Upper arm */}
      <mesh position={[0.02 * side, -0.24, 0]}>
        <capsuleGeometry args={[0.1, 0.22, 12, 32]} />
        <CeramicMaterial />
      </mesh>

      {/* Elbow */}
      <group ref={elbowRef} position={[0.02 * side, -0.44, 0]}>
        <mesh>
          <sphereGeometry args={[0.105, 40, 40]} />
          <MechanicalMaterial />
        </mesh>

        {/* Forearm */}
        <mesh
          position={[0.04 * side, -0.19, 0.05]}
          rotation={[0.18, 0, -0.16 * side]}
        >
          <capsuleGeometry args={[0.082, 0.2, 12, 32]} />
          <CeramicMaterial color={CERAMIC_WARM} />
        </mesh>

        {children}

        {/* Palm */}
        <mesh position={[0.08 * side, -0.39, 0.1]}>
          <sphereGeometry args={[0.095, 40, 40]} />
          <MechanicalMaterial />
        </mesh>

        {/* Palm indicator */}
        <mesh position={[0.08 * side, -0.43, 0.16]}>
          <sphereGeometry args={[0.028, 24, 24]} />
          <meshStandardMaterial
            color={TEAL_LIGHT}
            emissive={TEAL}
            emissiveIntensity={1.05}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Leg
// ---------------------------------------------------------------------------
function Leg({ side = 1, hipRef, kneeRef, footRef }) {
  return (
    <group
      ref={hipRef}
      position={[0.215 * side, -0.5, 0]}
      rotation={[0, 0, 0.1 * side]}
    >
      {/* Hip cap */}
      <mesh>
        <sphereGeometry args={[0.125, 40, 40]} />
        <MechanicalMaterial />
      </mesh>

      {/* Thigh */}
      <mesh position={[0, -0.145, 0]}>
        <capsuleGeometry args={[0.082, 0.17, 12, 32]} />
        <CeramicMaterial />
      </mesh>

      {/* Knee */}
      <group ref={kneeRef} position={[0, -0.29, 0]}>
        <mesh>
          <sphereGeometry args={[0.092, 40, 40]} />
          <MechanicalMaterial />
        </mesh>

        {/* Knee accent ring */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.1, 0.01, 16, 48]} />
          <meshStandardMaterial
            color={TEAL}
            emissive={TEAL}
            emissiveIntensity={0.5}
            toneMapped={false}
          />
        </mesh>

        {/* Shin */}
        <mesh position={[0, -0.135, 0]}>
          <capsuleGeometry args={[0.07, 0.15, 12, 32]} />
          <CeramicMaterial color={CERAMIC_WARM} />
        </mesh>

        {/* Ankle and foot */}
        <group ref={footRef} position={[0, -0.27, 0]}>
          <mesh>
            <sphereGeometry args={[0.072, 32, 32]} />
            <MechanicalMaterial />
          </mesh>

          <mesh
            position={[0, -0.05, 0.055]}
            scale={[0.11, 0.055, 0.16]}
          >
            <sphereGeometry args={[1, 40, 40]} />
            <CeramicMaterial />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Animation helpers
// ---------------------------------------------------------------------------
function smooth(t) {
  return t * t * (3 - 2 * t)
}

function idleArmTargets(anim, elapsed, t, side) {
  const rest = { rz: -0.26 * side, rx: 0, ez: 0, ex: 0 }

  const raise = (angle, p, extra = {}) => ({
    rz: (-0.26 + (angle + 0.26) * p) * side,
    rx: (extra.rx ?? 0) * p,
    ez: (extra.ez ?? 0) * side * p,
    ex: (extra.ex ?? 0) * p,
  })

  if (anim === 'apple-juggle') {
    if (elapsed < 1.5) return rest

    if (elapsed < 7) {
      const frac = (elapsed - 1.5) % 1
      const bounce = 4 * frac * (1 - frac)

      return {
        rz: 0.55 * side,
        rx: -1.05 - bounce * 0.22,
        ez: -0.45 * side,
        ex: -0.15,
      }
    }

    if (elapsed < 8) {
      return { rz: 2.15 * side, rx: -0.3, ez: -0.2 * side, ex: -0.1 }
    }

    const p = smooth(Math.min(1, (elapsed - 8) / 0.5))

    return {
      rz: (2.15 - (2.15 + 0.26) * p) * side,
      rx: -0.3 * (1 - p),
      ez: -0.2 * side * (1 - p),
      ex: -0.1 * (1 - p),
    }
  }

  if (anim === 'twirl') {
    if (elapsed < 0.5) {
      return raise(2.2, smooth(elapsed / 0.5), { rx: -0.3, ez: -0.2 })
    }

    if (elapsed < 4) {
      return { rz: 2.2 * side, rx: -0.3, ez: -0.2 * side, ex: 0 }
    }

    const p = smooth(Math.min(1, (elapsed - 4) / 0.6))

    return {
      rz: (2.2 - (2.2 + 0.26) * p) * side,
      rx: -0.3 * (1 - p),
      ez: -0.2 * side * (1 - p),
      ex: 0,
    }
  }

  if (anim === 'greeting') {
    if (side > 0) {
      const up = elapsed < 0.35 ? smooth(elapsed / 0.35) : 1
      const down = elapsed > 2.8
        ? 1 - smooth(Math.min(1, (elapsed - 2.8) / 0.6))
        : 1

      const lift = up * down
      const wave = elapsed > 0.35 && elapsed < 2.8
        ? Math.sin((elapsed - 0.35) * 7) * 0.45
        : 0

      return {
        rz: (-0.26 + (2.5 + 0.26) * lift) * side,
        rx: -0.25 * lift,
        ez: (-0.35 + wave) * lift,
        ex: -0.15 * lift,
      }
    }

    return {
      rz: -0.26 * side,
      rx: 0,
      ez: Math.sin(elapsed * 2) * 0.08,
      ex: 0,
    }
  }

  if (anim === 'stretch') {
    if (elapsed < 0.8) {
      return raise(2.85, smooth(elapsed / 0.8), { rx: -0.15, ez: -0.1 })
    }

    if (elapsed < 3) {
      return { rz: 2.85 * side, rx: -0.15, ez: -0.1 * side, ex: 0 }
    }

    const p = smooth(Math.min(1, (elapsed - 3) / 0.8))

    return {
      rz: (2.85 - (2.85 + 0.26) * p) * side,
      rx: -0.15 * (1 - p),
      ez: -0.1 * side * (1 - p),
      ex: 0,
    }
  }

  if (anim === 'look-around') return rest

  if (anim === 'bounce') {
    return {
      rz: (-0.26 + Math.sin(elapsed * 4) * 0.15) * side,
      rx: 0,
      ez: 0,
      ex: 0,
    }
  }

  if (anim === 'clap') {
    const open = elapsed < 0.5
      ? smooth(elapsed / 0.5)
      : elapsed > 3.5
        ? 1 - smooth(Math.min(1, (elapsed - 3.5) / 0.5))
        : 1

    const clapOpen = elapsed > 0.5 && elapsed < 3.5
      ? Math.abs(Math.sin((elapsed * Math.PI) / 0.5))
      : 0

    return {
      rz: 0.15 * side * open,
      rx: -0.8 * open,
      ez: (-0.8 + clapOpen * 0.35) * side * open,
      ex: -0.25 * open,
    }
  }

  if (anim === 'shrug') {
    const p = elapsed < 0.6
      ? smooth(elapsed / 0.6)
      : elapsed > 2.2
        ? 1 - smooth(Math.min(1, (elapsed - 2.2) / 0.6))
        : 1

    return {
      rz: (-0.26 + 1.5 * p) * side,
      rx: -0.45 * p,
      ez: -0.95 * side * p,
      ex: -0.3 * p,
    }
  }

  if (anim === 'nod') {
    return {
      rz: (-0.26 + Math.sin(elapsed * 5) * 0.05) * side,
      rx: -0.06,
      ez: 0,
      ex: 0,
    }
  }

  if (anim === 'peek') {
    const p = elapsed < 0.7
      ? smooth(elapsed / 0.7)
      : elapsed > 2.4
        ? 1 - smooth(Math.min(1, (elapsed - 2.4) / 0.7))
        : 1

    return {
      rz: (-0.26 + 0.24 * p) * side,
      rx: 0.35 * p,
      ez: 0.2 * side * p,
      ex: 0,
    }
  }

  if (anim === 'foot-tap') {
    const p = elapsed < 0.5
      ? smooth(elapsed / 0.5)
      : elapsed > 2.5
        ? 1 - smooth(Math.min(1, (elapsed - 2.5) / 0.5))
        : 1

    return {
      rz: (-0.26 + 1.1 * p) * side,
      rx: -0.2 * p,
      ez: -0.45 * side * p,
      ex: -0.1 * p,
    }
  }

  return rest
}

// ---------------------------------------------------------------------------
// Robot
// ---------------------------------------------------------------------------
function Robot({ reduced, externalPose, motionRef, pose: stance, idleAnimation, armsOnly }) {
  const recumbent = stance === 'recumbent'

  const body = useRef(null)
  const head = useRef(null)
  const core = useRef(null)
  const [pose, setPose] = useState('idle')
  const poseTimer = useRef(null)

  const leftArmRef = useRef(null)
  const rightArmRef = useRef(null)
  const leftElbowRef = useRef(null)
  const rightElbowRef = useRef(null)

  const rightHip = useRef(null)
  const rightKnee = useRef(null)
  const rightFoot = useRef(null)
  const leftHip = useRef(null)
  const leftKnee = useRef(null)
  const leftFoot = useRef(null)

  const gait = useRef({ phase: 0, amplitude: 0 })
  const idleState = useRef({ name: null, startTime: 0 })
  const appleGroup = useRef(null)
  const particleRef = useRef(null)

  const pointer = useRef({ x: 0, y: 0 })
  const aim = useRef({ x: 0, y: 0 })

  const torsoGeometry = useMemo(() => {
    const profile = [
      [0, -0.36],
      [0.3, -0.3],
      [0.44, -0.16],
      [0.5, 0.05],
      [0.5, 0.28],
      [0.43, 0.48],
      [0.26, 0.59],
      [0, 0.61],
    ].map(([x, y]) => new THREE.Vector2(x, y))

    return new THREE.LatheGeometry(profile, 96)
  }, [])

  useEffect(() => () => torsoGeometry.dispose(), [torsoGeometry])

  useEffect(() => {
    const onMove = (event) => {
      aim.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      }
    }

    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const triggerPose = (newPose) => {
    if (externalPose) return

    setPose(newPose)

    if (poseTimer.current) clearTimeout(poseTimer.current)

    poseTimer.current = setTimeout(() => setPose('idle'), 2500)
  }

  useEffect(() => () => clearTimeout(poseTimer.current), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const ease = Math.min(delta, 0.05)
    const eff = externalPose || pose

    if (reduced) {
      pointer.current.x = THREE.MathUtils.damp(pointer.current.x, 0, 4, ease)
      pointer.current.y = THREE.MathUtils.damp(pointer.current.y, 0, 4, ease)
    } else {
      pointer.current.x = THREE.MathUtils.damp(pointer.current.x, aim.current.x, 2.6, ease)
      pointer.current.y = THREE.MathUtils.damp(pointer.current.y, aim.current.y, 2.6, ease)
    }

    // Gait
    const travel = recumbent ? 0 : motionRef?.current?.speed || 0
    const covered = recumbent || reduced ? 0 : motionRef?.current?.distance || 0
    const gaitTarget = reduced || recumbent ? 0 : Math.min(1, travel / 160)

    gait.current.amplitude = THREE.MathUtils.damp(gait.current.amplitude, gaitTarget, 5, ease)

    if (!reduced) gait.current.phase += Math.min(0.6, covered * 0.02)

    const stride = gait.current.amplitude

    // Idle animation tracking
    if (idleAnimation !== idleState.current.name) {
      idleState.current = { name: idleAnimation, startTime: t }
    }

    const idleElapsed = idleState.current.name ? t - idleState.current.startTime : -1
    const idleActive = idleAnimation && !externalPose && !recumbent && idleElapsed >= 0

    // Body
    if (recumbent && body.current) {
      body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, Math.PI / 2, 3, ease)
      body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, 0, 4, ease)
      body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 4, ease)
      body.current.position.x = THREE.MathUtils.damp(body.current.position.x, 0.25, 4, ease)
      body.current.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.02
    } else if (body.current) {
      if (idleActive) {
        body.current.position.x = THREE.MathUtils.damp(body.current.position.x, 0, 8, ease)
        body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, 0, 8, ease)
        body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, 0, 8, ease)
        body.current.position.y = THREE.MathUtils.damp(body.current.position.y, 0, 8, ease)

        if (idleAnimation === 'twirl') {
          if (idleElapsed < 0.5) {
            body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
          } else if (idleElapsed < 4) {
            body.current.rotation.y = ((idleElapsed - 0.5) / 3.5) * Math.PI * 4
          } else {
            body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 6, ease)
          }
        } else if (idleAnimation === 'bounce') {
          body.current.position.y = Math.abs(Math.sin(idleElapsed * 4)) * 0.12
          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        } else if (idleAnimation === 'stretch') {
          if (idleElapsed > 0.8 && idleElapsed < 3) {
            body.current.position.y = 0.06
          }

          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        } else if (idleAnimation === 'peek') {
          const p = idleElapsed < 0.7
            ? smooth(idleElapsed / 0.7)
            : idleElapsed > 2.4
              ? 1 - smooth(Math.min(1, (idleElapsed - 2.4) / 0.7))
              : 1

          body.current.rotation.x = THREE.MathUtils.damp(body.current.rotation.x, 0.34 * p, 6, ease)
          body.current.rotation.z = THREE.MathUtils.damp(body.current.rotation.z, 0, 8, ease)
          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
          body.current.position.y = THREE.MathUtils.damp(body.current.position.y, -0.05 * p, 6, ease)
        } else if (idleAnimation === 'shrug') {
          const p = idleElapsed < 0.6
            ? smooth(idleElapsed / 0.6)
            : idleElapsed > 2.2
              ? 1 - smooth(Math.min(1, (idleElapsed - 2.2) / 0.6))
              : 1

          body.current.position.y = THREE.MathUtils.damp(body.current.position.y, 0.09 * p, 6, ease)
          body.current.rotation.z = Math.sin(idleElapsed * 6) * 0.015 * p
          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        } else if (idleAnimation === 'nod') {
          body.current.position.y = THREE.MathUtils.damp(
            body.current.position.y,
            -0.03 * Math.abs(Math.sin(idleElapsed * 5)),
            8,
            ease,
          )

          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        } else if (idleAnimation === 'foot-tap') {
          body.current.rotation.z = Math.sin(idleElapsed * 6) * 0.03
          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        } else {
          body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, 0, 8, ease)
        }
      } else {
        body.current.position.y = reduced ? 0 : stride * Math.sin(gait.current.phase * 2) * 0.04

         // Subtle torso orientation — the head does most of the looking.
body.current.rotation.y = reduced || externalPose
  ? 0
  : Math.sin(t * 0.32) * 0.055 + pointer.current.x * 0.12

// Gentle breathing and balance.
body.current.rotation.x = reduced || externalPose
  ? 0
  : Math.cos(t * 0.55) * 0.018 - pointer.current.y * 0.045

        if (eff === 'giggle') {
          body.current.rotation.z = Math.sin(t * 28) * 0.1
          body.current.position.x = Math.sin(t * 28) * 0.04
        } else {
          body.current.rotation.z = reduced
            ? 0
            : Math.sin(t * 0.55) * 0.03 + stride * Math.sin(gait.current.phase) * 0.035

          body.current.position.x = THREE.MathUtils.damp(body.current.position.x, 0, 8, ease)
        }
      }
    }

    // Arms
    const roll = !reduced ? Math.sin(t * 10) * 0.22 : 0

    const armTargets = (side) => {
      if (recumbent) {
        return side > 0
          ? { rz: -0.45, rx: -1.15, ez: -0.55, ex: -0.25 }
          : { rz: -0.35, rx: -0.45, ez: 0.35, ex: -0.3 }
      }

      if (eff === 'hands-to-head') {
        return { rz: 2.3 * side, rx: -0.18, ez: -0.35 * side, ex: -0.15 }
      }

      if (eff === 'hands-down') {
        return { rz: 0, rx: 0, ez: 0, ex: 0, scale: ARM_REACH }
      }

      if (eff === 'holding-scroll') {
        return side > 0
          ? { rz: -0.45, rx: -1.1, ez: -0.55, ex: -0.35 }
          : { rz: 0.26, rx: 0, ez: 0, ex: 0 }
      }

      if (eff === 'rolling') {
        return { rz: -0.65 * side, rx: side * roll, ez: 0, ex: 0 }
      }

      if (!reduced && !externalPose) {
        if (stride < 0.08) {
          const phase = t * 1.15 + side * 0.9
          const secondary = t * 1.7 + side * 1.4
          const shoulderSway = Math.sin(phase) * 0.065
          const elbowBend = Math.sin(secondary) * 0.11

          const littleGesture = Math.max(
            0,
            Math.sin(t * 0.65 + side * 1.8),
          ) * 0.07

          return {
            rz: (-0.26 + shoulderSway + littleGesture) * side,
            rx: -0.035 + Math.sin(phase * 0.7) * 0.035,
            ez: (elbowBend - 0.035) * side,
            ex: Math.sin(secondary) * 0.045,
          }
        }

        const walkingSwing = Math.sin(
          gait.current.phase + (side > 0 ? Math.PI : 0),
        ) * stride * 0.24

        return {
          rz: (-0.26 + walkingSwing) * side,
          rx: 0,
          ez: Math.sin(gait.current.phase + side) * stride * 0.12 * side,
          ex: 0,
        }
      }

      return { rz: -0.26 * side, rx: 0, ez: 0, ex: 0 }
    }

    const resolveArms = (side) => {
      if (idleActive) {
        return idleArmTargets(idleAnimation, idleElapsed, t, side)
      }

      return armTargets(side)
    }

    const poseArm = (arm, elbow, targets) => {
      if (arm) {
        arm.rotation.z = THREE.MathUtils.damp(arm.rotation.z, targets.rz, 8, ease)
        arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, targets.rx, 8, ease)
        arm.scale.y = THREE.MathUtils.damp(arm.scale.y, targets.scale ?? 1, 8, ease)
      }

      if (elbow) {
        elbow.rotation.z = THREE.MathUtils.damp(elbow.rotation.z, targets.ez, 8, ease)
        elbow.rotation.x = THREE.MathUtils.damp(elbow.rotation.x, targets.ex, 8, ease)
      }
    }

    poseArm(rightArmRef.current, rightElbowRef.current, resolveArms(1))
    poseArm(leftArmRef.current, leftElbowRef.current, resolveArms(-1))

    // Apple-juggle prop animation
    if (appleGroup.current && particleRef.current) {
      const apple = appleGroup.current
      const particle = particleRef.current

      apple.visible = false
      particle.visible = false

      if (idleAnimation === 'apple-juggle' && idleElapsed >= 0) {
        const e = idleElapsed

        if (e < 1) {
          particle.visible = true
          const s = smooth(e)
          particle.scale.setScalar(s)
          particle.material.opacity = s
          particle.material.emissiveIntensity = 3
          particle.position.set(0, 0.3, 0.62)
        } else if (e < 1.5) {
          particle.visible = true
          const p = (e - 1) / 0.5
          particle.scale.setScalar(1 + p * 1.6)
          particle.material.opacity = 1 - p
          particle.material.emissiveIntensity = 3 + p * 6
          particle.position.set(0, 0.3, 0.62)
        } else if (e < 2) {
          apple.visible = true
          const s = smooth((e - 1.5) / 0.5)
          apple.scale.setScalar(s)
          apple.position.set(0, 0.3, 0.62)
        } else if (e < 7) {
          apple.visible = true
          apple.scale.setScalar(1)
          const frac = (e - 2) % 1
          const y = 0.3 + 0.4 * 4 * frac * (1 - frac)
          apple.position.set(0, y, 0.62)
        } else if (e < 8) {
          apple.visible = true
          apple.scale.setScalar(1)
          const p = e - 7
          apple.position.set(0, 0.3 + 1.5 * p, 0.62)
        } else if (e < 8.5) {
          apple.visible = true
          const s = 1 - (e - 8) / 0.5
          apple.scale.setScalar(Math.max(0, s))
          apple.position.set(0, 1.8, 0.62)
        } else if (e < 9) {
          particle.visible = true
          const s = smooth((e - 8.5) / 0.5)
          particle.scale.setScalar(s)
          particle.material.opacity = s
          particle.material.emissiveIntensity = 3
          particle.position.set(0, 1.8, 0.62)
        } else if (e < 10) {
          particle.visible = true
          particle.scale.setScalar(1)
          particle.material.opacity = 1 - (e - 9)
          particle.position.set(0, 1.8, 0.62)
        }
      }
    }

    // Legs
    const phase = gait.current.phase
    const idleSway = 0.06 * (1 - stride)

    const poseLeg = (hip, knee, foot, hipAngle, kneeBend, footAngle, lift = 0) => {
      if (!hip || !knee) return

      const bend = kneeBend ?? 0.14 + Math.max(0, -hipAngle) * 0.9

      hip.rotation.x = hipAngle
      hip.position.y = -0.5 + lift
      knee.rotation.x = bend

      if (foot) foot.rotation.x = footAngle ?? -(hipAngle + bend) * 0.6
    }

    const stepLeg = (hip, knee, foot, theta, sway) => {
      const forward = Math.cos(theta)
      const swinging = Math.max(0, -Math.sin(theta))
      const pushing = Math.max(0, -forward)

      const hipAngle = forward * 0.8 * stride + sway
      const bend = 0.15 + (swinging * 0.9 + pushing * 0.18) * stride
      const footAngle = -(hipAngle + bend) * 0.6 + (pushing * 0.35 - swinging * 0.28) * stride

      poseLeg(hip, knee, foot, hipAngle, bend, footAngle, swinging * 0.05 * stride)
    }

    const restBreath = reduced ? 0 : Math.sin(t * 0.9) * 0.04
    const tapping = idleActive && idleAnimation === 'foot-tap'
    const tap = tapping ? Math.abs(Math.sin(idleElapsed * 6)) : 0

    if (recumbent || tapping) {
      poseLeg(
        rightHip.current,
        rightKnee.current,
        rightFoot.current,
        tapping ? 0.16 + tap * 0.32 : 0.3 + restBreath,
        tapping ? 0.3 + tap * 0.6 : 0.58,
      )

      poseLeg(
        leftHip.current,
        leftKnee.current,
        leftFoot.current,
        recumbent ? 0.1 + restBreath : Math.sin(t * 1.2 + 1.7) * idleSway,
        recumbent ? 0.24 : undefined,
      )
    } else {
      stepLeg(rightHip.current, rightKnee.current, rightFoot.current, phase, Math.sin(t * 1.2) * idleSway)
      stepLeg(leftHip.current, leftKnee.current, leftFoot.current, phase + Math.PI, Math.sin(t * 1.2 + 1.7) * idleSway)
    }

    // Head
    if (head.current) {
      if (recumbent) {
        head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, 0, 4, ease)
        head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0.1, 4, ease)
        head.current.rotation.z = reduced ? 0 : Math.sin(t * 0.9) * 0.03
      } else if (idleActive) {
        if (idleAnimation === 'look-around') {
          head.current.rotation.y = Math.sin(idleElapsed * 1.5) * 0.6
          head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0, 8, ease)
          head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, 0, 8, ease)
        } else if (idleAnimation === 'nod') {
          head.current.rotation.x = THREE.MathUtils.damp(
            head.current.rotation.x,
            0.08 + Math.sin(idleElapsed * 5) * 0.28,
            12,
            ease,
          )

          head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, 0, 8, ease)
          head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, 0, 8, ease)
        } else if (idleAnimation === 'peek') {
          head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, -0.18, 8, ease)
          head.current.rotation.y = Math.sin(idleElapsed * 1.6) * 0.18
          head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, 0.06, 8, ease)
        } else if (idleAnimation === 'shrug') {
          head.current.rotation.z = Math.sin(idleElapsed * 3) * 0.06
          head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, 0, 8, ease)
          head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0, 8, ease)
        } else if (idleAnimation === 'foot-tap') {
          head.current.rotation.z = Math.sin(idleElapsed * 6) * 0.04
          head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, 0, 8, ease)
          head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0, 8, ease)
        } else {
          head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, 0, 8, ease)
          head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, 0, 8, ease)
          head.current.rotation.z = THREE.MathUtils.damp(head.current.rotation.z, 0, 8, ease)
        }
      } else {
        const facing = reduced ? 0 : motionRef?.current?.facing || 0
        const turn = reduced ? 0 : motionRef?.current?.turn || 0

         // The head pays more attention to the content area.
const contentLook = facing * 0.32

// Slightly anticipates the robot's direction of movement.
const movementLook = turn * 0.12

// Natural pointer tracking with a gentle independent idle motion.
const naturalLook =
  pointer.current.x * 0.12 +
  (reduced ? 0 : Math.sin(t * 0.48) * 0.025)

        const yaw = contentLook + movementLook + naturalLook

        head.current.rotation.y = eff === 'dissatisfied' && !reduced
          ? Math.sin(t * 7) * 0.18
          : externalPose ? 0 : yaw

        head.current.rotation.x = externalPose ? 0 : pointer.current.y * 0.16

        head.current.rotation.z = eff === 'dissatisfied'
          ? -0.1
          : reduced ? 0 : Math.sin(t * 0.9) * 0.02
      }
    }

    if (core.current) {
      core.current.material.emissiveIntensity = reduced
        ? 0.95
        : 1.05 + Math.sin(t * 2.2) * 0.18
    }
  })

  // Arms-only render
  if (armsOnly) {
    return (
      <group>
        <Arm side={1} armRef={rightArmRef} elbowRef={rightElbowRef} />
        <Arm side={-1} armRef={leftArmRef} elbowRef={leftElbowRef} />
      </group>
    )
  }

  return (
    <group
      ref={body}
      onClick={(e) => {
        e.stopPropagation()
        triggerPose('giggle')
      }}
    >
      {/* Head */}
      <group
        ref={head}
        position={[0, 1.1, 0]}
        onClick={(e) => {
          e.stopPropagation()
          triggerPose('hands-to-head')
        }}
      >
        {/* Main ceramic head shell */}
        <mesh scale={[1, 0.94, 0.92]}>
          <sphereGeometry args={[0.5, 96, 96]} />
          <meshPhysicalMaterial
            color={CERAMIC}
            roughness={0.22}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.14}
          />
        </mesh>

        {/* Deep-blue face visor */}
        <mesh position={[0, 0.01, 0.1]} scale={[0.95, 0.52, 0.74]}>
          <sphereGeometry args={[0.5, 72, 72]} />
          <meshPhysicalMaterial
            color={DEEP}
            roughness={0.12}
            metalness={0.58}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        {externalPose === 'dissatisfied' ? (
          <group position={[0, 0.055, 0.49]}>
            {[-1, 1].map((direction) => (
              <mesh key={direction} rotation={[0, 0, direction * Math.PI / 4]}>
                <boxGeometry args={[0.29, 0.046, 0.025]} />
                <meshStandardMaterial
                  color="#ff6262"
                  emissive="#ff3030"
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        ) : (
          [-1, 1].map((side) => (
            <mesh
              key={side}
              position={[0.145 * side, 0.055, 0.452]}
              scale={[0.078, 0.042, 0.03]}
              rotation={[0, 0, -0.08 * side]}
            >
              <sphereGeometry args={[1, 32, 32]} />
              <meshStandardMaterial
                color="#c9fff4"
                emissive={TEAL}
                emissiveIntensity={1.35}
                toneMapped={false}
              />
            </mesh>
          ))
        )}

        {/* Side ear modules */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[0.47 * side, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.11, 0.11, 0.08, 48]} />
            <MechanicalMaterial />
          </mesh>
        ))}

        {[-1, 1].map((side) => (
          <mesh
            key={`dot-${side}`}
            position={[0.515 * side, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.038, 0.038, 0.02, 32]} />
            <meshStandardMaterial
              color={TEAL}
              emissive={TEAL}
              emissiveIntensity={0.8}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Antenna */}
        <mesh position={[0.16, 0.55, -0.08]}>
          <cylinderGeometry args={[0.016, 0.02, 0.3, 20]} />
          <meshStandardMaterial color={NAVY} metalness={0.8} roughness={0.25} />
        </mesh>

        <mesh position={[0.16, 0.72, -0.08]}>
          <sphereGeometry args={[0.055, 40, 40]} />
          <meshStandardMaterial
            color={TEAL_LIGHT}
            emissive={TEAL}
            emissiveIntensity={1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.14, 48]} />
        <MechanicalMaterial />
      </mesh>

      {/* Torso */}
      <mesh geometry={torsoGeometry}>
        <meshPhysicalMaterial
          color={CERAMIC_WARM}
          roughness={0.26}
          metalness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.17}
        />
      </mesh>

      {/* Subtle torso panel seam */}
      <mesh
        position={[0, -0.205, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.385, 0.008, 12, 96]} />
        <meshStandardMaterial
          color={SAND}
          metalness={0.55}
          roughness={0.35}
        />
      </mesh>

      {/* Chest core outer ring */}
      <mesh position={[0, 0.16, 0.455]}>
        <torusGeometry args={[0.195, 0.045, 24, 80]} />
        <meshPhysicalMaterial
          color={NAVY}
          roughness={0.22}
          metalness={0.85}
          clearcoat={1}
        />
      </mesh>

      {/* Chest core */}
      <mesh ref={core} position={[0, 0.16, 0.45]}>
        <circleGeometry args={[0.165, 64]} />
        <meshStandardMaterial
          color={TEAL}
          emissive={TEAL}
          emissiveIntensity={1.05}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Lower chest detail */}
      <mesh position={[0, -0.08, 0.44]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.032, 0.2, 12, 32]} />
        <meshStandardMaterial color={SAND} metalness={0.4} roughness={0.4} />
      </mesh>

      {/* Arms */}
      <Arm side={1} armRef={rightArmRef} elbowRef={rightElbowRef}>
        {externalPose === 'holding-scroll' && <RobotScroll />}
      </Arm>

      <Arm side={-1} armRef={leftArmRef} elbowRef={leftElbowRef} />

      {/* Legs */}
      <Leg side={1} hipRef={rightHip} kneeRef={rightKnee} footRef={rightFoot} />
      <Leg side={-1} hipRef={leftHip} kneeRef={leftKnee} footRef={leftFoot} />

      {/* Contact shadow */}
      <mesh position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 0.72, 1]}>
        <circleGeometry args={[0.55, 64]} />
        <meshBasicMaterial
          color={NAVY}
          transparent
          opacity={0.25}
          depthWrite={false}
        />
      </mesh>

      {/* Apple-juggle props */}
      <group ref={appleGroup} position={[0, 0.3, 0.62]} visible={false}>
        <mesh scale={[1, 0.9, 1]}>
          <sphereGeometry args={[0.11, 40, 40]} />
          <meshPhysicalMaterial
            color="#e63946"
            roughness={0.3}
            clearcoat={0.8}
            clearcoatRoughness={0.2}
          />
        </mesh>

        <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.011, 0.014, 0.05, 12]} />
          <meshStandardMaterial color="#5a3d2b" roughness={0.7} />
        </mesh>

        <mesh
          position={[0.04, 0.13, 0]}
          rotation={[0, 0, -0.5]}
          scale={[0.045, 0.022, 0.028]}
        >
          <sphereGeometry args={[1, 24, 24]} />
          <meshPhysicalMaterial color="#52b945" roughness={0.5} clearcoat={0.3} />
        </mesh>
      </group>

      <mesh ref={particleRef} position={[0, 0.3, 0.62]} visible={false}>
        <sphereGeometry args={[0.07, 32, 32]} />
        <meshStandardMaterial
          color={TEAL_LIGHT}
          emissive={TEAL}
          emissiveIntensity={3}
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Scene lighting
// ---------------------------------------------------------------------------
function Scene({ externalPose, motionRef, pose, idleAnimation, armsOnly }) {
  const reduced = useReducedMotion()

  return (
    <>
      <StudioEnvironment />

      {/* Soft ambient illumination */}
      <ambientLight intensity={0.32} />

      {/* Main light — reveals the ceramic surfaces */}
      <directionalLight
        position={[4, 6, 6]}
        intensity={2.15}
        color="#ffffff"
      />

      {/* Cool rim light — defines the outer silhouette */}
      <directionalLight
        position={[-5, 2, -4]}
        intensity={1.65}
        color="#b9d9ff"
      />

      {/* Restrained blue reflection */}
      <pointLight
        position={[-2.6, -1.4, 2.6]}
        intensity={1.6}
        distance={8}
        color={TEAL}
      />

      {/* Soft metallic fill */}
      <pointLight
        position={[2.4, 2.2, -3]}
        intensity={1.8}
        distance={9}
        color={SAND}
      />

      <Robot
        reduced={reduced}
        externalPose={externalPose}
        motionRef={motionRef}
        pose={pose}
        idleAnimation={idleAnimation}
        armsOnly={armsOnly}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function Robot3D({
  className = '',
  externalPose,
  motionRef,
  pose,
  idleAnimation,
  armsOnly = false,
}) {
  return (
    <div className={`robot-3d ${className}`}>
      <Canvas
        className="robot-3d-canvas"
        dpr={[1, 2]}
        camera={{ position: [0, 0.05, 7.1], fov: 34 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <Suspense fallback={null}>
          <Scene
            externalPose={externalPose}
            motionRef={motionRef}
            pose={pose}
            idleAnimation={idleAnimation}
            armsOnly={armsOnly}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
