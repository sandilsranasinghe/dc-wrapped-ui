// Use the statistic typeface for numbers inside readable body text.
export function NumberText({ children }) {
  return String(children).split(/([-+\u2212]?\d+(?:[.,]\d+)*(?:st|nd|rd|th)?%?)/g).map((part, i) =>
    /\d/.test(part) ? <span className="inline-number" key={i}>{part}</span> : part,
  );
}
