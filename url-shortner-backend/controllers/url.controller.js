import { shortenPostRequestBodySchema } from "../validation/request.validation.js";
import { createShortURL } from "../services/url.service.js";
import { urlTable } from "../models/url.model.js";
import { db } from "../db/index.js";
import { and, eq } from "drizzle-orm";

export const UrlShorten = async (req, res) => {
  const validationResult = await shortenPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error });
  }

  try {
    const result = await createShortURL({
      url: validationResult.data.url,
      code: validationResult.data.code,
      userId: req.user.id,
    });

    return res.status(201).json(result);
  } catch (err) {
    if (err.message === "SHORT_CODE_EXISTS") {
      return res.status(409).json({
        message: "Short code already exists, try another one",
      });
    }

    console.error(err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const UrlShortCode = async (req, res) => {
  const code = req.params.shortCode;

  const [result] = await db
    .select({
      targetURL: urlTable.targetURL,
    })
    .from(urlTable)
    .where(eq(urlTable.shortCode, code));

  if (!result) {
    return res.status(404).json({ error: "Invalid URL" });
  }

  return res.redirect(result.targetURL);
};

export const GetAllURLs = async (req, res) => {
  const codes = await db
    .select()
    .from(urlTable)
    .where(eq(urlTable.userId, req.user.id));

  return res.json({ codes });
};

export const DeleteUrl = async (req, res) => {
  const id = req.params.id;
  await db
    .delete(urlTable)
    .where(and(eq(urlTable.id, id), eq(urlTable.userId, req.user.id)));

  return res.json({ deleted: true });
};
