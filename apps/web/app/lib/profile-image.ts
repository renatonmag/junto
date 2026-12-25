/** Throws when the browser can't show this URL as an image. */
export async function checkImage(url: string) {
  const image = new Image()
  image.src = url
  await image.decode()
}

/** The canvas as a small image file, without the metadata of the original, such as where a photo was taken. */
export async function toImageFile(canvas: HTMLCanvasElement): Promise<Blob> {
  // Browsers that can't write WebP make a PNG instead
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.9))
  if (!blob) throw new Error('Could not convert the image')
  return blob
}
