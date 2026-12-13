const solutions = [
    "apple", "beach", "brick", "bring", "build", "chair", "chase", "chess",
    "chief", "child", "clock", "cloud", "coach", "color", "dance", "dream",
    "eagle", "earth", "flame", "frame", "fresh", "fruit", "giant", "glass",
    "grace", "grape", "green", "heart", "horse", "house", "laugh", "light",
    "magic", "match", "metal", "money", "music", "night", "ocean", "paint",
    "paper", "peace", "place", "plant", "queen", "quick", "radio", "raise",
    "river", "round", "score", "shade", "shape", "share", "shine", "shore",
    "skill", "smile", "smoke", "snake", "sound", "space", "speak", "sport",
    "stack", "stage", "start", "state", "steam", "steel", "stone", "storm",
    "story", "sugar", "table", "teach", "theme", "there", "thing", "think",
    "throw", "tiger", "touch", "train", "trail", "treat", "trust", "truth",
    "uncle", "union", "water", "wheel", "white", "world", "worth", "youth",
    "crane", "slate", "stare", "trace", "adieu", "audio", "later"
];

const extraGuesses = `
abide about above abuse actor acute admit adopt adult after again agent agree ahead alarm album alert alien alike alive allow alone along alter among anger angle angry apart apple apply arena argue arise armor arose array aside asset audio avoid award aware awful
badge badly baker bases basic basil basin basis beach began begin begun being below bench berry birth black blade blame blank blast blaze bleak blend bless blind block blood bloom blown board bonus booth boost bound box? brain brand brass brave bread break breed brief bring broad broke brown brush buddy budget buyer cabin cable carry catch cause cease chain chair charm chart chase cheap check cheek cheer chest chief child choir civil claim class clean clear clerk click climb clock close coach coast color comic coast coral count court cover craft crane crash crazy cream crime crisp cross crowd crown curve cycle daily dance dated dealt death debug debut delay depth devil diary diner dirty doubt dozen draft drama dream dress dried drink drive drove dying eager eagle early earth eight elect elite empty enemy enjoy enter entry equal error essay ethos event every exact exist extra faith false fancy fault favor feast fence fetch fiber field fifth fifty fight final fixed flame flash fleet flesh float floor flour focus force forth forty forum found frame frank fraud fresh front frost fruit funny giant given glass globe glory glove grade grain grand grant grape grass grave great green grief gross group grown guard guess guest guide guilt habit happy hard? harsh heart heavy hello hence hobby honey honor horse hotel house human humor ideal image imply index inner input ivory jelly joint judge juice knife known label labor large laser later laugh layer learn lease least leave legal level light limit links liven local logic loose lucky lunch magic major maker march match maybe mayor medal media mercy metal meter might minor model money month moral motor mount mouse mouth movie music newly night noble noise north noted novel nurse occur ocean offer often order other ought owner paint panel paper party patch peace pearl phase phone photo piano piece pilot pitch place plain plane plant plate point power press price pride prime print prize proof proud prove queen quick quiet quite radio raise range rapid ratio reach ready realm rebel refer right river rival rough round route royal ruler sadly salad scale scare scene scope score sense serve seven shade shake shall shape share sharp sheet shelf shell shift shine shirt shock shoes shoot short shown sight since skill sleep slice slide small smart smile smoke snake solid solve sorry south space spare speak speed spend sport stage stand state steam steel steep steps still stock stone store storm story strip sugar super sweet table taken taste teach teeth terms theme there thick thing think third those three throw tiger tight timer title today topic total touch tough tower track trade trail train treat trend trial trick trust truth under unity until upper urban usage usual value video visit vital voice waist watch water wheel where while white whole whose women world worry worse worth write wrong youth zebra
`.trim().split(/\s+/);

const validWords = new Set([
    ...solutions,
    ...extraGuesses.filter((word) => /^[a-z]{5}$/.test(word))
]);
const rows = 6;
const columns = 5;
const board = document.querySelector("#board");
const keyboard = document.querySelector("#keyboard");
const message = document.querySelector("#game-message");
const puzzleNumber = document.querySelector("#puzzle-number");
const newGameButton = document.querySelector("#new-game");

let answer = "";
let currentRow = 0;
let currentGuess = "";
let gameOver = false;
let puzzle = 1;
let previousAnswer = "";

function createBoard() {
    const fragment = document.createDocumentFragment();

    for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
        const row = document.createElement("div");
        row.className = "board-row";
        row.setAttribute("role", "row");

        for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.setAttribute("role", "gridcell");
            tile.setAttribute("aria-label", `Row ${rowIndex + 1}, letter ${columnIndex + 1}, empty`);
            row.append(tile);
        }

        fragment.append(row);
    }

    board.replaceChildren(fragment);
}

