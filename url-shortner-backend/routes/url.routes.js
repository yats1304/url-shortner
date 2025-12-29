import express from "express";
import * as controller from "../controllers/url.controller.js";
import { ensureAuthentication } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/shorten", ensureAuthentication, controller.UrlShorten);

router.get("/codes", ensureAuthentication, controller.GetAllURLs);

router.delete("/:id", ensureAuthentication, controller.DeleteUrl)

router.get("/:shortCode", controller.UrlShortCode);

export default router;
