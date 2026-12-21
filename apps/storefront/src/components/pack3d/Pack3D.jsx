import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, PresentationControls } from '@react-three/drei'
import * as THREE from 'three'
import { drawBack, drawFront, TEX_H, TEX_W } from './packTexture.js'

const W = 2, H = 2.8, SEAL = 0.18, DEPTH = 0.32

// One face of a pillow pouch: flat crimped seals top and bottom, a soft bulge
// in the middle and a few creases, like a real namkeen packet.
function pouchFace(back) {
  const g = new THREE.PlaneGeometry(W, H, 96, 134)
  const p = g.attributes.position
  const inner = H / 2 - SEAL
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i)
    const u = x / (W / 2)
    let z
    if (Math.abs(y) > inner) {
      z = 0.008 * Math.sin(x * 70) // crimp ridges
    } else {
      const v = y / inner
      const b = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.55) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 3.2)), 0.5)
      const crease = 0.012 * Math.sin(x * 9 + y * 4 + (back ? 2 : 0)) * Math.sin(y * 6) + 0.008 * Math.sin(x * 23 - y * 11)
      z = DEPTH * b + crease * b
      x *= 1 - 0.05 * b // sides pull in where the bag is full
    }
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  if (back) g.rotateY(Math.PI)
  return g
}

function useFaceTexture(draw, product, size, fontsReady) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = TEX_W; c.height = TEX_H
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => {
    draw(tex.image, product, size)
    tex.needsUpdate = true
  }, [product, size, fontsReady])
  useEffect(() => () => tex.dispose(), [])
  return tex
}

function Pouch({ product, size, fontsReady, spin }) {
  const group = useRef()
  const front = useMemo(() => pouchFace(false), [])
  const back = useMemo(() => pouchFace(true), [])
  const frontTex = useFaceTexture(drawFront, product, size, fontsReady)
  const backTex = useFaceTexture(drawBack, product, size, fontsReady)
  const mat = { roughness: 0.32, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.25 }

  useFrame((state, dt) => {
    if (!group.current) return
    if (spin) group.current.rotation.y += dt * 0.45
    // tilt a little as the page scrolls
    const s = Math.min(1, window.scrollY / 800)
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -0.08 + s * 0.35, 0.08)
  })

  return (
    <group ref={group} rotation={[0, -0.5, 0.06]}>
      <mesh geometry={front} castShadow>
        <meshPhysicalMaterial map={frontTex} {...mat} />
      </mesh>
      <mesh geometry={back} castShadow>
        <meshPhysicalMaterial map={backTex} {...mat} />
      </mesh>
    </group>
  )
}

export default function Pack3D({ product, size, className = '', interactive = true }) {
  const wrap = useRef()
  const [visible, setVisible] = useState(true)
  const [fontsReady, setFontsReady] = useState(false)
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    Promise.all([
      document.fonts.load('600 80px Fraunces'), document.fonts.load('italic 400 80px Fraunces'),
      document.fonts.load('400 80px Fraunces'), document.fonts.load('600 30px "Inter Variable"'),
    ]).finally(() => setFontsReady(true))
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className={`touch-pan-y ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
      role="img" aria-label={`3D ${product.name} pack, ${size}. Drag to turn it.`}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 2]} shadows camera={{ position: [0, 0, 5.7], fov: 35 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={1.6} castShadow />
        <PresentationControls enabled={interactive} global={false} cursor={false} snap speed={1.4}
          polar={[-0.3, 0.3]} azimuth={[-Infinity, Infinity]}>
          <Float enabled={!reduced} speed={1.6} rotationIntensity={0.25} floatIntensity={0.6}>
            <Pouch product={product} size={size} fontsReady={fontsReady} spin={!reduced} />
          </Float>
        </PresentationControls>
        <ContactShadows position={[0, -1.85, 0]} opacity={0.35} scale={6} blur={2.6} far={3} />
        <Environment resolution={128}>
          <Lightformer intensity={2.2} position={[0, 3, 4]} scale={[6, 2, 1]} />
          <Lightformer intensity={1.2} position={[-5, 0, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
          <Lightformer intensity={1.2} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} color="#ffe2a8" />
        </Environment>
      </Canvas>
    </div>
  )
}
