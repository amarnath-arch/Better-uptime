import { Router } from "express";
import prisma from "store";
import userAuth from "../../auth/userAuth";

const websiteRouter = Router();

websiteRouter.post("/create", userAuth, async (req, res) => {
  try {
    const { url } = req.body;
    if (!req.userId) {
      return res.status(403).json({
        error: "user Id not found",
      });
    }

    const website = await prisma.website.create({
      data: {
        url,
        user_id: req.userId,
      },
    });

    return res.status(200).json({
      message: "website added successfully",
      id: website.id,
    });
  } catch (err) {
    res.status(500).json({
      error: err,
    });
  }
});

websiteRouter.get("/:website_id", userAuth, async (req, res) => {
  try {
    const website_id = Number(req.params.website_id);
    if (!req.userId) {
      return res.status(403).json({
        error: "user Id not found",
      });
    }

    const website = await prisma.website.findFirst({
      where: {
        id: website_id,
        user_id: req.userId,
      },
    });

    return res.status(200).json({
      website: website,
      message: "fetched successfully",
    });
  } catch (err) {
    res.status(500).json({
      error: err,
    });
  }
});

export default websiteRouter;
