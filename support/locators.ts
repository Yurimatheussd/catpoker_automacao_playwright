/** Seletores extraídos de docs/AUTOMACAO.md — mantenha em sincronia com a referência. */

export const lobby = {
  createRoomBtn: '#create-room-btn',
  roomList: '#room-list',
  roomListEmpty: '#room-list-empty',
  roomCard: (name: string) => `.room-card:has-text("${name}")`,
};

export const createRoomModal = {
  modal: '#create-room-modal',
  nameInput: '#create-room-name-input',
  passwordInput: '#create-room-password-input',
  yourNameInput: '#create-name-input',
  spectatorCheckbox: '#create-spectator-checkbox',
  error: '#create-room-error',
  confirmBtn: '#create-room-confirm-btn',
  closeBtn: '[data-close-modal="create-room-modal"]',
};

export const joinRoomModal = {
  modal: '#join-room-modal',
  title: '#join-room-title',
  yourNameInput: '#join-name-input',
  passwordInput: '#join-password-input',
  spectatorCheckbox: '#join-spectator-checkbox',
  error: '#join-room-error',
  confirmBtn: '#join-room-confirm-btn',
  closeBtn: '[data-close-modal="join-room-modal"]',
};

export const table = {
  roomTitle: '#room-title',
  showResultBtn: '#show-result-btn',
  resetBtn: '#reset-btn',
  leaveBtn: '#leave-btn',
  spectatorsBar: '#spectators-bar',
  seats: '#seats',
  seatByPlayerId: (playerId: string) => `.seat[data-player-id="${playerId}"]`,
  revealBtn: '#reveal-btn',
  hand: '.hand',
  cardCorner: '#cards .card-corner-tl',
  card: '#cards .card',
  // Toast da bolinha de papel (".toast", classe "show" enquanto visível, ~2-3s).
  toast: '.toast',
};

export const resultModal = {
  modal: '#result-modal',
  closeBtn: '#result-close',
  summary: '#result-summary',
  voteChips: '#result-votes .vote-chip',
};
