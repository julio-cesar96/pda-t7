import { Router } from "express";
import { commentController } from "../controllers/commentController.js";
import { validate } from "../middlewares/validate.js";
import { commentValidation } from "../validations/commentValidation.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

// Comment routes (all protected)
router.post(
  "/comments",
  authenticate,
  validate(commentValidation.create),
  commentController.create
);

router.get(
  "/posts/:postId/comments",
  authenticate,
  validate(commentValidation.getByPost),
  commentController.getByPost
);

router.get(
  "/comments/me",
  authenticate,
  validate(commentValidation.getMyComments),
  commentController.getMyComments
);

router.put(
  "/comments/:id",
  authenticate,
  validate(commentValidation.update),
  commentController.update
);

router.delete(
  "/comments/:id",
  authenticate,
  validate(commentValidation.delete),
  commentController.delete
);

router.patch(
  "/comments/:id/approve",
  authenticate,
  validate(commentValidation.approve),
  commentController.approve
);

export default router;
