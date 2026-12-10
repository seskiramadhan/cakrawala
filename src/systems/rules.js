// Game rules as plain functions (no Phaser), so they can be tested with `node tests/logic.mjs`.

// What a hit does to an enemy.
// attack: { kind, damage, freezeMs?, knockback }   enemy: { hp, frozenMs }
// A frozen enemy hit by anything but frost shatters: double damage, thawed.
export function hitResult(attack, enemy) {
  if (enemy.frozenMs > 0 && attack.kind !== 'frost') {
    return { damage: attack.damage * 2, freezeMs: 0, shatter: true };
  }
  return { damage: attack.damage, freezeMs: attack.freezeMs || 0, shatter: false };
}

export function applyHit(enemy, result) {
  const hp = Math.max(0, enemy.hp - result.damage);
  return { hp, defeated: hp <= 0, frozenMs: hp <= 0 ? 0 : result.freezeMs };
}

// Hearts never go below 0 or above the max.
export function changeHearts(hearts, max, delta) {
  return Math.max(0, Math.min(max, hearts + delta));
}

// What a defeated enemy leaves behind. rand() returns 0..1.
export function rollDrops(stats, rand) {
  return {
    rune: stats.rune || null,
    heart: rand() < (stats.heartChance || 0),
  };
}

// Which attack Garuda uses for his current rune (falls back to the base peck).
export function attackFor(runes, runeId) {
  return (runes[runeId] || runes.base).attack;
}
