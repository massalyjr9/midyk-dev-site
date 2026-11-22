"use client";

// Objets 3D stylisés de Midyk Dev, modélisés en code (aucun fichier à télécharger).

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial, RoundedBox } from "@react-three/drei";
import { COULEURS, creerCanvas, dessinerEcranProduit, dessinerMaquetteSite, dessinerTableauBord } from "./textures";
import type { CleService } from "@/donnees/tarifs";

type Groupe = ThreeElements["group"];

export const JAUNE = new THREE.Color(COULEURS.jaune);
export const BORDEAUX = new THREE.Color(COULEURS.bordeaux);

export function textureDepuisCanvas(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Lumières de studio : reflets dorés d'un côté, bordeaux de l'autre. */
export function Eclairage() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-3, -1, 2]} intensity={14} color={COULEURS.bordeaux} />
      <pointLight position={[3, 2, -2]} intensity={10} color={COULEURS.jaune} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 3, 4]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={2} color={COULEURS.jaune} position={[4, 0, 1]} scale={[1, 5, 1]} />
        <Lightformer form="rect" intensity={2} color={COULEURS.bordeaux} position={[-4, 0, 1]} scale={[1, 5, 1]} />
      </Environment>
    </>
  );
}

/** Smartphone : coque sombre, écran qui affiche une vidéo ou un dessin. */
export function Telephone({ ecran, ...props }: Groupe & { ecran?: THREE.Texture | null }) {
  return (
    <group {...props}>
      <RoundedBox args={[0.94, 1.9, 0.1]} radius={0.09} smoothness={4}>
        <meshPhysicalMaterial color="#121217" metalness={0.7} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} />
      </RoundedBox>
      <mesh position={[0, 0, 0.051]}>
        <planeGeometry args={[0.86, 1.8]} />
        {ecran ? <meshBasicMaterial map={ecran} toneMapped={false} /> : <meshBasicMaterial color="#1b1b22" />}
      </mesh>
      <mesh position={[0, 0.84, 0.053]}>
        <capsuleGeometry args={[0.025, 0.12, 4, 12]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0.48, 0.35, 0]}>
        <boxGeometry args={[0.02, 0.22, 0.05]} />
        <meshStandardMaterial color={COULEURS.jaune} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Ordinateur portable dont l'écran s'ouvre (ouverture de 0 à 1). */
export function Ordinateur({ ouverture, ...props }: Groupe & { ouverture: React.MutableRefObject<number> }) {
  const charniere = useRef<THREE.Group>(null);
  const ecran = useMemo(() => textureDepuisCanvas(dessinerMaquetteSite()), []);
  useFrame(() => {
    if (!charniere.current) return;
    const cible = THREE.MathUtils.lerp(Math.PI / 2, -0.22, ouverture.current);
    charniere.current.rotation.x = THREE.MathUtils.lerp(charniere.current.rotation.x, cible, 0.08);
  });
  return (
    <group {...props}>
      <RoundedBox args={[1.6, 0.06, 1.05]} radius={0.03} smoothness={3}>
        <meshPhysicalMaterial color="#2a2a33" metalness={0.8} roughness={0.3} clearcoat={0.6} />
      </RoundedBox>
      <mesh position={[0, 0.031, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.35, 0.55]} />
        <meshStandardMaterial color="#14141a" roughness={0.8} />
      </mesh>
      <group ref={charniere} position={[0, 0.03, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <RoundedBox args={[1.6, 1.0, 0.04]} radius={0.03} smoothness={3} position={[0, 0.5, 0]}>
          <meshPhysicalMaterial color="#2a2a33" metalness={0.8} roughness={0.3} clearcoat={0.6} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0.021]}>
          <planeGeometry args={[1.5, 0.92]} />
          <meshBasicMaterial map={ecran} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Petit produit (flacon) à la forme simple. */
export function Produit({ couleur = COULEURS.clair, ...props }: Groupe & { couleur?: string }) {
  return (
    <group {...props}>
      <mesh>
        <cylinderGeometry args={[0.16, 0.18, 0.5, 32]} />
        <meshPhysicalMaterial color={couleur} roughness={0.25} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.165, 0.185, 0.18, 32]} />
        <meshStandardMaterial color={COULEURS.jaune} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.14, 24]} />
        <meshStandardMaterial color="#1b1b22" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

