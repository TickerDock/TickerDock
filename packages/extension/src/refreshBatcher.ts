import type { Disposable } from 'vscode';

export class RefreshBatcher<Channel extends string> implements Disposable {
  private readonly pending = new Set<Channel>();
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly tasks: Readonly<Record<Channel, () => Promise<void>>>,
    private readonly delayMs = 40
  ) {}

  invalidate(...channels: readonly Channel[]): void {
    channels.forEach((channel) => this.pending.add(channel));
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), this.delayMs);
  }

  dispose(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    this.pending.clear();
  }

  private flush(): void {
    this.timer = undefined;
    const channels = [...this.pending];
    this.pending.clear();
    channels.forEach((channel) => {
      void this.tasks[channel]().catch((error) => {
        console.error(`[tickerdock] Batched ${channel} refresh failed`, error);
      });
    });
  }
}
