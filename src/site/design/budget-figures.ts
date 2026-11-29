/**
 * Approved federal budget, FY 2019 E.C. (2026/27), as announced at approval (7 July 2026).
 * Shared by the homepage budget panel and the Budget library, so both always show the same figures.
 */
export const nbLines = [{
  key: 'rec',
  tone: 'navy',
  icon: 'i-gov',
  short: 'Government operations',
  row: 'Recurrent expenditure',
  card: 'Recurrent expenditure',
  detail: 'Recurrent expenditure',
  amountBn: 1236.459164983,
  amount: '1.24',
  unit: 'trillion',
  about: 'Supports the day-to-day operations of government, including salaries, services and debt obligations.'
}, {
  key: 'cap',
  tone: 'blue',
  icon: 'i-bridge',
  short: 'Long-term investment',
  row: 'Capital expenditure',
  card: 'Capital expenditure',
  detail: 'Capital expenditure',
  amountBn: 568.253464042,
  amount: '568.3',
  unit: 'billion',
  about: 'Funds infrastructure and other long-term public investment. By law, capital funds cannot be moved to recurrent spending.'
}, {
  key: 'reg',
  tone: 'gold',
  icon: 'i-map',
  short: 'Support to regions',
  row: 'Regional transfers',
  card: 'Regional transfers',
  detail: 'Regional transfers',
  amountBn: 520.555497713,
  amount: '520.6',
  unit: 'billion',
  about: 'Subsidy to regional states and city administrations, set by the House of Federation’s formula, to fund public services.'
}, {
  key: 'sdg',
  tone: 'neutral',
  icon: 'i-target',
  short: 'Shared development',
  row: 'SDG support',
  card: 'SDG support',
  detail: 'Support for Sustainable Development Goals',
  amountBn: 14,
  amount: '14.0',
  unit: 'billion',
  about: 'Capital support to regions, used only for projects that help achieve the Sustainable Development Goals.'
}];

export const nbTotalBn = nbLines.reduce((sum, line) => sum + line.amountBn, 0);

export const nbShare = (line: {
  amountBn: number;
}) => line.amountBn / nbTotalBn * 100;

export const nbPct = (line: {
  amountBn: number;
}) => {
  const s = nbShare(line);
  return s < 1 ? '<1%' : Math.round(s) + '%';
};

export const nbPerDay = (nbTotalBn / 365).toFixed(1);

export const nbDay = (line: {
  amountBn: number;
}) => {
  const bn = line.amountBn / 365;
  return bn >= 1 ? 'about ETB ' + bn.toFixed(1) + ' billion a day' : 'about ETB ' + Math.round(bn * 1000) + ' million a day';
};
