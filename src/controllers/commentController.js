import { commentService } from "../services/commentService.js";

export const commentController = {
  async create(req, res) {
    try {
      const comment = await commentService.createComment(
        req.body,
        req.user.id
      );

      res.status(201).json({
        success: true,
        message: "Comment created successfully",
        data: comment,
      });
    } catch (error) {
      console.error("Error creating comment:", error);

      if (error.message === "Post not found") {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      if (error.message === "Cannot comment on unpublished post") {
        return res.status(400).json({
          success: false,
          message: "Cannot comment on unpublished post",
        });
      }

      if (error.message === "User is inactive or not found") {
        return res.status(403).json({
          success: false,
          message: "User is inactive or not found",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  async getByPost(req, res) {
    try {
      const data = await commentService.getCommentsByPost(
        req.params.postId,
        req.query,
        req.user.id
      );

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Error fetching comments:", error);

      if (error.message === "Post not found") {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  async getMyComments(req, res) {
    try {
      const data = await commentService.getMyComments(req.user.id, req.query);

      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Error fetching my comments:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  async update(req, res) {
    try {
      const comment = await commentService.updateComment(
        req.params.id,
        req.body,
        req.user.id
      );

      res.json({
        success: true,
        message: "Comment updated successfully",
        data: comment,
      });
    } catch (error) {
      console.error("Error updating comment:", error);

      if (error.message === "Comment not found") {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      if (error.message === "You can only edit your own comments") {
        return res.status(403).json({
          success: false,
          message: "You can only edit your own comments",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  async delete(req, res) {
    try {
      await commentService.deleteComment(req.params.id, req.user.id);

      res.json({
        success: true,
        message: "Comment deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting comment:", error);

      if (error.message === "Comment not found") {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      if (error.message === "You can only delete your own comments") {
        return res.status(403).json({
          success: false,
          message: "You can only delete your own comments",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },

  async approve(req, res) {
    try {
      const result = await commentService.approveComment(req.params.id);

      res.json({
        success: true,
        message: result.message,
        data: { isApproved: result.isApproved },
      });
    } catch (error) {
      console.error("Error approving comment:", error);

      if (error.message === "Comment not found") {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
};
