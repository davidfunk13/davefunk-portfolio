export const isOn = (element: HTMLElement): boolean => element.ariaChecked === 'true';

export function setOn(element: HTMLElement, on: boolean): void {
  element.ariaChecked = String(on);
}

export function bindToggle(element: HTMLElement, onChange: () => void, signal: AbortSignal): void {
  element.addEventListener(
    'click',
    () => {
      setOn(element, !isOn(element));
      onChange();
    },
    { signal },
  );
}
