/** Secuencia de fotogramas 3D ya renderizados. Se ve igual de bien en un móvil que en un ordenador potente. */
const light = innerWidth < 820 || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
export class Sequence {
  private frames: HTMLImageElement[] = [];
  private ctx: CanvasRenderingContext2D;
  private shown = -1;
  private k = 0.5;
  constructor(private canvas: HTMLCanvasElement, private dir: string, private n: number) {
    this.ctx = canvas.getContext('2d')!;
  }
  /** Descarga primero el fotograma central, luego uno de cada cuatro y por último el resto. */
  load(): Promise<void> {
    if (this.frames.length) return Promise.resolve();
    const order = [Math.round((this.n - 1) / 2)];
    for (const step of light ? [4, 2] : [4, 2, 1]) for (let i = 0; i < this.n; i += step) if (!order.includes(i)) order.push(i);
    this.frames.length = this.n;
    const one = (i: number) => new Promise<void>((ok) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { this.frames[i] = im; if (this.shown < 0 || Math.abs(this.want - i) <= Math.abs(this.want - this.shown)) this.draw(true); ok(); };
      im.onerror = () => ok();
      im.src = `${this.dir}/${String(i).padStart(2, '0')}.webp`;
    });
    return one(order[0]!).then(() => { void Promise.all(order.slice(1).map(one)); });
  }
  swap(dir: string) { this.dir = dir; this.frames = []; this.shown = -1; return this.load(); }
  private get want() { return Math.round(this.k * (this.n - 1)); }
  set(k: number) { this.k = Math.min(1, Math.max(0, k)); this.draw(); }
  private draw(force = false) {
    let i = this.want;
    if (!this.frames[i]) for (let d = 1; d < this.n; d++) { if (this.frames[i - d]) { i -= d; break; } if (this.frames[i + d]) { i += d; break; } }
    const im = this.frames[i];
    if (!im || (i === this.shown && !force)) return;
    this.shown = i;
    const { width: w, height: h } = this.canvas;
    this.ctx.clearRect(0, 0, w, h);
    this.ctx.drawImage(im, 0, 0, w, h);
  }
}
