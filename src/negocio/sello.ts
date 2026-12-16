/** Sello del estudio: el monograma del logotipo en plano, con el nombre alrededor. Todo son trazos, así que se imprime nítido a cualquier tamaño. */
const LETRAS = 'M377 150H530C652 150 730 214 730 312C730 411 652 475 530 475H377V466C406 462 421 446 421 418V207C421 179 406 163 377 159ZM485 190V436C485 456 497 464 522 464C612 464 657 404 657 312C657 221 612 161 522 161C497 161 485 170 485 190ZM708 150H836V159C811 163 797 179 797 207V418C797 446 811 462 836 466V475H708V466C733 462 747 446 747 418V207C747 179 733 163 708 159Z';
const TRAZO = 'M432.5 470.3L439.8 460.1L446.6 449.9L454.2 440.4L463.0 432.0L472.4 424.2L482.3 416.9L492.5 410.2L503.1 403.9L513.8 398.3L525.0 393.4L536.4 388.9L548.0 384.7L559.7 380.8L571.5 376.9L583.2 372.9L594.9 369.3L606.7 366.0L618.7 362.9L630.8 359.6L642.9 355.9L655.0 351.7L666.8 346.6L678.2 341.0L689.2 335.0L700.1 329.0L710.9 323.1L721.7 317.7L733.0 312.4L744.2 307.1L755.4 302.1L766.6 297.8L778.1 294.4L790.0 291.6L801.9 289.6L813.6 289.0L824.8 290.9L835.5 295.5L844.6 302.3L850.1 311.6L851.2 323.0L847.8 333.7L839.9 342.7L830.8 351.2L821.6 359.6L822.4 360.4L831.8 352.4L841.9 344.9L851.0 335.9L856.0 323.5L855.6 310.2L849.4 297.9L839.1 289.3L827.3 283.5L814.1 280.6L801.0 280.7L788.3 282.3L775.9 284.7L763.4 287.9L751.3 292.1L739.6 296.9L728.2 301.9L716.9 307.0L705.4 312.5L694.3 318.3L683.3 324.3L672.5 330.0L661.6 335.4L650.5 340.1L639.1 344.2L627.4 347.8L615.6 351.2L603.6 354.5L591.5 358.1L579.5 362.1L567.8 366.4L556.1 370.6L544.4 375.0L532.7 379.7L521.2 384.7L509.8 390.4L498.8 396.8L488.3 403.7L478.1 411.2L468.4 419.3L459.2 427.9L450.6 437.3L443.4 447.8L437.4 458.7L431.5 469.7Z';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
let n = 0;

/** `nif` sale en la parte de abajo. `banda` cruza el centro, por ejemplo «PAGADO» en los recibos. */
export function sello(nif = '', banda = ''): string {
  const i = `s${++n}`, abajo = nif ? `NIF ${nif}` : 'IBRAGUIMOVSTUDIO.COM';
  return `<svg class="sello" viewBox="0 0 400 400" role="img" aria-label="Sello de Ibraguimov Studio${banda ? `: ${esc(banda.toLowerCase())}` : ''}">
<defs><path id="${i}a" d="M51 200A149 149 0 0 1 349 200"/><path id="${i}b" d="M32 200A168 168 0 0 0 368 200"/>
<mask id="${i}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1212" height="700"><rect width="1212" height="700" fill="#fff"/><path d="${TRAZO}" fill="#000" stroke="#000" stroke-width="13"/></mask></defs>
<g fill="none" stroke="currentColor"><circle cx="200" cy="200" r="194" stroke-width="6"/><circle cx="200" cy="200" r="183" stroke-width="1.6"/><circle cx="200" cy="200" r="136" stroke-width="1.6"/></g>
<g fill="currentColor"><text font-family="Bodoni,Georgia,serif" style="font-variation-settings:'opsz' 6" font-size="30" font-weight="650" letter-spacing="3.6" text-anchor="middle"><textPath href="#${i}a" startOffset="50%">IBRAGUIMOV STUDIO</textPath></text>
<text font-family="Hanken,system-ui,sans-serif" font-size="22" font-weight="700" letter-spacing="3" text-anchor="middle"><textPath href="#${i}b" startOffset="50%">${esc(abajo)}</textPath></text>
<circle cx="41" cy="212" r="4.5"/><circle cx="359" cy="212" r="4.5"/>
<g transform="translate(200 ${banda ? 178 : 200}) scale(${banda ? 0.36 : 0.42}) translate(-609 -312)"><path d="${LETRAS}" fill-rule="evenodd" mask="url(#${i}m)"/><path d="${TRAZO}"/></g>
${banda ? `<text x="200" y="284" text-anchor="middle" font-family="Hanken,system-ui,sans-serif" font-size="32" font-weight="750" letter-spacing="5">${esc(banda)}</text>` : ''}</g></svg>`;
}
