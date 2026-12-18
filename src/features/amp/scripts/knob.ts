import { KNOB_MAX } from '@/features/amp/amp.config';
import { toKnobValue } from './knob-value';

const PIXELS_PER_STEP = 14;
const SIDEWAYS_SENSITIVITY = 0.5;

const KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowUp: 0.5,
  ArrowRight: 0.5,
  ArrowDown: -0.5,
  ArrowLeft: -0.5,
  PageUp: 2,
  PageDown: -2,
  Home: -KNOB_MAX,
  End: KNOB_MAX,
};

export function bindKnob(
  element: HTMLElement,
  onChange: (value: number) => void,
  signal: AbortSignal,
): void {
  const initial = Number(element.ariaValueNow);
  let value = initial;
  let drag = { x: 0, y: 0, value };

  const set = (next: number): void => {
    const settled = toKnobValue(next);
    if (settled === value) return;
    value = settled;
    element.ariaValueNow = String(value);
    element.style.setProperty('--knob-value', String(value));
    onChange(value);
  };

  element.addEventListener(
    'pointerdown',
    (event) => {
      element.setPointerCapture(event.pointerId);
      drag = { x: event.clientX, y: event.clientY, value };
    },
    { signal },
  );
  element.addEventListener(
    'pointermove',
    (event) => {
      if (!element.hasPointerCapture(event.pointerId)) return;
      const travel = drag.y - event.clientY + (event.clientX - drag.x) * SIDEWAYS_SENSITIVITY;
      set(drag.value + travel / PIXELS_PER_STEP);
    },
    { signal },
  );
  element.addEventListener('dblclick', () => set(initial), { signal });
  element.addEventListener(
    'keydown',
    (event) => {
      const step = KEY_STEPS[event.key];
      if (step === undefined) return;
      event.preventDefault();
      set(value + step);
    },
    { signal },
  );
}
