export async function engrave(svg: SVGSVGElement, canvas: HTMLCanvasElement) {
  const ratio = Math.min(2, devicePixelRatio);
  const width = Math.round(svg.clientWidth * ratio);
  const height = Math.round(svg.clientHeight * ratio);
  if (!width || !height || canvas.width === width && canvas.height === height) return;
  const source = svg.cloneNode(true) as SVGSVGElement;
  source.setAttribute("width", String(width));
  source.setAttribute("height", String(height));
  const photo = new Image();
  photo.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(source));
  await photo.decode();
  if (!canvas.isConnected || Math.round(svg.clientWidth * ratio) !== width) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(photo, 0, 0);
  const pixels = ctx.getImageData(0, 0, width, height);
  const { data } = pixels;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (!data[i + 3] || data[i]! - data[i + 1]! > 45) continue;
      const grain = .25 * Math.random() + .75 * (2 + Math.sin((x * 1.7 + y) / ratio) + Math.sin((y * 1.7 - x) / ratio)) / 4;
      const light = data[i]! / 255;
      const ink = (.73 * (light > grain ? 1 : 0) + .27 * light);
      data[i] = 10 + ink * 239;
      data[i + 1] = 9 + ink * 233;
      data[i + 2] = 9 + ink * 223;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  canvas.hidden = false;
}
