const scenes = [
  {
    id: 'street', chapter: 'Case file 001', title: 'The Birthday', emphasis: 'Bandit',
    brief: 'A crime has been committed. Two deputies are on the case. One of them has a very good reason to be nervous.',
    action: 'Open the case', location: 'The scene of the crime',
    art: 'Two deputies, one with dark curls and one in a sheriff hat, investigate an alley while a shadowy figure watches.'
  },
  {
    id: 'evidence', chapter: 'Evidence log', title: 'Follow the', emphasis: 'crumbs.',
    brief: 'Frosting on the floor. A guilty-looking calendar. The sheriff takes one look at his partner. “You sure you don’t remember anything?”',
    action: 'Follow that shadow', location: 'Exhibit A / Suspicious frosting',
    art: 'The two deputies study a giant calendar, a frosting smear and a blurry suspect photo on an evidence board.'
  },
  {
    id: 'chase', chapter: 'Suspect in sight', title: 'Stop right', emphasis: 'there!',
    brief: 'The suspect makes a break for it. The sheriff cuts him off at a dead end. Somehow, the guy’s still holding a bakery box.',
    action: 'Unmask the bandit', location: 'Alley pursuit / Suspect cornered',
    art: 'The sheriff corners the mysterious figure carrying a bakery box at a dead end.'
  },
  {
    id: 'party', chapter: 'Case closed', title: 'Happy Late', emphasis: 'Bday!',
    brief: 'The bandit was me. My crime? Forgetting your birthday. My sentence? Putting way too much effort into this apology.',
    action: 'Replay the case', location: 'Exhibit B / Cake in custody',
    art: 'The curly-haired deputy is revealed as the bandit. He presents a cake while the sheriff flashes a peace sign under festive bunting.'
  }
];

const dossier = document.querySelector('.docket');
const casePanel = document.querySelector('#case');
const headline = document.querySelector('#headline');
const panel = document.querySelector('#panel');
const advance = document.querySelector('#advance');
const back = document.querySelector('#back');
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
  current = index;
  const scene = scenes[index];
  const closed = index === scenes.length - 1;
  const number = String(index + 1).padStart(2, '0');

  dossier.classList.toggle('is-closed', closed);
  headline.querySelector('span').textContent = scene.title;
  headline.querySelector('em').textContent = scene.emphasis;
  panel.src = `scenes.svg#${scene.id}`;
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
