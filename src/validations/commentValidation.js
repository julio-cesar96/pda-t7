import { z } from "zod";

export const commentValidation = {
  create: z.object({
    body: z.object({
      content: z
        .string({
          required_error: "Content is required",
          invalid_type_error: "Content must be a string",
        })
        .min(1, "Content cannot be empty")
        .max(1000, "Content must not exceed 1000 characters")
        .trim(),
      postId: z
        .number({
          required_error: "PostId is required",
          invalid_type_error: "PostId must be a number",
        })
        .int("PostId must be an integer")
        .positive("PostId must be positive"),
    }),
  }),

  update: z.object({
    params: z.object({
      id: z
        .string()
        .regex(/^\d+$/, "ID must be a valid number")
        .transform(Number),
    }),
    body: z.object({
      content: z
        .string()
        .min(1, "Content cannot be empty")
        .max(1000, "Content must not exceed 1000 characters")
        .trim()
        .optional(),
    }),
  }),

  getById: z.object({
    params: z.object({
      id: z
        .string()
        .regex(/^\d+$/, "ID must be a valid number")
        .transform(Number),
    }),
  }),

  getByPost: z.object({
    params: z.object({
      postId: z
        .string()
        .regex(/^\d+$/, "PostId must be a valid number")
        .transform(Number),
    }),
    query: z.object({
      page: z
        .string()
        .regex(/^\d+$/, "Page must be a valid number")
        .transform(Number)
        .refine((val) => val > 0, "Page must be greater than 0")
        .optional(),
      limit: z
        .string()
        .regex(/^\d+$/, "Limit must be a valid number")
        .transform(Number)
        .refine(
          (val) => val > 0 && val <= 100,
          "Limit must be between 1 and 100"
        )
        .optional(),
    }),
  }),

  getMyComments: z.object({
    query: z.object({
      page: z
        .string()
        .regex(/^\d+$/, "Page must be a valid number")
        .transform(Number)
        .refine((val) => val > 0, "Page must be greater than 0")
        .optional(),
      limit: z
        .string()
        .regex(/^\d+$/, "Limit must be a valid number")
        .transform(Number)
        .refine(
          (val) => val > 0 && val <= 100,
          "Limit must be between 1 and 100"
        )
        .optional(),
    }),
  }),

  approve: z.object({
    params: z.object({
      id: z
        .string()
        .regex(/^\d+$/, "ID must be a valid number")
        .transform(Number),
    }),
  }),

  delete: z.object({
    params: z.object({
      id: z
        .string()
        .regex(/^\d+$/, "ID must be a valid number")
        .transform(Number),
    }),
  }),
};
