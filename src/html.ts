/** Genera el HTML de la página al compilar, para que todo el contenido exista sin JavaScript. */
import { PROJECTS, REASONS, SERVICES, STEPS, type Project, type Service } from './content.ts';
import { CONTACT, mailLink, waLink } from './scripts/contact.ts';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const icon = (n: string) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const ext = 'target="_blank" rel="noopener"';

export const HELLO = 'Hola Dody, he visto tu web y quiero contarte mi proyecto.';

function project(p: Project, n: number): string {
  const img = (src: string, alt: string, cls: string, w: number, h: number) => `<img class="${cls}" src="/media/${src}-${w > h ? 720 : 240}.webp"${w > h ? ` srcset="/media/${src}-720.webp 720w, /media/${src}.webp 1440w" sizes="(max-width: 700px) 78vw, (max-width: 1080px) 70vw, 45vw"` : ''} alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false">`;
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
        <a class="link" href="/portfolio/${p.id === 'corredera' ? 'corredera-gourmet' : `dni-${p.id}`}" aria-label="Ver el proyecto ${p.name} en detalle">Ver en detalle${icon('arrow-right')}</a>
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

const SLUGS = ['diseno-web', 'aplicaciones-a-medida', 'inteligencia-artificial', 'posicionamiento-seo', 'video-y-redes', 'directos-24-horas', 'hosteleria-y-comercio'];
const serviceCard = (s: Service, i: number) => `<li class="ring__c" style="--i:${i}"><button type="button" class="ring__f" data-go="${i}" tabindex="-1" aria-hidden="true"><canvas width="520" height="520" data-obj="${s.id}"></canvas><span>${s.name}</span></button><i class="ring__b"></i></li>`;
const serviceText = (s: Service, i: number) => `<li class="srv__i${i ? '' : ' on'}" data-srv><h3>${s.name}</h3><p>${s.text}</p><ul>${s.list.map((l) => `<li>${icon('check')}${l}</li>`).join('')}</ul>${s.note ? `<p class="srv__note">${s.note}</p>` : ''}<div class="srv__go"><a class="btn btn--dark" href="${esc(waLink(`Hola Dody, me interesa este servicio: ${s.name}.`))}" ${ext}>${icon('whatsapp')}Preguntar por esto</a><a class="link" href="/servicios/${SLUGS[i]}" aria-label="Más sobre ${s.name}">Saber más${icon('arrow-right')}</a></div></li>`;

const tick = (items: string[]) => `<ul>${items.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul>`;
/** Las tres formas de que te encuentren, con un dibujo de cada una. No son capturas ni resultados reales. */
const found = () => `<ol class="pos__l">
  <li><div class="busca" aria-hidden="true"><p class="busca__q">${icon('search')}Fisioterapeuta en mi barrio</p><div class="busca__r"><div class="busca__f"><i></i><i></i></div><div class="busca__f tu"><b>Tu negocio</b><i></i></div><div class="busca__f"><i></i><i></i></div></div></div>
    <h3>SEO</h3><p class="pos__k">Posicionamiento en Google y en Maps</p><p class="pos__t">Para que tu web salga cuando alguien busca lo que vendes, también en el mapa.</p>${tick(['Auditoría y corrección de fallos', 'Una página para cada servicio', 'Ficha de Google bien completada'])}</li>
  <li><div class="busca" aria-hidden="true"><p class="busca__q">${icon('message-circle-question')}¿Cada cuánto se revisa una caldera?</p><div class="busca__r"><div class="busca__c"><i></i><i></i><i></i><span class="busca__u tu">${icon('link')}Fuente: tu web</span></div></div></div>
    <h3>AEO</h3><p class="pos__k">Que tu web sea la respuesta</p><p class="pos__t">Para que el buscador use tu texto cuando alguien hace una pregunta y quiere la respuesta al momento.</p>${tick(['La respuesta clara, al principio', 'Las preguntas reales de tus clientes', 'Datos ordenados para las máquinas'])}</li>
  <li><div class="busca" aria-hidden="true"><p class="busca__q">${icon('sparkles')}Recomiéndame una tienda de ibéricos</p><div class="busca__r"><div class="busca__c"><p>Puedes mirar <b>Tu negocio</b>, que tiene tienda propia y hace envíos.</p><i></i><span class="busca__u tu">${icon('link')}tunegocio.es</span></div></div></div>
    <h3>GEO</h3><p class="pos__k">Aparecer en ChatGPT, Gemini y Copilot</p><p class="pos__t">Para que los asistentes de inteligencia artificial entiendan tu negocio y puedan recomendarlo.</p>${tick(['Puertas abiertas a sus buscadores', 'Los mismos datos en todas partes', 'Contenido propio que se pueda citar'])}</li>
</ol>`;

const letters = (w: string) => [...w].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join('');

export const PARTS: Record<string, () => string> = {
  letters: () => letters('Ibraguimov'),
  projects: () => PROJECTS.map(project).join('\n'),
  jump: () => PROJECTS.map((p) => `<a href="#${p.id}" style="--ac:${p.accent}">${p.name}</a>`).join(''),
  ring: () => SERVICES.map(serviceCard).join(''),
  services: () => SERVICES.map(serviceText).join(''),
  found,
  seowa: () => esc(waLink('Hola Dody, quiero posicionar mi web en Google y en la IA. Mi web es:')),
  steps: () => STEPS.map((s, i) => `<li class="step" style="--i:${i}" data-r><span class="step__n" aria-hidden="true">${i + 1}</span><h3>${s.name}</h3><p>${s.text}</p></li>`).join(''),
  reasons: () => REASONS.map((r, i) => `<label class="chip"><input type="radio" name="reason" value="${r}"${i ? '' : ' checked'}><span>${r}</span></label>`).join(''),
  wa: () => esc(waLink(HELLO)),
  mail: () => esc(mailLink('Quiero contarte mi proyecto', HELLO)),
  tel: () => `tel:${CONTACT.tel}`,
  phone: () => CONTACT.phone.replace(/ /g, '&nbsp;'),
  email: () => CONTACT.email,
  year: () => String(new Date().getFullYear()),
  footcontact: () => `<p class="foot__c"><a href="tel:${CONTACT.tel}">${icon('phone')}${CONTACT.phone}</a><a href="mailto:${CONTACT.email}">${icon('mail')}${CONTACT.email}</a><a href="${esc(waLink(HELLO))}" ${ext}>${icon('whatsapp')}WhatsApp</a></p>`,
};
