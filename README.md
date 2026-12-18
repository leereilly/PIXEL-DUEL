# PIXEL DUEL

![](https://cloud.githubusercontent.com/assets/121322/25311549/8d63ce22-27b8-11e7-9a0b-beb3fe5b7917.gif)

## Play the game

The latest release is playable on https://leereilly.itch.io/pixel-duel.

The latest build in the `/docs` folder is always playable at http://leereilly.net/PIXEL-DUEL/.

**How to duel:** Press Space. Player 1 uses WASD; Player 2 uses the arrow keys.
After the countdown, race to the edge marked with white chevrons. The first
pixel there shrinks by 5. Hitting a wrong wall grows you by 2. Between calls,
all walls are neutral. Reach size zero to win, or let your rival grow past 200.
The binary counters show how much size you have left.

On the title screen, click **Shake** or **Flash** (or press **S** or **F**) to
toggle each victory effect independently. Both settings are saved locally.

## Building locally

* Install the project's various NPM dependencies:

```
npm install
```

* Spin up a development server:

```
grunt
```

## Warning

This is `#jamcode`; there be ~~dragons~~ bugs and limited playability!

## Credits

* Built with [Phaser](https://phaser.io).
* Whipped up with [phaser-js-boilerplate](https://github.com/lukewilde/phaser-js-boilerplate)
* Sounds effects:
 * [Medium Far Explosion](http://freesound.org/people/unfa/sounds/156499/) by unfa
 * [Trippy Chippy Loop](http://freesound.org/people/zagi2/sounds/205885/) by zagi2
