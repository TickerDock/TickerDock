export function normalizeStatusBarCodes(codes: readonly string[], watched: readonly string[]): string[] {
  const watchedSet = new Set(watched);
  return [...new Set(codes)].filter((code) => watchedSet.has(code)).slice(0, 8);
}

export function marketStatusBarCommand(action: 'details' | 'history' | 'switch', code: string, name: string) {
  if (action === 'switch') {
    return {
        title: 'Switch this status bar stock',
        command: 'tickerdock.switchStatusBarStock',
        arguments: [code, name],
      };
  }
  if (action === 'history') {
    return {
      title: 'View stock history',
      command: 'tickerdock.viewStockHistoryByCode',
      arguments: [code, name],
    };
  }
  return {
    title: 'View stock details',
    command: 'tickerdock.viewStockDetails',
    arguments: [{ code, name }],
  };
}

export function replaceStatusBarCode(
  codes: readonly string[],
  currentCode: string,
  nextCode: string,
  watched: readonly string[]
): string[] {
  const index = codes.indexOf(currentCode);
  if (index < 0) return normalizeStatusBarCodes(codes, watched);
  const updated = [...codes];
  updated[index] = nextCode;
  return normalizeStatusBarCodes(updated, watched);
}

export function removeStatusBarCode(codes: readonly string[], currentCode: string): string[] {
  return codes.filter((code) => code !== currentCode);
}

export function statusBarReplacementOptions(
  stocks: readonly { code: string; name: string }[],
  currentCodes: readonly string[],
  currentCode: string
): Array<{ label: string; description: string; code: string }> {
  const occupied = new Set(currentCodes.filter((code) => code !== currentCode));
  return stocks
    .filter(({ code }) => !occupied.has(code))
    .map(({ code, name }) => ({ label: name || code, description: code, code }));
}
