/**
 * Client-side image resizer for admin instructor profile photo uploads.
 * Resizes JPG/PNG/WebP images proportionally to max 400px width/height
 * and outputs compact WebP data URL (falling back to JPEG if unsupported).
 */
export interface ResizedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  kb: number;
}

const MAX_DIMENSION = 400;

export async function resizeProfilePhotoFile(file: File): Promise<ResizedImageResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error("JPG, PNG, WebP 형식의 이미지 파일만 업로드할 수 있습니다.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("원본 이미지 크기는 15MB 이하만 지원합니다.");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("이미지 파일을 읽을 수 없습니다."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("손상되었거나 지원하지 않는 이미지 형식입니다."));
    el.src = rawDataUrl;
  });

  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (targetW > MAX_DIMENSION || targetH > MAX_DIMENSION) {
    if (targetW >= targetH) {
      targetH = Math.max(1, Math.round((targetH * MAX_DIMENSION) / targetW));
      targetW = MAX_DIMENSION;
    } else {
      targetW = Math.max(1, Math.round((targetW * MAX_DIMENSION) / targetH));
      targetH = MAX_DIMENSION;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("브라우저 캔버스 초기화에 실패했습니다.");
  }

  // White background fill for transparent PNGs converted cleanly
  ctx.fillStyle = "#F8FAFC";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let dataUrl = canvas.toDataURL("image/webp", 0.85);
  if (!dataUrl.startsWith("data:image/webp")) {
    dataUrl = canvas.toDataURL("image/jpeg", 0.86);
  }

  const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);
  return {
    dataUrl,
    width: targetW,
    height: targetH,
    kb: Math.max(1, Math.round(approxBytes / 1024)),
  };
}
