const { characters, buffs } = window.cardCatalog;

const initialState = {
  left: {
    character: characters.findIndex((card) => card.file === "knight.png"),
    buff: buffs.findIndex((card) => card.file === "atkbuff_a.png"),
  },
  right: {
    character: characters.findIndex((card) => card.file === "vampire.png"),
    buff: buffs.findIndex((card) => card.file === "omnibuff_a.png"),
  },
};

const state = structuredClone(initialState);
let toastTimer;

function getCards(type) {
  return type === "character" ? characters : buffs;
}

function getAssetPath(type, file) {
  const folder = type === "character" ? "characters" : "buffs";
  return `CardAssets/${folder}/${file}`;
}

function preloadAssets() {
  const assets = [
    ...characters.map((card) => getAssetPath("character", card.file)),
    ...buffs.map((card) => getAssetPath("buff", card.file)),
  ];

  assets.forEach((src) => {
    const image = new Image();
    image.src = src;
  });
}

function renderCard(side, type, animate = true) {
  const cards = getCards(type);
  const card = cards[state[side][type]];
  const image = document.getElementById(`${side}-${type}`);
  const name = document.getElementById(`${side}-${type}-name`);
  const frame = image.closest(".card-frame");

  if (animate) {
    frame.classList.add("is-swapping");
  }

  const applyCard = () => {
    image.src = getAssetPath(type, card.file);
    image.alt = `${card.name} ${type === "character" ? "champion" : "buff"} for the ${side} challenger`;
    name.textContent = card.name;

    window.setTimeout(() => {
      frame.classList.remove("is-swapping");
    }, animate ? 70 : 0);
  };

  window.setTimeout(applyCard, animate ? 90 : 0);
}

function changeCard(side, type, direction = 1) {
  const cards = getCards(type);
  state[side][type] =
    (state[side][type] + direction + cards.length) % cards.length;
  renderCard(side, type);
}

function randomIndex(length, currentIndex) {
  if (length <= 1) return 0;

  let nextIndex = currentIndex;
  while (nextIndex === currentIndex) {
    nextIndex = Math.floor(Math.random() * length);
  }
  return nextIndex;
}

function showToast(message) {
  const toast = document.getElementById("swap-toast");
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1200);
}

function randomizeArena() {
  ["left", "right"].forEach((side) => {
    state[side].character = randomIndex(
      characters.length,
      state[side].character,
    );
    state[side].buff = randomIndex(buffs.length, state[side].buff);
    renderCard(side, "character");
    renderCard(side, "buff");
  });
  showToast("Fate has chosen");
}

function swapSides() {
  const leftLoadout = { ...state.left };
  state.left = { ...state.right };
  state.right = leftLoadout;

  ["left", "right"].forEach((side) => {
    renderCard(side, "character");
    renderCard(side, "buff");
  });
  showToast("Challengers exchanged");
}

function resetArena() {
  state.left = { ...initialState.left };
  state.right = { ...initialState.right };

  ["left", "right"].forEach((side) => {
    renderCard(side, "character");
    renderCard(side, "buff");
  });
  showToast("Duel Forge restored");
}

document.querySelectorAll(".card-slot").forEach((slot) => {
  const { side, type } = slot.dataset;

  slot.querySelector(".card-frame").addEventListener("click", () => {
    changeCard(side, type, 1);
  });

  slot.querySelector(".previous").addEventListener("click", () => {
    changeCard(side, type, -1);
  });

  slot.querySelector(".next").addEventListener("click", () => {
    changeCard(side, type, 1);
  });
});

document.getElementById("randomize").addEventListener("click", randomizeArena);
document.getElementById("swap-sides").addEventListener("click", swapSides);
document.getElementById("reset-arena").addEventListener("click", resetArena);

document.addEventListener("keydown", (event) => {
  if (event.repeat) return;

  const shortcuts = {
    a: ["left", "character", -1],
    d: ["left", "character", 1],
    w: ["left", "buff", 1],
    s: ["left", "buff", -1],
    j: ["right", "character", -1],
    l: ["right", "character", 1],
    i: ["right", "buff", 1],
    k: ["right", "buff", -1],
  };

  const action = shortcuts[event.key.toLowerCase()];
  if (action) {
    changeCard(...action);
  }
});

["left", "right"].forEach((side) => {
  renderCard(side, "character", false);
  renderCard(side, "buff", false);
});

if ("requestIdleCallback" in window) {
  window.requestIdleCallback(preloadAssets);
} else {
  window.setTimeout(preloadAssets, 500);
}