const PRODUITS_PANIER = [
  { couleur: COULEURS.jaune, forme: "boite" as const, x: -0.22 },
  { couleur: COULEURS.clair, forme: "flacon" as const, x: 0.05 },
  { couleur: COULEURS.bordeaux, forme: "boite" as const, x: 0.27 },
];

/** Panier qui se remplit : les produits tombent dedans l'un après l'autre. */
export function Panier({ vitesse, ...props }: Groupe & { vitesse?: React.MutableRefObject<number> }) {
  const produits = useRef<(THREE.Group | null)[]>([]);
  const temps = useRef(0);
  useFrame((_, delta) => {
    temps.current += delta * (vitesse?.current ?? 1);
    const cycle = 3.6;
    const t = temps.current % cycle;
    produits.current.forEach((p, i) => {
      if (!p) return;
      const debut = 0.3 + i * 0.7;
      const k = THREE.MathUtils.clamp((t - debut) / 0.55, 0, 1);
      // Chute avec un petit rebond à l'arrivée
      const chute = 1 - k * k;
      const rebond = k === 1 ? Math.max(0, Math.sin((t - debut - 0.55) * 14) * Math.exp(-(t - debut - 0.55) * 6) * 0.06) : 0;
      p.position.y = 0.28 + chute * 1.5 + rebond;
      p.visible = t > debut - 0.05 && t < cycle - 0.25;
      p.rotation.y = k * Math.PI * (i % 2 ? 1 : -1);
    });
  });
  const metal = <meshPhysicalMaterial color={COULEURS.bordeaux} metalness={0.6} roughness={0.35} clearcoat={0.8} />;
  return (
    <group {...props}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[1.0, 0.04, 0.6]} />
        {metal}
      </mesh>
      {[0.3, -0.3].map((z) => (
        <mesh key={z} position={[0, 0.27, z]}>
          <boxGeometry args={[1.04, 0.5, 0.03]} />
          {metal}
        </mesh>
      ))}
      {[0.51, -0.51].map((x) => (
        <mesh key={x} position={[x, 0.27, 0]}>
          <boxGeometry args={[0.03, 0.5, 0.63]} />
          {metal}
        </mesh>
      ))}
      <mesh position={[-0.75, 0.62, 0]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 12]} />
        <meshStandardMaterial color="#d0d0d8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.92, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 12]} />
        <meshStandardMaterial color={COULEURS.jaune} />
      </mesh>
      {[-0.38, 0.38].map((x) =>
        [-0.22, 0.22].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.12, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.05, 20]} />
            <meshStandardMaterial color="#111" roughness={0.6} />
          </mesh>
        )),
      )}
      {PRODUITS_PANIER.map((p, i) => (
        <group key={i} ref={(g) => void (produits.current[i] = g)} position={[p.x, 1.8, 0]} visible={false}>
          {p.forme === "boite" ? (
            <RoundedBox args={[0.24, 0.3, 0.24]} radius={0.04}>
              <meshPhysicalMaterial color={p.couleur} roughness={0.3} clearcoat={1} />
            </RoundedBox>
          ) : (
            <Produit scale={0.6} couleur={p.couleur} />
          )}
        </group>
      ))}
    </group>
  );
}

