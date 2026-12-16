const MAX_EDGE = 1600;

/**
 * Browser only. Reads the GPS position first (re-encoding drops EXIF), then
 * downscales so phone photos fit within the upload limit.
 */
export async function preparePhoto(file: File) {
  const { gps } = await import("exifr");
  const position = await gps(file).catch(() => undefined);
  const coords =
    position && Number.isFinite(position.latitude) && Number.isFinite(position.longitude)
      ? { lat: position.latitude, lon: position.longitude }
      : null;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { image: file, coords };

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  return { image: blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file, coords };
}
