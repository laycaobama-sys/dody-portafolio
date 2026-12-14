import { $, $$, clamp, ease, fine, near, pointer, reduced, whileVisible } from './motion';

/** Segundos que dura cada función en la grabación de DNI Directos. */
const SEG = 3.6;

export function projects() {
  const big = viewer();
  for (const root of $$('[data-project]')) laptop(root, big);
}

function laptop(root: HTMLElement, big: ReturnType<typeof viewer>) {
  const tabs = $$<HTMLButtonElement>('[role=tab]', root), screen = $('.lap__scr', root)!;
  const shots = $$<HTMLImageElement>('img.shot', screen), phones = $$<HTMLImageElement>('.pho .shot', root);
  const video = $<HTMLVideoElement>('video', root), play = $<HTMLButtonElement>('[data-play]', root)!, lap = $('[data-lap]', root)!;
  let active = 0, visible = false, auto = !reduced, hover = false;

  const run = () => {
    root.classList.toggle('run', auto && visible && !hover);
    if (!video) return;
    const on = video.classList.contains('on') && visible && !(auto && hover) && !reduced;
    if (on) void video.play().catch(() => {});
    else video.pause();
  };
  const setAuto = (v: boolean) => {
    auto = v;
    play.classList.toggle('off', !v);
    play.setAttribute('aria-label', v ? 'Pausar el recorrido' : 'Reanudar el recorrido');
    run();
  };
  const select = (i: number, user = false) => {
    active = (i + tabs.length) % tabs.length;
    const tab = tabs[active]!;
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === active)); t.tabIndex = j === active ? 0 : -1; });
    screen.setAttribute('aria-labelledby', tab.id);
    shots.forEach((s, j) => s.classList.toggle('on', j === active));
    if (tab.dataset.phone) phones.forEach((p) => p.classList.toggle('on', p.src.endsWith(`/${tab.dataset.phone}-240.webp`)));
    if (video) {
      const at = tab.dataset.at;
      const ready = at !== undefined && !!video.src && video.readyState >= 2;
      if (ready && Math.abs(video.currentTime - +at) > 0.45) video.currentTime = +at + 0.05;
      video.classList.toggle('on', ready);
    }
    // En el móvil, la función elegida se coloca a la vista dentro de su fila
    const row = tab.parentElement!;
    if (row.scrollWidth > row.clientWidth + 4) row.scrollTo({ left: tab.offsetLeft - row.offsetLeft - 20, behavior: 'smooth' });
    if (user) setAuto(false);
    else run();
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, true));
    t.addEventListener('keydown', (e) => {
      const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      const to = step ? i + step : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (to === null) return;
      e.preventDefault();
      select(to, true);
      tabs[active]!.focus({ preventScroll: true });
    });
  });
  const list = tabs[0]!.parentElement!;
  list.addEventListener('animationend', (e) => { if (e.animationName === 'prog') select(active + 1); });
  list.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { hover = true; run(); } });
  list.addEventListener('pointerleave', () => { hover = false; run(); });
  play.addEventListener('click', () => setAuto(!auto));
  if (reduced) setAuto(false);
  new IntersectionObserver(([e]) => { visible = e!.isIntersecting; run(); }, { threshold: 0.35 }).observe(lap);

  // Con movimiento reducido o ahorro de datos se quedan las capturas fijas
  const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (video && !reduced && !saving) {
    // Se descarga entero (0,7 MB) porque el servidor no envía vídeos por trozos, y sin eso
    // el iPhone no los reproduce y ningún navegador puede saltar a cada función.
    near(lap, () => void (async () => {
      const r = await fetch(video.dataset.src!);
      if (!r.ok) return;
      video.src = URL.createObjectURL(await r.blob());
      video.addEventListener('loadeddata', () => select(active), { once: true });
      video.load();
    })().catch(() => {}), '60%');
    // Con el recorrido parado, el vídeo repite solo la función elegida
    video.addEventListener('timeupdate', () => {
      const at = tabs[active]!.dataset.at;
      if (!auto && at !== undefined && (video.currentTime > +at + SEG - 0.15 || video.currentTime < +at - 0.2)) video.currentTime = +at + 0.05;
    });
  }

  const app = $('.pro__name', root)!.textContent!;
  const slides = tabs.map((t) => ({ src: `/media/${t.dataset.img}.webp`, name: $('.tabs__n', t)!.textContent!, text: $('.tabs__d', t)!.textContent! }));
  $('[data-zoom]', root)!.addEventListener('click', () => big(app, slides, active, (i) => select(i, true)));

  if (reduced) return;
  // La tapa se abre al llegar y el conjunto gira siguiendo el cursor
  const body = $('.lap__body', root)!, lid = $('.lap__lid', root)!, pho = $('.pho', root)!, side = root.classList.contains('pro--flip') ? 1 : -1;
  let was = '';
  whileVisible(lap, () => {
    const r = lap.getBoundingClientRect(), vh = innerHeight;
    const open = ease(clamp((vh * 1.02 - r.top) / (vh * 0.62))), away = clamp((-r.top - vh * 0.05) / vh);
    const rx = ((1 - open) * 15 - away * 12 - (fine ? pointer.sy * 2.4 : 0)).toFixed(2);
    const ry = ((fine ? pointer.sx * 5 : 0) + (1 - open) * 16 * side).toFixed(2);
    const now = `${rx} ${ry} ${open.toFixed(3)}`;
    if (now === was) return;
    was = now;
    body.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    pho.style.transform = `translate3d(${(fine ? -pointer.sx * 9 : 0).toFixed(1)}px,${((1 - open) * 46).toFixed(1)}%,0) rotateX(${rx}deg) rotateY(${(13 * side + (fine ? pointer.sx * 8 : 0)).toFixed(2)}deg)`;
    lid.style.transform = `rotateX(${(-84 + open * 85).toFixed(2)}deg)`;
  }, '15%');
}

interface Slide { src: string; name: string; text: string }

/** Visor a pantalla completa para leer cada panel con detalle. */
function viewer() {
  const d = $<HTMLDialogElement>('[data-big]')!, img = $<HTMLImageElement>('[data-big-i]', d)!, title = $('[data-big-t]', d)!;
  let set: Slide[] = [], i = 0, app = '', done: (i: number) => void = () => {};
  const show = (n: number) => {
    i = (n + set.length) % set.length;
    const s = set[i]!;
    img.src = s.src;
    img.alt = `${app}: ${s.name}. ${s.text}`;
    title.textContent = `${app} · ${s.name}`;
    img.parentElement!.scrollTo(0, 0);
  };
  $$('[data-big-d]', d).forEach((b) => b.addEventListener('click', () => show(i + Number(b.dataset.bigD))));
  $('[data-big-x]', d)!.addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  d.addEventListener('close', () => { document.documentElement.style.overflow = ''; done(i); });
  return (name: string, slides: Slide[], at: number, end: (i: number) => void) => {
    app = name; set = slides; done = end;
    show(at);
    document.documentElement.style.overflow = 'hidden';
    d.showModal();
  };
}
