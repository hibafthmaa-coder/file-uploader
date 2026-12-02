
import crypto from "crypto";
import path from "path";
import { prisma } from "../lib/prisma.js";
import { supabase } from "../lib/supabase.js";

const BUCKET_NAME = "user-files";

// Display uploaded files and available folders
export async function showFiles(req, res, next) {
  try {
    const files = await prisma.file.findMany({
      where: { userId: req.user.id },
      include: { folder: true },
      orderBy: { uploadedAt: "desc" },
    });

    const folders = await prisma.folder.findMany({
      where: { userId: req.user.id },
      orderBy: { name: "asc" },
    });

    res.render("files/index", { files, folders });
  } catch (error) {
    next(error);
  }
}

// Display details of one file
export async function showFileDetails(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
      include: { folder: true },
    });

    if (!file) {
      return res.status(404).send("File not found.");
    }

    res.render("files/show", { file });
  } catch (error) {
    next(error);
  }
}

// Upload a file to Supabase Storage
export async function uploadFile(req, res, next) {
  let uploadedPath;

  try {
    if (!req.file) {
      return res.status(400).send("Please select a file.");
    }

    const folderId = req.body.folderId
      ? Number(req.body.folderId)
      : null;

    if (folderId !== null) {
      const folder = await prisma.folder.findFirst({
        where: {
          id: folderId,
          userId: req.user.id,
        },
      });

      if (!folder) {
        return res.status(400).send("Invalid folder selected.");
      }
    }

    const extension = path.extname(req.file.originalname);
    const storedName = `${crypto.randomUUID()}${extension}`;

    // Each user gets their own folder in Supabase Storage
    uploadedPath = `${req.user.id}/${storedName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(uploadedPath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    await prisma.file.create({
      data: {
        originalName: req.file.originalname,
        storedName,
        mimeType: req.file.mimetype,
        size: req.file.size,
        storagePath: uploadedPath,
        userId: req.user.id,
        folderId,
      },
    });

    res.redirect("/files");
  } catch (error) {
    // Remove the cloud file if the database save fails
    if (uploadedPath) {
      await supabase.storage
        .from(BUCKET_NAME)
        .remove([uploadedPath])
        .catch(() => {});
    }

    next(error);
  }
}

// Download a file using a temporary signed URL
export async function downloadFile(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
    });

    if (!file) {
      return res.status(404).send("File not found.");
    }

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(file.storagePath, 60);

    if (error) {
      throw error;
    }

    res.redirect(data.signedUrl);
  } catch (error) {
    next(error);
  }
}

// Delete a file from Supabase Storage and the database
export async function deleteFile(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
    });

    if (!file) {
      return res.status(404).send("File not found.");
    }

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([file.storagePath]);

    if (error) {
      throw error;
    }

    await prisma.file.delete({
      where: { id: file.id },
    });

    res.redirect("/files");
  } catch (error) {
    next(error);
  }
}
