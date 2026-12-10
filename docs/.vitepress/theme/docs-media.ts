export function darkMediaSource(source: string): string {
  if (/^(data:|blob:)/.test(source)) return source;
  const boundary = source.search(/[?#]/);
  const file = boundary < 0 ? source : source.slice(0, boundary);
  const suffix = boundary < 0 ? '' : source.slice(boundary);
  if (/-dark\.[^/]+$/.test(file)) return source;
  const extension = file.lastIndexOf('.');
  return extension > file.lastIndexOf('/')
    ? `${file.slice(0, extension)}-dark${file.slice(extension)}${suffix}`
    : source;
}

export function mediaAspectRatio(
  width: number | string,
  height: number | string,
): string | undefined {
  const w = Number(width);
  const h = Number(height);
  return w > 0 && h > 0 ? `${w} / ${h}` : undefined;
}
