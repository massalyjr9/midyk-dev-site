"use client";

// Toutes les vues 3D de l'accueil. Elles sont dessinées dans une seule toile WebGL,
// chacune dans son emplacement de la page.

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, PerspectiveCamera, View } from "@react-three/drei";
import { ecranTactile } from "@/lib/capacites";
import { services } from "@/donnees/services";
import type { CleService } from "@/donnees/tarifs";
import { Eclairage, ObjetService, OmbreDouce, Telephone, textureDepuisCanvas } from "./objets";

/* Toile commune */

export function Toile({ source }: { source: React.RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      eventSource={source as React.RefObject<HTMLElement>}
      eventPrefix="client"
      dpr={[1, ecranTactile() ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 5 }}
      onCreated={() => {
        document.documentElement.dataset.trois = "oui";
      }}
      aria-hidden="true"
    >
      <View.Port />
    </Canvas>
  );
}

/** Texture d'une vidéo, recopiée à chaque rendu (le navigateur ne signale pas les images d'une vidéo masquée). */
function useTextureVideo(video: HTMLVideoElement | null) {
  const texture = useMemo(() => {
    if (!video) return null;
    const t = new THREE.Texture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    return t;
  }, [video]);
  useEffect(() => () => texture?.dispose(), [texture]);
  useFrame(() => {
    if (texture && video && video.readyState >= 2) texture.needsUpdate = true;
  });
  return texture;
}

/* Hero : carrousel des cinq services */

export type EtatCarrousel = { position: number };

function SceneCarrousel({
  video,
  etat,
  centre,
  surClic,
}: {
  video: HTMLVideoElement | null;
  etat: React.MutableRefObject<EtatCarrousel>;
  centre: number;
  surClic: (index: number) => void;
}) {
  const groupes = useRef<(THREE.Group | null)[]>([]);
  const position = useRef(etat.current.position);
  const ecranVideo = useTextureVideo(video);
  const { size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const etroit = aspect < 1;
  const ecart = etroit ? 1.5 : 2.3;
  const distance = etroit ? 6.8 : 5.5;

  useFrame((state) => {
    position.current = THREE.MathUtils.lerp(position.current, etat.current.position, 0.09);
    const t = state.clock.elapsedTime;
    groupes.current.forEach((g, i) => {
      if (!g) return;
      const d = i - position.current;
      const ad = Math.abs(d);
      const auCentre = ad < 0.5;
      g.visible = ad < 2.6;
      g.position.set(d * ecart, Math.sin(t * 0.9 + i) * 0.06 - Math.min(ad, 2) * 0.1, -ad * 1.6);
      // Les objets des côtés sont penchés, celui du centre suit le pointeur
      const suivi = auCentre ? state.pointer.x * 0.35 + Math.sin(t * 0.5) * 0.2 : 0;
      g.rotation.set(auCentre ? -state.pointer.y * 0.15 : 0, -d * 0.6 + suivi, d * 0.18);
      g.scale.setScalar(1 - Math.min(ad, 2) * 0.24);
    });
  });

  return (
    <>
      <PerspectiveCamera makeDefault fov={32} position={[0, 0.1, distance]} />
      <Eclairage />
      {services.map((s, i) => (
        <group
          key={s.cle}
          ref={(g) => void (groupes.current[i] = g)}
          onClick={(e) => {
            e.stopPropagation();
            surClic(i);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <ObjetService cle={s.cle} ecranTelephone={s.cle === "pubs-animees" ? ecranVideo : undefined} vivant={i === centre} />
          <OmbreDouce position={[0, -1.15, 0]} largeur={1.8} />
        </group>
      ))}
    </>
  );
}

export function VueCarrousel({
  video,
  etat,
  centre,
  surClic,
  className,
}: {
  video: HTMLVideoElement | null;
  etat: React.MutableRefObject<EtatCarrousel>;
  centre: number;
  surClic: (index: number) => void;
  className?: string;
}) {
  return (
    <View className={className}>
      <SceneCarrousel video={video} etat={etat} centre={centre} surClic={surClic} />
    </View>
  );
}

/* Fiche produit : l'objet du service choisi, qui tourne lentement */

function SceneFiche({ cle }: { cle: CleService }) {
  const groupe = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!groupe.current) return;
    groupe.current.rotation.y += delta * 0.35;
    groupe.current.rotation.x = THREE.MathUtils.lerp(groupe.current.rotation.x, -state.pointer.y * 0.15, 0.05);
  });
  return (
    <>
      <PerspectiveCamera makeDefault fov={32} position={[0, 0.15, 5.6]} />
      <Eclairage />
      <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.4}>
        <group ref={groupe}>
          <ObjetService key={cle} cle={cle} vivant />
        </group>
      </Float>
      <OmbreDouce position={[0, -1.3, 0]} largeur={2.2} />
    </>
  );
}

export function VueFiche({ cle, className }: { cle: CleService; className?: string }) {
  return (
    <View className={className}>
      <SceneFiche cle={cle} />
    </View>
  );
}

/* Accueil immersif : le téléphone du hero affiche le showreel et fait un tour au défilement */

function SceneTelephoneHero({ video, tour }: { video: HTMLVideoElement | null; tour: React.MutableRefObject<number> }) {
  const groupe = useRef<THREE.Group>(null);
  const ecran = useTextureVideo(video);
  useFrame((state) => {
    const g = groupe.current;
    if (!g) return;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -0.35 + tour.current * Math.PI * 2 + state.pointer.x * 0.4, 0.08);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.2, 0.06);
    g.rotation.z = -0.06;
    g.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.05;
  });
  return (
    <>
      <PerspectiveCamera makeDefault fov={30} position={[0, 0, 4.3]} />
      <Eclairage />
      <group ref={groupe}>
        <Telephone ecran={ecran} />
      </group>
    </>
  );
}

export function VueTelephoneHero({
  video,
  tour,
  className,
}: {
  video: HTMLVideoElement | null;
  tour: React.MutableRefObject<number>;
  className?: string;
}) {
  return (
    <View className={className}>
      <SceneTelephoneHero video={video} tour={tour} />
    </View>
  );
}

/* Un site qui travaille pour toi : téléphone qui montre le parcours de réservation */

const ROTATIONS_ETAPES = [-0.35, 0.25, -0.2, 0.3];

function SceneReservation({ canvas, etape }: { canvas: HTMLCanvasElement; etape: number }) {
  const telephone = useRef<THREE.Group>(null);
  const texture = useMemo(() => textureDepuisCanvas(canvas), [canvas]);
  useEffect(() => {
    texture.needsUpdate = true;
  }, [etape, texture]);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame((state) => {
    if (!telephone.current) return;
    const cible = ROTATIONS_ETAPES[etape] ?? 0;
    telephone.current.rotation.y = THREE.MathUtils.lerp(telephone.current.rotation.y, cible + state.pointer.x * 0.15, 0.05);
    telephone.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
  });
  return (
    <>
      <PerspectiveCamera makeDefault fov={35} position={[0, 0, 4.6]} />
      <Eclairage />
      <group ref={telephone}>
        <Telephone ecran={texture} />
      </group>
      <OmbreDouce position={[0, -1.15, 0]} largeur={1.6} />
    </>
  );
}

export function VueReservation({ canvas, etape, className }: { canvas: HTMLCanvasElement; etape: number; className?: string }) {
  return (
    <View className={className}>
      <SceneReservation canvas={canvas} etape={etape} />
    </View>
  );
}
