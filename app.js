import * as THREE from 'three';
import { MindARThree } from 'mindar-image-three';
import { SETS, ACTIVITIES } from './data.js';
import { makeRobot, makeProp, makeBubbles, animate, addLights } from './robot.js';

const $ = id => document.getElementById(id);
let mindar = null, busy = false, current = null;

// Progress is remembered on this iPad
let found = [];
try { found = JSON.parse(localStorage.getItem('found')) || []; } catch {}
function markFound(i) {
  if (!found.includes(i)) found.push(i);
  try { localStorage.setItem('found', JSON.stringify(found)); } catch {}
  showProgress();
}
const showProgress = () => $('progress').textContent = `⭐ ${found.length} of 15 activities explored`;

function say(text, rate = .85) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = rate;
  speechSynthesis.speak(u);
}
const shuffle = a => [...a].sort(() => Math.random() - .5);

function button(label, parent, onClick) {
  const b = document.createElement('button');
  b.textContent = label;
  b.onclick = onClick;
  parent.append(b);
  return b;
}

async function show(screen) {
  for (const id of ['home', 'ar', 'learn']) $(id).hidden = id !== screen;
  if (screen !== 'ar') stopAR();
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { if (!busy) show(b.dataset.go); });

function stopAR() {
  if (!mindar) return;
  mindar.renderer.setAnimationLoop(null);
  try { mindar.stop(); } catch {}
  mindar = null;
  $('camera').innerHTML = '';
}

async function startAR() {
  if (busy) return;
  busy = true;
  say('Show me a story tile'); // a tap is needed before iPad will play speech
  await show('ar');
  current = null;
  $('learnBtn').hidden = $('sound').hidden = $('replay').hidden = true;
  $('status').textContent = 'Starting the camera…';
  try {
    const file = await fetch('./targets.mind', { method: 'HEAD' });
    if (!file.ok) throw new Error('targets.mind is missing from your project folder.');

    mindar = new MindARThree({ container: $('camera'), imageTargetSrc: './targets.mind' });
    const { renderer, scene, camera } = mindar;
    addLights(scene);

    const scenes = ACTIVITIES.map((activity, i) => {
      const anchor = mindar.addAnchor(i);
      const stage = new THREE.Group();
      stage.rotation.x = Math.PI / 2; // stand the robot up on a tile lying flat
      anchor.group.add(stage);
      const robot = makeRobot();
      const props = activity.things.map(makeProp);
      stage.add(robot.group, ...props);
      const item = { i, activity, robot, props, bubbles: makeBubbles(stage), start: 0, visible: false };

      anchor.onTargetFound = () => {
        item.visible = true;
        item.start = performance.now();
        current = item;
        $('status').textContent = activity.title + ': tap the objects!';
        $('learnBtn').hidden = $('sound').hidden = $('replay').hidden = false;
        say(activity.say);
        markFound(i);
      };
      anchor.onTargetLost = () => {
        item.visible = false;
        $('status').textContent = 'Point the camera at a story tile';
      };
      return item;
    });

    const ray = new THREE.Raycaster();
    $('camera').onpointerdown = e => {
      if (!current?.visible) return;
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
      const hit = ray.intersectObjects(current.props, true)[0];
      if (!hit) return;
      let o = hit.object;
      while (!o.userData.name) o = o.parent;
      $('status').textContent = o.userData.name;
      say(o.userData.name);
    };

    await mindar.start();
    $('status').textContent = 'Point the camera at a story tile';
    renderer.setAnimationLoop(() => {
      for (const s of scenes) if (s.visible) animate(s.robot, s.activity.action, (performance.now() - s.start) / 1000, s.props, s.bubbles);
      renderer.render(scene, camera);
    });
  } catch (err) {
    $('status').textContent = 'Could not start. ' + (err?.message || 'Allow camera access in Safari, then try again.');
  }
  busy = false;
}

function openLearn(i) {
  const a = ACTIVITIES[i];
  show('learn');
  $('word').textContent = a.word;
  $('sentence').textContent = a.say;
  $('feedback').textContent = '';
  $('listen').onclick = () => say(a.word, .6);
  $('repeat').onclick = () => { $('feedback').textContent = `Your turn! Say “${a.word}” out loud.`; };

  // other words in the same set
  const first = Math.floor(i / 3) * 3;
  $('words').innerHTML = '';
  for (let j = first; j < first + 3; j++) button(ACTIVITIES[j].title, $('words'), () => openLearn(j));

  $('things').innerHTML = '';
  a.things.forEach(t => button(t.name, $('things'), () => say(t.name)));

  let typed = '';
  const spell = () => {
    typed = '';
    $('spelled').textContent = '_ '.repeat(a.word.length);
    $('letters').innerHTML = '';
    shuffle([...a.word]).forEach(letter => {
      const b = button(letter, $('letters'), () => {
        if (a.word[typed.length] !== letter) { $('feedback').textContent = 'Try another letter.'; return; }
        typed += letter;
        b.disabled = true;
        b.style.opacity = .3;
        say(letter);
        $('spelled').textContent = typed + ' _'.repeat(a.word.length - typed.length);
        if (typed === a.word) { $('feedback').textContent = '🌟 You spelled it!'; say(`Well done! ${a.word}`); markFound(i); }
      });
    });
  };
  spell();

  $('quizPlay').onclick = () => say(a.word, .6);
  $('choices').innerHTML = '';
  const others = shuffle(ACTIVITIES.filter(x => x !== a)).slice(0, 2).map(x => x.word);
  shuffle([a.word, ...others]).forEach(w => button(w, $('choices'), () => {
    $('feedback').textContent = w === a.word ? '🌟 Correct!' : 'Listen again and try once more.';
  }));
}

// Home screen
SETS.forEach(([name, color], i) => button(name, $('sets'), () => openLearn(i * 3)).style.setProperty('--c', color));
showProgress();
$('start').onclick = startAR;
$('sound').onclick = () => current && say(current.activity.say);
$('replay').onclick = () => { if (current) current.start = performance.now(); };
$('learnBtn').onclick = () => current && openLearn(current.i);

const hero = $('hero');
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 10), buddy = makeRobot();
renderer.setSize(260, 260);
renderer.domElement.style.margin = 'auto';
renderer.domElement.style.display = 'block';
hero.append(renderer.domElement);
camera.position.set(0, .5, 2);
addLights(scene);
scene.add(buddy.group);
renderer.setAnimationLoop(now => {
  if (!$('home').hidden) { animate(buddy, 'wave', now / 1000, [new THREE.Group()], []); renderer.render(scene, camera); }
});
