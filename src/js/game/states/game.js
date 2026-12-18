var Duel = require('../duel');
var effects = require('../effects');
var directions = ['up', 'right', 'down', 'left'];
var colors = ['#55ffff', '#ff55ff'];
var tints = [0x55ffff, 0xff55ff];
var countdown = 3000, callWindow = 5000, celebration = 800;
var musicVolume = 0.2;

function text(state, x, y, value, color, size) {
  var label = state.add.text(x, y, value, {
    font: 'bold ' + size + 'px Courier New', fill: color,
    stroke: '#000000', strokeThickness: 3
  });
  label.anchor.setTo(0.5);
  return label;
}

function binary(size) { return ('00000000' + size.toString(2)).slice(-8); }

function backdrop(state) {
  if (state.game.renderType !== Phaser.WEBGL) { return; }
  var filter = new Phaser.Filter(state.game, null, [
    'precision mediump float;',
    'uniform float time; uniform vec2 resolution;',
    'void main(void) {',
    'vec2 p = gl_FragCoord.xy / resolution.xy - 0.5;',
    'float sx = 0.2*sin(25.0*p.y - time*5.0);',
    'float dy = 0.9/(5.0*max(abs(p.y-sx), 0.001));',
    'gl_FragColor = vec4(clamp(vec3((p.x+0.01)*dy, 0.01*dy, dy-1.65), 0.0, 1.0)*0.4, 1.0);',
    '}'
  ]);
  filter.setResolution(state.world.width, state.world.height);
  var bg = state.add.sprite();
  bg.width = state.world.width;
  bg.height = state.world.height;
  bg.filters = [filter];
  state.wave = filter;
}

