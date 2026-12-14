const scenes = [
  {
    id: 'street', chapter: 'Case file 001', title: 'The Birthday', emphasis: 'Bandit',
    brief: 'Deputies Dawson Carmouche and Linwood Banks are on the case. One of them has a very good reason to be nervous.',
    action: 'Open the case', location: 'The scene of the crime',
    art: 'Dawson and Linwood investigate an alley while a mysterious figure watches from the shadows.'
  },
  {
    id: 'evidence', chapter: 'Evidence log', title: 'Follow the', emphasis: 'crumbs.',
    brief: 'Frosting on the floor. A guilty-looking calendar. Linwood looks at Dawson. “You sure you don’t remember anything?”',
    action: 'Follow that shadow', location: 'Exhibit A / Suspicious frosting',
    art: 'Dawson and Linwood study a giant calendar, a frosting smear and a blurry suspect photo on an evidence board.'
  },
  {
    id: 'chase', chapter: 'Suspect in sight', title: 'Stop right', emphasis: 'there!',
    brief: 'The bandit bolts with a bakery box. Dawson yells, “He’s got cake!” Linwood yells, “Then run like it’s the last slice!”',
    action: 'Catch the bandit', location: 'Alley pursuit / Frosting on the pavement',
    art: 'Dawson and Linwood chase the hooded bandit. The bandit skids through a puddle of frosting and the bakery box flies out of his hands.'
  },
  {
    id: 'capture', chapter: 'Suspect in custody', title: 'You’re under', emphasis: 'arrest!',
    brief: 'Dawson blocks the exit. Linwood catches the box. The bandit puts his hands up and asks if his delivery tip is still good.',
    action: 'Open the cake box', location: 'Suspect surrendered / Cake secured',
    art: 'Dawson blocks the exit with crime-scene tape while Linwood catches the bakery box. The hooded bandit sits in a puddle of frosting with both hands raised. A Busted stamp lands over the scene.'
  },
  {
    id: 'party', chapter: 'Case closed', title: 'Happy Late', emphasis: 'Bday!',
    brief: 'Linwood, you caught the delivery guy. I’m the one who forgot your birthday. I plead guilty and ask for credit for cake served. — Dawson',
    action: 'Replay the case', location: 'Exhibit B / Cake in custody',
    art: 'Dawson presents a birthday cake while Linwood flashes a peace sign under festive bunting.'
  }
];

const dossier = document.querySelector('.docket');
const casePanel = document.querySelector('#case');
const headline = document.querySelector('#headline');
const panel = document.querySelector('#panel');
const artwork = new URL(panel.src);
const advance = document.querySelector('#advance');
const back = document.querySelector('#back');
const soundToggle = document.querySelector('#sound-toggle');
const audio = typeof sceneSound === 'undefined' ? null : sceneSound;
const signoff = document.querySelector('#signoff');
const confetti = document.querySelector('#confetti');
const steps = Array.from(document.querySelectorAll('.timeline li'));
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const labels = Object.fromEntries(
  ['chapter', 'brief', 'action', 'location', 'status', 'frame-index', 'figure-id']
    .map(id => [id, document.getElementById(id)])
);

let current = 0;

function celebrate() {
  const colors = ['#f5ca61', '#f58a71', '#93d5a9', '#f7ecd0', '#e7a6bf'];
  const pieces = document.createDocumentFragment();
  const stageHeight = confetti.clientHeight;

  for (let index = 0; index < 44; index += 1) {
    const piece = document.createElement('i');
    const properties = {
      left: `${Math.random() * 100}%`, size: `${4 + Math.random() * 6}px`,
      color: colors[index % colors.length], round: index % 3 === 0 ? '50%' : '0',
      time: `${1.65 + Math.random() * 1.2}s`, delay: `${Math.random() * .55}s`,
      sway: `${-50 + Math.random() * 100}px`, fall: `${stageHeight * 1.18}px`,
      turn: `${index % 2 === 0 ? 680 : -680}deg`
    };
    for (const [name, value] of Object.entries(properties)) {
      piece.style.setProperty(`--${name}`, value);
    }
    piece.addEventListener('animationend', () => piece.remove(), { once: true });
    pieces.append(piece);
  }
  confetti.replaceChildren(pieces);
}

function show(index) {
  const openingCase = current === 0 && index === 1;
  current = index;
  const scene = scenes[index];
  audio?.play(scene.id, openingCase);
  const closed = index === scenes.length - 1;
  const number = String(index + 1).padStart(2, '0');

  dossier.classList.toggle('is-closed', closed);
  headline.querySelector('span').textContent = scene.title;
  headline.querySelector('em').textContent = scene.emphasis;
  artwork.hash = scene.id;
  panel.src = artwork.href;
  panel.alt = scene.art;
  for (const key of ['chapter', 'brief', 'action', 'location']) {
    labels[key].textContent = scene[key];
  }
  labels.status.textContent = closed ? 'Case closed' : 'Open case';
  labels['frame-index'].textContent = `Scene ${number}`.toUpperCase();
  labels['figure-id'].textContent = `Fig. ${number}`;
  back.hidden = index === 0;
  signoff.hidden = !closed;

  const icon = document.querySelector('#action-icon path');
  icon.setAttribute('d', closed ? 'M3 11a9 9 0 1 1 2.2 7M3 4v7h7' : 'M3 12h17m-7-7 7 7-7 7');
  steps.forEach((step, position) => {
    step.classList.toggle('is-done', position < index);
    if (position === index) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });

  casePanel.classList.remove('enter');
  void casePanel.offsetWidth;
  casePanel.classList.add('enter');
  confetti.replaceChildren();
  if (closed && !motion.matches) celebrate();

  headline.focus({ preventScroll: true });
  headline.scrollIntoView({ block: 'nearest' });
}

advance.addEventListener('click', () => show((current + 1) % scenes.length));
back.addEventListener('click', () => show(current - 1));

if (audio?.supported) {
  function updateSoundToggle() {
    soundToggle.setAttribute('aria-pressed', String(!audio.muted));
    soundToggle.title = audio.muted ? 'Unmute sound effects' : 'Mute sound effects';
  }

  updateSoundToggle();
  soundToggle.hidden = false;
  soundToggle.addEventListener('click', () => {
    audio.setMuted(!audio.muted);
    updateSoundToggle();
    if (!audio.muted) audio.play(scenes[current].id);
  });
}
