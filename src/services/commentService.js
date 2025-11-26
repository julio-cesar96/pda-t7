import prisma from "../config/prisma.js";

export const commentService = {
  async createComment(commentData, userId) {
    const { content, postId } = commentData;

    // Verificar se o usuário está ativo
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new Error("User is inactive or not found");
    }

    // Verificar se o post existe e está publicado
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new Error("Post not found");
    }

    if (!post.isPublished) {
      throw new Error("Cannot comment on unpublished post");
    }

    // Criar comentário
    const comment = await prisma.comment.create({
      data: {
        content: content.trim(),
        userId,
        postId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return comment;
  },

  async getCommentsByPost(postId, filters, userId) {
    const { page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    // Verificar se o post existe
    const post = await prisma.post.findUnique({
      where: { id: parseInt(postId) },
    });

    if (!post) {
      throw new Error("Post not found");
    }

    // Buscar apenas comentários aprovados, exceto os do próprio usuário
    const where = {
      postId: parseInt(postId),
      OR: [
        { isApproved: true },
        { userId: userId }, // Usuário vê seus próprios comentários não aprovados
      ],
    };

    const [comments, count] = await Promise.all([
      prisma.comment.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return {
      comments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: take,
      },
    };
  },

  async getMyComments(userId, filters) {
    const { page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = { userId };

    const [comments, count] = await Promise.all([
      prisma.comment.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          post: {
            select: {
              id: true,
              title: true,
              isPublished: true,
            },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    return {
      comments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: take,
      },
    };
  },

  async updateComment(commentId, commentData, userId) {
    const { content } = commentData;

    // Buscar comentário
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(commentId) },
    });

    if (!comment) {
      throw new Error("Comment not found");
    }

    // Verificar propriedade
    if (comment.userId !== userId) {
      throw new Error("You can only edit your own comments");
    }

    // Atualizar
    const updatedComment = await prisma.comment.update({
      where: { id: parseInt(commentId) },
      data: {
        content: content.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return updatedComment;
  },

  async deleteComment(commentId, userId) {
    // Buscar comentário
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(commentId) },
    });

    if (!comment) {
      throw new Error("Comment not found");
    }

    // Verificar propriedade
    if (comment.userId !== userId) {
      throw new Error("You can only delete your own comments");
    }

    // Deletar
    await prisma.comment.delete({
      where: { id: parseInt(commentId) },
    });

    return { message: "Comment deleted successfully" };
  },

  async approveComment(commentId) {
    // Buscar comentário
    const comment = await prisma.comment.findUnique({
      where: { id: parseInt(commentId) },
    });

    if (!comment) {
      throw new Error("Comment not found");
    }

    // Toggle aprovação
    const updatedComment = await prisma.comment.update({
      where: { id: parseInt(commentId) },
      data: {
        isApproved: !comment.isApproved,
      },
    });

    return {
      message: `Comment ${
        updatedComment.isApproved ? "approved" : "unapproved"
      } successfully`,
      isApproved: updatedComment.isApproved,
    };
  },
};