/** Panneau de tableau de bord flottant (calendrier, acompte, statistiques). */
export function TableauDeBord(props: Groupe) {
  const texture = useMemo(() => textureDepuisCanvas(dessinerTableauBord()), []);
  return (
    <group {...props}>
      <RoundedBox args={[1.56, 1.06, 0.04]} radius={0.05}>
        <meshPhysicalMaterial color="#17171d" metalness={0.4} roughness={0.4} clearcoat={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[1.5, 1.0]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Anneaux lumineux dorés et bordeaux qui tournent autour de l'objet central. */
export function Anneaux({ rayon = 1.35, ...props }: Groupe & { rayon?: number }) {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (a.current) a.current.rotation.z += d * 0.25;
    if (b.current) b.current.rotation.x += d * 0.18;
    if (c.current) c.current.rotation.y += d * 0.3;
  });
  return (
    <group {...props}>
      <mesh ref={a} rotation={[1.25, 0.2, 0]}>
        <torusGeometry args={[rayon, 0.018, 16, 160]} />
        <meshBasicMaterial color={[2.2, 1.5, 0.1]} toneMapped={false} />
      </mesh>
      <mesh ref={b} rotation={[0.3, 1.1, 0.4]}>
        <torusGeometry args={[rayon * 1.12, 0.01, 12, 160]} />
        <meshBasicMaterial color={[1.6, 1.1, 0.05]} toneMapped={false} transparent opacity={0.7} />
      </mesh>
      <mesh ref={c} rotation={[1.5, 0.6, 0.9]}>
        <torusGeometry args={[rayon * 0.92, 0.014, 12, 160]} />
        <meshStandardMaterial color={COULEURS.bordeaux} emissive={COULEURS.bordeaux} emissiveIntensity={1.4} metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Bulle de message (contact). */
export function Bulle(props: Groupe) {
  return (
    <group {...props}>
      <RoundedBox args={[1.0, 0.68, 0.22]} radius={0.12} smoothness={4}>
        <meshPhysicalMaterial color={COULEURS.jaune} roughness={0.3} clearcoat={1} />
      </RoundedBox>
      <mesh position={[-0.28, -0.4, 0]} rotation={[0, 0, 0.5]}>
        <coneGeometry args={[0.12, 0.26, 3]} />
        <meshPhysicalMaterial color={COULEURS.jaune} roughness={0.3} clearcoat={1} />
      </mesh>
      {[-0.22, 0, 0.22].map((x) => (
        <mesh key={x} position={[x, 0, 0.12]}>
          <sphereGeometry args={[0.065, 16, 12]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      ))}
    </group>
  );
}

/** Bouton lecture : triangle dans un anneau. */
export function BoutonLecture(props: Groupe) {
  const forme = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.16, -0.2);
    s.lineTo(0.24, 0);
    s.lineTo(-0.16, 0.2);
    s.closePath();
    return s;
  }, []);
  return (
    <group {...props}>
      <mesh>
        <torusGeometry args={[0.42, 0.05, 16, 64]} />
        <meshPhysicalMaterial color={COULEURS.bordeaux} metalness={0.5} roughness={0.3} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0, -0.04]}>
        <extrudeGeometry args={[forme, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }]} />
        <meshPhysicalMaterial color={COULEURS.jaune} roughness={0.3} clearcoat={1} />
      </mesh>
    </group>
  );
}

