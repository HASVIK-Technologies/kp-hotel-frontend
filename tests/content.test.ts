import { describe, expect, it } from "vitest";
import { imageUrl } from "@/config/images";
import { fitWithin, MAX_EDGE } from "@/lib/image-resize";
import { suggestHall } from "@/lib/halls";

describe("fitWithin", () => {
  it("shrinks the longest edge to the limit and keeps the proportions", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: MAX_EDGE, height: 1500 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 1500, height: MAX_EDGE });
  });
  it("never enlarges small pictures", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
  it("never returns a zero-size canvas", () => {
    expect(fitWithin(100000, 1).height).toBe(1);
  });
});

describe("suggestHall", () => {
  const halls = [{ name: "Grand", capacity: 500 }, { name: "Mini", capacity: 80 }, { name: "Royal", capacity: 200 }];
  it("picks the smallest hall that fits, regardless of list order", () => {
    expect(suggestHall(halls, 50)?.name).toBe("Mini");
    expect(suggestHall(halls, 80)?.name).toBe("Mini");
    expect(suggestHall(halls, 150)?.name).toBe("Royal");
    expect(suggestHall(halls, 300)?.name).toBe("Grand");
  });
  it("falls back to the largest hall when the party is bigger than any hall", () => {
    expect(suggestHall(halls, 900)?.name).toBe("Grand");
  });
  it("copes with no halls", () => {
    expect(suggestHall([], 100)).toBeUndefined();
  });
  it("does not reorder the caller's list", () => {
    suggestHall(halls, 10);
    expect(halls.map((h) => h.name)).toEqual(["Grand", "Mini", "Royal"]);
  });
});

describe("imageUrl", () => {
  const hash = "a".repeat(64);
  it("serves uploads from the API", () => {
    expect(imageUrl(`media/${hash}.jpg`)).toMatch(/^https?:\/\/[^/]+\/api\/v1\/media\/a{64}\.jpg$/);
  });
  it("keeps serving bundled files and absolute URLs as before", () => {
    expect(imageUrl("events/grand-hall.jpg")).toBe("/images/events/grand-hall.jpg");
    expect(imageUrl("https://cdn.example.com/x.jpg")).toBe("https://cdn.example.com/x.jpg");
    expect(imageUrl("/images/a.jpg")).toBe("/images/a.jpg");
  });
  it("does not treat look-alike names as uploads", () => {
    expect(imageUrl("media/short.jpg")).toBe("/images/media/short.jpg");
  });
});
