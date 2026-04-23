import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

export default function userAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    // get the token from the header
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(403).json({
        error: "invalid token",
      });
    }

    const user = jwt.verify(token, process.env.JWT_SECRET ?? "sec3et");
    req.userId = (user as JwtPayload).id;
    next();
  } catch (err) {
    return res.status(500).json({
      error: err,
    });
  }
}
