import {
  mongoIdSchema,
  userAddressInputSchema,
  userAddressUpdateSchema,
  userProfileUpdateSchema,
} from "@tasteiy/shared";
import { Router } from "express";
import { z } from "zod";
import { requireUser } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import * as controller from "./controller.js";

const addressIdParam = z.object({ addressId: mongoIdSchema });

const userRouter = Router();
userRouter.use(requireUser);

userRouter.get("/profile", controller.getProfile);
userRouter.patch("/profile", validate(userProfileUpdateSchema), controller.updateProfile);

userRouter.post("/addresses", validate(userAddressInputSchema), controller.addAddress);
userRouter.patch(
  "/addresses/:addressId",
  validate(addressIdParam, "params"),
  validate(userAddressUpdateSchema),
  controller.updateAddress
);
userRouter.delete(
  "/addresses/:addressId",
  validate(addressIdParam, "params"),
  controller.deleteAddress
);

userRouter.get("/orders", controller.listOrders);

export default userRouter;
