import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Simple ErrorBoundary so WebGL issues never crash the landing page.
 */
class CanvasErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) return this.props.fallback || null;
        return this.props.children;
    }
}

/**
 * Procedural bending paper plane mesh (lightweight, zero external textures).
 */
const FoldingSheetMesh = ({ foil = false, progress = 0.25 }) => {
    const meshRef = useRef(null);
    const geometry = useMemo(() => new THREE.PlaneGeometry(3.2, 4.1, 24, 28), []);
    const basePositions = useMemo(() => new Float32Array(geometry.attributes.position.array), [geometry]);

    useEffect(() => () => geometry.dispose(), [geometry]);

    useFrame((state) => {
        const mesh = meshRef.current;
        if (!mesh) return;
        const pos = mesh.geometry.attributes.position;
        const time = state.clock.elapsedTime;
        const foldAmount = 0.25 + Math.sin(time * 0.7) * 0.12 + progress * 0.35;

        for (let i = 0; i < pos.count; i += 1) {
            const x = basePositions[i * 3];
            const y = basePositions[i * 3 + 1];
            // Soft diagonal paper crease curl
            const bend = Math.sin((y + 2.05) * 0.85) * 0.18 * foldAmount;
            const corner = (x * y) * 0.045 * Math.sin(time * 0.55 + 0.6);
            pos.setZ(i, bend + corner);
        }
        pos.needsUpdate = true;
        mesh.geometry.computeVertexNormals();

        // Subtle pointer parallax tilt
        const targetRotY = state.pointer.x * 0.22 - 0.18;
        const targetRotX = -state.pointer.y * 0.14 + 0.08;
        mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.06;
        mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.06;
    });

    return (
        <mesh ref={meshRef} geometry={geometry} rotation={[0.08, -0.18, -0.05]}>
            <meshPhysicalMaterial
                color={foil ? '#f4f0ff' : '#fcfaf4'}
                roughness={foil ? 0.22 : 0.86}
                metalness={foil ? 0.55 : 0.02}
                iridescence={foil ? 0.95 : 0}
                iridescenceIOR={1.4}
                clearcoat={foil ? 0.65 : 0.04}
                side={THREE.DoubleSide}
            />
        </mesh>
    );
};

/**
 * Lazy-loaded React Three Fiber ambient paper-fold canvas.
 * Renders ONLY on desktop screens (>= 960px) when motion is allowed & WebGL exists.
 */
const PaperFoldCanvas = ({ foil = false, progress = 0.25, className = '' }) => {
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        const check = () => {
            setEnabled(!reduced && window.innerWidth >= 960);
        };
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    if (!enabled) return null;

    return (
        <div className={`lr-r3f-wrap ${className}`.trim()} aria-hidden="true">
            <CanvasErrorBoundary fallback={null}>
                <Canvas
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 0, 5.4], fov: 38 }}
                    gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
                >
                    <ambientLight intensity={foil ? 1.05 : 0.85} />
                    <directionalLight position={[4, 5, 5]} intensity={1.35} color={foil ? '#d8f4ff' : '#fff7eb'} />
                    <directionalLight position={[-4, -2, 3]} intensity={foil ? 0.85 : 0.4} color={foil ? '#ffd4ee' : '#ff8c7a'} />
                    <FoldingSheetMesh foil={foil} progress={progress} />
                </Canvas>
            </CanvasErrorBoundary>
        </div>
    );
};

export default PaperFoldCanvas;
