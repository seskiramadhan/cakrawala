// Combat: pecks hit enemies, enemies bump heroes. Works on lists so co-op can join later.

export function updateCombat(scene, heroes, enemies) {
  for (const hero of heroes) {
    const box = hero.attackBox();
    if (box) {
      for (const e of enemies) {
        if (!e.alive || hero.hitThisSwing.has(e)) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(box, e.bounds())) {
          hero.hitThisSwing.add(e);
          const finished = e.hit(hero.x);
          scene.events.emit('hit', e.x, e.y - 10, finished);
        }
      }
    }

    // touching a live, un-stunned enemy bumps the hero back
    const hb = hero.body.body;
    const heroRect = new Phaser.Geom.Rectangle(hb.x + 10, hb.y + 10, hb.width - 20, hb.height - 14);
    for (const e of enemies) {
      if (!e.alive || e.stunT > 0) continue;
      if (Phaser.Geom.Intersects.RectangleToRectangle(heroRect, e.bounds())) {
        if (hero.hurt(e.x)) scene.events.emit('bump', hero.x, hero.y);
      }
    }
  }
}
