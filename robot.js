import * as THREE from 'three';

const WHITE = '#fbf9ff', LILAC = '#c3acf2', PURPLE = '#7650c8', YELLOW = '#ffd23f';

function mesh(geo, color, parent, x = 0, y = 0, z = 0, glow = false) {
  const Mat = glow ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
  const m = new THREE.Mesh(geo, new Mat({ color }));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const ball = r => new THREE.SphereGeometry(r, 32, 20);

export function addLights(scene) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#9b86c9', 2.5));
  const sun = new THREE.DirectionalLight('#ffffff', 1.5);
  sun.position.set(1, 2, 3);
  scene.add(sun);
}

export function makeRobot() {
  const group = new THREE.Group();
  mesh(ball(.2), WHITE, group, 0, .27).scale.set(1, 1.1, .85);

  const head = new THREE.Group();
  head.position.y = .65;
  group.add(head);
  mesh(ball(.25), WHITE, head).scale.set(1.15, .95, .95);
  mesh(ball(.2), '#111018', head, 0, -.01, .08).scale.set(1.15, .8, .85);
  const eyes = [-.085, .085].map(x => mesh(ball(.04), '#7df9ff', head, x, .01, .255, true));
  mesh(new THREE.TorusGeometry(.045, .009, 8, 20, Math.PI), '#7df9ff', head, 0, -.06, .25, true).rotation.z = Math.PI;
  for (const s of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.08, .14, 20), LILAC, head, s * .17, .24).rotation.z = -s * .35;
    mesh(new THREE.CylinderGeometry(.07, .07, .04, 24), YELLOW, head, s * .29, 0).rotation.z = Math.PI / 2;
  }

  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .03 : .07;
    star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  mesh(new THREE.ShapeGeometry(star), YELLOW, group, 0, .29, .18, true);

  const [armL, armR] = [-1, 1].map(s => {
    const arm = new THREE.Group();
    arm.position.set(s * .21, .37, 0);
    mesh(new THREE.CapsuleGeometry(.045, .14, 6, 12), PURPLE, arm, 0, -.1);
    mesh(ball(.06), PURPLE, arm, 0, -.21);
    arm.rotation.z = s * .35;
    group.add(arm);
    return arm;
  });
  for (const s of [-1, 1]) mesh(ball(.09), PURPLE, group, s * .11, .05, .03).scale.set(1, .65, 1.3);

  return { group, head, eyes, armL, armR };
}

export function makeProp({ name, shape, color }) {
  const geo = {
    ball: () => ball(.08),
    box: () => new THREE.BoxGeometry(.15, .11, .08),
    tube: () => new THREE.CylinderGeometry(.06, .06, .17, 24),
    ring: () => new THREE.TorusGeometry(.07, .025, 12, 28),
    cone: () => new THREE.ConeGeometry(.08, .17, 24),
    duck: () => ball(.08)
  }[shape]();
  const holder = new THREE.Group();
  const m = mesh(geo, color, holder);
  if (shape === 'duck') {
    mesh(ball(.05), color, m, .05, .09);
    mesh(new THREE.ConeGeometry(.02, .05, 12), '#f77f00', m, .11, .09).rotation.z = -Math.PI / 2;
  }
  holder.userData.name = name;
  return holder;
}

export function makeBubbles(parent) {
  return Array.from({ length: 14 }, (_, i) => {
    const b = mesh(ball(.02 + (i % 3) * .01), '#bdefff', parent);
    b.material.transparent = true;
    b.material.opacity = .7;
    return b;
  });
}

// t = seconds since the animation started
export function animate(robot, action, t, props, bubbles) {
  const { group, head, eyes, armL, armR } = robot;
  const s = Math.sin(t * 5), slow = Math.sin(t * 2), loop = (t / 3) % 1;
  group.position.set(0, Math.abs(slow) * .02, 0);
  group.rotation.set(0, 0, 0);
  head.rotation.set(0, 0, slow * .05);
  armL.rotation.set(0, 0, -.35);
  armR.rotation.set(0, 0, .35);
  eyes.forEach(e => e.scale.y = t % 3 < .15 ? .15 : 1);
  props.forEach((p, i) => {
    p.position.set((i - 1) * .36, .09, .32);
    p.rotation.y = slow * .3;
  });

  if (action === 'stretch') {
    const up = Math.min(t / 1.5, 1);
    armL.rotation.z = -.35 - up * 2.3;
    armR.rotation.z = .35 + up * 2.3;
    head.rotation.x = -.25 * up;
  } else if (['brush', 'comb'].includes(action)) {
    armR.rotation.set(-2.2, 0, .1 + s * .2);
    props[0].position.set(.1 + s * .06, action === 'comb' ? .9 : .57, .3);
  } else if (['eat', 'share'].includes(action)) {
    armR.rotation.x = -1 - Math.abs(slow) * 1.2;
    head.rotation.x = Math.abs(s) * .08;
    props[0].position.set(.18, .25 + Math.abs(slow) * .3, .28);
    if (action === 'share') { group.position.x = -.12; group.rotation.y = .3; }
  } else if (['wash', 'clean', 'cook'].includes(action)) {
    armL.rotation.set(-1.3, 0, s * .25);
    armR.rotation.set(-1.3, 0, -s * .25);
    if (action === 'cook') props.forEach((p, i) => p.position.set(0, .1 + Math.min(Math.max(t - i, 0), 1) * (.04 + i * .07), .34));
  } else if (action === 'bath') {
    group.rotation.z = slow * .15;
    props[0].position.set(-.3, .1 + Math.abs(s) * .04, .32);
  } else if (action === 'choose') {
    head.rotation.y = slow * .5;
    armR.rotation.x = -1.4;
    props.forEach((p, i) => p.position.y = .09 + (Math.floor(t) % 3 === i ? .15 : 0));
  } else if (action === 'dress') {
    armL.rotation.z = armR.rotation.z = 0;
    armL.rotation.x = armR.rotation.x = -2.6 * Math.max(0, 1 - loop * 2);
    props[0].position.set(0, .8 - Math.min(loop * 2, 1) * .53, .2);
  } else if (action === 'shoes') {
    head.rotation.x = .35;
    for (const i of [0, 1]) {
      const k = Math.min(Math.max(t - i, 0), 1), side = i ? .11 : -.11;
      props[i].position.set(side + (1 - k) * side * 4, .05, .12 + (1 - k) * .25);
    }
  } else if (action === 'pack') {
    props[0].position.set(.36, .09, .2);
    armR.rotation.x = -1.2;
    for (const i of [1, 2]) {
      const k = (t / 2 + i / 2) % 1;
      props[i].position.set(-.3 + k * .66, .1 + Math.sin(k * Math.PI) * .45, .25);
    }
  } else if (action === 'walk') {
    group.position.set(-.3 + loop * .6, Math.abs(s) * .04, 0);
    group.rotation.y = .8;
    armL.rotation.x = s * .7;
    armR.rotation.x = -s * .7;
    props.forEach((p, i) => p.position.set([.45, -.4, -.4][i], .09, [0, .3, -.3][i]));
  } else if (action === 'wave') {
    armR.rotation.z = 2.6 + s * .35;
    props[0].position.set(0, .2, -.4);
    props[0].scale.setScalar(2.5);
  }

  const wet = ['brush', 'wash', 'bath', 'clean'].includes(action);
  bubbles.forEach((b, i) => {
    const k = (t * .4 + i / bubbles.length) % 1;
    b.visible = wet;
    b.position.set(Math.sin(i * 2.4) * .25, .2 + k * .7, .25 + Math.cos(i * 1.7) * .1);
  });
}
