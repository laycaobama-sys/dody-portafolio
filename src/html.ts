/** Genera el HTML de la página al compilar, para que todo el contenido exista sin JavaScript. */
import { PROJECTS, REASONS, SERVICES, STEPS, type Project, type Service } from './content.ts';
import { CONTACT, mailLink, waLink } from './scripts/contact.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const icon = (n: string) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ext = 'target="_blank" rel="noopener"';

const HELLO = 'Hola Dody, he visto tu web y quiero contarte mi proyecto.';

function project(p: Project, n: number): string {
  const img = (src: string, alt: string, cls: string, w: number, h: number) => `<img class="${cls}" src="/media/${src}.webp" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false">`;
  const phones = [...new Set([p.phone, ...p.fns.map((f) => f.phone)].filter(Boolean))] as string[];
  return `
<article class="pro${n % 2 ? ' pro--flip' : ''}" id="${p.id}" style="--ac:${p.accent};--tint:${p.tint}" data-project aria-labelledby="t-${p.id}">
  <div class="pro__in wrap">
    <div class="pro__txt">
      <p class="pro__kind" data-r>${p.kind}</p>
      <h3 class="pro__name" id="t-${p.id}" data-r>${p.name}</h3>
      <p class="pro__lead" data-r>${p.text}</p>
      <div class="tabs" role="tablist" aria-label="Funciones de ${p.name}" aria-orientation="vertical" data-r>
        ${p.fns.map((f, i) => `<button type="button" role="tab" id="tab-${p.id}-${f.id}" aria-controls="scr-${p.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" data-img="${f.img}"${f.phone ? ` data-phone="${f.phone}"` : ''}${f.at === undefined ? '' : ` data-at="${f.at}"`}>${icon(f.icon)}<span class="tabs__n">${f.name}</span><span class="tabs__d"><span>${f.text}</span></span></button>`).join('\n        ')}
      </div>
      <div class="pro__go" data-r>
        <a class="btn btn--ac" href="${p.url}" ${ext}>Abrir ${p.host}${icon('arrow-up-right')}</a>
        <a class="link" href="${esc(waLink(p.ask))}" ${ext}>${icon('whatsapp')}Quiero algo así</a>
      </div>
    </div>
    <div class="pro__view">
      <div class="lap" data-lap>
        <div class="lap__body">
          <div class="lap__base"><i class="lap__keys"></i><i class="lap__pad"></i><i class="lap__lip"></i></div>
          <div class="lap__lid">
            <div class="lap__back"><img src="/media/3d/monogram/20.webp" alt="" width="760" height="608" loading="lazy" decoding="async"></div>
            <div class="lap__face">
              <div class="lap__scr" id="scr-${p.id}" role="tabpanel" aria-labelledby="tab-${p.id}-${p.fns[0]!.id}" tabindex="-1">
                ${p.fns.map((f, i) => img(f.img, `${p.name}: ${f.name}. ${f.text}`, i ? 'shot' : 'shot on', 1440, 900)).join('\n                ')}
                ${p.video ? `<video class="shot shot--v" muted playsinline loop preload="none" poster="/media/${p.fns[0]!.img}.webp" data-src="/media/${p.video}" aria-label="Grabación del panel de ${p.name}"></video>` : ''}
                <button type="button" class="lap__zoom" data-zoom data-cur="Ampliar" aria-label="Ver la pantalla en grande">${icon('zoom-in')}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="pho"><div class="pho__scr">${phones.map((s, i) => img(s, `${p.name} en el móvil`, i ? 'shot' : 'shot on', 468, 1013)).join('')}</div></div>
      </div>
      <p class="pro__note"><button type="button" class="play" data-play aria-label="Pausar el recorrido">${icon('pause')}${icon('play')}</button>${p.note}</p>
    </div>
  </div>
</article>`;
}

const serviceCard = (s: Service, i: number) => `<li class="ring__c" style="--i:${i}"><button type="button" class="ring__f" data-go="${i}" tabindex="-1" aria-hidden="true"><canvas width="520" height="520" data-obj="${s.id}"></canvas><span>${s.name}</span></button><i class="ring__b"></i></li>`;
const serviceText = (s: Service, i: number) => `<li class="srv__i${i ? '' : ' on'}" data-srv><h3>${s.name}</h3><p>${s.text}</p><ul>${s.list.map((l) => `<li>${icon('check')}${l}</li>`).join('')}</ul>${s.note ? `<p class="srv__note">${s.note}</p>` : ''}<a class="btn btn--dark" href="${esc(waLink(`Hola Dody, me interesa este servicio: ${s.name}.`))}" ${ext}>${icon('whatsapp')}Preguntar por esto</a></li>`;

const letters = (w: string) => [...w].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join('');

export const PARTS: Record<string, () => string> = {
  letters: () => letters('Ibraguimov'),
  projects: () => PROJECTS.map(project).join('\n'),
  jump: () => PROJECTS.map((p) => `<a href="#${p.id}" style="--ac:${p.accent}">${p.name}</a>`).join(''),
  ring: () => SERVICES.map(serviceCard).join(''),
  services: () => SERVICES.map(serviceText).join(''),
  steps: () => STEPS.map((s, i) => `<li class="step" style="--i:${i}" data-r><span class="step__n" aria-hidden="true">${i + 1}</span><h3>${s.name}</h3><p>${s.text}</p></li>`).join(''),
  reasons: () => REASONS.map((r, i) => `<label class="chip"><input type="radio" name="reason" value="${r}"${i ? '' : ' checked'}><span>${r}</span></label>`).join(''),
  wa: () => esc(waLink(HELLO)),
  mail: () => esc(mailLink('Quiero contarte mi proyecto', HELLO)),
  tel: () => `tel:${CONTACT.tel}`,
  phone: () => CONTACT.phone.replace(/ /g, '&nbsp;'),
  email: () => CONTACT.email,
  year: () => String(new Date().getFullYear()),
  footlinks: () => PROJECTS.map((p) => `<a href="${p.url}" ${ext}>${p.name}${icon('arrow-up-right')}</a>`).join(''),
};

export function jsonld(site: string): string {
  const id = site || undefined;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', '@id': '#dody', name: CONTACT.name, jobTitle: 'Fundador', image: id && `${id}/media/dody/retrato.webp`, telephone: CONTACT.tel, email: CONTACT.email, worksFor: { '@id': '#studio' } },
      {
        '@type': 'ProfessionalService', '@id': '#studio', name: CONTACT.org, url: id, image: id && `${id}/og.jpg`, founder: { '@id': '#dody' }, telephone: CONTACT.tel, email: CONTACT.email,
        hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Servicios', itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.text } })) },
      },
      ...PROJECTS.filter((p) => p.id !== 'corredera').map((p) => ({ '@type': 'WebApplication', name: p.name, url: p.url, description: p.text, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', creator: { '@id': '#dody' } })),
    ],
  }).replace(/</g, '\\u003c');
}