function chooseAnswer() {
    let nextAnswer = solutions[Math.floor(Math.random() * solutions.length)];

    if (solutions.length > 1 && nextAnswer === previousAnswer) {
        nextAnswer = solutions[(solutions.indexOf(nextAnswer) + 1) % solutions.length];
    }

    previousAnswer = nextAnswer;
    return nextAnswer;
}

function setMessage(text, kind = "") {
    message.textContent = text;

    if (kind) {
        message.dataset.kind = kind;
    } else {
        delete message.dataset.kind;
    }
}

function updateCurrentRow() {
    const tiles = board.children[currentRow].children;

    for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
        const tile = tiles[columnIndex];
        const letter = currentGuess[columnIndex] ?? "";
        tile.textContent = letter;
        tile.classList.toggle("filled", Boolean(letter));
        tile.setAttribute(
            "aria-label",
            `Row ${currentRow + 1}, letter ${columnIndex + 1}, ${letter || "empty"}`
        );
    }
}

function scoreGuess(guess, solution) {
    const result = Array(columns).fill("absent");
    const remaining = {};

    for (let index = 0; index < columns; index += 1) {
        if (guess[index] === solution[index]) {
            result[index] = "correct";
        } else {
            remaining[solution[index]] = (remaining[solution[index]] ?? 0) + 1;
        }
    }

    for (let index = 0; index < columns; index += 1) {
        if (result[index] === "correct") {
            continue;
        }

        const letter = guess[index];

        if (remaining[letter] > 0) {
            result[index] = "present";
            remaining[letter] -= 1;
        }
    }

    return result;
}

function updateKeyboard(guess, result) {
    const priority = { absent: 1, present: 2, correct: 3 };

    for (let index = 0; index < columns; index += 1) {
        const key = [...keyboard.querySelectorAll(".key")].find(
            (button) => button.dataset.key === guess[index].toUpperCase()
        );

        if (!key) {
            continue;
        }

        const oldState = key.dataset.state;

        if (!oldState || priority[result[index]] > priority[oldState]) {
            key.dataset.state = result[index];
            key.classList.remove("correct", "present", "absent");
            key.classList.add(result[index]);
        }
    }
}

function finishGame(won) {
    gameOver = true;
    newGameButton.textContent = "Play again";

    if (won) {
        setMessage(`Brilliant! You found ${answer.toUpperCase()} in ${currentRow + 1} ${currentRow === 0 ? "guess" : "guesses"}.`, "success");
    } else {
        setMessage(`The word was ${answer.toUpperCase()}. Try another?`, "error");
    }
}

function submitGuess() {
    if (currentGuess.length !== columns) {
        setMessage("Enter all five letters first.", "error");
        return;
    }

    if (!validWords.has(currentGuess)) {
        setMessage("That word isn't in this game's word list.", "error");
        return;
    }

    const result = scoreGuess(currentGuess, answer);
    const tiles = board.children[currentRow].children;

    for (let index = 0; index < columns; index += 1) {
        tiles[index].classList.add(result[index]);
        tiles[index].setAttribute(
            "aria-label",
            `Row ${currentRow + 1}, letter ${index + 1}, ${currentGuess[index]}, ${result[index]}`
        );
    }

    updateKeyboard(currentGuess, result);
    const won = currentGuess === answer;
    currentGuess = "";

    if (won) {
        finishGame(true);
        return;
    }

    currentRow += 1;

    if (currentRow === rows) {
        finishGame(false);
    } else {
        setMessage("Good guess. Keep going.");
        updateCurrentRow();
    }
}

function handleKey(key) {
    if (gameOver) {
        return;
    }

    if (key === "ENTER") {
        submitGuess();
        return;
    }

    if (key === "BACKSPACE") {
        currentGuess = currentGuess.slice(0, -1);
        setMessage("Type a five-letter word, then press Enter.");
        updateCurrentRow();
        return;
    }

    if (/^[A-Z]$/.test(key) && currentGuess.length < columns) {
        currentGuess += key.toLowerCase();
        setMessage("Type a five-letter word, then press Enter.");
        updateCurrentRow();
    }
}

function startNewGame() {
    answer = chooseAnswer();
    currentRow = 0;
    currentGuess = "";
    gameOver = false;
    puzzle += 1;
    puzzleNumber.textContent = `Puzzle ${puzzle}`;
    newGameButton.textContent = "New game";
    setMessage("Type a five-letter word, then press Enter.");
    keyboard.querySelectorAll(".key").forEach((key) => {
        delete key.dataset.state;
        key.classList.remove("correct", "present", "absent");
    });
    createBoard();
    board.focus();
}

keyboard.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-key]");

    if (!button) {
        return;
    }

    handleKey(button.dataset.key);
    board.focus();
});

newGameButton.addEventListener("click", startNewGame);

document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (event.target.closest("button, a, input, textarea, select, [contenteditable='true']")) {
        return;
    }

    const key = event.key.toUpperCase();

    if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        event.preventDefault();
        handleKey(key);
    }
});

createBoard();
answer = chooseAnswer();
