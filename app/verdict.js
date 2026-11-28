// Deal verdicts and price math. All percentages and savings shown on the
// site are computed here from the deal's two prices, so the numbers on a
// card always agree with each other.

export const VERDICTS = {
  'new-low': {
    rank: 0,
    label: 'NEW LOW',
    short: 'Lowest price yet',
    blurb: 'Lowest price we have seen for this product — the deal to grab first.',
  },
  strong: {
    rank: 1,
    label: 'STRONG DEAL',
    short: 'A real bargain',
    blurb: 'A deep cut well below the usual price — worth buying now.',
  },
  routine: {
    rank: 2,
    label: 'ROUTINE SALE',
    short: 'An ordinary cut',
    blurb: 'A genuine discount, but a modest one — buy it for the product, not the saving.',
  },
};

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= deal.sale) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function saving(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.routine;
}

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}
