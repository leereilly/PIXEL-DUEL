var effects = {};
['shake', 'flash'].forEach(function (name) {
  effects[name] = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  try {
    var saved = window.localStorage.getItem('pixel-duel.' + name);
    if (saved !== null) { effects[name] = saved === 'on'; }
  } catch (ignore) {}
});

effects.toggle = function (name) {
  effects[name] = !effects[name];
  try {
    window.localStorage.setItem('pixel-duel.' + name, effects[name] ? 'on' : 'off');
  } catch (ignore) {}
};

module.exports = effects;
