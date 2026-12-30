/** Longest edge of an uploaded picture. Plenty for a full-width hero on a 4K screen; keeps files small and the site fast. */
export const MAX_EDGE = 2000;
/** Files already this small (and not oversized) are uploaded untouched. */
const KEEP_AS_IS_BYTES = 600_000;
/** Server limit is 3 MB; stay clear of it. */
const TARGET_BYTES = 2_400_000;

export function fitWithin(width: number, height: number, max = MAX_EDGE) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Shrink a phone/camera photo in the browser before upload (a 6 MB photo becomes a few hundred KB). */
export async function prepareImage(file: File): Promise<Blob> {
  if (!OK_TYPES.includes(file.type)) throw new Error("Please choose a JPG, PNG or WebP picture.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file); // honours the photo's rotation
  } catch {
    throw new Error("That file couldn't be read as a picture.");
  }
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  if (width === bitmap.width && file.size <= KEEP_AS_IS_BYTES) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process pictures. Try another browser.");
  ctx.fillStyle = "#fff"; // transparent PNGs become white instead of black
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  for (const quality of [0.86, 0.72, 0.58]) {
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (blob && blob.size <= TARGET_BYTES) return blob;
  }
  throw new Error("That picture is too large even after shrinking. Please choose a smaller one.");
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(new Error("Couldn't read the picture."));
    r.readAsDataURL(blob);
  });
}
