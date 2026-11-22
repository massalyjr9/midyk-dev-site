// Scène 3D du ticket de caisse : une imprimante, un ticket qui s'imprime puis s'enroule,
// des pièces et des boutons « lecture » qui flottent autour.
// Chargé uniquement côté navigateur, après le texte de la page.

import * as THREE from "three";
import type { LigneTicket } from "@/donnees/ticket";
import { AMORCE, LARGEUR_TEXTURE, disposer, dessinerTicket } from "./dessinTicket";

export type OptionsScene = {
  conteneur: HTMLElement;
  lignes: LigneTicket[];
  logo: string;
  imageTelephone: string;
  surClicLigne: (index: number) => void;
  surSurvol: (index: number, x: number, y: number) => void;
};

export type Scene = {
  definirActive: (index: number) => void;
  definirDefilement: (progression: number) => void;
  detruire: () => void;
};

const LARGEUR_PAPIER = 1;
const SEGMENTS = 240;
const DUREE_IMPRESSION = 2.8;

const JAUNE = new THREE.Color("#FFB703");
const BORDEAUX = new THREE.Color("#800020");

function adoucir(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function chargerImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resoudre) => {
    const img = new Image();
    img.onload = () => resoudre(img);
    img.onerror = () => resoudre(null);
    img.src = src;
  });
}

