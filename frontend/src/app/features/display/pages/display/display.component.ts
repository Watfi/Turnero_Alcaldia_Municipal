import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeStyle } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { SecretariaDTO, TurnoResponse } from '../../../../core/models/turno.model';

interface SecretariaDisplay {
  secretaria: SecretariaDTO;
  turnoActual: TurnoResponse | null;
  turnoFinalizado: boolean;
  cola: TurnoResponse[];
  animando: boolean;
}

@Component({
  selector: 'app-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (!audioDesbloqueado()) {
      <div class="audio-gate" (click)="desbloquearAudio()">
        <div class="ag-inner">
          <span class="material-icons ag-icon">campaign</span>
          <p class="ag-title">Toca para activar el sistema</p>
          <p class="ag-sub">Requerido para reproducir voz y sonidos de llamado</p>
        </div>
      </div>
    }

    <div class="root">

      <!-- ── Header ── -->
      <header class="header">
        <div class="header-brand">
          <div class="brand-seal">
            <span class="material-icons">account_balance</span>
          </div>
          <div>
            <h1 class="brand-name">Alcaldía de La Virginia</h1>
            <p class="brand-sub">Sistema de Turnos Municipal · Risaralda</p>
          </div>
        </div>
        <div class="header-clock">
          <p class="clock-time">{{ horaActual() }}</p>
          <p class="clock-date">{{ fechaActual() }}</p>
        </div>
      </header>

      <!-- ── Cards grid ── -->
      <div class="grid-wrap">
        <div class="cards-grid" [style.grid-template-columns]="gridCols()">

          @for (item of pantalla(); track item.secretaria.id) {
            <article class="card" [class.card--pulse]="item.animando">

              <!-- Hero imagen -->
              <div class="card-hero" [style]="getHeroStyle(item.secretaria)">
                <div class="hero-wash" [style.background]="heroGradient(item.secretaria.colorPrimario)"></div>
                <div class="hero-content">

                  <!-- Nombre secretaría -->
                  <div class="sec-row">
                    <div class="sec-icon-wrap">
                      <span class="material-icons sec-icon">{{ item.secretaria.icono }}</span>
                    </div>
                    <h2 class="sec-name">{{ item.secretaria.nombre }}</h2>
                    <span class="queue-chip">
                      <span class="material-icons" style="font-size:13px;vertical-align:middle">people</span>
                      {{ item.cola.length }}
                    </span>
                  </div>

                  <!-- Turno en atención -->
                  @if (item.turnoActual) {
                    <div class="turn-block" [class.turn-block--done]="item.turnoFinalizado">
                      <div class="turn-status-row">
                        @if (!item.turnoFinalizado) {
                          <span class="live-dot"></span>
                        } @else {
                          <span class="done-dot"></span>
                        }
                        <span class="status-label">
                          {{ item.turnoFinalizado ? 'Finalizado' : 'En atención' }}
                        </span>
                      </div>
                      <p class="turn-number">{{ item.turnoActual.numeroTurno }}</p>
                      <p class="turn-citizen">{{ item.turnoActual.nombreCiudadano }}</p>
                      <p class="turn-service">{{ item.turnoActual.servicioNombre }}</p>
                    </div>
                  } @else {
                    <div class="no-turn">
                      <span class="material-icons">hourglass_empty</span>
                      <span>Sin turno activo</span>
                    </div>
                  }
                </div>
              </div>

              <!-- Cola de espera (máx 3 visibles) -->
              <div class="card-queue">
                @if (item.cola.length === 0) {
                  <div class="queue-empty">
                    <span class="material-icons">done_all</span>
                    <span>Sin turnos en espera</span>
                  </div>
                } @else {
                  @for (t of item.cola.slice(0, 3); track t.id; let i = $index) {
                    <div class="queue-row">
                      <span class="q-pos">{{ i + 1 }}</span>
                      <span class="q-num" [style.color]="item.secretaria.colorPrimario">{{ t.numeroTurno }}</span>
                      <span class="q-name">{{ t.nombreCiudadano }}</span>
                      <span class="q-prio" [style.background-color]="getPrioridadColor(t.prioridad)">
                        {{ t.prioridadDescripcion }}
                      </span>
                    </div>
                  }
                  @if (item.cola.length > 3) {
                    <div class="queue-more">
                      +{{ item.cola.length - 3 }} más en espera
                    </div>
                  }
                }
              </div>

            </article>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

    :host {
      display: block;
      min-height: 100vh;
      background: #edeae2;
      font-family: 'DM Sans', system-ui, sans-serif;
    }

    /* ── Audio gate ── */
    .audio-gate {
      position: fixed; inset: 0; z-index: 100;
      background: rgba(237,234,226,0.97);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
    }
    .ag-inner { text-align: center; animation: fadeUp .5s ease; }
    .ag-icon { font-size: 52px; color: #9a8f76; display: block; margin-bottom: 14px; }
    .ag-title {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 2rem; font-weight: 700; color: #1e1a10; margin: 0;
    }
    .ag-sub { font-size: .875rem; color: #9a8f76; margin-top: 8px; }

    /* ── Root ── */
    .root { min-height: 100vh; display: flex; flex-direction: column; }

    /* ── Header ── */
    .header {
      background: #fff;
      padding: 16px 36px;
      display: flex; align-items: center; justify-content: space-between;
      box-shadow: 0 1px 0 #ddd9cf, 0 4px 20px rgba(0,0,0,.05);
      flex-shrink: 0;
    }
    .header-brand { display: flex; align-items: center; gap: 14px; }
    .brand-seal {
      width: 50px; height: 50px; border-radius: 14px;
      background: linear-gradient(140deg, #7a5c20 0%, #c9962e 100%);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 3px 10px rgba(122,92,32,.35);
    }
    .brand-seal .material-icons { color: #fff; font-size: 26px; }
    .brand-name {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 1.45rem; font-weight: 700; color: #18140a; margin: 0;
    }
    .brand-sub { font-size: .75rem; color: #9a8f76; margin: 3px 0 0; }
    .header-clock { text-align: right; }
    .clock-time {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 2.2rem; font-weight: 700; color: #18140a; margin: 0;
      line-height: 1; font-variant-numeric: tabular-nums;
    }
    .clock-date { font-size: .73rem; color: #9a8f76; margin: 4px 0 0; text-transform: capitalize; }

    /* ── Grid ── */
    .grid-wrap { flex: 1; padding: 22px; overflow: auto; }
    .cards-grid { display: grid; gap: 18px; align-items: start; }

    /* ── Card ── */
    .card {
      background: #fff;
      border-radius: 22px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0,0,0,.07), 0 8px 32px rgba(0,0,0,.06);
      display: flex; flex-direction: column;
    }
    .card--pulse { animation: llamado .75s cubic-bezier(.36,.07,.19,.97); }

    /* ── Hero ── */
    .card-hero {
      position: relative;
      height: 250px;
      background-size: cover; background-position: center;
      background-color: #c8bfaa;
      flex-shrink: 0;
    }
    .hero-wash { position: absolute; inset: 0; }
    .hero-content {
      position: relative; z-index: 1;
      height: 100%; padding: 18px 20px;
      display: flex; flex-direction: column; justify-content: space-between;
    }

    /* Secretaría row */
    .sec-row { display: flex; align-items: center; gap: 9px; }
    .sec-icon-wrap {
      width: 34px; height: 34px; border-radius: 10px;
      background: rgba(255,255,255,.2);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .sec-icon { color: #fff; font-size: 18px; }
    .sec-name {
      font-weight: 600; font-size: .95rem; color: #fff; flex: 1; margin: 0;
      text-shadow: 0 1px 6px rgba(0,0,0,.2);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .queue-chip {
      background: rgba(255,255,255,.2);
      border: 1px solid rgba(255,255,255,.3);
      color: #fff; font-size: .7rem; font-weight: 600;
      padding: 3px 10px; border-radius: 999px; flex-shrink: 0;
    }

    /* Turn block */
    .turn-block--done .turn-number { opacity: .5; text-decoration: line-through; }
    .turn-status-row { display: flex; align-items: center; gap: 7px; margin-bottom: 4px; }
    .live-dot {
      width: 9px; height: 9px; border-radius: 50%; background: #4ade80; flex-shrink: 0;
      box-shadow: 0 0 0 3px rgba(74,222,128,.3); animation: livePulse 1.8s ease infinite;
    }
    .done-dot {
      width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.45); flex-shrink: 0;
    }
    .status-label {
      font-size: .68rem; font-weight: 700; letter-spacing: .1em;
      text-transform: uppercase; color: rgba(255,255,255,.88);
    }
    .turn-number {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 3.2rem; font-weight: 900; line-height: 1;
      color: #fff; margin: 0; letter-spacing: -.02em;
      text-shadow: 0 4px 20px rgba(0,0,0,.25);
    }
    .turn-citizen {
      font-size: .9rem; font-weight: 500; color: rgba(255,255,255,.88);
      margin: 5px 0 0;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .turn-service {
      font-size: .75rem; color: rgba(255,255,255,.6); margin: 2px 0 0;
    }
    .no-turn {
      display: flex; align-items: center; gap: 8px;
      color: rgba(255,255,255,.4); font-size: .85rem;
    }
    .no-turn .material-icons { font-size: 22px; }

    /* ── Queue ── */
    .card-queue { flex: 1; overflow-y: auto; }
    .queue-empty {
      display: flex; align-items: center; justify-content: center; gap: 7px;
      padding: 20px 16px; color: #c8c0b0; font-size: .8rem;
    }
    .queue-empty .material-icons { font-size: 17px; }
    .queue-row {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 18px; border-bottom: 1px solid #f2ede4;
    }
    .queue-row:last-child { border-bottom: none; }
    .q-pos { color: #c8c0b0; font-size: .73rem; font-weight: 600; width: 16px; flex-shrink: 0; text-align: center; }
    .q-num {
      font-family: 'Fraunces', Georgia, serif;
      font-weight: 700; font-size: 1rem; flex-shrink: 0; min-width: 62px;
    }
    .q-name { font-size: .8rem; color: #4a4232; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .q-prio {
      font-size: .63rem; font-weight: 700; color: #fff;
      padding: 2px 9px; border-radius: 999px; flex-shrink: 0;
    }
    .queue-more {
      text-align: center; padding: 8px 16px;
      font-size: .72rem; color: #a8a090; font-weight: 500;
      border-top: 1px dashed #e8e2d8;
    }

    /* ── Animations ── */
    @keyframes llamado {
      0%   { transform: scale(1); }
      18%  { transform: scale(1.04); }
      38%  { transform: scale(.97); }
      58%  { transform: scale(1.02); }
      100% { transform: scale(1); }
    }
    @keyframes livePulse {
      0%, 100% { opacity: 1; }
      50% { opacity: .4; }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(18px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class DisplayComponent implements OnInit, OnDestroy {
  pantalla = signal<SecretariaDisplay[]>([]);
  audioDesbloqueado = signal(false);
  private hora = signal(new Date());

  private prevAtencion  = new Map<number, string>();
  private ultimoTurno   = new Map<number, TurnoResponse>();
  private pollInterval?: ReturnType<typeof setInterval>;
  private clockInterval?: ReturnType<typeof setInterval>;
  private audioCtx?: AudioContext;

  constructor(private api: ApiService, private sanitizer: DomSanitizer) {}

  // IDs directos de Unsplash verificados por categoría
  private readonly IMGS: Record<string, string> = {
    salud:          'photo-1576091160399-112ba8d25d1d', // doctora con estetoscopio
    deporte:        'photo-1571019613454-1cb2f99b2d8b', // corredor/atletismo
    hacienda:       'photo-1554224155-8d04cb21cd6c', // documentos financieros
    gobierno:       'photo-1589829545856-d10d557cf95f', // mazo de juez/justicia
    turismo:        'photo-1469854523086-cc02fe5d8800', // viaje/turismo
    educacion:      'photo-1580582932707-520aed937b7b', // salón de clases
    ambiente:       'photo-1441974231531-c6227db76b6e', // bosque/naturaleza
    infraestructura:'photo-1504307651254-35680f356dfd', // construcción
    vivienda:       'photo-1560185127-6ed189bf02f4', // casas/urbanismo
    social:         'photo-1529156069898-49953e39b3ac', // comunidad/personas
    agricultura:    'photo-1500382017468-9049fed747ef', // campo/cultivos
    legal:          'photo-1589994965851-a8f479c573a9', // libros de ley
    tecnologia:     'photo-1518770660439-4636190af475', // tecnología/digital
    default:        'photo-1497366216548-37526070297c', // oficina moderna
  };

  getHeroStyle(sec: SecretariaDTO): SafeStyle {
    const n = sec.nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    let key = 'default';
    if (n.includes('salud') || n.includes('medic') || n.includes('sanitari'))      key = 'salud';
    else if (n.includes('deporte') || n.includes('recreac') || n.includes('actividad'))  key = 'deporte';
    else if (n.includes('hacienda') || n.includes('finanz') || n.includes('tribut') || n.includes('fiscal')) key = 'hacienda';
    else if (n.includes('gobierno') || n.includes('gobernac') || n.includes('seguridad')) key = 'gobierno';
    else if (n.includes('turismo') || n.includes('cultur') || n.includes('patrimonio'))   key = 'turismo';
    else if (n.includes('educac') || n.includes('escuel') || n.includes('docen'))         key = 'educacion';
    else if (n.includes('ambiente') || n.includes('ecolog') || n.includes('agua'))        key = 'ambiente';
    else if (n.includes('infraestruc') || n.includes('obras') || n.includes('vias'))      key = 'infraestructura';
    else if (n.includes('vivienda') || n.includes('urbanis') || n.includes('habitab'))    key = 'vivienda';
    else if (n.includes('social') || n.includes('familia') || n.includes('bienestar'))    key = 'social';
    else if (n.includes('agropecuar') || n.includes('agricul') || n.includes('rural'))    key = 'agricultura';
    else if (n.includes('juridic') || n.includes('legal') || n.includes('notari'))        key = 'legal';
    else if (n.includes('tecnolog') || n.includes('sistema') || n.includes('inform'))     key = 'tecnologia';

    const id = this.IMGS[key];
    const url = `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;
    return this.sanitizer.bypassSecurityTrustStyle(`background-image: url('${url}')`);
  }

  heroGradient(color: string): string {
    return `linear-gradient(to top, ${color}f0 0%, ${color}a0 50%, ${color}55 100%)`;
  }

  desbloquearAudio(): void {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    ctx.resume().then(() => {
      this.audioCtx = ctx;
      this.audioDesbloqueado.set(true);
    });
  }

  horaActual(): string {
    return this.hora().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  fechaActual(): string {
    return this.hora().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  gridCols(): string {
    const n = this.pantalla().length;
    if (n <= 2) return 'repeat(2, minmax(0, 1fr))';
    if (n <= 4) return 'repeat(2, minmax(0, 1fr))';
    return 'repeat(3, minmax(0, 1fr))';
  }

  getPrioridadColor(p: string): string {
    const m: Record<string, string> = {
      DISCAPACIDAD: '#7b1fa2', EMBARAZADA: '#e91e63',
      ADULTO_MAYOR: '#1565c0', REGULAR: '#6b7280',
    };
    return m[p] ?? '#6b7280';
  }

  ngOnInit(): void {
    this.clockInterval = setInterval(() => this.hora.set(new Date()), 1000);
    this.cargar();
    this.pollInterval = setInterval(() => this.cargar(), 2000);
  }

  ngOnDestroy(): void {
    clearInterval(this.pollInterval);
    clearInterval(this.clockInterval);
  }

  private cargar(): void {
    forkJoin({
      secretarias: this.api.getSecretarias(),
      enAtencion:  this.api.getTurnosEnAtencion(),
      esperando:   this.api.getTurnosEsperando(),
    }).subscribe({ next: ({ secretarias, enAtencion, esperando }) => {
      const nuevosAnunciar: Array<{ numero: string; secretaria: string }> = [];

      const nuevo: SecretariaDisplay[] = secretarias.map(sec => {
        const turnoActual = enAtencion.find(t => t.secretariaNombre === sec.nombre) ?? null;
        const cola = esperando
          .filter(t => t.secretariaNombre === sec.nombre)
          .sort((a, b) => a.posicionCola - b.posicionCola);

        const prevNumero = this.prevAtencion.get(sec.id);
        const numeroActual = turnoActual?.numeroTurno ?? null;
        const esNuevo = numeroActual !== null && numeroActual !== prevNumero;

        if (turnoActual) {
          this.prevAtencion.set(sec.id, turnoActual.numeroTurno);
          this.ultimoTurno.set(sec.id, turnoActual);
        } else {
          this.prevAtencion.delete(sec.id);
        }

        if (esNuevo) nuevosAnunciar.push({ numero: numeroActual!, secretaria: sec.nombre });

        const turnoMostrar = turnoActual ?? this.ultimoTurno.get(sec.id) ?? null;
        const esFinalizado = turnoActual === null && turnoMostrar !== null;

        return { secretaria: sec, turnoActual: turnoMostrar, turnoFinalizado: esFinalizado, cola, animando: esNuevo };
      });

      this.pantalla.set(nuevo);

      for (const t of nuevosAnunciar) this.anunciar(t.numero, t.secretaria);

      if (nuevosAnunciar.length > 0) {
        setTimeout(() => {
          this.pantalla.update(items => items.map(i => ({ ...i, animando: false })));
        }, 800);
      }
    }, error: () => {} });
  }

  private getVozFemenina(): Promise<SpeechSynthesisVoice | null> {
    return new Promise(resolve => {
      const buscar = () => {
        const voces = speechSynthesis.getVoices();
        if (voces.length === 0) return null;
        return voces.find(v => v.name === 'Microsoft Sabina - Spanish (Mexico)')
          ?? voces.find(v => v.lang.startsWith('es') && /sabina|paulina|mónica|monica|lucia|maria/i.test(v.name))
          ?? voces.find(v => v.lang.startsWith('es'))
          ?? null;
      };
      const voz = buscar();
      if (voz) { resolve(voz); return; }
      speechSynthesis.onvoiceschanged = () => resolve(buscar());
    });
  }

  private anunciar(numeroTurno: string, secretariaNombre: string): void {
    if (!this.audioDesbloqueado()) return;
    try {
      const ctx = this.audioCtx!;
      const convolver = ctx.createConvolver();
      const irLen = ctx.sampleRate * 1.5;
      const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
      let seed = 42;
      const rand = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed / 0x80000000) - 1; };
      for (let ch = 0; ch < 2; ch++) {
        seed = 42 + ch;
        const d = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) d[i] = rand() * Math.pow(1 - i / irLen, 2.5);
      }
      convolver.buffer = ir;
      convolver.connect(ctx.destination);
      const notas = [523.25, 659.25, 783.99];
      let t = ctx.currentTime;
      for (const freq of notas) {
        const osc = ctx.createOscillator();
        const g   = ctx.createGain();
        osc.connect(g); g.connect(convolver); g.connect(ctx.destination);
        osc.type = 'sine'; osc.frequency.value = freq;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
        osc.start(t); osc.stop(t + 1.2);
        t += 0.38;
      }
    } catch (_) {}

    setTimeout(async () => {
      const utter = new SpeechSynthesisUtterance();
      utter.lang = 'es-CO'; utter.rate = 0.82; utter.pitch = 1.15; utter.volume = 1.0;
      const letras = numeroTurno.replace('-', ', ').split('').join(' ');
      utter.text = `Turno ${letras}, ${secretariaNombre}. Por favor acérquese a la oficina.`;
      const voz = await this.getVozFemenina();
      if (voz) utter.voice = voz;
      speechSynthesis.speak(utter);
    }, 1000);
  }
}
