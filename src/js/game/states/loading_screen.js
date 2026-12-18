var effects = require('../effects');

module.exports = {
  create: function () {
    this.logo = this.make.bitmapData();
    this.logo.load('logo');
    this.raster = new Phaser.Rectangle(0, 0, this.logo.width, this.cache.getImage('raster').height);
    this.add.tween(this.raster).to({y: this.logo.height - this.raster.height}, 2000,
      Phaser.Easing.Sinusoidal.InOut, true, 0, -1, true);
    var title = this.add.image(320, 4, this.logo);
    title.anchor.x = 0.5;
    title.crop(new Phaser.Rectangle(0, 0, title.width, 138));
    title.scale.setTo(0.5);
    title.smoothed = false;
    var state = this;
    function label(x, y, text, color) {
      var item = state.add.text(x, y, text, {font: 'bold 14px Courier New', fill: color});
      item.anchor.setTo(0.5);
      return item;
    }
    label(320, 87, 'Race to the called wall. First there shrinks by 5.', '#ffffff');
    label(320, 106, 'Wrong wall grows you by 2. Reach zero to win.', '#ffffff');
    label(320, 145, 'PRESS SPACE TO DUEL', '#ffffff');
    function toggle(name, key, x) {
      var button = label(x, 179, '', '#cccccc');
      function refresh() {
        button.text = '[' + key + '] ' + name.toUpperCase() + ': ' + (effects[name] ? 'ON' : 'OFF');
      }
      function change() { effects.toggle(name); refresh(); }
      refresh();
      button.inputEnabled = true;
      button.events.onInputDown.add(change);
      state.input.keyboard.addKey(Phaser.Keyboard[key]).onDown.add(change);
    }
    toggle('shake', 'S', 220);
    toggle('flash', 'F', 420);
    this.input.keyboard.addKey(Phaser.Keyboard.SPACEBAR).onDown.addOnce(function () {
      state.state.start('game');
    });
  },
  update: function () {
    this.logo.alphaMask('raster', 'logo', this.raster);
  },
  shutdown: function () {
    this.logo.destroy();
    this.input.keyboard.removeKey(Phaser.Keyboard.S);
    this.input.keyboard.removeKey(Phaser.Keyboard.F);
    this.input.keyboard.removeKey(Phaser.Keyboard.SPACEBAR);
  }
};
