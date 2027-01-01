import { emojiArtSrc } from "@/lib/ui/emoji-art";
import { displayFont, loadImage, roundedRect } from "./progress-card";

/** Stars needed to earn it. */
export const CERTIFICATE_STARS = 15;
export const CERTIFICATE_FILENAME = "happy-kids-academy-certificate.png";

/** A4 on its side, at 150 dots per inch: sharp when printed, and light enough for older phones. */
const WIDTH = 1754;
const HEIGHT = 1240;
const INK = "#2B2550";
const PURPLE = "#6C5CE7";

export interface CertificateText {
  readonly name: string;
  readonly heading: string;
  readonly presentedTo: string;
  readonly reason: string;
  readonly date: string;
}

/** Fonts with letters for every language the app has; the browser picks per letter. */
function fontStack(): string {
  const gujarati = getComputedStyle(document.body).getPropertyValue("--font-baloo-gujarati").trim();
  return gujarati ? displayFont().replace("ui-rounded", `${gujarati}, ui-rounded`) : displayFont();
}

/** Draws the certificate on the device, as a picture that can be saved or printed. */
export async function renderCertificate(text: CertificateText): Promise<string> {
  const font = fontStack();
  const everything = Object.values(text).join("");
  await Promise.all([800, 600].map((weight) => document.fonts.load(`${weight} 80px ${font}`, everything))).catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  const centerX = WIDTH / 2;

  ctx.fillStyle = "#FFFDF5";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (const [inset, color, width] of [
    [40, PURPLE, 26],
    [78, "#FFC93C", 10],
  ] as const) {
    roundedRect(ctx, inset, inset, WIDTH - inset * 2, HEIGHT - inset * 2, 56);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  async function picture(emoji: string, x: number, y: number, size: number, turn = 0) {
    const src = emojiArtSrc(emoji);
    const image = src ? await loadImage(src).catch(() => null) : null;
    if (!image || !ctx) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function line(value: string, y: number, size: number, color: string, weight = 800, maxWidth = WIDTH - 420) {
    if (!ctx) return;
    let fitted = size;
    ctx.font = `${weight} ${fitted}px ${font}`;
    while (ctx.measureText(value).width > maxWidth && fitted > 24) {
      fitted -= 2;
      ctx.font = `${weight} ${fitted}px ${font}`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = color;
    ctx.fillText(value, centerX, y);
  }

  await picture("🏆", centerX, 225, 210);
  await picture("🌟", 215, 215, 130, -0.2);
  await picture("🌟", WIDTH - 215, 215, 130, 0.2);
  await picture("🎈", 205, 980, 170, -0.1);
  await picture("🎓", WIDTH - 215, 990, 180, 0.1);

  line(text.heading, 455, 92, PURPLE);
  line(text.presentedTo, 550, 44, INK, 600);
  line(text.name, 715, 150, "#D9378E");
  ctx.fillStyle = "#FFC93C";
  roundedRect(ctx, centerX - 420, 760, 840, 8, 4);
  ctx.fill();
  line(text.reason, 860, 50, INK, 600);
  line(text.date, 1010, 42, INK, 600, 760);
  line("Happy Kids Academy", 1090, 50, PURPLE, 800, 760);

  return canvas.toDataURL("image/png");
}
