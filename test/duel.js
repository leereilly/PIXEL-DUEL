var assert = require('assert');
var Duel = require('../src/js/game/duel');

['up', 'down', 'left', 'right'].forEach(function (wall) {
  var duel = new Duel();
  assert.strictEqual(duel.hit(0, wall), 0);
  duel.call(wall);
  assert.strictEqual(duel.hit(1, wall === 'up' ? 'down' : 'up'), 2);
  assert.strictEqual(duel.hit(0, wall), -5);
  assert.strictEqual(duel.hit(1, wall), 0);
  assert.deepStrictEqual(duel.sizes, [27, 34]);
});

var duel = new Duel();
for (var i = 0; i < 7; i++) {
  duel.call('left');
  duel.hit(1, 'left');
}
assert.strictEqual(duel.sizes[1], 0);
assert.strictEqual(duel.winner, 1);
duel.call('up');
assert.strictEqual(duel.hit(0, 'up'), 0);

duel = new Duel();
duel.call('right');
while (duel.sizes[0] <= 200) { duel.hit(0, 'left'); }
assert.strictEqual(duel.winner, 1);
