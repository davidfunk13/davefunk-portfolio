import { surgeGlowRgb } from '@/features/skills/rack.config';
import { Cable } from '@/features/skills/scripts/cable';
import { requireElement } from '@/lib/dom';
import { centerOf, relativeTo, type Point } from '@/lib/geometry';
import { onceInView } from '@/lib/in-view';
import { Lightning } from '@/lib/lightning';
import { prefersReducedMotion } from '@/lib/motion';
import { randomItem, twoDigits } from '@/lib/number';
import { cancelTimers, stagger } from '@/lib/timing';
import { bindToggle, isOn, setOn } from '@/lib/toggle';

type Unit = {
  frame: HTMLElement;
  powerSwitch: HTMLElement;
  controlPanel: HTMLElement;
  controls: readonly HTMLElement[];
  surgeTargets: readonly Element[];
  meter: HTMLElement;
  display: Element | null;
  input: HTMLElement | null;
};

type Stage = {
  canvas: HTMLCanvasElement;
  lightning: Lightning;
};

const POWER_UP_STAGGER_MS = 220;
const SURGE_STRIKES = 4;
const SURGE_STRIKE_GAP_MS = 55;
const SURGE_POWER = 1.1;
const SURGE_STYLE = {
  glowRgb: surgeGlowRgb,
  roughness: 0.2,
  maxForks: 2,
  brightness: 0.95,
} as const;
const ONE_SHOT = { surge: 'data-surge', kick: 'data-kick' } as const;
const attributeByAnimation = new Map<string, string>(Object.entries(ONE_SHOT));

const readUnit = (frame: HTMLElement): Unit => ({
  frame,
  powerSwitch: requireElement<HTMLElement>(frame, '[data-power]'),
  controlPanel: requireElement<HTMLElement>(frame, '[data-controls]'),
  controls: [...frame.querySelectorAll<HTMLElement>('[data-control]')],
  surgeTargets: [...frame.querySelectorAll('[data-control], [data-badge]')],
  meter: requireElement<HTMLElement>(frame, '[data-meter]'),
  display: frame.querySelector('[data-display]'),
  input: frame.querySelector<HTMLElement>('[data-input]'),
});

function lockControlsWhileOff({ controlPanel, powerSwitch }: Unit): void {
  controlPanel.inert = !isOn(powerSwitch);
}

const carriesSignal = ({ powerSwitch, input }: Unit): boolean =>
  isOn(powerSwitch) && (!input || isOn(input));

function endOneShot({ target, animationName }: AnimationEvent): void {
  const attribute = attributeByAnimation.get(animationName);
  if (attribute && target instanceof Element) target.removeAttribute(attribute);
}

class RackRig extends HTMLElement {
  #teardown: AbortController | undefined;
  #stage: Stage | undefined;
  #powerUpTimers: number[] = [];
  #surgeTimers: number[] = [];

  connectedCallback(): void {
    this.#teardown = new AbortController();
    const { signal } = this.#teardown;
    const canvas = requireElement<HTMLCanvasElement>(this, '[data-sparks]');
    const lightning = new Lightning(canvas, () => SURGE_STYLE);
    const units = [...this.querySelectorAll<HTMLElement>('[data-unit]')].map(readUnit);
    this.#stage = { canvas, lightning };

    const resize = new ResizeObserver(() =>
      lightning.resize({ width: canvas.clientWidth, height: canvas.clientHeight }),
    );
    resize.observe(canvas);

    for (const unit of units) {
      lockControlsWhileOff(unit);
      bindToggle(unit.powerSwitch, () => this.#showPower(unit), signal);
      unit.controls.forEach((control) =>
        bindToggle(control, () => this.#showControlChange(unit), signal),
      );
    }
    this.addEventListener('animationend', endOneShot, { signal });
    this.addEventListener('animationcancel', endOneShot, { signal });
    this.#wireCable(units, signal);

    signal.addEventListener('abort', () => {
      resize.disconnect();
      cancelTimers([...this.#powerUpTimers, ...this.#surgeTimers]);
      lightning.clear();
    });

    onceInView(this, () => this.#powerUpInTurn(units), signal);
  }

  disconnectedCallback(): void {
    this.#teardown?.abort();
  }

  #powerUpInTurn(units: readonly Unit[]): void {
    const gap = prefersReducedMotion() ? 0 : POWER_UP_STAGGER_MS;
    this.#powerUpTimers = stagger(units.length, gap, (index) => {
      const unit = units[index];
      if (!unit) return;
      setOn(unit.powerSwitch, true);
      this.#showPower(unit);
    });
  }

  #showPower(unit: Unit): void {
    lockControlsWhileOff(unit);
    if (isOn(unit.powerSwitch) && !prefersReducedMotion()) this.#surge(unit, unit.powerSwitch);
  }

  #wireCable(units: readonly Unit[], signal: AbortSignal): void {
    const unit = units.find(({ input }) => input);
    const socket = unit?.input;
    if (!unit || !socket) return;

    const cable = new Cable(
      requireElement<HTMLElement>(this, '[data-cable]'),
      requireElement(socket, '[data-jack]'),
      () => {
        setOn(socket, true);
        if (isOn(unit.powerSwitch) && !prefersReducedMotion()) this.#surge(unit, socket);
      },
      signal,
    );
    if (!isOn(socket)) cable.release();
    socket.addEventListener(
      'click',
      () => {
        if (isOn(socket)) {
          setOn(socket, false);
          cable.release();
          return;
        }
        cable.recall();
      },
      { signal },
    );
  }

  #surge({ frame, surgeTargets }: Unit, source: Element): void {
    const stage = this.#stage;
    if (!stage) return;

    const placeOf = (element: Element): Point =>
      relativeTo(stage.canvas.getBoundingClientRect(), centerOf(element.getBoundingClientRect()));
    const from = placeOf(source);
    frame.toggleAttribute(ONE_SHOT.surge, true);
    cancelTimers(this.#surgeTimers);
    this.#surgeTimers = stagger(SURGE_STRIKES, SURGE_STRIKE_GAP_MS, () => {
      const target = randomItem(surgeTargets);
      if (target) stage.lightning.strike(from, placeOf(target), SURGE_POWER);
    });
  }

  #showControlChange(unit: Unit): void {
    const { controls, meter, display } = unit;
    if (display) display.textContent = twoDigits(controls.filter(isOn).length);
    if (!carriesSignal(unit) || prefersReducedMotion()) return;
    meter.toggleAttribute(ONE_SHOT.kick, true);
  }
}

customElements.define('rack-rig', RackRig);
