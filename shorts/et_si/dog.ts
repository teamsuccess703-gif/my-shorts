// Et si · GLAÇON, the little black dog (a simple 3D prop, not a kit character). Metres; it faces +z, paws on y = 0.
//   const d = makeDog(); scene.add(d.g);  every frame: d.pose({ step, wag, look, sit })
import * as THREE from "three";
import { flatPaint } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";

export const makeDog = () => {
  const fur = flatPaint("#2b2b33", 0.8), chest = flatPaint("#f1efe9", 0.8), collar = flatPaint("#c62828", 0.5), nose = flatPaint("#111114", 0.3);
  const eyeW = new THREE.MeshBasicMaterial({ color: "#ffffff" }), eyeB = new THREE.MeshBasicMaterial({ color: "#111114" }), tongue = flatPaint("#e86a7a", 0.5);
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number], s: [number, number, number] = [1, 1, 1], parent: THREE.Object3D = body) => {
    const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; parent.add(o); return o; };
  const ball = (r: number) => new THREE.SphereGeometry(r, 18, 12);
  // body: a round bean, a white chest patch
  add(ball(0.17), fur, [0, 0.3, 0], [1, 0.85, 1.45]);
  add(ball(0.1), chest, [0, 0.3, 0.2], [0.9, 1, 0.6]);
  // head (moves with look): big round head, muzzle, ears, eyes
  const head = new THREE.Group(); head.position.set(0, 0.46, 0.22); body.add(head);
  add(ball(0.13), fur, [0, 0, 0], [1, 0.95, 1], head);
  add(ball(0.07), chest, [0, -0.04, 0.1], [1.1, 0.8, 1], head);
  add(ball(0.028), nose, [0, -0.01, 0.17], [1.2, 0.9, 1], head);
  add(ball(0.02), tongue, [0, -0.08, 0.13], [1, 0.5, 1], head);
  const ears = [-1, 1].map((s) => { const e = add(ball(0.06), fur, [s * 0.1, 0.06, -0.01], [0.55, 1.25, 0.45], head); e.rotation.z = s * 0.5; return e; });
  [-1, 1].forEach((s) => { add(ball(0.03), eyeW, [s * 0.052, 0.035, 0.11], [1, 1.1, 0.6], head); add(ball(0.018), eyeB, [s * 0.052, 0.035, 0.125], [1, 1.1, 0.6], head); });
  // collar
  const c = add(new THREE.TorusGeometry(0.1, 0.018, 8, 24), collar, [0, 0.43, 0.16]); c.rotation.x = Math.PI / 2 - 0.5;
  // legs (pivot at the hip, swing with step) and the tail (wags)
  const legs = [[-0.08, 0.15], [0.08, 0.15], [-0.08, -0.15], [0.08, -0.15]].map(([x, z]) => {
    const p = new THREE.Group(); p.position.set(x, 0.26, z); body.add(p);
    add(new THREE.CylinderGeometry(0.035, 0.03, 0.24, 8), fur, [0, -0.12, 0], [1, 1, 1], p); add(ball(0.04), fur, [0, -0.25, 0.02], [1, 0.7, 1.3], p);
    return p; });
  const tail = new THREE.Group(); tail.position.set(0, 0.38, -0.22); body.add(tail);
  add(new THREE.CylinderGeometry(0.022, 0.012, 0.18, 8), fur, [0, 0.08, -0.03], [1, 1, 1], tail).rotation.x = -0.4;
  inkOutline(g, { width: 0.012, min: 1.2, max: 3.5 });
  return { g, head, legs, tail, ears,
    /** step: walk phase (rad, 0 = standing) · wag: tail phase · look: head turn (rad) · sit 0..1 */
    pose: (o: { step?: number; wag?: number; look?: number; sit?: number } = {}) => {
      const st = o.step ?? 0, a = Math.sin(st) * (o.step ? 0.55 : 0), sit = o.sit ?? 0;
      legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? a : -a) * (1 - sit); });
      legs[2].rotation.x = legs[3].rotation.x = -1.2 * sit + legs[2].rotation.x * (1 - sit);
      body.rotation.x = -0.45 * sit; body.position.y = -0.06 * sit + (o.step ? 0.012 * Math.abs(Math.sin(st)) : 0);
      head.rotation.set(0.45 * sit, o.look ?? 0, 0);
      tail.rotation.z = 0.6 * Math.sin(o.wag ?? 0);
    } };
};
