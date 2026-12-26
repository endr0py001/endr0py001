class Board {
  constructor(bx, by, bcols, brows, bsize, bstate, stateDict) {
    this.x = bx;
    this.y = by;
    this.cols = bcols;
    this.rows = brows;
    this.sz = bsize;
    this.baseState = bstate;
    this.states = stateDict;

    // Initialize 2D arrays [cols][rows] matching Python's indexing
    this.n = Array.from({ length: this.cols }, () => Array(this.rows).fill(null));
    this.tiles = Array.from({ length: this.cols }, () => Array(this.rows).fill(null));

    this.EMPTY = "..."; // to fill in empty spaces in neighbors state list
    this.CLEARED = 0;
  }

  populate() {
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        this.tiles[c][r] = new Tile(
          this.x + c * this.sz,
          this.y + r * this.sz,
          this.sz,
          this.baseState
        );
      }
    }
  }

  minePopulate(mineNum) {
    for (let i = 0; i < mineNum + 1; i++) {
      let c = floor(random(this.cols));
      let r = floor(random(this.rows));

      if (this.tiles[c][r].state !== "mine") {
        this.tiles[c][r].state = "mine";
      }
    }
  }

  displayAll() {
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        this.tiles[c][r].display(this.states);
      }
    }
  }

  numPopulate() {
    const EMPTY = this.EMPTY;

    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        if (this.tiles[c][r].state !== "mine") {
          if (c === 0) { // left
            if (r === 0) { // upper left corner tile
              this.n[c][r] = [
                EMPTY, EMPTY, EMPTY,
                EMPTY, this.tiles[c][r].state, this.tiles[c + 1][r].state,
                EMPTY, this.tiles[c][r + 1].state, this.tiles[c + 1][r + 1].state
              ];
            } else if (r === this.rows - 1) { // lower left corner tile
              this.n[c][r] = [
                EMPTY, this.tiles[c][r - 1].state, this.tiles[c + 1][r - 1].state,
                EMPTY, this.tiles[c][r].state, this.tiles[c + 1][r].state,
                EMPTY, EMPTY, EMPTY
              ];
            } else { // all other left edge tiles
              this.n[c][r] = [
                EMPTY, this.tiles[c][r - 1].state, this.tiles[c + 1][r - 1].state,
                EMPTY, this.tiles[c][r].state, this.tiles[c + 1][r].state,
                EMPTY, this.tiles[c][r + 1].state, this.tiles[c + 1][r + 1].state
              ];
            }
          } else if (r === 0) { // upper
            if (c === this.cols - 1) { // upper right corner tile
              this.n[c][r] = [
                EMPTY, EMPTY, EMPTY,
                this.tiles[c - 1][r].state, this.tiles[c][r].state, EMPTY,
                this.tiles[c - 1][r + 1].state, this.tiles[c][r + 1].state, EMPTY
              ];
            } else { // all other upper edge tiles
              this.n[c][r] = [
                EMPTY, EMPTY, EMPTY,
                this.tiles[c - 1][r].state, this.tiles[c][r].state, this.tiles[c + 1][r].state,
                this.tiles[c - 1][r + 1].state, this.tiles[c][r + 1].state, this.tiles[c + 1][r + 1].state
              ];
            }
          } else if (c === this.cols - 1) { // right
            if (r === this.rows - 1) { // lower right corner tile
              this.n[c][r] = [
                this.tiles[c - 1][r - 1].state, this.tiles[c][r - 1].state, EMPTY,
                this.tiles[c - 1][r].state, this.tiles[c][r].state, EMPTY,
                EMPTY, EMPTY, EMPTY
              ];
            } else { // all other right edge tiles
              this.n[c][r] = [
                this.tiles[c - 1][r - 1].state, this.tiles[c][r - 1].state, EMPTY,
                this.tiles[c - 1][r].state, this.tiles[c][r].state, EMPTY,
                this.tiles[c - 1][r + 1].state, this.tiles[c][r + 1].state, EMPTY
              ];
            }
          } else if (r === this.rows - 1) { // all lower edge tiles
            this.n[c][r] = [
              this.tiles[c - 1][r - 1].state, this.tiles[c][r - 1].state, this.tiles[c + 1][r - 1].state,
              this.tiles[c - 1][r].state, this.tiles[c][r].state, this.tiles[c + 1][r].state,
              EMPTY, EMPTY, EMPTY
            ];
          } else { // all the inside tiles
            this.n[c][r] = [
              this.tiles[c - 1][r - 1].state, this.tiles[c][r - 1].state, this.tiles[c + 1][r - 1].state,
              this.tiles[c - 1][r].state, this.tiles[c][r].state, this.tiles[c + 1][r].state,
              this.tiles[c - 1][r + 1].state, this.tiles[c][r + 1].state, this.tiles[c + 1][r + 1].state
            ];
          }

          let count = this.mineCount(this.n[c][r]);
          this.tiles[c][r].state = count; // assign number tile
        }
      }
    }
  }

  mineCount(neighborStates) {
    let count = 0;
    for (let i = 0; i < neighborStates.length; i++) {
      if (neighborStates[i] === "mine") {
        count += 1;
      }
    }
    return count;
  }

  boardSync(board) {
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        this.tiles[c][r].updateNextState(board.tiles[c][r].state);
      }
    }
  }

  display(c, r) {
    this.tiles[c][r].display(this.states);
  }

  cascade(c, r, realboard) {
    let neighborStates = realboard.n[c][r];

    // to not redo already visited tiles
    if (this.tiles[c][r].state !== "default") {
      return;
    }

    this.tiles[c][r].changeState();

    if (realboard.tiles[c][r].state === this.CLEARED) {
      for (let i = 0; i < neighborStates.length; i++) {
        if (neighborStates[i] === this.CLEARED && i !== 4) {
          let newC, newR;

          if (i === 0) { // up left
            newC = c - 1;
            newR = r - 1;
          } else if (i === 1) { // up
            newC = c;
            newR = r - 1;
          } else if (i === 2) { // up right
            newC = c + 1;
            newR = r - 1;
          } else if (i === 3) { // left
            newC = c - 1;
            newR = r;
          } else if (i === 5) { // right
            newC = c + 1;
            newR = r;
          } else if (i === 6) { // down left
            newC = c - 1;
            newR = r + 1;
          } else if (i === 7) { // down center
            newC = c;
            newR = r + 1;
          } else if (i === 8) { // down right
            newC = c + 1;
            newR = r + 1;
          }

          if (newC >= 0 && newC < this.cols && newR >= 0 && newR < this.rows) {
            this.cascade(newC, newR, realboard);
          }
        }
      }
    }
  }
}
