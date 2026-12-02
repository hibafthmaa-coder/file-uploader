
import { prisma } from "../lib/prisma.js";

// Display all folders belonging to the logged-in user
export async function showFolders(req, res, next) {
  try {
    const folders = await prisma.folder.findMany({
      where: {
        userId: req.user.id,
      },
      include: {
        _count: {
          select: {
            files: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.render("folders/index", {
      folders,
    });
  } catch (error) {
    console.error("FOLDER ERROR:", error);
    next(error);
  }
}

// Create a new folder
export async function createFolder(req, res, next) {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).send("Folder name is required.");
    }

    await prisma.folder.create({
      data: {
        name,
        userId: req.user.id,
      },
    });

    res.redirect("/folders");
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(400).send("A folder with this name already exists.");
    }

    next(error);
  }
}

// Delete a folder
export async function deleteFolder(req, res, next) {
  try {
    const folder = await prisma.folder.findFirst({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
    });

    if (!folder) {
      return res.status(404).send("Folder not found.");
    }

    await prisma.folder.delete({
      where: {
        id: folder.id,
      },
    });

    res.redirect("/folders");
  } catch (error) {
    next(error);
  }
}