/** Texture ronde pour la face d'une pièce : « F » pour franc CFA. */
function texturePiece(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FFB703";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "#B88900";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 100, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#0B0B0E";
  ctx.font = '800 130px ui-monospace, Menlo, "Courier New", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("F", 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Tache d'ombre douce sous l'imprimante. */
function textureOmbre(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.65)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export async function creerScene(options: OptionsScene): Promise<Scene> {
  const { conteneur, lignes } = options;
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tactile = window.matchMedia("(pointer: coarse)").matches;

  // Rendu
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, tactile ? 1.75 : 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.setClearColor(0x000000, 0);
  conteneur.appendChild(rendu.domElement);
  rendu.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a33, 1.6));
  const soleil = new THREE.DirectionalLight(0xffffff, 1.8);
  soleil.position.set(2.5, 4, 5);
  scene.add(soleil);
  const contre = new THREE.DirectionalLight(0xffb703, 0.7);
  contre.position.set(-3, 2, -3);
  scene.add(contre);

  const groupe = new THREE.Group();
  scene.add(groupe);

  // Texture du ticket
  const disposition = disposer(lignes);
  const longueur = (disposition.hauteur / LARGEUR_TEXTURE) * LARGEUR_PAPIER;
  const canvas = document.createElement("canvas");
  canvas.width = LARGEUR_TEXTURE;
  canvas.height = disposition.hauteur;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, rendu.capabilities.getMaxAnisotropy());

  const maintenant = new Date();
  const numero = `N°${String((maintenant.getMonth() + 1) * 100 + maintenant.getDate()).padStart(4, "0")}`;
  const date = maintenant.toLocaleDateString("fr-FR");
  let logo: HTMLImageElement | null = null;
  let survol = -1;
  let active = -1;

  function redessiner() {
    dessinerTicket(ctx, lignes, disposition, { survol, active, logo, numero, date });
    texture.needsUpdate = true;
  }
  redessiner();
  chargerImage(options.logo).then((img) => {
    logo = img;
    redessiner();
  });

  // Papier : deux maillages qui partagent la même géométrie (recto imprimé, verso uni)
  const geometrie = new THREE.PlaneGeometry(LARGEUR_PAPIER, longueur, 1, SEGMENTS);
  const recto = new THREE.Mesh(
    geometrie,
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85, side: THREE.FrontSide, alphaTest: 0.5, transparent: false }),
  );
  const verso = new THREE.Mesh(
    geometrie,
    new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: 0.9, side: THREE.BackSide, alphaMap: texture, alphaTest: 0.5 }),
  );
  groupe.add(recto, verso);

  const positions = geometrie.attributes.position as THREE.BufferAttribute;
  const uvs = geometrie.attributes.uv as THREE.BufferAttribute;
  const chemin = new Float32Array((SEGMENTS + 2) * 2); // y, z le long du papier
  const pas = longueur / SEGMENTS;

  // Imprimante
  const imprimante = new THREE.Group();
  const matCorps = new THREE.MeshStandardMaterial({ color: 0x1b1b22, roughness: 0.55, flatShading: true });
  const corps = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.95), matCorps);
  corps.position.set(0, -0.31, -0.05);
  imprimante.add(corps);
  const capot = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: 0x24242d, roughness: 0.5 }));
  capot.position.set(0, -0.02, -0.3);
  imprimante.add(capot);
  const fente = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  fente.position.set(0, -0.005, 0);
  imprimante.add(fente);
  const bande = new THREE.Mesh(new THREE.BoxGeometry(1.43, 0.06, 0.96), new THREE.MeshStandardMaterial({ color: JAUNE, roughness: 0.4 }));
  bande.position.set(0, -0.5, -0.05);
  imprimante.add(bande);
  const voyant = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: JAUNE }));
  voyant.position.set(0.55, -0.25, 0.43);
  imprimante.add(voyant);
  const touche = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.04), new THREE.MeshStandardMaterial({ color: BORDEAUX, roughness: 0.5 }));
  touche.position.set(0.32, -0.25, 0.43);
  imprimante.add(touche);
  const ombre = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.6),
    new THREE.MeshBasicMaterial({ map: textureOmbre(), transparent: true, depthWrite: false }),
  );
  ombre.rotation.x = -Math.PI / 2;
  ombre.position.set(0, -0.62, 0);
  imprimante.add(ombre);
  groupe.add(imprimante);

  // Objets qui flottent autour
  const flottants: { objet: THREE.Object3D; base: THREE.Vector3; vitesse: THREE.Vector3; phase: number; profondeur: number }[] = [];
  const matPiece = new THREE.MeshStandardMaterial({ color: 0xd9a200, roughness: 0.35, metalness: 0.4 });
  const facePiece = new THREE.MeshStandardMaterial({ map: texturePiece(), roughness: 0.35, metalness: 0.3 });
  const geoPiece = new THREE.CylinderGeometry(0.2, 0.2, 0.045, 40);
  const formeLecture = new THREE.Shape();
  formeLecture.moveTo(-0.12, -0.15);
  formeLecture.lineTo(0.17, 0);
  formeLecture.lineTo(-0.12, 0.15);
  formeLecture.closePath();
  const geoLecture = new THREE.ExtrudeGeometry(formeLecture, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  const matLecture = new THREE.MeshStandardMaterial({ color: JAUNE, roughness: 0.4, flatShading: true });
  const matBordeaux = new THREE.MeshStandardMaterial({ color: BORDEAUX, roughness: 0.5, flatShading: true });

  function ajouter(objet: THREE.Object3D, x: number, y: number, z: number) {
    objet.position.set(x, y, z);
    scene.add(objet);
    flottants.push({
      objet,
      base: new THREE.Vector3(x, y, z),
      vitesse: new THREE.Vector3(0.3 + Math.random() * 0.5, 0.4 + Math.random() * 0.6, 0.2 + Math.random() * 0.3),
      phase: Math.random() * Math.PI * 2,
      profondeur: z,
    });
  }

  [
    [-1.25, 2.9, -0.6],
    [1.2, 1.4, 0.3],
    [-1.05, 0.25, 0.6],
  ].forEach(([x, y, z]) => ajouter(new THREE.Mesh(geoPiece, [matPiece, facePiece, facePiece]), x, y, z));
  ajouter(new THREE.Mesh(geoLecture, matLecture), 1.15, 3.05, -0.4);
  ajouter(new THREE.Mesh(geoLecture, matLecture), -1.3, 1.6, -1.2);
  ajouter(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), matBordeaux), 1.0, 0.45, -0.9);

  // Petit téléphone qui montre une pub
  const telephone = new THREE.Group();
  telephone.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 0.05), new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.4 })));
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.72), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  ecran.position.z = 0.027;
  telephone.add(ecran);
  new THREE.TextureLoader().load(options.imageTelephone, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    (ecran.material as THREE.MeshBasicMaterial).map = t;
    (ecran.material as THREE.MeshBasicMaterial).color.set(0xffffff);
    (ecran.material as THREE.MeshBasicMaterial).needsUpdate = true;
  });
  telephone.rotation.set(0.1, -0.5, 0.12);
  ajouter(telephone, 1.35, 2.3, -0.2);

  // État de l'animation
  const origine = performance.now();
  const horloge = { getElapsedTime: () => (performance.now() - origine) / 1000 };
  let debutImpression = -1;
  let deroule = reduit ? 1 : 0.04;
  let defilement = 0;
  let onde = 0;
  let ondeDebut = 0;
  const souris = new THREE.Vector2(0, 0);
  const sourisLissee = new THREE.Vector2(0, 0);
  let visible = true;
  let enMarche = false;
  let animation = 0;

  function cadrer() {
    const largeur = conteneur.clientWidth || 1;
    const hauteur = conteneur.clientHeight || 1;
    rendu.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    // On cadre sur la taille réelle du ticket imprimé et de l'imprimante.
    // Sur un écran étroit, le papier prend presque toute la largeur pour rester lisible.
    const etroit = largeur < 640;
    const { papier, tout } = mesurer();
    const centre = tout.getCenter(new THREE.Vector3());
    // L'imprimante est plus proche de la caméra : on descend un peu le cadre pour la garder entière
    centre.y -= etroit ? 0.04 : 0.12;
    const taille = tout.getSize(new THREE.Vector3());
    const largeurPapier = papier.getSize(new THREE.Vector3()).x;
    const hauteurScene = taille.y * (etroit ? 1.04 : 1.24);
    const largeurScene = etroit ? largeurPapier * 1.12 : Math.max(taille.x * 1.9, 2.8);
    const demi = THREE.MathUtils.degToRad(camera.fov / 2);
    const distanceH = hauteurScene / 2 / Math.tan(demi);
    const distanceL = largeurScene / 2 / (Math.tan(demi) * camera.aspect);
    const distance = Math.max(distanceH, distanceL);
    camera.position.set(centre.x, centre.y, centre.z + distance);
    camera.lookAt(centre);
    camera.updateProjectionMatrix();
  }

  let mesure: { papier: THREE.Box3; tout: THREE.Box3 } | null = null;

  /** Boîte englobante du ticket entièrement imprimé, dans sa position de repos. */
  function mesurer() {
    if (mesure) return mesure;
    const derouleAvant = deroule;
    const rotation = groupe.rotation.clone();
    deroule = 1;
    groupe.rotation.set(-0.04, -0.32, 0);
    deformer(0);
    geometrie.computeBoundingBox();
    groupe.updateMatrixWorld(true);
    const papier = new THREE.Box3().setFromObject(recto);
    const tout = papier.clone().union(new THREE.Box3().setFromObject(corps));
    deroule = derouleAvant;
    groupe.rotation.copy(rotation);
    mesure = { papier, tout };
    return mesure;
  }

  /** Recalcule la forme du papier : il sort de la fente, monte, se penche et s'enroule au bout. */
  function deformer(temps: number) {
    const bout = deroule * longueur;
    const segmentsVisibles = Math.ceil(bout / pas) + 1;
    let y = 0;
    let z = 0;
    let angle = 0;
    chemin[0] = 0;
    chemin[1] = 0;
    const longueurBoucle = 0.62;
    const ondeAge = temps - ondeDebut;
    for (let k = 0; k < segmentsVisibles; k++) {
      const s = k * pas;
      const depuisBout = bout - s;
      let courbure = 0.1 + 0.045 * Math.sin(temps * 0.9 + s * 1.6) * (reduit ? 0 : 1);
      courbure += sourisLissee.y * 0.05;
      if (depuisBout < longueurBoucle && deroule > 0.2) {
        const r = 1 - depuisBout / longueurBoucle;
        courbure += 9 * r * r;
      }
      if (onde > 0.001) {
        courbure += onde * Math.sin(s * 7 - ondeAge * 16) * Math.exp(-Math.abs(s - ondeAge * 2.3) * 1.5);
      }
      angle += courbure * pas;
      y += Math.cos(angle) * pas;
      z -= Math.sin(angle) * pas;
      chemin[(k + 1) * 2] = y;
      chemin[(k + 1) * 2 + 1] = z;
    }

    for (let i = 0; i < positions.count; i++) {
      const t = 1 - uvs.getY(i); // 0 = haut du ticket, 1 = bas (près de la fente)
      const s = bout - t * longueur;
      const x = positions.getX(i);
      if (s <= 0) {
        // Partie encore dans l'imprimante : on la tasse à l'intérieur du boîtier
        positions.setXYZ(i, x, Math.max(s, -0.3), 0);
        continue;
      }
      const f = s / pas;
      const k = Math.min(Math.floor(f), segmentsVisibles - 1);
      const r = f - k;
      const y0 = chemin[k * 2];
      const z0 = chemin[k * 2 + 1];
      const y1 = chemin[(k + 1) * 2];
      const z1 = chemin[(k + 1) * 2 + 1];
      positions.setXYZ(i, x, y0 + (y1 - y0) * r, z0 + (z1 - z0) * r);
    }
    positions.needsUpdate = true;
    geometrie.computeVertexNormals();
    geometrie.computeBoundingBox();
    geometrie.computeBoundingSphere();
  }

  function image() {
    animation = requestAnimationFrame(image);
    const temps = horloge.getElapsedTime();

    // Impression : le papier sort par à-coups, comme une vraie imprimante thermique
    if (!reduit) {
      if (debutImpression < 0) debutImpression = temps + 0.35;
      const p = THREE.MathUtils.clamp((temps - debutImpression) / DUREE_IMPRESSION, 0, 1);
      const saccade = p < 1 ? Math.max(0, Math.sin(temps * 38)) * 0.006 : 0;
      deroule = 0.04 + 0.96 * adoucir(p) + saccade;
      deroule = Math.min(deroule, 1);
      imprimante.position.x = p > 0 && p < 1 ? Math.sin(temps * 70) * 0.004 : 0;
      (voyant.material as THREE.MeshBasicMaterial).color.set(p < 1 && Math.sin(temps * 20) > 0 ? 0xffffff : JAUNE);
    }

    sourisLissee.lerp(souris, 0.06);
    onde *= 0.975;

    // Le ticket pivote un peu avec la souris et le défilement de la page
    groupe.rotation.y = -0.32 + defilement * 0.5 + sourisLissee.x * 0.28;
    groupe.rotation.x = -0.04 + sourisLissee.y * 0.08;

    deformer(temps);

    for (const f of flottants) {
      const a = temps * (reduit ? 0 : 1);
      f.objet.position.set(
        f.base.x + Math.sin(a * f.vitesse.x + f.phase) * 0.08 - sourisLissee.x * 0.15 * (1 + f.profondeur),
        f.base.y + Math.sin(a * f.vitesse.y + f.phase) * 0.12 - defilement * 0.6 * (1.2 + f.profondeur),
        f.base.z,
      );
      f.objet.rotation.x = a * f.vitesse.z + f.phase;
      f.objet.rotation.y = a * f.vitesse.x * 0.8 + f.phase;
    }

    rendu.render(scene, camera);
  }

  function demarrer() {
    if (enMarche || !visible || document.hidden) return;
    enMarche = true;
    image();
  }

  function arreter() {
    if (!enMarche) return;
    enMarche = false;
    cancelAnimationFrame(animation);
  }

  // Sélection d'une ligne sous le pointeur
  const rayon = new THREE.Raycaster();
  const pointeur = new THREE.Vector2();

  function ligneSous(clientX: number, clientY: number): number {
    const zone = rendu.domElement.getBoundingClientRect();
    pointeur.x = ((clientX - zone.left) / zone.width) * 2 - 1;
    pointeur.y = -((clientY - zone.top) / zone.height) * 2 + 1;
    rayon.setFromCamera(pointeur, camera);
    const touche = rayon.intersectObject(recto, false)[0];
    if (!touche?.uv) return -1;
    const py = (1 - touche.uv.y) * disposition.hauteur;
    if (py < AMORCE) return -1;
    return disposition.zones.findIndex((z) => py >= z.haut && py <= z.bas);
  }

  function changerSurvol(index: number, x: number, y: number) {
    if (index !== survol) {
      survol = index;
      redessiner();
      rendu.domElement.style.cursor = index >= 0 ? "pointer" : "";
    }
    options.surSurvol(index, x, y);
  }

  let appui: { x: number; y: number } | null = null;

  function surMouvement(e: PointerEvent) {
    const zone = conteneur.getBoundingClientRect();
    souris.set(((e.clientX - zone.left) / zone.width) * 2 - 1, -(((e.clientY - zone.top) / zone.height) * 2 - 1));
    if (e.pointerType === "mouse") changerSurvol(ligneSous(e.clientX, e.clientY), e.clientX - zone.left, e.clientY - zone.top);
  }

  function surAppui(e: PointerEvent) {
    appui = { x: e.clientX, y: e.clientY };
  }

  function surRelache(e: PointerEvent) {
    if (!appui) return;
    const deplacement = Math.hypot(e.clientX - appui.x, e.clientY - appui.y);
    appui = null;
    if (deplacement > 10) return;
    const index = ligneSous(e.clientX, e.clientY);
    if (index < 0) return;
    // Une onde traverse le papier, la ligne s'allume, puis la page défile
    onde = reduit ? 0 : 2.2;
    ondeDebut = horloge.getElapsedTime();
    const zone = conteneur.getBoundingClientRect();
    changerSurvol(index, e.clientX - zone.left, e.clientY - zone.top);
    options.surClicLigne(index);
    if (e.pointerType !== "mouse") window.setTimeout(() => changerSurvol(-1, 0, 0), 700);
  }

  function surSortie() {
    souris.set(0, 0);
    changerSurvol(-1, 0, 0);
  }

  const toile = rendu.domElement;
  toile.addEventListener("pointermove", surMouvement);
  toile.addEventListener("pointerdown", surAppui);
  toile.addEventListener("pointerup", surRelache);
  toile.addEventListener("pointerleave", surSortie);

  const redimension = new ResizeObserver(() => {
    cadrer();
    if (!enMarche) rendu.render(scene, camera);
  });
  redimension.observe(conteneur);

  const observateur = new IntersectionObserver(([entree]) => {
    visible = entree.isIntersecting;
    if (visible) demarrer();
    else arreter();
  });
  observateur.observe(conteneur);

  function surVisibilite() {
    if (document.hidden) arreter();
    else demarrer();
  }
  document.addEventListener("visibilitychange", surVisibilite);

  cadrer();
  deformer(0);
  demarrer();

  return {
    definirActive(index) {
      if (index === active) return;
      active = index;
      redessiner();
    },
    definirDefilement(progression) {
      defilement = progression;
    },
    detruire() {
      arreter();
      redimension.disconnect();
      observateur.disconnect();
      document.removeEventListener("visibilitychange", surVisibilite);
      toile.removeEventListener("pointermove", surMouvement);
      toile.removeEventListener("pointerdown", surAppui);
      toile.removeEventListener("pointerup", surRelache);
      toile.removeEventListener("pointerleave", surSortie);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => {
          const mm = mat as THREE.MeshStandardMaterial;
          mm.map?.dispose();
          mm.dispose();
        });
      });
      texture.dispose();
      rendu.dispose();
      toile.remove();
    },
  };
}
