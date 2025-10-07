// HTML interaksjon -----------------------------------------------------------
const canvas = document.getElementById("canvas"); // GI meg et ark
const brush = canvas.getContext("2d"); // Gi meg en malekost.

// GAME VARIABLES -------------------------------------------------------------
const MIN_SPEED = 2;
const MAX_SPEED = 4;
const MAX_BALL_SPEED = 15;

const PADDLE_PADDING = 10;
const PADDLE_WIDTH = 20;
const PADDLE_HEIGHT = 75;

const NPC_SPEED = 3;

const CENTER = canvas.width / 2;
const RIGHT_BORDER = canvas.width;
const LEFT_BORDER = 0;
let leftScore = 0;
let rightScore = 0;
let startTime;
const matchDuration = 90;
let countdownTimer = matchDuration;
const freezeNPCDuration = 2;
let freezeNPCStartTime;
let freezeNPC = false;

const ball = {
  x: 310,
  y: 230,
  radius: 10,
  color: "#FFFFFF",
  speedX: 0,
  speedY: 0,
};

const paddle = {
  x: PADDLE_PADDING,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#daff33",
};

const npcPaddle = {
  x: canvas.width - PADDLE_PADDING - PADDLE_WIDTH,
  y: 0,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  color: "#ff33e4ff",
};

const pitch = {
  x: 0,
  y: 0,
  width: canvas.width,
  height: canvas.height,
  color: "#000",
};

// EVENT LISTENERS ------------------------------------------------------------
document.addEventListener("keydown", function(event) {
  if (event.key === "l" || event.key === "L") {
    freezeNPC = true;
    freezeNPCStartTime = countdownTimer;
  }
});

document.addEventListener("keydown", function(event) {
  if (event.key === "c" || event.key === "C") {
    paddle.y = ball.y;
  }
});

document.addEventListener("keydown", function(event) {
  if (event.key === "+") {
    ball.radius += 5;
  }
});

document.addEventListener("keydown", function(event) {
  if (event.key === "-") {
    if (ball.radius > 5) {
      ball.radius -= 5;
    }
  }
});


// GAME ENGINE ----------------------------------------------------------------
function update() {
  if (countdownTimer > 0){
    moveBall(ball);
    if (!freezeNPC) {
      movePaddle(npcPaddle);
    } 
    keepBallOnPitch(ball);
    dealWithCollision(paddle, ball);
    dealWithCollision(npcPaddle, ball);
    dealWithFrozenNPC();
    updateTimer();
    draw();
    requestAnimationFrame(update);
  }
}

function draw() {
  clearCanvas();
  drawPitch(pitch);
  drawBall(ball);
  drawPaddle(paddle);
  drawPaddle(npcPaddle);
  drawScore(leftScore, LEFT_BORDER + 150, 100);
  drawScore(rightScore, RIGHT_BORDER - 150, 100);
  drawTimer(countdownTimer, RIGHT_BORDER - 100, 40);
}

function init() {
  startTime = Date.now();
  centerVerticallyItemIn(paddle, canvas);
  centerVerticallyItemIn(npcPaddle, canvas);
  giveBallRandomSpeed(ball);
  update();
}

init();

// GAME FUNCTIONS -------------------------------------------------------------

function movePaddle(paddle) {
  //paddle.y = ball.y - paddle.height * 0.5;

  let delta = ball.y - (paddle.y + paddle.height * 0.5);
  if (delta < 0) {
    paddle.y -= NPC_SPEED;
  } else {
    paddle.y += NPC_SPEED;
  }
}

function keepBallOnPitch(ball) {
  const leftBorder = ball.radius;
  const rightBorder = canvas.width - ball.radius;
  const topBorder = 0 + ball.radius;
  const bottomBorder = canvas.height - ball.radius;

  const rightScored = ball.x < leftBorder;
  const leftScored = ball.x > rightBorder;

  if (rightScored || leftScored) {
    if (rightScored) {
      rightScore += 1;
    } else if (leftScored) {
      leftScore += 1;
    }

    // MÅL!!!!!!
    putBallInCenterOfPitch(ball);
    giveBallRandomSpeed(ball);
  }

  if (ball.y <= topBorder || ball.y >= bottomBorder) {
    ball.speedY = ball.speedY * -1;
  }
}


