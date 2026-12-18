// Le petit tambour · PROPS: the drum and its two sticks (built in D, the characters' units)
import * as THREE from "three";
import { flatPaint } from "../../kit/painted_wood";
import { inkOutline } from "../../kit/ink";

/** the drum: a white shell with blue rims, a zigzag cord, a cream skin on top. Origin at its centre, axis = y. Radius 0.42 D, height 0.62 D */
export const makeDrum = () => {
  const g = new THREE.Group(), R = 0.42, H = 0.62;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 32), flatPaint("#F4F0E6", 0.6)); g.add(body);
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.97, R * 0.97, 0.01, 32), flatPaint("#F6E6C4", 0.7)); skin.position.y = H / 2 + 0.03; g.add(skin);
  [-1, 1].forEach((s) => { const rim = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, 0.09, 32), flatPaint("#2F5BB7", 0.5)); rim.position.y = s * (H / 2 - 0.02); g.add(rim); });
  const cordMat = flatPaint("#E8C04A", 0.6), n = 8;
  for (let i = 0; i < n * 2; i++) { const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2, y0 = i % 2 ? H / 2 - 0.08 : -H / 2 + 0.08, y1 = -y0;
    const p0 = new THREE.Vector3(Math.sin(a0) * (R + 0.01), y0, Math.cos(a0) * (R + 0.01)), p1 = new THREE.Vector3(Math.sin(a1) * (R + 0.01), y1, Math.cos(a1) * (R + 0.01));
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, p0.distanceTo(p1), 6), cordMat); c.position.copy(p0).add(p1).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(c); }
  g.traverse((o) => { o.castShadow = true; });
  inkOutline(g, { width: 0.012, min: 1.2, max: 3.5 });
  return g;
};

/** a drumstick from a hand point to a tip point (D) */
export const makeStick = (from: THREE.Vector3, to: THREE.Vector3) => {
  const g = new THREE.Group(), L = from.distanceTo(to);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, L, 8), flatPaint("#C98C4E", 0.6)); s.position.y = L / 2; g.add(s);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flatPaint("#F4E2BE", 0.6)); tip.position.y = L; g.add(tip);
  g.position.copy(from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  g.traverse((o) => { o.castShadow = true; });
  return g;
};
