import type { Page } from '@playwright/test';
import { lobby, createRoomModal, joinRoomModal } from '../locators';

/**
 * A app exige senha pra criar sala (não documentado em docs/AUTOMACAO.md originalmente
 * — o submit fica bloqueado sem ela). Usamos uma senha padrão quando o teste não
 * é especificamente sobre senha, pra criação e entrada continuarem desacopladas desse detalhe.
 */
export const DEFAULT_PASSWORD = 'teste123';

/**
 * baseURL aponta para a app real (produção, por padrão — ver playwright.config.ts).
 * Anexamos um sufixo aleatório ao nome da sala para não colidir com salas de
 * outras execuções/usuários reais; os asserts usam match por substring, então
 * o nome "amigável" usado nos testes continua funcionando.
 */
function withUniqueSuffix(name: string): string {
  return `${name} ${Math.random().toString(36).slice(2, 7)}`;
}

export class LobbyPage {
  constructor(private readonly page: Page) {}

  get createRoomBtn() {
    return this.page.locator(lobby.createRoomBtn);
  }

  get createRoomError() {
    return this.page.locator(createRoomModal.error);
  }

  get joinRoomError() {
    return this.page.locator(joinRoomModal.error);
  }

  roomCard(name: string) {
    return this.page.locator(lobby.roomCard(name));
  }

  async createRoom(opts: { roomName: string; yourName: string; password?: string; spectator?: boolean }) {
    await this.createRoomBtn.click();
    await this.page.locator(createRoomModal.nameInput).fill(withUniqueSuffix(opts.roomName));
    await this.page.locator(createRoomModal.passwordInput).fill(opts.password ?? DEFAULT_PASSWORD);
    await this.page.locator(createRoomModal.yourNameInput).fill(opts.yourName);
    if (opts.spectator) await this.page.locator(createRoomModal.spectatorCheckbox).check();
    await this.page.locator(createRoomModal.confirmBtn).click();
  }

  async createRoomExpectingError(opts: { roomName?: string; yourName?: string; password?: string }) {
    await this.createRoomBtn.click();
    if (opts.roomName) await this.page.locator(createRoomModal.nameInput).fill(withUniqueSuffix(opts.roomName));
    if (opts.password) await this.page.locator(createRoomModal.passwordInput).fill(opts.password);
    if (opts.yourName) await this.page.locator(createRoomModal.yourNameInput).fill(opts.yourName);
    await this.page.locator(createRoomModal.confirmBtn).click();
  }

  async joinRoom(opts: { roomName: string; yourName: string; password?: string; spectator?: boolean }) {
    await this.roomCard(opts.roomName).getByRole('button', { name: 'Entrar' }).click();
    await this.page.locator(joinRoomModal.yourNameInput).fill(opts.yourName);
    await this.page.locator(joinRoomModal.passwordInput).fill(opts.password ?? DEFAULT_PASSWORD);
    if (opts.spectator) await this.page.locator(joinRoomModal.spectatorCheckbox).check();
    await this.page.locator(joinRoomModal.confirmBtn).click();
  }
}
