import { onMotionPreferenceChange, prefersReducedMotion } from '@/lib/motion';
import { randomBetween, randomItem } from '@/lib/number';
import { decodeProgress, nextProgress, solvePoints, TICK_MILLISECONDS } from './decode-progress';

const GLYPHS = [...'#%&@$§¥€ÆØ¶╬╪▓▒░█/\\<>{}=+*?!X0137'];
const WHITESPACE = /\s/;
const MAX_TILT_DEGREES = 9;
const MAX_SHIFT_PERCENT = 8;
const INVERTED_CHANCE = 0.45;
const REROLL_CHANCE = 0.4;
const SOLVED_LAST = 1;
const SCROLL_END_TOLERANCE = 2;

type Cell = {
  element: HTMLElement;
  solvedAt: number;
};

class DecodeText extends HTMLElement {
  #connection: AbortController | undefined;
  #observer: IntersectionObserver | undefined;
  #timer: number | undefined;
  #cells: Cell[] = [];
  #text: string | undefined;
  #progress = 0;
  #isOnScreen = false;
  #isFinished = false;

  connectedCallback(): void {
    this.#text ??= this.textContent.trim();
    if (this.#isFinished) return;
    if (prefersReducedMotion()) return this.#finish();

    this.#render(this.#text);
    this.#connection = new AbortController();
    const { signal } = this.#connection;
    onMotionPreferenceChange(this.#finishIfMotionIsReduced, signal);
    document.addEventListener('visibilitychange', this.#syncTimer, { signal });
    window.addEventListener('beforeprint', this.#finish, { signal });

    this.#observer = new IntersectionObserver((entries) => {
      this.#isOnScreen = entries.at(-1)?.isIntersecting ?? false;
      this.#syncTimer();
    });
    this.#observer.observe(this);
  }

  disconnectedCallback(): void {
    this.#stop();
  }

  #render(text: string): void {
    const letters = [...text];
    const inkCount = letters.filter((letter) => !WHITESPACE.test(letter)).length;
    const remainingSolvePoints = solvePoints(inkCount).values();
    this.#cells = [];

    const parts = letters.map((letter) => {
      if (WHITESPACE.test(letter)) return letter;
      const cell = createCell(letter, remainingSolvePoints.next().value ?? SOLVED_LAST);
      if (cell.solvedAt > this.#progress) addNoise(cell.element);
      this.#cells.push(cell);
      return cell.element;
    });

    const spoken = Object.assign(document.createElement('span'), {
      className: 'visually-hidden',
      textContent: text,
    });
    const visual = Object.assign(document.createElement('span'), {
      ariaHidden: 'true',
      className: 'decode-visual',
    });
    visual.append(...parts);
    this.replaceChildren(spoken, visual);
  }

  readonly #syncTimer = (): void => {
    window.clearInterval(this.#timer);
    if (prefersReducedMotion()) return this.#finish();
    if (!this.#isOnScreen || document.hidden) return;
    this.#timer = window.setInterval(this.#tick, TICK_MILLISECONDS);
  };

  readonly #tick = (): void => {
    const { top, bottom } = this.getBoundingClientRect();
    const target = cannotScrollFurtherDown() ? 1 : decodeProgress(top, bottom, window.innerHeight);
    this.#progress = nextProgress(this.#progress, target);
    if (this.#progress >= 1) return this.#finish();

    for (const { element, solvedAt } of this.#cells) {
      if (solvedAt <= this.#progress) {
        delete element.dataset['noise'];
        continue;
      }
      if (Math.random() < REROLL_CHANCE) addNoise(element);
    }
  };

  readonly #finishIfMotionIsReduced = (): void => {
    if (prefersReducedMotion()) this.#finish();
  };

  readonly #finish = (): void => {
    this.#stop();
    if (this.#isFinished) return;
    this.#isFinished = true;
    this.#cells = [];
    this.replaceChildren(this.#text ?? '');
  };

  #stop(): void {
    window.clearInterval(this.#timer);
    this.#observer?.disconnect();
    this.#connection?.abort();
    this.#isOnScreen = false;
  }
}

function createCell(letter: string, solvedAt: number): Cell {
  const element = Object.assign(document.createElement('span'), {
    className: 'decode-cell',
    textContent: letter,
  });
  return { element, solvedAt };
}

function addNoise(element: HTMLElement): void {
  element.dataset['noise'] = randomItem(GLYPHS);
  element.toggleAttribute('data-inverted', Math.random() < INVERTED_CHANCE);
  element.style.setProperty(
    '--tilt',
    `${randomBetween(-MAX_TILT_DEGREES, MAX_TILT_DEGREES).toFixed(1)}deg`,
  );
  element.style.setProperty(
    '--shift',
    `${randomBetween(-MAX_SHIFT_PERCENT, MAX_SHIFT_PERCENT).toFixed(1)}%`,
  );
}

const cannotScrollFurtherDown = (): boolean =>
  window.scrollY + window.innerHeight >=
  document.documentElement.scrollHeight - SCROLL_END_TOLERANCE;

customElements.define('decode-text', DecodeText);
