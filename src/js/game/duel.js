function Duel() {
  this.sizes = [32, 32];
  this.target = null;
  this.winner = null;
}

Duel.prototype.call = function (wall) {
  if (this.winner === null) { this.target = wall; }
};

Duel.prototype.hit = function (index, wall) {
  if (!this.target) { return 0; }
  var delta = wall === this.target ? -5 : 2;
  this.sizes[index] = Math.max(0, this.sizes[index] + delta);
  if (delta < 0) { this.target = null; }
  if (this.sizes[index] === 0) { this.winner = index; }
  if (this.sizes[index] > 200) { this.winner = 1 - index; }
  if (this.winner !== null) { this.target = null; }
  return delta;
};

module.exports = Duel;
