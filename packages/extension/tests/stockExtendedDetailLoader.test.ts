import { describe, expect, it, vi } from 'vitest';
import type { StockGateway, StockIwenCaiGateway, StockQuote, StockResearchGateway } from '@tickerdock/domain';
import { loadStockExtendedDetail } from '../src/stockExtendedDetailLoader';

function quote(code: string, name: string, price: number): StockQuote {
  return { code, name, market: 'sh', price, previousClose: price, high: price, low: price, change: 0, changeRatio: 0, source: 'test', status: 'live' };
}

function gateways() {
  const stockGateway: StockGateway = {
    getQuotes: vi.fn(async (codes: readonly string[]) => codes.map((code) => quote(code, code, 10))),
    getKlines: vi.fn(async () => []),
    search: vi.fn(async () => []),
  };
  const researchGateway: StockResearchGateway = { search: vi.fn(async () => []) };
  const iwencaiGateway: StockIwenCaiGateway = {
    getInsights: vi.fn(async () => ({ concepts: [], institutionReports: [], heat: '1' })),
  };
  return { stockGateway, researchGateway, iwencaiGateway };
}

describe('loadStockExtendedDetail iWenCai gate', () => {
  it('requests iWenCai insights for A-share stocks', async () => {
    const { stockGateway, researchGateway, iwencaiGateway } = gateways();
    const detail = await loadStockExtendedDetail(stockGateway, researchGateway, iwencaiGateway, 'SH600519', '贵州茅台', 't'.repeat(32));
    expect(iwencaiGateway.getInsights).toHaveBeenCalledWith('SH600519', '贵州茅台', 't'.repeat(32));
    expect(detail.iwencai?.heat).toBe('1');
  });

  it('skips iWenCai for ETFs and other non-stock securities', async () => {
    const { stockGateway, researchGateway, iwencaiGateway } = gateways();
    const detail = await loadStockExtendedDetail(stockGateway, researchGateway, iwencaiGateway, 'SH515880', '通信ETF国泰', 't'.repeat(32));
    expect(iwencaiGateway.getInsights).not.toHaveBeenCalled();
    expect(detail.iwencai).toBeUndefined();
    expect(detail.unavailableSources).toEqual([]);
  });
});
