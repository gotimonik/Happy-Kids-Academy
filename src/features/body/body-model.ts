import { BufferAttribute, BufferGeometry, Color, SRGBColorSpace } from "three";
import type { BodyLayer } from "@/lib/body/parts";

export interface BodyShape {
  /** The part's id, or for the outside layer the piece of the person ("skin", "shirt"…). */
  readonly id: string;
  readonly geometry: BufferGeometry;
  /** Outside only: which part each corner belongs to, as an index into `labels`. */
  readonly partOf?: Uint8Array;
}

export interface BodyModel {
  readonly shapes: readonly BodyShape[];
  readonly labels: readonly string[];
}

interface Header {
  readonly scale: number;
  readonly labels?: readonly string[];
  readonly parts: readonly { id: string; n: number; t: number; p: number; i: number; c: number; l?: number }[];
}

/**
 * Reads one layer of the body. The files are our own small format: a JSON
 * header, then whole-number positions, triangles and baked shading. Made from
 * MakeHuman (CC0) and BodyParts3D (CC BY 4.0) shapes.
 */
export async function loadBodyModel(layer: BodyLayer): Promise<BodyModel> {
  const response = await fetch(`/models/body/${layer}.bin`);
  if (!response.ok) throw new Error(`The ${layer} layer didn't load (${response.status}).`);
  const buffer = await response.arrayBuffer();
  const headerLength = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength))) as Header;
  const start = 4 + headerLength;
  const color = new Color();

  const shapes = header.parts.map((part): BodyShape => {
    const packed = new Int16Array(buffer, start + part.p, part.n * 3);
    const position = new Float32Array(packed.length);
    for (let i = 0; i < packed.length; i++) position[i] = (packed[i] ?? 0) / header.scale;

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setIndex(new BufferAttribute(new Uint16Array(buffer, start + part.i, part.t * 3), 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();

    // The outside is painted in full color. The other layers only store how shaded each corner is.
    const painted = part.l !== undefined;
    const stored = new Uint8Array(buffer, start + part.c, part.n * (painted ? 3 : 1));
    const colors = new Float32Array(part.n * 3);
    for (let i = 0; i < part.n; i++) {
      if (painted) {
        color.setRGB((stored[i * 3] ?? 0) / 255, (stored[i * 3 + 1] ?? 0) / 255, (stored[i * 3 + 2] ?? 0) / 255, SRGBColorSpace);
      } else {
        color.setScalar((stored[i] ?? 0) / 255);
      }
      color.toArray(colors, i * 3);
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));

    return {
      id: part.id,
      geometry,
      partOf: part.l === undefined ? undefined : new Uint8Array(buffer, start + part.l, part.n),
    };
  });

  return { shapes, labels: header.labels ?? [] };
}
