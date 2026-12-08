// The physical scrollbar contains only published stops. Adjacent stops retain the
// authored timing of their camera flight. A gap joins two complete stage views.
export function sceneRoute(stops, end, settings) {
  const keys = Object.keys(stops);
  const sections = settings.program?.sections || {};
  const active = keys.filter(key => {
    if (key === 'fin' && sections.after === true && settings.program?.archive?.length) return true;
    if (key === 'memo') return (sections.memo ?? settings.memoryOn) !== false;
    return sections[key] !== false;
  });
  if (!active.length) active.push('main');
  const points = active.map((key, i) => ({
    key, scene: stops[key], position: 0,
    adjacent: i === 0 || keys.indexOf(key) === keys.indexOf(active[i - 1]) + 1,
  }));
  for (let i = 1; i < points.length; i++) {
    const p = points[i], prev = points[i - 1];
    p.position = prev.position + (p.adjacent ? p.scene - prev.scene : .5);
  }
  const last = points.at(-1);
  const tail = last.key === 'fin' ? end - last.scene : .4;
  function sceneAt(position) {
    for (let i = 1; i < points.length; i++) {
      const p = points[i], prev = points[i - 1];
      if (position < p.position) return p.adjacent ? prev.scene + Math.max(0, position - prev.position)
        : position < (p.position + prev.position) / 2 ? prev.scene : p.scene;
    }
    return last.scene + (last.key === 'fin' ? Math.max(0, position - last.position) : 0);
  }
  function positionAt(scene) {
    for (let i = 1; i < points.length; i++) {
      const p = points[i], prev = points[i - 1];
      if (scene <= p.scene) return p.adjacent ? prev.position + Math.max(0, scene - prev.scene)
        : scene < (p.scene + prev.scene) / 2 ? prev.position : p.position;
    }
    return last.position + Math.max(0, scene - last.scene);
  }
  function crossesGap(a, b) {
    return points.some((p, i) => i && !p.adjacent && Math.min(a,b) <= points[i-1].scene + .01 && Math.max(a,b) >= p.scene - .01);
  }
  return { keys: active, enabled: key => active.includes(key), sceneAt, positionAt, crossesGap, end: last.position + tail };
}
