import { afterEach, describe, expect, it, vi } from 'vitest';
import { RefreshBatcher } from '../src/refreshBatcher';

afterEach(() => {
  vi.useRealTimers();
});

describe('RefreshBatcher', () => {
  it('coalesces repeated invalidations for each channel', async () => {
    vi.useFakeTimers();
    const stock = vi.fn(async () => undefined);
    const fund = vi.fn(async () => undefined);
    const batcher = new RefreshBatcher({ stock, fund }, 40);

    batcher.invalidate('stock');
    batcher.invalidate('stock', 'fund');
    await vi.advanceTimersByTimeAsync(39);
    expect(stock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(stock).toHaveBeenCalledTimes(1);
    expect(fund).toHaveBeenCalledTimes(1);
    batcher.dispose();
  });

  it('cancels pending work when disposed', async () => {
    vi.useFakeTimers();
    const stock = vi.fn(async () => undefined);
    const batcher = new RefreshBatcher({ stock }, 40);

    batcher.invalidate('stock');
    batcher.dispose();
    await vi.advanceTimersByTimeAsync(40);

    expect(stock).not.toHaveBeenCalled();
  });
});
