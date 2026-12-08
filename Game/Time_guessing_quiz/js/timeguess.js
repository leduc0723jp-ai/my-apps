"use strict";

const timer = document.getElementById("timer");
const fireworks = document.getElementById("fireworks");
const btn_start = document.getElementById("btn_start");
const btn_stop = document.getElementById("btn_stop");
const btn_reset = document.getElementById("btn_reset");

const startSound = new Audio("./sound/start.mp3");
const stopSound1 = new Audio("./sound/stop1.mp3");
const stopSound2 = new Audio("./sound/stop2.mp3");
const resetSound = new Audio("./sound/reset.mp3");

let startTime = 0;
let timeoutid = null;
let stopTime = 0;
let isRunning = false;

// 設定：10秒を正解とする
const TARGET_TIME = 10000;
const TOLERANCE = 100; // 誤差100ミリ秒以内なら成功

// 初期状態
setButtonStateInitial();
fireworks.style.display = "none";

// Start
btn_start.addEventListener("click", function () {
  if (isRunning) return;

  clearTimeout(timeoutid);
  timeoutid = null;

  startTime = Date.now();
  stopTime = 0;
  isRunning = true;

  fireworks.style.display = "none";
  timer.textContent = "00:00.000";

  setButtonStateRunning();

  startSound.currentTime = 0;
  startSound.play().catch(() => {});

  countUp();
});

// Stop：自分の判断で止める
btn_stop.addEventListener("click", function () {
  if (!isRunning) return;

  clearTimeout(timeoutid);
  timeoutid = null;

  stopTime = Date.now() - startTime;
  isRunning = false;

  setButtonStateStopped();

  // 10秒との差を判定
  if (stopTime >= 10000 && stopTime <= 10990) {
    fireworks.style.display = "block";

    stopSound2.currentTime = 0;
    stopSound2.play().catch(() => {});
  } else {
    fireworks.style.display = "none";
    stopSound1.currentTime = 0;
    stopSound1.play().catch(() => {});
  }
});

// Reset：最初からやり直す
btn_reset.addEventListener("click", function () {
  clearTimeout(timeoutid);
  timeoutid = null;

  isRunning = false;
  startTime = 0;
  stopTime = 0;

  timer.textContent = "00:00.000";
  fireworks.style.display = "none";

  setButtonStateInitial();

  resetSound.currentTime = 0;
  resetSound.play().catch(() => {});
});

// タイマー表示：自動停止しない
function countUp() {
  if (!isRunning) return;

  const elapsed = Date.now() - startTime;

  const m = String(Math.floor(elapsed / 60000)).padStart(2, "0");
  const s = String(Math.floor((elapsed % 60000) / 1000)).padStart(2, "0");
  const ms = String(elapsed % 1000).padStart(3, "0");

  timer.textContent = `${m}:${s}.${ms}`;

  timeoutid = setTimeout(countUp, 10);
}

// 初期状態
function setButtonStateInitial() {
  timer.classList.remove("timer-fontColor_hidden");
  timer.classList.remove("timer_appear");

  btn_start.classList.remove("js-inactive", "js-unclickable");
  btn_stop.classList.add("js-inactive", "js-unclickable");
  btn_reset.classList.add("js-inactive", "js-unclickable");
}

// 動作中
function setButtonStateRunning() {
  timer.classList.add("timer-fontColor_hidden");
  timer.classList.remove("timer_appear");

  btn_start.classList.add("js-inactive", "js-unclickable");
  btn_stop.classList.remove("js-inactive", "js-unclickable");
  btn_reset.classList.add("js-inactive", "js-unclickable");
}

// 停止中
function setButtonStateStopped() {
  timer.classList.remove("timer-fontColor_hidden");
  timer.classList.add("timer_appear");

  btn_start.classList.add("js-inactive", "js-unclickable");
  btn_stop.classList.add("js-inactive", "js-unclickable");
  btn_reset.classList.remove("js-inactive", "js-unclickable");
}
