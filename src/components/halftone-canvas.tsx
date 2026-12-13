import { useTexture, useVideoTexture } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Halftone print of the image: dots sized by brightness, gently rippling.
// Around the pointer a soft lens reveals the original photo.
const fragment = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uHover;
  uniform float uImgAspect;
  uniform float uCell;
  varying vec2 vUv;

  vec2 cover(vec2 uv) {
    float a = uRes.x / uRes.y;
    vec2 s = a > uImgAspect ? vec2(1.0, uImgAspect / a) : vec2(a / uImgAspect, 1.0);
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 px = vUv * uRes;
    vec2 id = floor(px / uCell);
    vec2 center = (id + 0.5) * uCell;
    vec3 sampleCol = texture2D(uTex, cover(center / uRes)).rgb;
    float lum = dot(sampleCol, vec3(0.299, 0.587, 0.114));
    float wave = 0.09 * sin(uTime * 1.4 + id.x * 0.18 + id.y * 0.12);
    float r = uCell * 0.5 * clamp(sqrt(lum) * 1.15 + wave, 0.0, 1.05);
    float d = length(px - center);
    float dotMask = 1.0 - smoothstep(r - 1.0, r, d);
    vec3 ink = vec3(0.071);
    vec3 paper = vec3(0.937, 0.937, 0.929);
    vec3 halftone = mix(ink, paper, dotMask);

    vec3 photo = texture2D(uTex, cover(vUv)).rgb;
    float m = distance(px, uMouse * uRes);
    float lens = (1.0 - smoothstep(uRes.y * 0.14, uRes.y * 0.2, m)) * uHover;
    gl_FragColor = vec4(mix(halftone, photo, lens), 1.0);
  }
`

type Pointer = React.RefObject<{ x: number; y: number; inside: boolean }>

function ImagePlane({ src, pointer }: { src: string; pointer: Pointer }) {
  return <HalftonePlane texture={useTexture(src)} pointer={pointer} />
}

function VideoPlane({ src, pointer }: { src: string; pointer: Pointer }) {
  return <HalftonePlane texture={useVideoTexture(src, { muted: true, loop: true, start: true, playsInline: true })} pointer={pointer} />
}

function HalftonePlane({ texture, pointer }: { texture: THREE.Texture; pointer: Pointer }) {
  texture.colorSpace = THREE.NoColorSpace
  const { size, viewport } = useThree()
  const mat = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTex: { value: texture },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uImgAspect: { value: 1.5 },
      uCell: { value: 10 },
    }),
    [texture],
  )

  useFrame((_, delta) => {
    const m = mat.current
    if (!m) return
    const dpr = viewport.dpr
    const img = texture.image as { width: number; height: number; videoWidth?: number; videoHeight?: number } | undefined
    m.uniforms.uRes.value.set(size.width * dpr, size.height * dpr)
    m.uniforms.uCell.value = Math.max(7, size.width / 110) * dpr
    const w = img?.videoWidth || img?.width
    const h = img?.videoHeight || img?.height
    if (w && h) m.uniforms.uImgAspect.value = w / h
    m.uniforms.uTime.value += delta
    const p = pointer.current
    m.uniforms.uMouse.value.lerp(new THREE.Vector2(p.x, p.y), 0.12)
    m.uniforms.uHover.value += ((p.inside ? 1 : 0) - m.uniforms.uHover.value) * 0.08
  })

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  )
}

/** Halftone print of an image, or of a looping muted video when `video` is set. */
export default function HalftoneCanvas({ src, video }: { src: string; video?: string }) {
  const pointer = useRef({ x: 0.5, y: 0.5, inside: false })
  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        pointer.current = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, inside: true }
      }}
      onPointerLeave={() => {
        pointer.current.inside = false
      }}
    >
      <Canvas flat linear resize={{ offsetSize: true }} dpr={[1, 2]} gl={{ antialias: false, alpha: false }} frameloop="always">
        {video ? <VideoPlane src={video} pointer={pointer} /> : <ImagePlane src={src} pointer={pointer} />}
      </Canvas>
    </div>
  )
}
