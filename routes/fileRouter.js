
import { Router } from "express";
import upload from "../config/multer.js";

import {
  showFiles,
  showFileDetails,
  uploadFile,
  downloadFile,
  deleteFile,
} from "../controllers/fileController.js";

const router = Router();

router.get("/", showFiles);
router.post("/upload", upload.single("file"), uploadFile);

// File details
router.get("/:id", showFileDetails);

// Download and delete
router.get("/:id/download", downloadFile);
router.post("/:id/delete", deleteFile);

export default router;
