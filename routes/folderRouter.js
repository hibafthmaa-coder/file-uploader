import { Router } from "express";

import {
  showFolders,
  createFolder,
  deleteFolder,
} from "../controllers/folderController.js";

const router = Router();

router.get("/", (req, res, next) => {
  console.log("FOLDER ROUTE REACHED");
  showFolders(req, res, next);
});

router.post("/create", createFolder);
router.post("/:id/delete", deleteFolder);

export default router;