// Use the circuit's labels first. Only infer a topic for recognisable motions.
const topics = [
  ['Education', /\b(schools?|teachers?|students?|universit(?:y|ies)|education|exams?|coursework|tutoring|standardised testing|standardized testing)\b/i],
  ['Politics', /\b(voting|elections?|democracy|political parties|parliament|referendums?)\b/i],
  ['Economics', /\b(nationali[sz]e|privati[sz]e|tax(?:es|ation)?|trade tariffs?|minimum wage|universal basic income|econom(?:y|ics)|inflation)\b/i],
  ['Technology', /\b(social media|artificial intelligence|AI|internet|algorithms?|technology|data privacy|digital platforms?)\b/i],
  ['Environment', /\b(climate change|pollution|fossil fuels?|renewable energy|deforestation|biodiversity|environmental protection)\b/i],
  ['Transport', /\b(public transport|highways?|railways?|traffic congestion)\b/i],
  ['Healthcare', /\b(healthcare|health care|hospitals?|vaccines?|vaccination|medical treatment)\b/i],
  ['International relations', /\b(United Nations|NATO|foreign aid|international sanctions|peacekeeping)\b/i],
  ['Justice', /\b(prisons?|criminal justice|death penalty|police|sentencing)\b/i],
  ['Sport', /\b(sports?|athletes?|Olympics|football|cricket)\b/i],
];

function themeFor(speech) {
  const supplied = speech.theme ?? speech.round?.theme ?? speech.motion_theme;
  const label = typeof supplied === 'string' ? supplied : supplied?.name;
  if (label?.trim()) return { label: label.trim(), inferred: false };
  const matches = topics.filter(([, pattern]) => pattern.test(speech.motion ?? ''));
  if (matches.length === 1) return { label: matches[0][0], inferred: true };
}

export function bestTheme(speeches) {
  const debates = new Map();
  for (const speech of speeches) {
    if (speech.debate_id == null || typeof speech.won !== 'boolean') continue;
    const theme = themeFor(speech);
    if (!theme) continue;
    const previous = debates.get(speech.debate_id);
    if (!previous || (previous.inferred && !theme.inferred)) {
      debates.set(speech.debate_id, { ...theme, won: speech.won });
    }
  }
  const totals = new Map();
  for (const { label, inferred, won } of debates.values()) {
    const key = label.toLowerCase();
    const group = totals.get(key) ?? { label, wins: 0, rounds: 0, inferred: false };
    group.rounds++;
    if (won) group.wins++;
    group.inferred ||= inferred;
    totals.set(key, group);
  }
  // Break equal win rates by the larger sample, then alphabetically.
  const ranked = [...totals.values()].sort((a, b) =>
    b.wins * a.rounds - a.wins * b.rounds || b.rounds - a.rounds || a.label.localeCompare(b.label)
  );
  const best = ranked[0];
  if (!best) return null;
  return {
    top: ranked.slice(0, 3).map(group => ({
      ...group, percent: Math.round(100 * group.wins / group.rounds),
    })),
    ...best,
    percent: Math.round(100 * best.wins / best.rounds),
    classified: debates.size,
    estimated: [...totals.values()].some(group => group.inferred),
  };
}