function putBallInCenterOfPitch(ball) {
  ball.x = (canvas.width - ball.radius * 2) * 0.5;
  ball.y = (canvas.height - ball.radius * 2) / 2;
}

function giveBallRandomSpeed(ball) {
  ball.speedX = randomNumberBetween(MAX_SPEED, MIN_SPEED);
  ball.speedY = randomNumberBetween(MAX_SPEED, MIN_SPEED);

  if (Math.random() > 0.5) {
    ball.speedX = ball.speedX * -1;
  }
  if (Math.random() > 0.5) {
    ball.speedY = ball.speedY * -1;
  }
}

function dealWithCollision(paddle, ball) {
  const paddleTop = paddle.y;
  const paddleBottom = paddle.y + paddle.height;
  let paddleBorder = paddle.x + paddle.width + ball.radius;
  let isRightSide = false;
  let isLeftSide = false;

  if (ball.x > CENTER && paddle.x > CENTER) {
    isRightSide = true;
    paddleBorder = paddle.x - ball.radius;
  } else if (ball.x < CENTER && paddle.x < CENTER) {
    isLeftSide = true;
  }

  let changeVector = false;
  if (inBounds(ball.y, paddleTop, paddleBottom)) {
    changeVector =
      (isRightSide && ball.x >= paddleBorder) ||
      (isLeftSide && ball.x <= paddleBorder);
  }

  if (changeVector) {
    const ballSpeedX = ball.speedX * -1.05;

    if (ballSpeedX > MAX_BALL_SPEED) {
      ball.speedX = MAX_BALL_SPEED;
    } else if (ballSpeedX < (MAX_BALL_SPEED * -1)) {
      ball.speedX = MAX_BALL_SPEED * -1;
    } else {
      ball.speedX = ballSpeedX;
    }

    deflect(paddle, ball);
  }
}

function deflect(paddle, ball) {
  const middleOfPaddle = paddle.y + (PADDLE_HEIGHT / 2);
  const middleOfBall = ball.y;

  const ballSpeedY = ball.speedY * ((middleOfPaddle - middleOfBall) / 10);

  if (ballSpeedY > MAX_BALL_SPEED) {
      ball.speedY = MAX_BALL_SPEED;
    } else if (ballSpeedY < (MAX_BALL_SPEED * -1)) {
      ball.speedY = MAX_BALL_SPEED * -1;
    } else {
      ball.speedY = ballSpeedY;
    }
}

function dealWithFrozenNPC() {
  if (freezeNPCStartTime >= (countdownTimer + freezeNPCDuration)) {
    freezeNPC = false;
  }
}

function updateTimer() {
  secondsPassed = (Date.now() - startTime) / 1000;
  countdownTimer = Math.ceil(matchDuration - secondsPassed);
}

function moveBall(ball) {
  ball.x = ball.x + ball.speedX;
  ball.y = ball.y + ball.speedY;
}

function drawBall(ball) {
  brush.beginPath();
  brush.fillStyle = ball.color;
  brush.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
  brush.fill();
}

function drawPaddle(paddle) {
  brush.fillStyle = paddle.color;
  brush.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawPitch(pitch) {
  brush.fillStyle = pitch.color;
  brush.fillRect(pitch.x, pitch.y, pitch.width, pitch.height);

  brush.fillStyle = "white";
  brush.fillRect(pitch.width * 0.5, 0, 4, pitch.height);
}

function drawScore(score, x, y) {
  brush.fillStyle = "white";
  brush.font = "50px serif";
  brush.fillText(score, x, y);
}
function drawTimer(timer, x, y) {
  brush.fillStyle = "white";
  brush.font = "20px serif";
  brush.fillText("timer: " + timer, x, y);
}

// UTILITY FUNCTIONS ----------------------------------------------------------

canvas.addEventListener("mousemove", onMouseMove);

function onMouseMove(event) {
  paddle.y = event.offsetY;
}

function randomNumberBetween(max, min) {
  return Math.round(Math.random() * (max - min)) + min;
}

function centerVerticallyItemIn(item, target) {
  item.y = target.height * 0.5 - item.height * 0.5;
}

function clearCanvas() {
  brush.clearRect(0, 0, canvas.width, canvas.height);
}

function inBounds(value, min, max) {
  return value >= min && value <= max;
}
