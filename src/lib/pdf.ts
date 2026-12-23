/** The smallest PDF that shows one JPEG: five objects, a cross-reference table, done. */
export function jpegToPdf(jpeg: ArrayBuffer, width: number, height: number) {
  const parts: BlobPart[] = [];
  const offsets: number[] = [];
  let length = 0;
  const add = (part: string | ArrayBuffer) => {
    parts.push(part);
    length += typeof part === "string" ? part.length : part.byteLength;
  };
  const object = (body: string) => {
    offsets.push(length);
    add(`${offsets.length} 0 obj\n${body}\nendobj\n`);
  };
  const draw = `q ${width} 0 0 ${height} 0 0 cm /I Do Q`;

  add("%PDF-1.4\n");
  object("<</Type/Catalog/Pages 2 0 R>>");
  object("<</Type/Pages/Kids[3 0 R]/Count 1>>");
  object(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${width} ${height}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`);
  object(`<</Length ${draw.length}>>stream\n${draw}\nendstream`);
  offsets.push(length);
  add(
    `5 0 obj\n<</Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.byteLength}>>stream\n`,
  );
  add(jpeg);
  add("\nendstream\nendobj\n");
  const table = length;
  const rows = offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("");
  add(`xref\n0 6\n0000000000 65535 f \n${rows}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
