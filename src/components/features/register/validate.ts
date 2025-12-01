import { z } from "zod";

export const SignUpSchema = z
  .object({
    name: z.string().min(4, { message: "Must be at least 4 characters" }),
    email: z.email({ message: "Invalid email address" }),
    password: z.string().min(8, {
      message: "Must be at least 8 characters",
    }),
    confirmPassword: z.string().min(8, {
      message: "Must be at least 8 characters",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type SignUpValues = z.infer<typeof SignUpSchema>;
