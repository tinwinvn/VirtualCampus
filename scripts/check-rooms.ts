// Self-check for room data and room search: node scripts/check-rooms.ts
import assert from "node:assert/strict";
import { LOCATIONS } from "../src/services/data/locations.ts";
import { findRoom, matchesQuery } from "../src/utils/search.ts";

const get = (id: string) => LOCATIONS.find((x) => x.id === id)!;
const perFloor = (id: string) =>
  [1, 2, 3, 4].map((f) => get(id).rooms!.filter((r) => r.floor === f).length);
assert.deepEqual(perFloor("khu-a"), [8, 8, 8, 8]);
assert.deepEqual(perFloor("khu-c"), [8, 8, 8, 8]);
assert.deepEqual(perFloor("khu-e"), [6, 5, 5, 5]); // 5 rooms + meeting room E101 on floor 1

const codes = LOCATIONS.flatMap((x) => x.rooms ?? []).map((r) => r.code);
assert.equal(new Set(codes).size, codes.length);

assert.ok(
  LOCATIONS.flatMap((x) => x.rooms ?? []).every((r) => r.images.length > 0),
);

const hits = (q: string) =>
  LOCATIONS.filter((x) => matchesQuery(x, q, (t) => t?.vi ?? "")).map(
    (x) => x.id,
  );
assert.deepEqual(hits("phòng A203"), ["khu-a"]);
assert.deepEqual(hits("room c408"), ["khu-c"]);
assert.equal(findRoom(get("khu-a"), "a203")?.floor, 2);
assert.equal(findRoom(get("khu-e"), "phong hop")?.code, "E101");
assert.equal(findRoom(get("khu-a"), "khu a"), undefined);
console.log("rooms OK");
