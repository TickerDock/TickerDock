import { describe, expect, it } from 'vitest';
import {
  marketStatusBarCommand,
  normalizeStatusBarCodes,
  removeStatusBarCode,
  replaceStatusBarCode,
  statusBarReplacementOptions,
} from '../src/statusBarModel';

describe('status bar model', () => {
  it('keeps watched stocks in the selected order and limits the result to eight', () => {
    const watched = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];

    expect(normalizeStatusBarCodes(['c', 'a', 'c', 'missing', 'b'], watched)).toEqual(['c', 'a', 'b']);
    expect(normalizeStatusBarCodes(watched, watched)).toEqual(watched.slice(0, 8));
  });

  it('maps the configured click action to stock details or the stock picker', () => {
    expect(marketStatusBarCommand('details', 'sh600000', '浦发银行')).toEqual({
      title: 'View stock details',
      command: 'tickerdock.viewStockDetails',
      arguments: [{ code: 'sh600000', name: '浦发银行' }],
    });
    expect(marketStatusBarCommand('history', 'sh600000', '浦发银行')).toEqual({
      title: 'View stock history',
      command: 'tickerdock.viewStockHistoryByCode',
      arguments: ['sh600000', '浦发银行'],
    });
    expect(marketStatusBarCommand('switch', 'sh600000', '浦发银行')).toEqual({
      title: 'Switch this status bar stock',
      command: 'tickerdock.switchStatusBarStock',
      arguments: ['sh600000', '浦发银行'],
    });
  });

  it('replaces only the clicked status bar position', () => {
    expect(replaceStatusBarCode(
      ['sh000001', 'sh600000', 'hk00700'],
      'sh600000',
      'sz000001',
      ['sh000001', 'sh600000', 'sz000001', 'hk00700']
    )).toEqual(['sh000001', 'sz000001', 'hk00700']);
  });

  it('removes only the clicked stock from the status bar', () => {
    expect(removeStatusBarCode(
      ['sh000001', 'sh600000', 'hk00700'],
      'sh600000'
    )).toEqual(['sh000001', 'hk00700']);
  });

  it('shows stock names and excludes stocks occupying other positions', () => {
    expect(statusBarReplacementOptions([
      { code: 'sh000001', name: '上证指数' },
      { code: 'sh600000', name: '浦发银行' },
      { code: 'sz000001', name: '平安银行' },
    ], ['sh000001', 'sh600000'], 'sh600000')).toEqual([
      { label: '浦发银行', description: 'sh600000', code: 'sh600000' },
      { label: '平安银行', description: 'sz000001', code: 'sz000001' },
    ]);
  });
});


