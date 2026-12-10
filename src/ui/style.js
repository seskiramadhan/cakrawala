// Shared text styles. Sizes are set per screen in each scene's layout().
const family = 'ui-rounded, "Arial Rounded MT Bold", "Nunito", system-ui, -apple-system, sans-serif';

const base = { fontFamily: family, color: '#1f2a44', align: 'center' };

export const FONT = {
  title: { ...base, fontStyle: 'bold', fontSize: '96px', color: '#ffffff', stroke: '#e0891f', strokeThickness: 12,
    shadow: { offsetX: 0, offsetY: 6, color: '#c46a12', blur: 0, fill: true, stroke: true } },
  subtitle: { ...base, fontStyle: 'bold', fontSize: '48px', color: '#1f2a44' },
  body: { ...base, fontStyle: 'bold', fontSize: '32px' },
  small: { ...base, fontSize: '22px', color: '#1f2a44' },
  button: { ...base, fontStyle: 'bold', fontSize: '24px' },
  banner: { ...base, fontStyle: 'bold', fontSize: '40px', color: '#ffffff', stroke: '#1f2a44', strokeThickness: 8 },
};