module.exports = {
  create: function () {
    var state = this;
    this.physics.startSystem(Phaser.Physics.ARCADE);
    this.duel = new Duel();
    this.lastCall = null;
    this.callEvent = null;
    this.wave = null;
    backdrop(this);
    this.walls = directions.map(function (side, i) {
      var key = ['top_wall', 'right_wall', 'bottom_wall', 'left_wall'][i];
      var wall = state.add.sprite(i === 1 ? state.world.width - 1 : 0,
        i === 2 ? state.world.height - 1 : 0, key);
      state.physics.arcade.enable(wall);
      wall.body.immovable = true;
      wall.side = side;
      return wall;
    });
    this.marker = this.add.graphics(0, 0);
    this.players = [0, 1].map(function (i) {
      var player = state.add.sprite(320 + (i ? 64 : -64), 100, 'player' + (i + 1));
      player.anchor.setTo(0.5);
      player.scale.setTo(state.duel.sizes[i]);
      state.physics.arcade.enable(player);
      player.body.maxVelocity.setTo(350);
      player.body.drag.setTo(500);
      player.body.bounce.setTo(0.5);
      player.body.mass = 2;
      player.index = i;
      player.contacts = {};
      return player;
    });
    var keyboard = this.input.keyboard;
    this.controls = [keyboard.addKeys({up: 87, left: 65, down: 83, right: 68}),
      keyboard.createCursorKeys()];
    this.scores = [text(this, 70, 18, '', colors[0], 14), text(this, 570, 18, '', colors[1], 14)];
    this.refreshScore(0);
    this.refreshScore(1);
    this.status = text(this, 320, 18, 'READY  3', '#ffffff', 16);
    this.hints = [text(this, 256, 135, 'P1: WASD', colors[0], 14),
      text(this, 384, 135, 'P2: \u2191\u2193\u2190\u2192', colors[1], 14)];

    this.clips = {};
    ['music', 'claim', 'penalty', 'tap', 'get_ready', 'pixel1_wins', 'pixel2_wins']
      .concat(directions).forEach(function (name) { state.clips[name] = state.add.audio(name); });
    this.clips.music.loopFull(musicVolume);
    this.say('get_ready');
    this.time.events.add(1000, function () { this.status.text = 'SET  2'; }, this);
    this.time.events.add(2000, function () { this.status.text = 'SET  1'; }, this);
    this.callEvent = this.time.events.add(countdown, this.nextCall, this);
  },

  refreshScore: function (i) {
    this.scores[i].text = 'P' + (i + 1) + ' ' + binary(this.duel.sizes[i]);
  },

  say: function (name) {
    if (this.voice) { this.voice.stop(); }
    this.voice = this.clips[name];
    this.voice.onStop.addOnce(function () { this.clips.music.volume = musicVolume; }, this);
    this.clips.music.volume = 0.06;
    this.voice.play();
  },

  nextCall: function () {
    this.hints.forEach(function (label) { label.visible = false; });
    var choices = directions.filter(function (side) { return side !== this.lastCall; }, this);
    this.lastCall = choices[this.rnd.integerInRange(0, choices.length - 1)];
    this.duel.call(this.lastCall);
    this.status.text = 'GO ' + this.lastCall.toUpperCase();
    this.drawTarget(this.lastCall);
    this.say(this.lastCall);
    this.callEvent = this.time.events.add(callWindow, this.nextCall, this);
  },

  drawTarget: function (side) {
    var g = this.marker;
    g.clear();
    var horizontal = side === 'up' || side === 'down';
    var length = horizontal ? this.world.width : this.world.height;
    var edge = side === 'right' ? this.world.width - 2 : side === 'down' ? this.world.height - 2 : 2;
    var inward = side === 'up' || side === 'left' ? 1 : -1;
    function point(along, depth, move) {
      var cross = edge + inward * depth;
      g[move ? 'moveTo' : 'lineTo'](horizontal ? along : cross, horizontal ? cross : along);
    }
    g.lineStyle(3, 0xffffff, 1);
    point(0, 0, true);
    point(length, 0);
    for (var i = 16; i < length; i += 32) {
      point(i - 4, 3, true);
      point(i, 8);
      point(i + 4, 3);
    }
  },

  update: function () {
    if (this.wave) { this.wave.update(); }
    if (!this.lastCall || this.duel.winner !== null) { return; }
    this.players.forEach(function (player, i) {
      var keys = this.controls[i], body = player.body;
      body.acceleration.setTo(600 * (keys.right.isDown - keys.left.isDown),
        600 * (keys.down.isDown - keys.up.isDown));
      // Re-arm a contact only after the square has cleared the edge.
      if (body.x > 3) { player.contacts.left = false; }
      if (body.right < this.world.width - 3) { player.contacts.right = false; }
      if (body.y > 3) { player.contacts.up = false; }
      if (body.bottom < this.world.height - 3) { player.contacts.down = false; }
      this.physics.arcade.collide(player, this.walls, this.contact, null, this);
    }, this);
    this.physics.arcade.collide(this.players[0], this.players[1]);
  },

  contact: function (player, wall) {
    if (player.contacts[wall.side] || this.duel.winner !== null) { return; }
    player.contacts[wall.side] = true;
    var i = player.index, delta = this.duel.hit(i, wall.side);
    var x = wall.side === 'left' ? 3 : wall.side === 'right' ? this.world.width - 3 : player.x;
    var y = wall.side === 'up' ? 3 : wall.side === 'down' ? this.world.height - 3 : player.y;
    this.clips[delta < 0 ? 'claim' : delta > 0 ? 'penalty' : 'tap'].play();
    if (delta < 0) {
      this.marker.clear();
      this.time.events.remove(this.callEvent);
      this.status.text = 'P' + (i + 1) + ' CLAIMS!';
      for (var n = 0; n < 5; n++) {
        var angle = n * 2 * Math.PI / 5;
        var px = Phaser.Math.clamp(player.x, 16, this.world.width - 16);
        var py = Phaser.Math.clamp(player.y, 16, this.world.height - 16);
        this.spark(px + 14 * Math.cos(angle), py + 14 * Math.sin(angle), px, py, i, 260);
      }
      if (this.duel.winner === null) {
        this.callEvent = this.time.events.add(celebration, this.nextCall, this);
      }
    } else {
      this.spark(x, y, x + (wall.side === 'left' ? 8 : wall.side === 'right' ? -8 : 0),
        y + (wall.side === 'up' ? 8 : wall.side === 'down' ? -8 : 0), i, 140);
    }
    if (delta) {
      this.refreshScore(i);
      player.scale.setTo(this.duel.sizes[i]);
      var label = text(this, Phaser.Math.clamp(player.x, 35, this.world.width - 35),
        Phaser.Math.clamp(player.y - 20, 54, this.world.height - 16),
        'P' + (i + 1) + (delta < 0 ? ' -5' : ' +2'), colors[i], 14);
      this.fade(label, label.x, label.y - 14, 650);
    }
    if (this.duel.winner !== null) { this.finish(); }
  },

  fade: function (item, x, y, duration) {
    this.add.tween(item).to({x: x, y: y, alpha: 0}, duration, Phaser.Easing.Linear.None, true)
      .onComplete.addOnce(function () { item.destroy(); });
  },

  spark: function (x, y, endX, endY, i, duration) {
    var bit = this.add.graphics(x, y);
    bit.beginFill(tints[i]);
    bit.drawRect(-2, -2, 4, 4);
    bit.endFill();
    this.fade(bit, endX, endY, duration);
  },

  finish: function () {
    var winner = this.duel.winner;
    this.time.events.remove(this.callEvent);
    this.marker.clear();
    this.players.forEach(function (player) { player.body.moves = false; });
    this.status.text = 'PIXEL ' + (winner + 1) + ' WINS!';
    if (effects.flash) { this.camera.flash(tints[winner], 180); }
    if (effects.shake) { this.camera.shake(0.012, 180); }
    this.clips.music.stop();
    this.say('pixel' + (winner + 1) + '_wins');
    this.time.events.add(1800, function () { this.state.start('loading_screen'); }, this);
  },

  shutdown: function () {
    if (this.voice) { this.voice.stop(); }
    this.voice = null;
    Object.keys(this.clips).forEach(function (key) { this.clips[key].destroy(); }, this);
  }
};
