import test from "node:test";
import assert from "node:assert/strict";
import { countUnits } from "./count-units.mjs";

test("counts CJK characters plus Latin tokens", () => {
  assert.deepEqual(
    countUnits("接口本质是协议契约：A对齐标准全链零翻译，B混载冲突协议徒增维护成本。"),
    { units: 32, cjk: 30, latinTokens: 2 },
  );
});

test("counts English words as tokens", () => {
  assert.deepEqual(
    countUnits("Pooling reuses connections; it avoids repeated handshake and setup cost."),
    { units: 10, cjk: 0, latinTokens: 10 },
  );
});

test("punctuation and whitespace are free", () => {
  assert.deepEqual(countUnits("请先定义A和B。"), { units: 7, cjk: 5, latinTokens: 2 });
});
