// Background sky behind everything. Fills any screen shape (cover) and drifts gently
// as the camera moves (registry 'skyProgress', 0 = left edge of the island, 1 = right edge).

export class SkyScene extends Phaser.Scene {
  constructor() { super('Sky'); }

  create(data) {
    this.bg = this.add.image(0, 0, data.background || 'bg-cloud-kingdom').setOrigin(0.5);
    // soft white wash pushes the backdrop back so the play layer stands out
    this.wash = this.add.rectangle(0, 0, 10, 10, 0xffffff, 0.38).setOrigin(0);
    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.layout, this));
  }

  // wash: { wash: '#rrggbb', alpha } softens the backdrop (default: white, for bright day skies)
  setBackground(key, wash) {
    if (this.wash) this.wash.setFillStyle(wash ? Phaser.Display.Color.HexStringToColor(wash.wash).color : 0xffffff, wash ? wash.alpha : 0.38);
    if (!this.bg || this.bg.texture.key === key || !this.textures.exists(key)) return;
    this.bg.setTexture(key);
    this.layout();
  }

  layout() {
    const { width, height } = this.scale;
    const tex = this.bg.texture.getSourceImage();
    // 12% extra width so there is room to drift
    const s = Math.max((width * 1.12) / tex.width, height / tex.height);
    this.bg.setScale(s);
    this.extra = Math.max(0, tex.width * s - width);
    this.bg.y = height / 2;
    this.wash.setSize(width, height);
  }

  update() {
    const p = Phaser.Math.Clamp(this.registry.get('skyProgress') ?? 0.5, 0, 1);
    this.bg.x = this.scale.width / 2 + this.extra / 2 - this.extra * p;
  }
}
