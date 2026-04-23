import { Router } from "express";
import userRouter from "./user/user.route";
import websiteRouter from "./website/website.route";

const indexRouter = Router();

indexRouter.use("/user", userRouter);
indexRouter.use("/website", websiteRouter);

export default indexRouter;
