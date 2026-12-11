function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function getEditDistance(a: string, b: string) {
  const m: number[][] = [];
  for (let i = 0; i <= a.length; i++) m[i] = [i];
  for (let j = 0; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(
        m[i - 1][j] + 1,
        m[i][j - 1] + 1,
        m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1);
      }
    }
  }
  return m[a.length][b.length];
}

function getRange(from: number, to: number) {
  return Array.from({ length: to - from }, (_, i) => from + i);
}

export function fuzzyMatch(
  name: string,
  query: string,
): { score: number; hits: number[] } | null {
  const n = normalize(name);
  const q = normalize(query).trim();
  if (!q) return { score: 0, hits: [] };

  const at = n.indexOf(q);
  if (at !== -1) {
    const wordStart = at === 0 || n[at - 1] === " ";
    return {
      score: 100 + (wordStart ? 50 : 0) + (at === 0 ? 10 : 0),
      hits: getRange(at, at + q.length),
    };
  }

  const hits: number[] = [];
  for (let k = 0, j = 0; k < n.length && j < q.length; k++) {
    if (n[k] === q[j]) {
      hits.push(k);
      j++;
    }
  }
  if (hits.length === q.length) {
    const span = hits[hits.length - 1] - hits[0];
    if (span + 1 <= q.length * 2 + 1) return { score: 60 - span, hits };
  }

  if (q.length >= 4) {
    let start = 0;
    for (const word of n.split(" ")) {
      for (let len = q.length - 1; len <= q.length + 1; len++) {
        if (len <= word.length && getEditDistance(word.slice(0, len), q) <= 1) {
          return { score: 30, hits: getRange(start, start + len) };
        }
      }
      start += word.length + 1;
    }
  }

  return null;
}
