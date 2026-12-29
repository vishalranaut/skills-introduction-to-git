const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

test("initial load and paused frames do not consume the drop interval", () => {
  let drops = 0;
  const ctx = vm.createContext({
    window: { addEventListener() {} },
    document: { getElementById: () => ({}) },
    requestAnimationFrame() {},
    onDrop: () => drops++,
  });
  vm.runInContext(readFileSync(require.resolve("../src/index.js"), "utf8"), ctx);
  vm.runInContext("draw = () => {}; moveDown = onDrop;", ctx);
  ctx.gameLoop(5000);
  assert.equal(drops, 0);
  ctx.gameLoop(5500);
  ctx.togglePause();
  ctx.gameLoop(9000);
  ctx.togglePause();
  ctx.gameLoop(10000);
  assert.equal(drops, 0);
  ctx.gameLoop(10500);
  assert.equal(drops, 1);
});
