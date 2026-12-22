import { describe, expect, it } from 'vitest';
import {
  flattenStockWatchGroups,
  moveStockToGroup,
  normalizeStockWatchGroups,
  resolveStockWatchGroups,
} from '../src/stockWatchGroupModel';

describe('stock watch groups', () => {
  it('migrates a legacy flat watchlist into My Stocks', () => {
    expect(resolveStockWatchGroups([], [], ['sh600519', 'sh600519', 'usr_aapl'], false)).toEqual([{
      name: 'My Stocks', codes: ['sh600519', 'usr_aapl'],
    }]);
    expect(resolveStockWatchGroups([], [], ['sh600519'], true)).toEqual([{
      name: 'My Stocks', codes: ['sh600519'],
    }]);
  });

  it('normalizes custom groups and creates a compatible flat list', () => {
    const groups = normalizeStockWatchGroups([
      { name: ' A Shares ', codes: ['sh600519', 'sh600519'] },
      { name: 'A Shares', codes: ['usr_aapl'] },
    ]);
    expect(groups).toEqual([
      { name: 'A Shares', codes: ['sh600519'] },
      { name: 'A Shares', codes: ['usr_aapl'] },
    ]);
    expect(flattenStockWatchGroups(groups)).toEqual(['sh600519', 'usr_aapl']);
  });

  it('moves a stock across groups without mutating the source', () => {
    const groups = [
      { name: 'A Shares', codes: ['sh600519', 'sh600000'] },
      { name: 'US Stocks', codes: ['usr_aapl'] },
      { name: 'Watch', codes: [] },
    ];
    const moved = moveStockToGroup(groups, 'sh600519', 0, 2);
    expect(moved).toEqual([
      { name: 'A Shares', codes: ['sh600000'] },
      { name: 'US Stocks', codes: ['usr_aapl'] },
      { name: 'Watch', codes: ['sh600519'] },
    ]);
    expect(groups[0]?.codes).toEqual(['sh600519', 'sh600000']);
  });

  it('keeps the target group unique and ignores invalid moves', () => {
    const groups = [
      { name: 'A Shares', codes: ['sh600519'] },
      { name: 'US Stocks', codes: ['sh600519', 'usr_aapl'] },
    ];
    expect(moveStockToGroup(groups, 'sh600519', 0, 1)).toEqual([
      { name: 'A Shares', codes: [] },
      { name: 'US Stocks', codes: ['sh600519', 'usr_aapl'] },
    ]);
    expect(moveStockToGroup(groups, 'sh600519', 0, 0)).toEqual(groups);
    expect(moveStockToGroup(groups, 'sh600519', 0, 99)).toEqual(groups);
    expect(moveStockToGroup(groups, 'not-there', 0, 1)).toEqual(groups);
  });
});


