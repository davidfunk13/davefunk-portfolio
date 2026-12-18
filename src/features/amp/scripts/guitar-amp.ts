import {
  KNOB_MAX,
  getChannel,
  getKnob,
  initialChannel,
  initialLevels,
  type Channel,
  type KnobId,
  type KnobLevels,
  type SwitchName,
} from '@/features/amp/amp.config';
import { requireElement } from '@/lib/dom';
import { relativeTo, type Point } from '@/lib/geometry';
import { Lightning } from '@/lib/lightning';
import { onMotionPreferenceChange, prefersReducedMotion } from '@/lib/motion';
import { bindToggle, isOn, setOn } from '@/lib/toggle';
import { getDrive, getLighting, getMode, type AmpMode } from './amp-state';
import { bindKnob } from './knob';
import { LogoStorm } from './logo-storm';
import { bindRadioGroup } from './radio-group';

const WARM_UP_DELAY_MS = 600;
const POINTER_INTERVAL_MS = 90;
const ROUGHNESS = { atZeroGain: 0.16, perGain: 0.035 } as const;
const FORKS_PER_TREBLE = 0.3;
const BRIGHTNESS = { atZeroMaster: 0.45, perMaster: 0.055 } as const;
const BURST = { powerOn: 9, knobMaxed: 5 } as const;
const TAP_STRIKES = 5;
const POWER_ON_BURST_DELAY_MS = 260;

class GuitarAmp extends HTMLElement {
  #levels: KnobLevels = { ...initialLevels };
  #channel: Channel = getChannel(initialChannel);
  #visible = false;
  #teardown: AbortController | undefined;
  #storm: LogoStorm | undefined;

  connectedCallback(): void {
    this.#teardown = new AbortController();
    const { signal } = this.#teardown;
    const grille = requireElement<HTMLElement>(this, '[data-amp-grille]');
    const canvas = requireElement<HTMLCanvasElement>(grille, 'canvas');

    this.#storm = new LogoStorm(
      new Lightning(canvas, () => ({
        glowRgb: this.#channel.glowRgb,
        roughness: ROUGHNESS.atZeroGain + this.#levels.gain * ROUGHNESS.perGain,
        maxForks: this.#levels.treble * FORKS_PER_TREBLE,
        brightness: BRIGHTNESS.atZeroMaster + this.#levels.master * BRIGHTNESS.perMaster,
      })),
    );

    this.#bindControls(signal);
    this.#bindGrille(grille, canvas, signal);
    document.addEventListener('visibilitychange', () => this.#syncStorm(), { signal });
    onMotionPreferenceChange(() => this.#syncStorm(), signal);

    const warmUp = window.setTimeout(() => {
      setOn(this.#switch('power'), true);
      this.#syncMode();
    }, WARM_UP_DELAY_MS);
    signal.addEventListener('abort', () => window.clearTimeout(warmUp));
    this.#switch('power').addEventListener('click', () => window.clearTimeout(warmUp), { signal });
  }

  disconnectedCallback(): void {
    this.#teardown?.abort();
    this.#storm?.stop();
  }

  get #mode(): AmpMode {
    return getMode(isOn(this.#switch('power')), isOn(this.#switch('standby')));
  }

  get #canSpark(): boolean {
    return this.#mode === 'on' && this.#visible && !document.hidden && !prefersReducedMotion();
  }

  #switch(name: SwitchName): HTMLElement {
    return requireElement<HTMLElement>(this, `[data-amp-switch="${name}"]`);
  }

  #bindControls(signal: AbortSignal): void {
    for (const knob of this.querySelectorAll<HTMLElement>('[data-amp-knob]')) {
      const { id } = getKnob(knob.dataset['ampKnob']);
      bindKnob(knob, (value) => this.#setLevel(id, value), signal);
    }
    bindToggle(this.#switch('power'), () => this.#syncMode(), signal);
    bindToggle(this.#switch('standby'), () => this.#syncMode(), signal);
    bindRadioGroup(
      [...this.querySelectorAll<HTMLElement>('[data-amp-channel]')],
      (radio) => this.#setChannel(getChannel(radio.dataset['ampChannel'])),
      signal,
    );
  }

  #bindGrille(grille: HTMLElement, canvas: HTMLCanvasElement, signal: AbortSignal): void {
    const logo = requireElement<HTMLElement>(grille, '[data-amp-logo]');
    let lastReach = 0;

    const layout = (): void => {
      const frame = canvas.getBoundingClientRect();
      const box = logo.getBoundingClientRect();
      const { width, height } = box;
      this.#storm?.layout(frame, { ...relativeTo(frame, box), width, height });
    };
    const resize = new ResizeObserver(layout);
    resize.observe(grille);

    const visibility = new IntersectionObserver((entries) => {
      this.#visible = entries.at(-1)?.isIntersecting ?? false;
      this.#syncStorm();
    });
    visibility.observe(grille);

    signal.addEventListener('abort', () => {
      resize.disconnect();
      visibility.disconnect();
    });

    const toPoint = ({ clientX, clientY }: MouseEvent): Point =>
      relativeTo(canvas.getBoundingClientRect(), { x: clientX, y: clientY });
    grille.addEventListener(
      'click',
      (event) => {
        if (this.#canSpark) this.#storm?.converge(toPoint(event), TAP_STRIKES);
      },
      { signal },
    );
    grille.addEventListener(
      'pointermove',
      (event) => {
        if (event.timeStamp - lastReach < POINTER_INTERVAL_MS || !this.#canSpark) return;
        lastReach = event.timeStamp;
        this.#storm?.reachFor(toPoint(event));
      },
      { signal },
    );
  }

  #setLevel(id: KnobId, value: number): void {
    this.#levels[id] = value;
    this.#syncLighting();
    if (value === KNOB_MAX) this.#burst(BURST.knobMaxed);
  }

  #setChannel(channel: Channel): void {
    this.#channel = channel;
    this.#burst(channel.selectBurst);
  }

  #syncLighting(): void {
    for (const [name, value] of Object.entries(getLighting(this.#levels))) {
      this.style.setProperty(`--${name}`, value);
    }
  }

  #syncMode(): void {
    this.dataset['mode'] = this.#mode;
    this.#syncStorm();
    if (this.#mode === 'on') this.#burst(BURST.powerOn, POWER_ON_BURST_DELAY_MS);
  }

  #syncStorm(): void {
    if (!this.#canSpark) {
      this.#storm?.stop();
      return;
    }
    this.#storm?.start(() => getDrive(this.#levels.gain, this.#channel));
  }

  #burst(count: number, delay?: number): void {
    if (this.#canSpark) this.#storm?.burst(count, delay);
  }
}

customElements.define('guitar-amp', GuitarAmp);
