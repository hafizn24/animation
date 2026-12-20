// Pure frame sampler for a scene's cast paths and keyed ball, mirroring the
// closed-form interpolation in TableauDirector. 2D overlays (pitch radar,
// goal banners) read the same play the 3D tableau renders, with no state.

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export const PITCH = { halfL: 34, halfW: 22 };

export function sampleScenePositions(scene, localFrame) {
  const lf = Number(localFrame) || 0;
  const cast = (scene.cast ?? []).map((a) => {
    let x, z;
    const p = a.path;
    if (Array.isArray(p) && p.length) {
      if (lf <= p[0][0]) { x = p[0][1]; z = p[0][2]; }
      else if (lf >= p[p.length - 1][0]) { x = p[p.length - 1][1]; z = p[p.length - 1][2]; }
      else {
        let i = 0;
        while (i < p.length - 2 && lf > p[i + 1][0]) i++;
        const u = (lf - p[i][0]) / Math.max(1, p[i + 1][0] - p[i][0]);
        x = p[i][1] + (p[i + 1][1] - p[i][1]) * u;
        z = p[i][2] + (p[i + 1][2] - p[i][2]) * u;
      }
    } else {
      x = a.position?.[0] ?? 0;
      z = a.position?.[1] ?? 0;
    }
    return {
      x, z,
      club: a.club ?? null,
      number: a.number ?? null,
      id: a.id ?? null,
      kind: a.kind ?? 'player',
    };
  });

  let ball = null;
  const keys = scene.ball?.keys;
  if (Array.isArray(keys) && keys.length) {
    if (lf <= keys[0][0]) ball = keys[0].slice(1, 4);
    else if (lf >= keys[keys.length - 1][0]) ball = keys[keys.length - 1].slice(1, 4);
    else {
      let i = 0;
      while (i < keys.length - 2 && lf > keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1];
      const t = clamp01((lf - a[0]) / Math.max(1, b[0] - a[0]));
      if (a[2] <= 0.25 && b[2] <= 0.25) {
        const e = 1 - Math.pow(1 - t, 2);
        ball = [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * e);
      } else {
        const arc = scene.ball?.arc ?? Math.max(0.25, Math.hypot(b[1] - a[1], b[3] - a[3]) * 0.07);
        ball = [
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t + 4 * arc * t * (1 - t),
          a[3] + (b[3] - a[3]) * t,
        ];
      }
    }
  }
  return { cast, ball };
}
