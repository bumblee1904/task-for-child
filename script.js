(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const introScreen = $("introScreen");
  const dashboardScreen = $("dashboardScreen");
  const puzzleScreen = $("puzzleScreen");
  const mainTaskList = $("mainTaskList");
  const progressText = $("progressText");
  const progressBar = $("progressBar");
  const bonusLocked = $("bonusLocked");
  const bonusUnlocked = $("bonusUnlocked");
  const optionalTaskList = $("optionalTaskList");
  const puzzleBoard = $("puzzleBoard");
  const puzzleStatus = $("puzzleStatus");
  const puzzleWin = $("puzzleWin");
  const toast = $("toast");
  const backgroundMusic = $("backgroundMusic");

  const STORAGE_KEY = "my-little-adventure-v1";

  const mainTasks = [
    {
      id: "task-1", emoji: "🎬", title: "Chuttamalle Reel",
      description: "Make a dance reel with the 3rd-floor team girls.",
      note: "Keep it fun and make sure everyone taking part is happy to be filmed."
    },
    {
      id: "task-2", emoji: "👗", title: "Tamil Traditional Day",
      description: "Wear complete Tamil traditional attire this Friday and perform a catwalk. No excuses!",
      note: "Choose attire that feels comfortable and enjoy the celebration."
    },
    {
      id: "task-3", emoji: "☎️", title: "Prank Call",
      description: "Make prank calls to 3 office colleagues, including one higher-authority person. Keep it harmless!",
      note: "Keep the joke gentle, brief and respectful. Avoid impersonation, sensitive topics or disrupting work; stop immediately if someone is uncomfortable."
    },
    {
      id: "task-4", emoji: "💃", title: "Jailer 2 – Varamaa Dance",
      description: "Recreate the dance with mandatory lighting effects and suitable props/tools in hand.",
      note: "Use safe props and lighting, and keep walkways clear."
    },
    {
      id: "task-5", emoji: "❤️", title: "Movie-Style Proposal",
      description: "Propose to any one colleague in the office with a dramatic, romantic movie-style dialogue! ❤️😂",
      note: "Make it a clearly playful performance with a willing participant. Keep it respectful and accept a no immediately."
    },
    {
      id: "task-6", emoji: "👑", title: "CEO Challenge",
      description: "Act like the company CEO for 2 minutes and confidently speak with the MD!",
      note: "Keep the role-play friendly and make sure it is an appropriate moment for the MD."
    }
  ];

  const optionalTasks = [
    { id: "bonus-1", emoji: "🌞", title: "Funny Good Morning", description: "Wish Good Morning to 5 colleagues in a funny or unique way." },
    { id: "bonus-2", emoji: "🎲", title: "Office Fun Game", description: "Organize a small fun game and play it with your office mates." },
    { id: "bonus-3", emoji: "🍫", title: "Chocolate for Arun Sir", description: "Give a chocolate to Arun Sir. 🍫" },
    { id: "bonus-4", emoji: "💖", title: "Genuine Compliments", description: "Give genuine compliments to 5 colleagues." }
  ];

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return {
        times: saved?.times && typeof saved.times === "object" ? saved.times : {},
        completed: saved?.completed && typeof saved.completed === "object" ? saved.completed : {},
        replacements: saved?.replacements && typeof saved.replacements === "object" ? saved.replacements : {},
        bonusUnlocked: saved?.bonusUnlocked === true
      };
    } catch (error) {
      console.warn("Saved progress could not be read; starting fresh.", error);
      return { times: {}, completed: {}, replacements: {}, bonusUnlocked: false };
    }
  }

  let state = loadState();
  let toastTimer = null;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showToast("Progress could not be saved in this browser.");
      console.error(error);
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function formatTime(value) {
    if (!value) return "Set a time";
    const [hourText, minute] = value.split(":");
    const hour24 = Number(hourText);
    const suffix = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 || 12;
    return `${hour12}:${minute} ${suffix}`;
  }

  function currentTask(baseTask) {
    return state.replacements[baseTask.id] || baseTask;
  }

  function renderTasks() {
    mainTaskList.replaceChildren();

    mainTasks.forEach((baseTask, index) => {
      const task = currentTask(baseTask);
      const completed = state.completed[baseTask.id] === true;
      const card = document.createElement("details");
      card.className = `task-card${completed ? " completed" : ""}`;
      card.dataset.taskId = baseTask.id;

      const summary = document.createElement("summary");
      summary.className = "task-summary";

      const number = document.createElement("span");
      number.className = "task-number";
      number.textContent = task.emoji || baseTask.emoji;

      const titleWrap = document.createElement("span");
      titleWrap.className = "task-title-wrap";
      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = `TASK ${index + 1} · ${task.title}`;
      titleWrap.append(title);
      if (state.replacements[baseTask.id]) {
        const subtitle = document.createElement("small");
        subtitle.className = "task-subtitle";
        subtitle.textContent = "BONUS TASK REPLACEMENT";
        titleWrap.append(subtitle);
      }

      const timePreview = document.createElement("span");
      timePreview.className = "task-time-preview";
      timePreview.textContent = `⏰ ${formatTime(state.times[baseTask.id])}`;
      const chevron = document.createElement("span");
      chevron.className = "task-chevron";
      chevron.textContent = "⌄";
      summary.append(number, titleWrap, timePreview, chevron);

      const detail = document.createElement("div");
      detail.className = "task-detail";
      const description = document.createElement("p");
      description.className = "task-description";
      description.textContent = task.description;
      detail.append(description);

      if (task.note) {
        const note = document.createElement("small");
        note.className = "task-note";
        note.textContent = task.note;
        detail.append(note);
      }

      const timeRow = document.createElement("div");
      timeRow.className = "task-time-row";
      const timeLabel = document.createElement("label");
      timeLabel.textContent = "Choose your task time";
      const timeInput = document.createElement("input");
      timeInput.className = "task-time-input";
      timeInput.type = "time";
      timeInput.value = state.times[baseTask.id] || "";
      timeInput.setAttribute("aria-label", `Time for task ${index + 1}`);
      timeInput.addEventListener("change", () => {
        state.times[baseTask.id] = timeInput.value;
        timePreview.textContent = `⏰ ${formatTime(timeInput.value)}`;
        saveState();
      });
      timeRow.append(timeLabel, timeInput);

      const completeLabel = document.createElement("label");
      completeLabel.className = "complete-row";
      const checkbox = document.createElement("input");
      checkbox.className = "task-checkbox";
      checkbox.type = "checkbox";
      checkbox.checked = completed;
      const completeText = document.createElement("span");
      completeText.textContent = "Mark this task as completed";
      checkbox.addEventListener("change", () => {
        state.completed[baseTask.id] = checkbox.checked;
        card.classList.toggle("completed", checkbox.checked);
        saveState();
        updateProgress();
      });
      completeLabel.append(checkbox, completeText);
      detail.append(timeRow, completeLabel);
      card.append(summary, detail);
      mainTaskList.append(card);
    });
    updateProgress();
  }

  function updateProgress() {
    const count = mainTasks.filter(task => state.completed[task.id] === true).length;
    progressText.textContent = `${count} / ${mainTasks.length} completed`;
    progressBar.style.width = `${(count / mainTasks.length) * 100}%`;
  }

  function renderOptionalTasks() {
    optionalTaskList.replaceChildren();
    optionalTasks.forEach(task => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "optional-task-button";
      const title = document.createElement("strong");
      title.textContent = `${task.emoji} ${task.title}`;
      const description = document.createElement("span");
      description.textContent = task.description;
      button.append(title, description);
      button.addEventListener("click", () => replaceMainTask(task));
      optionalTaskList.append(button);
    });
  }

  function updateBonusVisibility() {
    bonusLocked.hidden = state.bonusUnlocked;
    bonusUnlocked.hidden = !state.bonusUnlocked;
  }

  function replaceMainTask(optionalTask) {
    const targetId = $("replaceTarget").value;
    const targetIndex = mainTasks.findIndex(task => task.id === targetId);
    if (targetIndex < 0) return;

    state.replacements[targetId] = {
      title: optionalTask.title,
      description: optionalTask.description,
      emoji: optionalTask.emoji,
      note: "This optional challenge replaced one of your original tasks. Have fun!"
    };
    state.completed[targetId] = false;
    state.times[targetId] = "";
    saveState();
    renderTasks();
    showToast(`Task ${targetIndex + 1} has been replaced with ${optionalTask.title}!`);
    mainTaskList.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* User-provided soundtrack. Browsers allow playback after the Enter button click. */
  backgroundMusic.volume = 0.28;

  async function startMusic() {
    try {
      await backgroundMusic.play();
      $("musicLabel").textContent = "Music On";
      $("musicButton").setAttribute("aria-pressed", "true");
    } catch (error) {
      console.warn("Background music could not start:", error);
      $("musicLabel").textContent = "Tap for Music";
      $("musicButton").setAttribute("aria-pressed", "false");
      showToast("Tap the Music button once more to start the soundtrack.");
    }
  }

  function stopMusic() {
    backgroundMusic.pause();
    $("musicLabel").textContent = "Music Off";
    $("musicButton").setAttribute("aria-pressed", "false");
  }

  $("musicButton").addEventListener("click", () => {
    if (backgroundMusic.paused) startMusic();
    else stopMusic();
  });

  /* Enter main site. The user click also enables browser audio. */
  $("enterButton").addEventListener("click", async () => {
    introScreen.classList.add("intro-leaving");
    await startMusic();
    window.setTimeout(() => {
      introScreen.hidden = true;
      dashboardScreen.hidden = false;
      window.scrollTo(0, 0);
    }, 450);
  });

  /* SLIDING PUZZLE: shuffle only by legal moves so every puzzle is solvable. */
  const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let puzzle = [...SOLVED];
  let puzzleMoves = 0;

  function neighbours(index) {
    const row = Math.floor(index / 3);
    const col = index % 3;
    const result = [];
    if (row > 0) result.push(index - 3);
    if (row < 2) result.push(index + 3);
    if (col > 0) result.push(index - 1);
    if (col < 2) result.push(index + 1);
    return result;
  }

  function isSolved() {
    return puzzle.every((value, index) => value === SOLVED[index]);
  }

  function renderPuzzle() {
    puzzleBoard.replaceChildren();
    puzzle.forEach((value, index) => {
      if (value === 0) {
        const empty = document.createElement("div");
        empty.className = "puzzle-empty";
        empty.setAttribute("aria-label", "Empty space");
        puzzleBoard.append(empty);
        return;
      }
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "puzzle-tile";
      tile.setAttribute("aria-label", `Move puzzle piece ${value}`);
      const sourceRow = Math.floor((value - 1) / 3);
      const sourceCol = (value - 1) % 3;
      tile.style.backgroundPosition = `${sourceCol * 50}% ${sourceRow * 50}%`;
      tile.addEventListener("click", () => moveTile(index));
      puzzleBoard.append(tile);
    });
  }

  function shufflePuzzle() {
    puzzle = [...SOLVED];
    let emptyIndex = 8;
    let previousIndex = -1;
    for (let move = 0; move < 85; move += 1) {
      const choices = neighbours(emptyIndex).filter(index => index !== previousIndex);
      const nextIndex = choices[Math.floor(Math.random() * choices.length)];
      [puzzle[emptyIndex], puzzle[nextIndex]] = [puzzle[nextIndex], puzzle[emptyIndex]];
      previousIndex = emptyIndex;
      emptyIndex = nextIndex;
    }
    if (isSolved()) shufflePuzzle();
    puzzleMoves = 0;
    puzzleWin.hidden = true;
    puzzleStatus.textContent = "Tap a tile beside the empty space to move it.";
    renderPuzzle();
  }

  function moveTile(index) {
    const emptyIndex = puzzle.indexOf(0);
    if (!neighbours(emptyIndex).includes(index)) return;
    [puzzle[emptyIndex], puzzle[index]] = [puzzle[index], puzzle[emptyIndex]];
    puzzleMoves += 1;
    renderPuzzle();
    if (isSolved()) {
      puzzleStatus.textContent = `Puzzle completed in ${puzzleMoves} moves. Well done!`;
      puzzleWin.hidden = false;
      state.bonusUnlocked = true;
      saveState();
    } else {
      puzzleStatus.textContent = `${puzzleMoves} moves. Keep going, little champion!`;
    }
  }

  $("playPuzzleButton").addEventListener("click", () => {
    dashboardScreen.hidden = true;
    puzzleScreen.hidden = false;
    shufflePuzzle();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("shufflePuzzle").addEventListener("click", shufflePuzzle);
  $("backToTasks").addEventListener("click", () => {
    puzzleScreen.hidden = true;
    dashboardScreen.hidden = false;
  });

  $("unlockBonusButton").addEventListener("click", () => {
    state.bonusUnlocked = true;
    saveState();
    updateBonusVisibility();
    puzzleScreen.hidden = true;
    dashboardScreen.hidden = false;
    renderOptionalTasks();
    showToast("Your four bonus tasks are unlocked! 🎁");
    bonusUnlocked.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  /* INITIAL PAGE SETUP */
  renderTasks();
  renderOptionalTasks();
  updateBonusVisibility();
})();
