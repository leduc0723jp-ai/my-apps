"use strict";
let n = null;
let prev_n = null;
let currentAudio = null; // đang phát bài nào

let omikuji_sound1 = new Audio("./sound/omikuji_sound1.mp3");
let omikuji_sound2 = new Audio("./sound/omikuji_sound2.mp3");
let omikuji_sound3 = new Audio("./sound/omikuji_sound3.mp3");
let omikuji_sound4 = new Audio("./sound/omikuji_sound4.mp3");
let omikuji_sound5 = new Audio("./sound/omikuji_sound5.mp3");
let omikuji_sound6 = new Audio("./sound/omikuji_sound6.mp3");

let resultSound = [
  omikuji_sound1,
  omikuji_sound2,
  omikuji_sound3,
  omikuji_sound4,
  omikuji_sound5,
  omikuji_sound6,
];
window.addEventListener(
  "DOMContentLoaded",
  function () {
    $("header").textillate({
      loop: false,
      minDisplayTime: 9000,
      initialDelay: 1000,
      autoStart: true,
      in: {
        effect: "fadeInLeftBig",
        delayScale: 1.5,
        delay: 50,
        sync: false,
        shuffle: true,
      },
    });
    $(function () {
      ScrollReveal().reveal("#btn1", { duration: 9000 });
    });

    //ページ本体が読み込まれたタイミングで実行するコード
    this.setTimeout(function () {
      let popMessage = "ようこそ！おみくじを引いてみて！";
      this.window.alert(popMessage);
    }, "3000");
  },
  false
);
const btn1 = document.getElementById("btn1");
const omikujiText = document.getElementById("omikujiText");
const omikujiTextImage = document.getElementById("omikujiTextImage");

btn1.addEventListener("click", function () {
  let resultTextImage = [
    "./img/omikuji_daikichi.png",
    "./img/omikuji_kichi.png",
    "./img/omikuji_chuukichi.png",
    "./img/omikuji_syoukichi.png",
    "./img/omikuji_suekichi.png",
    "./img/omikuji_kyou.png",
  ];
  let resultMaxSpeed = [20, 15, 10, 10, 5, 5];
  let resultMaxSize = [35, 30, 30, 20, 30, 30];
  let resultMinSize = [20, 15, 20, 10, 10, 15];
  let resultImage = [
    "img/star.png",
    "img/sakura_hanabira.png",
    "img/redLeaves4.png",
    "img/water1.png",
    "img/leaf.png",
    "img/snowflakes.png",
  ];
  // let n = Math.floor(Math.random() * resultTextImage.length);
  while (n === prev_n) {
    n = Math.floor(Math.random() * resultTextImage.length);
  }

  prev_n = n;

  omikujiTextImage.src = resultTextImage[n];
  omikujiTextImage.src = resultTextImage[n];
  omikujiTextImage.classList.add("omikujiPaper");

  omikujiTextImage.addEventListener(
    "animationend",
    function () {
      omikujiTextImage.classList.remove("omikujiPaper");
    },
    false
  );

  soundControl(resultSound[n]);

  $(document).snowfall("clear");

  $(document).snowfall({
    maxSpeed: resultMaxSpeed[n],
    minSpeed: 1,
    maxSize: resultMaxSize[n],
    minSize: resultMinSize[n],
    image: resultImage[n],
  });
});
// let n = Math.floor(Math.random() * 3);

//     switch (n) {
//       case 0:
//         omikujiText.textContent = "Very Happy!!!";
//         omikujiText.style.color = "red";
//         omikujiText.style.fontSize = "60px";
//         break;
//       case 1:
//         omikujiText.textContent = "Happy!!!";
//         omikujiText.style.color = "yellow";
//         omikujiText.style.fontSize = "45px";
//         break;
//       case 2:
//         omikujiText.textContent = "UnHappy!!!";
//         omikujiText.style.color = "black";
//         omikujiText.style.fontSize = "30";
//         break;
//     }
function soundControl(w_sound) {
  // nếu đang có âm thanh phát
  if (currentAudio) {
    currentAudio.pause(); // B
    currentAudio.currentTime = 0; // C
  }

  // phát âm thanh mới
  w_sound.play(); // D

  // lưu lại âm thanh đang phát
  currentAudio = w_sound;
}
