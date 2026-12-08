export class Assets {
  constructor(manifest = {}) {
    this.manifest = manifest;
    this.images = new Map();
    this.loaded = false;
    this.failed = [];
  }

  async load() {
    const entries = Object.entries(this.manifest);
    await Promise.all(entries.map(([name, src]) => this.loadImage(name, src)));
    this.loaded = true;
  }

  loadImage(name, src) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        this.images.set(name, image);
        resolve();
      };
      image.onerror = () => {
        this.failed.push(src);
        console.error(`Unable to load game asset: ${src}`);
        resolve();
      };
      image.src = src;
    });
  }

  image(name) {
    return this.images.get(name) ?? null;
  }
}
