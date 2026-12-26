class Tile {
  constructor(tx, ty, tsz, tstate) {
    this.x = tx;
    this.y = ty;
    this.sz = tsz;
    this.state = tstate;

    this.CLEARED = 0;
    this.nextState = this.CLEARED;
  }

  display(textures) {
    image(textures[this.state], this.x, this.y);
  }

  changeState() {
    this.state = this.nextState;
  }

  updateNextState(newState) {
    this.nextState = newState;
  }

  lighten() {
    // Replicates adding +20 to R, G, and B channels without slow pixel manipulation
    push();
    noStroke();
    fill(255, 255, 255, 20);
    rect(this.x, this.y, this.sz, this.sz);
    pop();
  }

  flag() {
    this.state = "flag";
  }

  unflag() {
    this.state = "default";
  }
}
