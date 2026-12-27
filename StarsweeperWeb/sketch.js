// Starsweeper - p5.js port
let playing, died, winState;
let mainboard, realboard, states = {};
let numCols, numRows, numMines, tileSize, clickMode, flagCount;
let difficulty, colsList, rowsList, sizeList, minesList;
let leftBound, upperBound;
let DEFAULT, CLEARED, FLAG, REVEAL;
let c = 0, r = 0;
let clearedCount = 0;

let rawTextures = {};
let gameOverImg;

async function setup() {
  createCanvas(800, 800);

  let canvas = createCanvas(800, 800);
  canvas.parent("game-container");

  let colsList = [9, 16, 30];
  let rowsList = [9, 16, 16];
  let minesList = [10, 40, 99];
  let sizeList = [75, 40, 20];

  difficulty = 0;
  numCols = colsList[difficulty];
  numRows = rowsList[difficulty];
  numMines = minesList[difficulty];
  tileSize = sizeList[difficulty];

  leftBound = floor((width - numCols * tileSize) / 2);
  upperBound = floor((height - numRows * tileSize) / 2);

  flagCount = 0;
  DEFAULT = "default";
  CLEARED = 0;
  REVEAL = 0;
  FLAG = 1;
  clickMode = REVEAL;

  let textureFiles = {
    0: "cleared-tile.png",
    1: "1-tile.png",
    2: "2-tile.png",
    3: "3-tile.png",
    4: "4-tile.png",
    5: "5-tile.png",
    6: "6-tile.png",
    7: "7-tile.png",
    8: "8-tile.png",
    "mine": "Asteroid_Default.png",
    "default": "default-tile.png",
    "flag": "flagged_default.png",
    "nb_flag": "flag.png"
  };

  // Load and resize all textures using async/await for p5.js 2.x
  for (let tileKey in textureFiles) {
    let img = await loadImage(textureFiles[tileKey]);
    img.resize(tileSize, tileSize);
    states[tileKey] = img;
  }

  gameOverImg = await loadImage("Game Over (1).png");

  gameSetup();
  playing = false; // Start on the title screen
}


function gameSetup() {
  playing = true;
  winState = false;
  died = false;
  clearedCount = 0;
  flagCount = 0;

  mainboard = new Board(leftBound, upperBound, numCols, numRows, tileSize, DEFAULT, states);
  mainboard.populate();

  realboard = new Board(leftBound, upperBound, numCols, numRows, tileSize, CLEARED, states);
  realboard.populate();
  realboard.minePopulate(numMines);
  realboard.numPopulate();

  mainboard.boardSync(realboard);
}

function draw() {
  if (playing && !died && !winState) {
    background(21, 12, 42);
    updateSelection();

    if (clearedCount === 1) {
      saveThePlayer(c, r);
    }

    mainboard.displayAll();
    tileHover();
    modeIndication();
    flagDisplay();
    instructionsDisplay();
    flagCountDisplay();

    if (winCondition()) {
      winState = true;
    }
    deathCheck();

  } else if (!playing) {
    startScreen();
  } else if (!died && winState && playing) {
    victoryScreen();
  } else if (died && playing && !winState) {
    deathScreen();
  }
}

function saveThePlayer(col, row) {
  realboard.tiles[col][row].state = CLEARED;
  let newC = floor(random(numCols));
  let newR = floor(random(numRows));

  if (realboard.tiles[newC][newR].state === "mine") {
    newC = floor(random(numCols));
    newR = floor(random(numRows));
  } else {
    realboard.tiles[newC][newR].state = "mine";
  }

  realboard.numPopulate();
  mainboard.boardSync(realboard);
}

function startScreen() {
  push();
  background(41, 21, 67);
  translate(width / 2, height / 2);
  fill(255);
  textSize(50);
  textAlign(CENTER, CENTER);
  text("Starsweeper!", 0, -40);
  
  rectMode(CENTER);
  rect(0, 100, 220, 60, 8);
  fill(21, 12, 42);
  textSize(32);
  text("S to Start", 0, 100);
  pop();
}

function deathScreen() {
  background(21, 12, 42);
  endGameDisplay();
  filter(GRAY);
  image(gameOverImg, 50, floor(height * 1 / 3));
}

function keyPressed() {
  if (key === 'f' || key === 'F') {
    clickMode = FLAG;
  } else if (key === 'r' || key === 'R') {
    if (winState || died) {
      gameSetup();
    } else {
      clickMode = REVEAL;
    }
  }

  if ((key === 's' || key === 'S') && !playing) {
    playing = true;
    died = false;
    winState = false;
  }
}

function mousePressed() {
  if (playing && !died && !winState) {
    if (clickMode === REVEAL && mainboard.tiles[c][r].state !== "flag") {
      mainboard.cascade(c, r, realboard);
    } else if (clickMode === FLAG) {
      if (mainboard.tiles[c][r].state === "default") {
        mainboard.tiles[c][r].flag();
        flagCount += 1;
      } else if (mainboard.tiles[c][r].state === "flag") {
        mainboard.tiles[c][r].unflag();
        flagCount -= 1;
      }
    }
  }
}

function updateSelection() {
  let mappedC = floor(map(mouseX, leftBound, leftBound + tileSize * numCols, 0, numCols));
  let mappedR = floor(map(mouseY, upperBound, upperBound + tileSize * numRows, 0, numRows));
  c = constrain(mappedC, 0, numCols - 1);
  r = constrain(mappedR, 0, numRows - 1);
}

function modeIndication() {
  push();
  noFill();
  strokeWeight(10);
  if (clickMode === REVEAL) {
    stroke(51, 20, 136);
  } else if (clickMode === FLAG) {
    stroke(96, 14, 14);
  }
  rect(0, 0, width, height);
  pop();
}

function tileHover() {
  // Fast, browser-friendly highlight overlay instead of pixel manipulation
  push();
  noStroke();
  fill(255, 255, 255, 65);
  rect(leftBound + c * tileSize, upperBound + r * tileSize, tileSize, tileSize);
  pop();
}

function flagDisplay() {
  image(states["nb_flag"], width / 2, 5);
}

function flagCountDisplay() {
  fill(255);
  noStroke();
  textSize(25);
  text("Remaining: " + (numMines - flagCount), width / 2 - 180, 40);
}

function instructionsDisplay() {
  fill(255);
  noStroke();
  textSize(15);
  text("F for Flag Mode, R for Reveal Mode", width / 2 + 80, 40);
}

function winCondition() {
  for (let col = 0; col < numCols; col++) {
    for (let row = 0; row < numRows; row++) {
      if (mainboard.tiles[col][row].nextState === "mine") {
        if (mainboard.tiles[col][row].state !== "flag") {
          return false;
        }
      }
    }
  }
  return true;
}

function endGameDisplay() {
  for (let col = 0; col < numCols; col++) {
    for (let row = 0; row < numRows; row++) {
      mainboard.tiles[col][row].changeState();
    }
  }
  mainboard.displayAll();
}

function victoryScreen() {
  push();
  translate(width / 2, height / 2);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(50);
  text("You've won!", 0, 0);
  pop();
}

function deathCheck() {
  for (let col = 0; col < mainboard.cols; col++) {
    for (let row = 0; row < mainboard.rows; row++) {
      if (mainboard.tiles[col][row].state === "mine") {
        died = true;
      }
    }
  }
}
