import { Router } from "express";
import prisma from "store";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userRouter = Router();

userRouter.post("/sign-up", async (req, res) => {
  // get the body
  try {
    const { email, password } = req.body;

    // use zod to parse the body

    // check if user already exisits in the db
    const user = await prisma.user.findFirst({
      where: {
        email: email,
      },
    });

    if (user) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    // hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create the user
    const createdUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    // create the token and return it
    const token = jwt.sign(
      {
        id: createdUser.id,
      },
      process.env.JWT_SECRET ?? "sec3et",
    );

    return res.status(200).json({
      message: "Signed Up Successfully",
      token: token,
    });
  } catch (er) {
    return res.status(500).json({
      error: er,
    });
  }
});

userRouter.post("/sign-in", async (req, res) => {
  // get the body
  try {
    const { email, password } = req.body;

    // use zod to parse the body

    // check if user already exisits in the db
    const foundUser = await prisma.user.findFirst({
      where: {
        email: email,
      },
    });

    if (!foundUser) {
      return res.status(403).json({
        error: "User does not exist",
      });
    }

    const matchedPassword = await bcrypt.compare(password, foundUser.password);

    if (!matchedPassword) {
      return res.status(403).json({
        error: "Password is wrong",
      });
    }

    // create the token and return it
    const token = jwt.sign(
      {
        id: foundUser.id,
      },
      process.env.JWT_SECRET ?? "sec3et",
    );

    return res.status(200).json({
      message: "Signed In Successfully",
      token: token,
    });
  } catch (er) {
    return res.status(500).json({
      error: er,
    });
  }
});

export default userRouter;
