import { $, $$, near, reveals } from './scripts/motion';
import { nav } from './scripts/nav';
import { hero } from './scripts/hero';
import { statement } from './scripts/statement';
import { projects } from './scripts/projects';
import { services } from './scripts/services';
import { details } from './scripts/details';
import { contactForm } from './scripts/contact-form';
import { businessCard } from './scripts/business-card';
import { cursor, touches } from './scripts/cursor';
import { hint } from './scripts/aviso-idioma';
import { metrics } from './scripts/metrics';

document.documentElement.classList.add('js');
// Cada pieza arranca por separado: si una falla, el resto de la página sigue funcionando.
for (const start of [nav, reveals, hero, statement, projects, services, details, contactForm, businessCard, cursor, touches, hint, metrics]) {
  try {
    start();
  } catch (err) {
    console.error(`No se pudo iniciar ${start.name}`, err);
    if (start === reveals) $$('[data-r]').forEach((e) => e.classList.add('in'));
  }
}
// Las opiniones se piden cuando la sección está cerca, para no pesar en la primera carga
const said = $('[data-opis]');
if (said) near(said, () => void import('./scripts/opinion').then((m) => m.opinion()));
