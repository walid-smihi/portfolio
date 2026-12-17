import { play } from './demos.js';
import { start } from './scene.js';
const $ = (s) => document.querySelector(s);

const menu = $('.menu'), nav = $('.nav');
const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
$('.year').textContent = new Date().getFullYear();

// Vidéo de la semaine : aucune vidéo par défaut, seul le fichier mis à jour fait foi
const box = $('.frame');
fetch(box.dataset.src, { cache: 'no-store' })
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then(({ videoId, title }) => {
    if (!/^[\w-]{11}$/.test(videoId)) throw new Error('videoId');
    const f = document.createElement('iframe');
    Object.assign(f, { src: `https://www.youtube.com/embed/${videoId}`, title, loading: 'lazy', allowFullscreen: true, allow: 'encrypted-media; picture-in-picture; fullscreen' });
    box.replaceChildren(f); $('.video-title').textContent = title;
  }).catch(() => { box.querySelector('p').hidden = false; });

play();
const world = $('.world'), canvas = world.querySelector('canvas');
start(canvas, [...world.querySelectorAll('.panel')], JSON.parse(canvas.dataset.words)).catch((e) => { console.warn(e); world.classList.add('flat'); });
