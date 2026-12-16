
document.addEventListener("DOMContentLoaded", function () {

  // =====================================
  // WORDS DATA
  // =====================================

  const words = [
    { word: "FISH", image: "images/IMG_4057.png" },
    { word: "INK", image: "images/IMG_4059.png" },
    { word: "COW", image: "images/IMG_4056.png" },
    { word: "HAT", image: "images/IMG_4055.png" },
    { word: "GOAT", image: "images/IMG_4051.png" },
    { word: "APPLE", image: "images/IMG_4058.png" },
    { word: "JET", image: "images/IMG_4053.png" },
    { word: "BEAR", image: "images/IMG_4052.png" },
    { word: "DUCK", image: "images/IMG_4060.png" },
    { word: "EGG", image: "images/IMG_4054.png" }
  ];

  let currentWord = 0;
  let currentQuestion = 0;
  let score = 0;
  let answered = false;

  // =====================================
  // SCREEN NAVIGATION
  // =====================================

  const screens = [
    "welcomeScreen",
    "pageMenuScreen",
    "lessonScreen",
    "completionScreen",
    "quizScreen",
    "resultScreen",
    "activitiesScreen",
    "phonicsScreen",
    "countScreen",
    "matchScreen",
    "missingScreen"
  ];

  function showScreen(id) {
    screens.forEach(function (screenId) {
      const screen = document.getElementById(screenId);
      if (screen) screen.hidden = screenId !== id;
    });

    window.scrollTo(0, 0);
  }

  // =====================================
  // SPEECH
  // =====================================

  function speakWord(word) {
    if (!("speechSynthesis" in window)) return;

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = "en-US";
    speech.rate = 0.8;
    speech.pitch = 1;

    speechSynthesis.speak(speech);
  }

  // =====================================
  // QUICK CONFETTI
  // =====================================

  function celebrate() {
    const colors = [
      "#55a968", "#f4c542", "#526ca5",
      "#f28b82", "#b58bd9", "#ff9f43"
    ];

    for (let i = 0; i < 16; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = (10 + Math.random() * 80) + "vw";
      piece.style.backgroundColor =
        colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = (Math.random() * 0.12) + "s";

      document.body.appendChild(piece);

      setTimeout(function () {
        piece.remove();
      }, 850);
    }
  }

  // =====================================
  // FIRST PART: LESSON
  // =====================================

  const startButton = document.getElementById("startButton");
  const wordPicture = document.getElementById("wordPicture");
  const wordName = document.getElementById("wordName");
  const wordCounter = document.getElementById("wordCounter");
  const listenButton = document.getElementById("listenButton");
  const previousButton = document.getElementById("previousButton");
  const nextButton = document.getElementById("nextButton");
  const lessonProgress = document.getElementById("lessonProgress");

  function showWord() {
    const item = words[currentWord];

    wordPicture.src = item.image;
    wordPicture.alt = item.word;
    wordName.textContent = item.word;
    wordCounter.textContent = (currentWord + 1) + " / " + words.length;

    lessonProgress.style.width =
      ((currentWord + 1) / words.length * 100) + "%";

    previousButton.disabled = currentWord === 0;
    nextButton.textContent =
      currentWord === words.length - 1 ? "Finish ✓" : "Next →";
  }

  startButton.addEventListener("click", function () {
    currentWord = 0;
    showScreen("lessonScreen");
    showWord();
  });

  listenButton.addEventListener("click", function () {
    speakWord(words[currentWord].word);
  });

  nextButton.addEventListener("click", function () {
    if (currentWord < words.length - 1) {
      currentWord++;
      showWord();
    } else {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      showScreen("completionScreen");
    }
  });

  previousButton.addEventListener("click", function () {
    if (currentWord > 0) {
      currentWord--;
      showWord();
    }
  });

  document.getElementById("restartButton")
    .addEventListener("click", function () {
      currentWord = 0;
      showScreen("lessonScreen");
      showWord();
    });

  // =====================================
  // FIRST PART: QUIZ
  // =====================================

  const quizPicture = document.getElementById("quizPicture");
  const quizCounter = document.getElementById("quizCounter");
  const quizScore = document.getElementById("quizScore");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNextButton = document.getElementById("quizNextButton");

  function showQuestion() {
    answered = false;
    const item = words[currentQuestion];

    quizPicture.src = item.image;
    quizPicture.alt = item.word;
    quizCounter.textContent = (currentQuestion + 1) + " / " + words.length;
    quizScore.textContent = score;
    quizFeedback.textContent = "";
    quizNextButton.hidden = true;
    quizOptions.innerHTML = "";

    const wrongAnswers = words
      .filter(w => w.word !== item.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);

    const choices = [item, ...wrongAnswers]
      .sort(() => Math.random() - 0.5);

    choices.forEach(function (choice) {
      const button = document.createElement("button");
      button.className = "quiz-option";
      button.textContent = choice.word;

      button.addEventListener("click", function () {
        checkAnswer(button, choice.word, item.word);
      });

      quizOptions.appendChild(button);
    });
  }

  function checkAnswer(button, selected, correct) {
    if (answered) return;
    answered = true;

    quizOptions.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.disabled = true;
      if (btn.textContent === correct) btn.classList.add("correct");
    });

    if (selected === correct) {
      score++;
      button.classList.add("correct");
      quizFeedback.textContent = "Excellent! 🎉 Correct answer!";
      celebrate();
    } else {
      button.classList.add("wrong");
      quizFeedback.textContent =
        "Not quite! The correct answer is " + correct + " ⭐";
    }

    quizScore.textContent = score;
    quizNextButton.textContent =
      currentQuestion === words.length - 1
        ? "SEE YOUR RESULT 🏆"
        : "NEXT QUESTION →";

    quizNextButton.hidden = false;
  }

  document.getElementById("startQuizButton")
    .addEventListener("click", function () {
      currentQuestion = 0;
      score = 0;
      showScreen("quizScreen");
      showQuestion();
    });

  quizNextButton.addEventListener("click", function () {
    if (currentQuestion < words.length - 1) {
      currentQuestion++;
      showQuestion();
    } else {
      showResult();
    }
  });

  function showResult() {
    showScreen("resultScreen");

    document.getElementById("finalScore").textContent =
      score + " / " + words.length;

    let message = "";

    if (score === 10) {
      message = "Perfect! You are a superstar! 🌟";
    } else if (score >= 7) {
      message = "Great job! Keep learning! 👏";
    } else if (score >= 5) {
      message = "Good effort! Try again! 💚";
    } else {
      message = "Keep practicing! You can do it! 💪";
    }

    document.getElementById("resultMessage").textContent = message;
  }

  document.getElementById("retryQuizButton")
    .addEventListener("click", function () {
      currentQuestion = 0;
      score = 0;
      showScreen("quizScreen");
      showQuestion();
    });

  document.getElementById("homeButton")
    .addEventListener("click", function () {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      showScreen("welcomeScreen");
    });

  // =====================================
  // DIRECT PAGE MENU NAVIGATION
  // =====================================

  function openPageMenu() {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }

    showScreen("pageMenuScreen");
  }

  // Open page menu from all screens

  [
    "welcomePagesButton",
    "lessonPagesButton",
    "completionPagesButton",
    "quizPagesButton",
    "resultPagesButton",
    "activitiesPagesButton",
    "phonicsPagesButton",
    "countPagesButton",
    "matchPagesButton",
    "missingPagesButton"
  ].forEach(function (buttonId) {
    const button = document.getElementById(buttonId);

    if (button) {
      button.addEventListener("click", openPageMenu);
    }
  });

  // Back to welcome screen from page menu

  document.getElementById("pageMenuHomeButton")
    .addEventListener("click", function () {
      showScreen("welcomeScreen");
    });

  // Open original lesson directly

  document.getElementById("menuLessonButton")
    .addEventListener("click", function () {
      currentWord = 0;
      showScreen("lessonScreen");
      showWord();
    });

  // Open any activity directly from page menu

  const directPageNavigation = [
    ["menuPhonicsButton", "phonicsScreen"],
    ["menuCountButton", "countScreen"],
    ["menuMatchButton", "matchScreen"],
    ["menuMissingButton", "missingScreen"]
  ];

  directPageNavigation.forEach(function (item) {
    document.getElementById(item[0])
      .addEventListener("click", function () {
        showScreen(item[1]);
      });
  });

  // =====================================
  // BOOK ACTIVITIES NAVIGATION
  // =====================================

  document.getElementById("continueActivitiesButton")
    .addEventListener("click", function () {
      showScreen("activitiesScreen");
    });

  document.getElementById("activitiesBackButton")
    .addEventListener("click", function () {
      showScreen("welcomeScreen");
    });

  const activityNavigation = [
    ["openPhonicsButton", "phonicsScreen"],
    ["openCountButton", "countScreen"],
    ["openMatchButton", "matchScreen"],
    ["openMissingButton", "missingScreen"]
  ];

  activityNavigation.forEach(function (item) {
    document.getElementById(item[0]).addEventListener("click", function () {
      showScreen(item[1]);
    });
  });

  [
    ["phonicsBackButton", "activitiesScreen"],
    ["countBackButton", "activitiesScreen"],
    ["matchBackButton", "activitiesScreen"],
    ["missingBackButton", "activitiesScreen"]
  ].forEach(function (item) {
    document.getElementById(item[0]).addEventListener("click", function () {
      showScreen(item[1]);
    });
  });

  // =====================================
  // PAGE 42: PHONICS
  // =====================================

  const phonicsQuestions = document.getElementById("phonicsQuestions");
  const phonicsFeedback = document.getElementById("phonicsFeedback");
  let phonicsAnswers = {};

  function buildPhonics() {
    phonicsQuestions.innerHTML = "";
    phonicsAnswers = {};

    words.forEach(function (item, index) {
      const correctLetter = item.word[0];
      const card = document.createElement("div");
      card.className = "phonics-item";

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.word;

      const wordText = document.createElement("p");
      wordText.textContent = (index + 1) + ". ____ " + item.word.slice(1);

      const listen = document.createElement("button");
      listen.textContent = "🔊";
      listen.setAttribute("aria-label", "Listen to " + item.word);
      listen.addEventListener("click", function () {
        speakWord(item.word);
      });

      const letters = [correctLetter];

      while (letters.length < 3) {
        const randomLetter =
          "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];

        if (!letters.includes(randomLetter)) letters.push(randomLetter);
      }

      letters.sort(() => Math.random() - 0.5);

      const choices = document.createElement("div");

      letters.forEach(function (letter) {
        const btn = document.createElement("button");
        btn.textContent = letter;

        btn.addEventListener("click", function () {
          if (card.dataset.checked === "true") return;

          card.querySelectorAll(".phonics-item button").forEach(function (b) {
            if (b.textContent.length === 1) b.classList.remove("selected");
          });

          btn.classList.add("selected");
          phonicsAnswers[index] = letter;
        });

        choices.appendChild(btn);
      });

      card.appendChild(image);
      card.appendChild(wordText);
      card.appendChild(listen);
      card.appendChild(choices);
      phonicsQuestions.appendChild(card);
    });

    phonicsFeedback.textContent = "";
  }

  document.getElementById("checkPhonicsButton")
    .addEventListener("click", function () {
      let correct = 0;

      document.querySelectorAll(".phonics-item").forEach(function (card, index) {
        card.dataset.checked = "true";

        const answer = phonicsAnswers[index];
        const target = words[index].word[0];

        card.querySelectorAll("div button").forEach(function (btn) {
          btn.disabled = true;

          if (btn.textContent === target) {
            btn.classList.add("correct");
          } else if (btn.textContent === answer) {
            btn.classList.add("wrong");
          }
        });

        if (answer === target) correct++;
      });

      phonicsFeedback.textContent =
        "You got " + correct + " out of 10 correct! ⭐";
    });

  document.getElementById("phonicsRetryButton").addEventListener("click", buildPhonics);
  buildPhonics();

  // =====================================
  // PAGE 43: FIND AND COUNT
  // =====================================

  const letterBoard = document.getElementById("letterBoard");
  const letterCountGrid = document.getElementById("letterCountGrid");

  const boardLetters = [
    ["A", 3, 8, 76, -8],
    ["B", 17, 5, 91, 5],
    ["C", 34, 11, 84, -4],
    ["D", 53, 7, 78, 3],
    ["B", 76, 8, 75, -3],
    ["g", 12, 27, 65, 8],
    ["H", 35, 26, 72, -2],
    ["G", 64, 25, 86, 12],
    ["C", 88, 30, 66, -5],
    ["E", 2, 44, 73, 2],
    ["D", 24, 43, 80, -4],
    ["G", 48, 42, 67, 2],
    ["I", 63, 43, 89, 0],
    ["F", 88, 43, 72, 3],
    ["J", 4, 63, 78, 10],
    ["E", 29, 62, 70, -5],
    ["C", 51, 62, 98, 4],
    ["H", 72, 65, 76, 0],
    ["A", 14, 82, 89, -12],
    ["I", 40, 82, 104, 0],
    ["B", 60, 84, 88, -3],
    ["F", 84, 83, 80, 5],
    ["a", 9, 15, 31, 15],
    ["e", 25, 34, 29, -12],
    ["b", 75, 37, 31, 10],
    ["d", 18, 53, 32, 8],
    ["h", 84, 57, 34, -8],
    ["c", 35, 72, 35, 5],
    ["g", 92, 72, 30, 0],
    ["f", 5, 91, 30, -10],
    ["j", 25, 91, 33, 12],
    ["i", 53, 91, 31, -4],
    ["A", 44, 17, 48, 5],
    ["B", 92, 18, 48, -5],
    ["D", 37, 53, 52, 6],
    ["E", 67, 77, 49, -5],
    ["F", 94, 91, 47, 0],
    ["J", 77, 92, 53, 4],
    ["H", 52, 30, 42, -8],
    ["G", 4, 75, 45, 5]
  ];

  const letterColors = [
    "#e6ad19", "#e78a2e", "#16a9c4", "#d92f42",
    "#5366a8", "#55aa72", "#d85b9b", "#8b82b5",
    "#26a99d", "#efbd27", "#555555"
  ];

  const letterCounts = {};

  function buildCountActivity() {
    letterBoard.innerHTML = "";
    letterCountGrid.innerHTML = "";

    letterBoard.style.display = "block";
    letterBoard.style.position = "relative";
    letterBoard.style.width = "100%";
    letterBoard.style.height = "480px";
    letterBoard.style.minHeight = "400px";
    letterBoard.style.overflow = "hidden";
    letterBoard.style.boxSizing = "border-box";
    letterBoard.style.background = "#fffdf8";
    letterBoard.style.border = "3px dotted #d4df43";
    letterBoard.style.borderRadius = "24px";
    letterBoard.style.padding = "0";

    "ABCDEFGHIJ".split("").forEach(function (letter) {
      letterCounts[letter] = 0;
    });

    boardLetters.forEach(function (entry, index) {
      const letter = entry[0];
      const x = entry[1];
      const y = entry[2];
      const size = entry[3];
      const rotation = entry[4];

      letterCounts[letter.toUpperCase()]++;

      const tile = document.createElement("button");
      tile.type = "button";
      tile.textContent = letter;
      tile.className = "letter-tile";

      tile.style.position = "absolute";
      tile.style.left = x + "%";
      tile.style.top = y + "%";
      tile.style.transform =
        "translate(-50%, -50%) rotate(" + rotation + "deg)";
      tile.style.fontSize = size + "px";
      tile.style.fontFamily = "Georgia, 'Times New Roman', serif";
      tile.style.fontWeight = index % 3 === 0 ? "bold" : "normal";
      tile.style.color = letterColors[index % letterColors.length];
      tile.style.background = "transparent";
      tile.style.border = "none";
      tile.style.padding = "0";
      tile.style.margin = "0";
      tile.style.lineHeight = "1";
      tile.style.minWidth = "0";
      tile.style.width = "auto";
      tile.style.height = "auto";
      tile.style.cursor = "pointer";
      tile.style.textShadow = "0 1px 1px rgba(0,0,0,0.08)";
      tile.style.zIndex = "1";

      tile.addEventListener("click", function () {
        tile.classList.toggle("selected");
        tile.style.background = tile.classList.contains("selected")
          ? "#fff1a8"
          : "transparent";
        tile.style.borderRadius = "8px";
        speakWord(letter.toUpperCase());
      });

      letterBoard.appendChild(tile);
    });

    "ABCDEFGHIJ".split("").forEach(function (letter) {
      const item = document.createElement("label");
      item.className = "letter-count-item";
      item.textContent = letter + " = ";

      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.max = "60";
      input.id = "count-" + letter;
      input.placeholder = "?";
      input.setAttribute("aria-label", "Count letter " + letter);

      if (letter === "A") input.value = "4";

      item.appendChild(input);
      letterCountGrid.appendChild(item);
    });

    document.getElementById("countFeedback").textContent = "";
  }

  document.getElementById("checkCountButton")
    .addEventListener("click", function () {
      let correct = 0;

      "ABCDEFGHIJ".split("").forEach(function (letter) {
        const input = document.getElementById("count-" + letter);

        if (Number(input.value) === letterCounts[letter]) {
          correct++;
          input.style.borderColor = "#55a968";
          input.style.backgroundColor = "#e9f7e8";
        } else {
          input.style.borderColor = "#df6b62";
          input.style.backgroundColor = "#fff0ee";
        }
      });

      const feedback = document.getElementById("countFeedback");

      if (correct === 10) {
        feedback.textContent = "Amazing! All 10 answers are correct! 🌟";
        celebrate();
      } else {
        feedback.textContent =
          correct + " / 10 correct! Check the red answers and try again.";
      }
    });

  buildCountActivity();

  // =====================================
  // LETTER SOUNDS A-J
  // =====================================

  document.querySelectorAll("#letterSounds button").forEach(function (button) {
    button.addEventListener("click", function () {
      const letter = button.dataset.letter;
      speakWord(letter);
    });
  });

  // =====================================
  // DRAWING CANVAS
  // =====================================

  function setupCanvas(canvasId, clearButtonId, guideText) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    let drawing = false;

    function drawGuide() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#d9e5d4";
      ctx.font = "bold 65px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(guideText, canvas.width / 2, canvas.height / 2);
    }

    function getPosition(event) {
      const rect = canvas.getBoundingClientRect();

      return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
      };
    }

    canvas.addEventListener("pointerdown", function (event) {
      drawing = true;
      canvas.setPointerCapture(event.pointerId);
      const point = getPosition(event);
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
    });

    canvas.addEventListener("pointermove", function (event) {
      if (!drawing) return;

      const point = getPosition(event);
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#526ca5";
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    });

    function stopDrawing() {
      drawing = false;
      ctx.beginPath();
    }

    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);

    document.getElementById(clearButtonId).addEventListener("click", drawGuide);
    drawGuide();
  }

  setupCanvas("lettersCanvas", "clearLettersCanvas", "A B C D E F G H I J");
  setupCanvas("letterOCanvas", "clearOCanvas", "O   o");
  setupCanvas("letterPCanvas", "clearPCanvas", "P   p");

  // =====================================
  // PAGE 101: INTERACTIVE MATCHING
  // =====================================

  const matchingQuestions =
    document.getElementById("matchingQuestions");

  let selectedPicture = null;
  let selectedWord = null;
  let matchedPairs = new Set();

  function buildMatching() {
    matchingQuestions.innerHTML = "";

    selectedPicture = null;
    selectedWord = null;
    matchedPairs = new Set();

    matchingQuestions.style.display = "grid";
    matchingQuestions.style.gridTemplateColumns =
      "repeat(2, minmax(0, 1fr))";
    matchingQuestions.style.gap = "14px";
    matchingQuestions.style.alignItems = "start";

    const pictureColumn = document.createElement("div");
    const wordColumn = document.createElement("div");

    pictureColumn.style.display = "grid";
    wordColumn.style.display = "grid";
    pictureColumn.style.gap = "12px";
    wordColumn.style.gap = "12px";

    const pictureTitle = document.createElement("h3");
    pictureTitle.textContent = "PICTURES";
    pictureTitle.style.textAlign = "center";
    pictureTitle.style.color = "#526ca5";

    const wordTitle = document.createElement("h3");
    wordTitle.textContent = "WORDS";
    wordTitle.style.textAlign = "center";
    wordTitle.style.color = "#526ca5";

    pictureColumn.appendChild(pictureTitle);
    wordColumn.appendChild(wordTitle);

    const shuffledPictures = [...words]
      .sort(() => Math.random() - 0.5);

    const shuffledWords = [...words]
      .sort(() => Math.random() - 0.5);

    shuffledPictures.forEach(function (item) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "matching-picture";
      button.dataset.answer = item.word;

      button.style.width = "100%";
      button.style.minHeight = "105px";
      button.style.padding = "8px";
      button.style.border = "2px solid #dce5ee";
      button.style.borderRadius = "14px";
      button.style.background = "#ffffff";
      button.style.cursor = "pointer";
      button.style.transition = "background 0.2s, border-color 0.2s";

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = "Picture";
      image.style.width = "100%";
      image.style.height = "85px";
      image.style.objectFit = "contain";
      image.style.pointerEvents = "none";

      button.appendChild(image);

      button.addEventListener("click", function () {
        if (matchedPairs.has(item.word)) return;

        selectedPicture = {
          word: item.word,
          element: button
        };

        clearMatchingSelection();

        button.style.borderColor = "#526ca5";
        button.style.background = "#edf2ff";

        checkMatchingPair();
      });

      pictureColumn.appendChild(button);
    });

    shuffledWords.forEach(function (item) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "matching-word";
      button.textContent = item.word;
      button.dataset.answer = item.word;

      button.style.width = "100%";
      button.style.minHeight = "105px";
      button.style.padding = "10px 4px";
      button.style.border = "2px solid #dce5ee";
      button.style.borderRadius = "14px";
      button.style.background = "#ffffff";
      button.style.color = "#35467d";
      button.style.fontSize = "clamp(16px, 4vw, 24px)";
      button.style.fontWeight = "bold";
      button.style.cursor = "pointer";
      button.style.transition = "background 0.2s, border-color 0.2s";

      button.addEventListener("click", function () {
        if (matchedPairs.has(item.word)) return;

        selectedWord = {
          word: item.word,
          element: button
        };

        clearMatchingSelection();

        button.style.borderColor = "#526ca5";
        button.style.background = "#edf2ff";

        checkMatchingPair();
      });

      wordColumn.appendChild(button);
    });

    matchingQuestions.appendChild(pictureColumn);
    matchingQuestions.appendChild(wordColumn);

    document.getElementById("matchFeedback").textContent =
      "Choose a picture and its matching word!";

    document.getElementById("checkMatchButton").hidden = true;
  }

  function clearMatchingSelection() {
    matchingQuestions.querySelectorAll(
      ".matching-picture, .matching-word"
    ).forEach(function (button) {
      if (!button.classList.contains("matched")) {
        button.style.borderColor = "#dce5ee";
        button.style.background = "#ffffff";
      }
    });
  }

  function checkMatchingPair() {
    if (!selectedPicture || !selectedWord) return;

    const picture = selectedPicture;
    const word = selectedWord;

    if (picture.word === word.word) {
      matchedPairs.add(picture.word);

      [picture.element, word.element].forEach(function (element) {
        element.classList.add("matched");
        element.style.background = "#dff4df";
        element.style.borderColor = "#55a968";
        element.style.color = "#28783d";
        element.disabled = true;
      });

      speakWord(picture.word);

      const total = matchedPairs.size;
      const feedback = document.getElementById("matchFeedback");

      if (total === 10) {
        feedback.textContent =
          "Amazing! You matched all 10 pictures! 🌟";
        celebrate();
      } else {
        feedback.textContent =
          "Correct! " + total + " / 10 matched. ⭐";
      }

      selectedPicture = null;
      selectedWord = null;

    } else {
      picture.element.style.background = "#ffe5e3";
      picture.element.style.borderColor = "#df6b62";

      word.element.style.background = "#ffe5e3";
      word.element.style.borderColor = "#df6b62";

      document.getElementById("matchFeedback").textContent =
        "Not a match. Try again! 💪";

      selectedPicture = null;
      selectedWord = null;

      setTimeout(function () {
        if (!picture.element.classList.contains("matched")) {
          picture.element.style.background = "#ffffff";
          picture.element.style.borderColor = "#dce5ee";
        }

        if (!word.element.classList.contains("matched")) {
          word.element.style.background = "#ffffff";
          word.element.style.borderColor = "#dce5ee";
        }
      }, 700);
    }
  }

  document.getElementById("matchBackButton")
    .addEventListener("click", function () {
      buildMatching();
      showScreen("activitiesScreen");
    });

  buildMatching();

  // =====================================
  // PAGE 102: MISSING FIRST LETTER
  // =====================================

  const missingQuestions = document.getElementById("missingQuestions");
  let missingAnswers = {};

  function buildMissing() {
    missingQuestions.innerHTML = "";
    missingAnswers = {};

    words.forEach(function (item, index) {
      const card = document.createElement("div");
      card.className = "missing-item";

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.word;

      const wordText = document.createElement("p");
      wordText.textContent = (index + 1) + ". ____ " + item.word.slice(1);

      const listen = document.createElement("button");
      listen.textContent = "🔊 LISTEN";
      listen.addEventListener("click", function () {
        speakWord(item.word);
      });

      const choices = document.createElement("div");
      const correctLetter = item.word[0];
      const letters = [correctLetter];

      while (letters.length < 3) {
        const randomLetter =
          "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random() * 26)];

        if (!letters.includes(randomLetter)) letters.push(randomLetter);
      }

      letters.sort(() => Math.random() - 0.5);

      letters.forEach(function (letter) {
        const button = document.createElement("button");
        button.textContent = letter;

        button.addEventListener("click", function () {
          if (card.dataset.checked === "true") return;

          card.querySelectorAll(".missing-item button").forEach(function (b) {
            if (b.textContent.length === 1) b.classList.remove("selected");
          });

          button.classList.add("selected");
          missingAnswers[index] = letter;
        });

        choices.appendChild(button);
      });

      card.appendChild(image);
      card.appendChild(wordText);
      card.appendChild(listen);
      card.appendChild(choices);
      missingQuestions.appendChild(card);
    });

    document.getElementById("missingFeedback").textContent = "";
  }

  document.getElementById("checkMissingButton")
    .addEventListener("click", function () {
      let correct = 0;

      document.querySelectorAll(".missing-item").forEach(function (card, index) {
        card.dataset.checked = "true";

        const target = words[index].word[0];
        const answer = missingAnswers[index];

        card.querySelectorAll("div button").forEach(function (button) {
          button.disabled = true;

          if (button.textContent === target) {
            button.classList.add("correct");
          } else if (button.textContent === answer) {
            button.classList.add("wrong");
          }
        });

        if (answer === target) correct++;
      });

      document.getElementById("missingFeedback").textContent =
        correct + " / 10 correct! ⭐";
    });

  buildMissing();

});
