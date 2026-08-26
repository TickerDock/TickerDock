import { beforeEach, describe, expect, it, vi } from 'vitest';

const { createWebviewPanel } = vi.hoisted(() => ({ createWebviewPanel: vi.fn() }));

vi.mock('vscode', () => ({
  ViewColumn: { One: 1 },
  window: { createWebviewPanel },
  Uri: { joinPath: vi.fn() },
}));

vi.mock('../src/webviewUi', () => ({
  renderWebviewUi: vi.fn(() => '<html></html>'),
  webviewUiRoot: vi.fn(() => ({ path: '/webview' })),
  postWebviewMessage: vi.fn(async () => true),
  readWebviewEnvelope: vi.fn(() => undefined),
}));

import { showAiSettings } from '../src/aiSettingsView';
import { showPersonalization } from '../src/personalizationView';

describe('settings panels', () => {
  beforeEach(() => createWebviewPanel.mockReset());

  it('reuses the active AI settings panel and recreates it after disposal', async () => {
    const first = createPanel();
    const second = createPanel();
    createWebviewPanel.mockReturnValueOnce(first.panel).mockReturnValueOnce(second.panel);
    const config = {
      getAiConfig: vi.fn(() => ({ baseUrl: '', model: '', apiMode: 'responses' })),
      getAiStockHistoryRange: vi.fn(() => '3m'),
    };
    const secrets = { getAiApiKey: vi.fn(async () => undefined) };

    await showAiSettings({ path: '/extension' } as never, config as never, secrets as never);
    await showAiSettings({ path: '/extension' } as never, config as never, secrets as never);

    expect(createWebviewPanel).toHaveBeenCalledTimes(1);
    expect(first.panel.reveal).toHaveBeenCalledWith(1);

    first.dispose();
    await showAiSettings({ path: '/extension' } as never, config as never, secrets as never);
    expect(createWebviewPanel).toHaveBeenCalledTimes(2);
  });

  it('reuses the active personalization panel and recreates it after disposal', () => {
    const first = createPanel();
    const second = createPanel();
    createWebviewPanel.mockReturnValueOnce(first.panel).mockReturnValueOnce(second.panel);
    const config = new Proxy({}, {
      get: (_target, property) => property === 'getStatusBarStocks'
        ? vi.fn(() => [])
        : property === 'getPersonalization'
          ? vi.fn(() => ({}))
          : vi.fn(() => true),
    });

    showPersonalization({ path: '/extension' } as never, config as never, vi.fn(), []);
    showPersonalization({ path: '/extension' } as never, config as never, vi.fn(), []);

    expect(createWebviewPanel).toHaveBeenCalledTimes(1);
    expect(first.panel.reveal).toHaveBeenCalledWith(1);

    first.dispose();
    showPersonalization({ path: '/extension' } as never, config as never, vi.fn(), []);
    expect(createWebviewPanel).toHaveBeenCalledTimes(2);
  });
});

function createPanel() {
  let disposeListener: () => void = () => undefined;
  const panel = {
    title: '',
    webview: { html: '', onDidReceiveMessage: vi.fn(() => ({ dispose: vi.fn() })) },
    reveal: vi.fn(),
    onDidDispose: vi.fn((listener: () => void) => { disposeListener = listener; }),
  };
  return { panel, dispose: () => disposeListener() };
}
