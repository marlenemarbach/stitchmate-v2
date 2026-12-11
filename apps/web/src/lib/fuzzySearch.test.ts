import { describe, expect, test } from "bun:test";
import { fuzzyMatch } from "./fuzzySearch";

describe("fuzzyMatch", () => {
  test("finds text inside a name, word starts first", () => {
    const start = fuzzyMatch("Herringbone Cardigan", "cardi");
    const middle = fuzzyMatch("Herringbone Cardigan", "ardi");
    expect(start?.hits).toEqual([12, 13, 14, 15, 16]);
    expect(start!.score).toBeGreaterThan(middle!.score);
  });

  test("finds letters in order", () => {
    expect(fuzzyMatch("Fair Isle Mittens", "fi mit")).not.toBeNull();
  });

  test("tolerates one typo from 4 letters", () => {
    expect(fuzzyMatch("Sock Yarn Shawl", "shwal")).not.toBeNull();
    expect(fuzzyMatch("Baby Blanket", "blnket")).not.toBeNull();
  });

  test("stays strict for short searches", () => {
    expect(fuzzyMatch("Moss Stitch Scarf", "sh")).toBeNull();
    expect(fuzzyMatch("Colorwork Hat", "xyz")).toBeNull();
  });

  test("ignores accents and case", () => {
    expect(fuzzyMatch("Pullover Élodie", "elodie")).not.toBeNull();
  });
});
