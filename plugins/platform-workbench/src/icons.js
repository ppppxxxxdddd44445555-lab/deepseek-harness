/**
 * Create stable, theme-aware navigation glyphs on a shared 24px grid.
 * @param React - Host-owned React module.
 * @returns Decorative icon components for business and capability entries.
 */
export function createWorkbenchIcons(React) {
  const h = React.createElement;
  const paths = {
    analytics: [
      ['path', { d: 'M3 3v18h18M7 16v-3M12 16v-5M17 16V8M6 9l5-4 4 1 5-4M17 2h3v3' }],
    ],
    project: [
      ['path', { d: 'M10 5.5 5.5 9M5.5 15 10 18.5M14 18.5l4.5-3.5M18.5 9 14 5.5' }],
      ['rect', { x: 9, y: 2, width: 6, height: 6, rx: 2 }],
      ['rect', { x: 2, y: 9, width: 6, height: 6, rx: 2 }],
      ['rect', { x: 16, y: 9, width: 6, height: 6, rx: 2 }],
      ['rect', { x: 9, y: 16, width: 6, height: 6, rx: 2 }],
    ],
    cases: [
      ['path', { d: 'M8.5 16c0-2-3-3-3-6.5a6.5 6.5 0 0 1 13 0c0 3.5-3 4.5-3 6.5ZM9 19h6M10 22h4M12 1V0M3 4 1.5 2.5M21 4l1.5-1.5M2 10H0M22 10h2M10 10l2 2 2-2M12 12v4' }],
    ],
    skills: [
      ['path', { d: 'm4 21-1-1a1.4 1.4 0 0 1 0-2L14 7l3 3L6 21a1.4 1.4 0 0 1-2 0ZM11 10l3 3M6 3v4M4 5h4M18 2v4M16 4h4M20 14v4M18 16h4' }],
    ],
    connectors: [
      ['rect', { x: 3, y: 2, width: 6, height: 6, rx: 1 }],
      ['circle', { cx: 18, cy: 5, r: 3 }],
      ['path', { d: 'M6 16v-5M3 21l3-5 3 5ZM15 15h6v6h-6ZM12 5h1M18 10v3M11 18h2' }],
    ],
    plugins: [
      ['path', { d: 'M9 4H4v5a3 3 0 1 1 0 6v5h5a3 3 0 1 1 6 0h5v-5a3 3 0 1 0 0-6V4h-5a3 3 0 1 0-6 0Z' }],
    ],
    advertising: [
      ['path', { d: 'M4 9h4l11-5v14L8 13H4a2 2 0 0 1-2-2 2 2 0 0 1 2-2ZM8 9v4M6 13l2 7h4l-2-6M22 8v6' }],
    ],
  };
  return Object.fromEntries(Object.entries(paths).map(([name, elements]) => [name,
    function WorkbenchIcon({ size = 18, className }) {
      return h('svg', { width: size, height: size, viewBox: name === 'cases' ? '-1 -1 26 26' : '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: false, className, 'data-workbench-icon': name },
      ...elements.map(([tag, attributes], key) => h(tag, { ...attributes, key })));
    },
  ]));
}
