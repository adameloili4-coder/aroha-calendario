// El cristal de la maqueta y el de la vista sin WebGL usan el mismo encuadre.
export const glassWidth = 1.61;
export const glassHeight = 1.085;
const aspect = glassWidth / glassHeight;

export function tvFrame(points, time, sourceAspect) {
  let degrees = 0, center = .5;
  if (points?.length) {
    // Calcularlo desde el tiempo del fotograma también permite saltar o retroceder.
    const next = points.findIndex(([at]) => at > time);
    const start = next < 0 ? points[points.length - 1] : points[Math.max(0, next - 1)];
    const end = points[next] ?? start;
    const t = start === end ? 0 : (time - start[0]) / (end[0] - start[0]);
    const blend = t*t*(3 - 2*t);
    degrees = start[1] + (end[1] - start[1])*blend;
    center = (start[2] ?? .5)*(1 - blend) + (end[2] ?? .5)*blend;
  }

  // La diagonal del cristal también tiene que caber durante un giro.
  const angle = degrees*Math.PI/180;
  const c = Math.cos(angle), s = Math.sin(angle);
  const width = aspect*Math.abs(c) + Math.abs(s);
  const height = aspect*Math.abs(s) + Math.abs(c);
  const scale = Math.max(width/sourceAspect, height);
  const limit = height/(2*scale);
  const y = Math.max(limit, Math.min(1 - limit, center));
  // Al grabar de lado las caras quedan junto al borde superior.
  const x = Math.max(.455, width/(2*sourceAspect*scale));

  // Coordenadas inversas del cristal al vídeo. En WebGL, V crece hacia arriba.
  const a = aspect*c/(sourceAspect*scale), b = -s/(sourceAspect*scale);
  const d = aspect*s/scale, e = c/scale;
  return {
    angle, x, y, zoom: scale*sourceAspect/aspect,
    uv: [a, b, x-(a+b)/2, d, e, 1-y-(d+e)/2, 0, 0, 1]
  };
}
