import { wrapIndex } from './wrap-index';

const KEY_DIRECTIONS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export function bindRadioGroup(
  radios: readonly HTMLElement[],
  onSelect: (radio: HTMLElement) => void,
  signal: AbortSignal,
): void {
  const select = (selected: HTMLElement): void => {
    for (const radio of radios) {
      radio.ariaChecked = String(radio === selected);
      radio.tabIndex = radio === selected ? 0 : -1;
    }
    onSelect(selected);
  };

  radios.forEach((radio, index) => {
    radio.addEventListener('click', () => select(radio), { signal });
    radio.addEventListener(
      'keydown',
      (event) => {
        const direction = KEY_DIRECTIONS[event.key];
        if (direction === undefined) return;
        event.preventDefault();
        const next = radios[wrapIndex(index, direction, radios.length)];
        if (!next) return;
        next.focus();
        select(next);
      },
      { signal },
    );
  });
}
