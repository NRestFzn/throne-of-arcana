const catalog = {
  character: window.cardCatalog.characters,
  buff: window.cardCatalog.buffs,
};

const modal = document.getElementById('card-modal');
const modalImage = document.getElementById('modal-image');
const modalName = document.getElementById('modal-card-name');
const modalType = document.getElementById('modal-card-type');
const modalCurrent = document.getElementById('modal-current');
const modalTotal = document.getElementById('modal-total');

let activeType = 'character';
let activeIndex = 0;

function assetPath(type, file) {
  const folder = type === 'character' ? 'characters' : 'buffs';
  return `CardAssets/${folder}/${file}`;
}

function paddedNumber(number) {
  return String(number).padStart(2, '0');
}

function createCard(card, type, index) {
  const item = document.createElement('article');
  item.className = 'collection-card';

  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `View ${card.name} card`);
  const tier =
    type === 'buff'
      ? `<span class="card-tier" aria-label="${card.stars} star">${'&#9733;'.repeat(card.stars)}</span>`
      : '';

  button.innerHTML = `
    <div class="collection-image">
      <img
        src="${assetPath(type, card.file)}"
        alt="${card.name} card"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div class="collection-card-meta">
      <div class="collection-card-title">
        <h3>${card.name}</h3>
      </div>
    </div>
  `;
  button.addEventListener('click', () => openModal(type, index));

  item.appendChild(button);
  return item;
}

function renderCollection(type, targetId) {
  const grid = document.getElementById(targetId);
  const fragment = document.createDocumentFragment();

  catalog[type].forEach((card, index) => {
    fragment.appendChild(createCard(card, type, index));
  });

  grid.appendChild(fragment);
}

function renderBuffTiers() {
  const container = document.getElementById('buff-tiers');

  [1, 2, 3].forEach((stars) => {
    const tierCards = catalog.buff
      .map((card, index) => ({card, index}))
      .filter(({card}) => card.stars === stars);
    const section = document.createElement('section');
    section.className = `buff-tier buff-tier-${stars}`;
    section.innerHTML = `
      <div class="buff-tier-heading">
        <div>
          <h3>${stars} ${stars > 1 ? 'Stars' : 'Star'} Arcana</h3>
        </div>
      </div>
      <div class="collection-grid buff-grid"></div>
    `;

    const grid = section.querySelector('.buff-grid');
    const fragment = document.createDocumentFragment();
    tierCards.forEach(({card, index}) => {
      fragment.appendChild(createCard(card, 'buff', index));
    });
    grid.appendChild(fragment);
    container.appendChild(section);
  });
}

function updateModal() {
  const cards = catalog[activeType];
  const card = cards[activeIndex];

  modalImage.src = assetPath(activeType, card.file);
  modalImage.alt = `Full preview of the ${card.name} card`;
  modalName.textContent = card.name;
  modalType.textContent =
    activeType === 'character'
      ? 'Champion of the Throne'
      : `${card.stars}-Star Arcana`;
  modalCurrent.textContent = paddedNumber(activeIndex + 1);
  modalTotal.textContent = paddedNumber(cards.length);
}

function openModal(type, index) {
  activeType = type;
  activeIndex = index;
  updateModal();
  modal.showModal();
  document.body.classList.add('modal-open');
}

function closeModal() {
  modal.close();
}

function moveModal(direction) {
  const cards = catalog[activeType];
  activeIndex = (activeIndex + direction + cards.length) % cards.length;
  updateModal();
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document
  .getElementById('modal-previous')
  .addEventListener('click', () => moveModal(-1));
document
  .getElementById('modal-next')
  .addEventListener('click', () => moveModal(1));

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

modal.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
});

document.addEventListener('keydown', (event) => {
  if (!modal.open) return;

  if (event.key === 'ArrowLeft') {
    moveModal(-1);
  } else if (event.key === 'ArrowRight') {
    moveModal(1);
  }
});

renderCollection('character', 'character-grid');
renderBuffTiers();

document.getElementById('total-card-count').textContent =
  catalog.character.length + catalog.buff.length;
document.getElementById('character-card-count').textContent =
  catalog.character.length;
document.getElementById('buff-card-count').textContent = catalog.buff.length;
