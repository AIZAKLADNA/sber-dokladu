import sharp from "sharp";

/**
 * Zmenší/zkomprimuje fotku dokladu na rozumnou velikost pro uložení
 * (šetří místo na Disku i přenos dat) při zachování čitelnosti textu.
 */
export async function compressDokladImage(input: Buffer): Promise<{ buffer: Buffer; mimeType: string }> {
  const buffer = await sharp(input)
    .rotate() // narovná podle EXIF orientace z mobilu
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 78 })
    .toBuffer();

  return { buffer, mimeType: "image/jpeg" };
}