/** Forme abstraite qui se déforme (animations). Plus agitée quand on la survole. */
export function FormeAbstraite({ agitation, ...props }: Groupe & { agitation?: React.MutableRefObject<number> }) {
  const forme = useRef<THREE.Mesh>(null);
  const noeud = useRef<THREE.Mesh>(null);
  const materiau = useRef<React.ComponentRef<typeof MeshDistortMaterial>>(null);
  useFrame((_, d) => {
    const a = agitation?.current ?? 0;
    if (materiau.current) {
      materiau.current.distort = THREE.MathUtils.lerp(materiau.current.distort, 0.3 + a * 0.35, 0.06);
    }
    if (forme.current) forme.current.rotation.y += d * (0.3 + a);
    if (noeud.current) {
      noeud.current.rotation.x += d * 0.4;
      noeud.current.rotation.y += d * 0.25;
    }
  });
  return (
    <group {...props}>
      <mesh ref={forme}>
        <icosahedronGeometry args={[0.62, 24]} />
        <MeshDistortMaterial ref={materiau} color={COULEURS.jaune} metalness={0.45} roughness={0.18} distort={0.3} speed={1.5} />
      </mesh>
      <mesh ref={noeud}>
        <torusKnotGeometry args={[0.95, 0.025, 160, 12, 2, 3]} />
        <meshStandardMaterial color={COULEURS.bordeaux} emissive={COULEURS.bordeaux} emissiveIntensity={0.8} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Ombre douce posée sous un objet, pour le fond clair. */
export function OmbreDouce({ largeur = 1.6, ...props }: Groupe & { largeur?: number }) {
  const texture = useMemo(() => {
    const c = creerCanvas(128, 128);
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(60,0,15,0.35)");
    g.addColorStop(1, "rgba(60,0,15,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <group {...props}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[largeur, largeur * 0.55]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Sac de boutique bordeaux, poignées jaunes (boutiques e-commerce). */
export function SacBoutique(props: Groupe) {
  const etiquette = useMemo(() => {
    const c = creerCanvas(512, 320);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = COULEURS.clair;
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 320, 28);
    ctx.fill();
    ctx.fillStyle = COULEURS.bordeaux;
    ctx.font = '800 76px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TA", 256, 110);
    ctx.fillText("BOUTIQUE", 256, 196);
    ctx.fillStyle = COULEURS.jaune;
    ctx.fillRect(176, 258, 160, 10);
    return textureDepuisCanvas(c);
  }, []);
  return (
    <group {...props}>
      <RoundedBox args={[1.05, 1.2, 0.46]} radius={0.04} smoothness={3}>
        <meshPhysicalMaterial color={COULEURS.bordeaux} roughness={0.55} clearcoat={0.3} />
      </RoundedBox>
      <mesh position={[0, -0.05, 0.232]}>
        <planeGeometry args={[0.66, 0.41]} />
        <meshBasicMaterial map={etiquette} toneMapped={false} />
      </mesh>
      {[0.14, -0.14].map((z) => (
        <mesh key={z} position={[0, 0.6, z]}>
          <torusGeometry args={[0.24, 0.025, 12, 40, Math.PI]} />
          <meshStandardMaterial color={COULEURS.jaune} metalness={0.3} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * L'objet 3D d'un service. « vivant » l'anime (produit qui sort, panier plus rapide,
 * forme plus agitée), « ouvert » ouvre l'écran de l'ordinateur.
 */
export function ObjetService({
  cle,
  ecranTelephone,
  vivant,
  ouvert = true,
  ...props
}: Groupe & { cle: CleService; ecranTelephone?: THREE.Texture | null; vivant: boolean; ouvert?: boolean }) {
  const produit = useRef<THREE.Group>(null);
  const ouverture = useRef(0);
  const agitation = useRef(0);
  const ecranDessine = useMemo(() => (cle === "pubs-animees" && !ecranTelephone ? textureDepuisCanvas(dessinerEcranProduit()) : null), [cle, ecranTelephone]);

  useFrame((_, delta) => {
    ouverture.current = ouvert ? (vivant ? 1 : 0.8) : 0;
    agitation.current = THREE.MathUtils.lerp(agitation.current, vivant ? 1 : 0, delta * 3);
    if (produit.current) {
      const z = vivant ? 0.7 : 0.15;
      produit.current.position.z = THREE.MathUtils.lerp(produit.current.position.z, z, 0.06);
      produit.current.scale.setScalar(THREE.MathUtils.lerp(produit.current.scale.x, vivant ? 1.15 : 0.8, 0.06));
      produit.current.rotation.y += delta * (vivant ? 1.6 : 0.4);
    }
  });

  switch (cle) {
    case "pubs-animees":
      return (
        <group {...props}>
          <Telephone ecran={ecranTelephone ?? ecranDessine} />
          {!ecranTelephone && (
            <group ref={produit} position={[0.2, -0.3, 0.2]}>
              <Produit />
            </group>
          )}
        </group>
      );
    case "sites-vitrines":
      return (
        <group {...props}>
          <Ordinateur ouverture={ouverture} position={[0, -0.45, 0]} rotation={[0.3, 0, 0]} scale={1.05} />
        </group>
      );
    case "boutiques-e-commerce":
      return (
        <group {...props}>
          <SacBoutique position={[0, -0.05, 0]} />
        </group>
      );
    case "sur-mesure":
      return (
        <group {...props}>
          <TableauDeBord position={[0.3, 0.2, -0.35]} rotation={[0, -0.25, 0]} />
          <Telephone ecran={null} scale={0.62} position={[-0.55, -0.25, 0.3]} rotation={[0, 0.35, 0]} />
        </group>
      );
    default:
      return (
        <group {...props}>
          <FormeAbstraite agitation={agitation} scale={0.95} />
        </group>
      );
  }
}
