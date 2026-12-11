// Combat: hero attacks (peck, frost blade, fire dash, wind gusts) hit enemies; enemies bump heroes.
// Works on lists so co-op can join later.

const hitEvent = (scene, e, res) => scene.events.emit('hit', e.x, e.y - 10, res.defeated, res.shatter, e.frozen, e);

export function updateCombat(scene, heroes, enemies, projectiles) {
  for (const hero of heroes) {
    if (hero.fainted) continue;
    const box = hero.attackBox();
    if (box) {
      for (const e of enemies) {
        if (!e.alive || hero.hitThisSwing.has(e)) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(box, e.bounds())) {
          hero.hitThisSwing.add(e);
          hitEvent(scene, e, e.hit(hero.attack, hero.x));
        }
      }
    }

    // touching a live enemy bumps the hero back (not when it is stunned or frozen into ice)
    const hb = hero.body.body;
    const heroRect = new Phaser.Geom.Rectangle(hb.x + 10, hb.y + 10, hb.width - 20, hb.height - 14);
    for (const e of enemies) {
      if (!e.alive || e.stunT > 0 || e.frozen || e.harmless || e.isBoss) continue;
      if (Phaser.Geom.Intersects.RectangleToRectangle(heroRect, e.bounds())) {
        if (hero.hurt(e.x)) scene.events.emit('bump', hero.x, hero.y);
      }
    }
  }

  // wind gusts: hit the first enemy they touch
  for (const p of projectiles) {
    if (!p.alive) continue;
    for (const e of enemies) {
      if (!e.alive) continue;
      if (Phaser.Geom.Intersects.RectangleToRectangle(p.bounds(), e.bounds())) {
        hitEvent(scene, e, e.hit(p.attack, p.x - p.dir * 40));
        p.destroy();
        break;
      }
    }
  }
}
