import './animateFill.css';

const FLIGHT_MS = 550;
const STAGGER_MS = 110;
const HIGHLIGHT_MS = 900;

// On screen and not covered by a closed panel
const isVisible = ({ width, left, right, top, bottom }) =>
  width > 0 && left >= 0 && right <= window.innerWidth && bottom > 0 && top < window.innerHeight;

const highlight = (element, delay) => element.animate([
  { boxShadow: '0 0 0 0.25rem rgba(0, 114, 188, 0.45)' },
  { boxShadow: '0 0 0 0.25rem rgba(0, 114, 188, 0)' }
], { duration: HIGHLIGHT_MS, delay, easing: 'ease-out' });

/**
 * Shows each value moving from the Page URL field to the field it filled.
 * Purely visual: the form already holds the values. Returns a function that stops it.
 */
export const animateFill = ({ fields, channel }, startDelay = 0) => {
  const origin = document.querySelector('input[name="pageUrl"]');
  if (!origin) return undefined;

  const targets = fields.map(({ name, display }) => ({
    element: document.querySelector(`form [name="${name}"]`),
    text: display
  }));
  if (channel) {
    const checkbox = document.querySelector(`[data-filter-key="${channel.keys.at(-1)}"]`);
    // Bring the checkbox into view when the filter panel is showing
    if (checkbox && checkbox.getBoundingClientRect().left >= 0) {
      checkbox.scrollIntoView({ block: 'nearest' });
    }
    targets.push({ element: checkbox, text: channel.label, isCheckbox: true });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const from = origin.getBoundingClientRect();
  const chips = [];
  const animations = [];

  targets.filter(({ element }) => element).forEach(({ element, text, isCheckbox }, index) => {
    const to = element.getBoundingClientRect();
    if (reduceMotion || !isVisible(to) || !isVisible(from)) {
      animations.push(highlight(element, startDelay));
      return;
    }

    const chip = document.createElement('span');
    chip.className = 'fill-chip';
    chip.setAttribute('aria-hidden', 'true');
    chip.textContent = text;
    document.body.append(chip);
    chips.push(chip);

    const height = chip.offsetHeight;
    const position = (rect, inset) =>
      `translate(${rect.left + inset}px, ${rect.top + (rect.height - height) / 2}px)`;
    const start = position(from, 12);
    const end = position(to, isCheckbox ? 0 : 8);
    const delay = startDelay + index * STAGGER_MS;

    const flight = chip.animate([
      { transform: start, opacity: 0 },
      { transform: start, opacity: 1, offset: 0.15 },
      { transform: end, opacity: 1, offset: 0.9 },
      { transform: end, opacity: 0 }
    ], { duration: FLIGHT_MS, delay, easing: 'ease-in-out', fill: 'both' });
    flight.onfinish = () => chip.remove();

    animations.push(flight, highlight(element, delay + FLIGHT_MS * 0.9));
    if (!isCheckbox) {
      // Keep the value hidden until its chip lands
      animations.push(element.animate(
        [{ color: 'transparent' }, { color: 'transparent' }],
        { duration: delay + FLIGHT_MS * 0.9 }
      ));
    }
  });

  return () => {
    animations.forEach(animation => animation.cancel());
    chips.forEach(chip => chip.remove());
  };
};
