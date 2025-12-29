import { db } from "../db/index.js";
import { urlTable } from "../models/index.js";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function createShortURL({ url, code, userId }) {
  const shortCode = code ?? nanoid(6);

  const existing = await db
    .select()
    .from(urlTable)
    .where(eq(urlTable.shortCode, shortCode))
    .limit(1);

  if (existing.length > 0) {
    const error = new Error("SHORT_CODE_EXISTS");
    error.status = 409;
    throw error;
  }

  try {
    const [result] = await db
      .insert(urlTable)
      .values({
        shortCode,
        targetURL: url,
        userId,
      })
      .returning({
        id: urlTable.id,
        shortCode: urlTable.shortCode,
        targetURL: urlTable.targetURL,
      });

    return result;
  } catch (err) {
    if (err.code === "23505") {
      const error = new Error("SHORT_CODE_EXISTS");
      error.status = 409;
      throw error;
    }
    throw err;
  }
}
