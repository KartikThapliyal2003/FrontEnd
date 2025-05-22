import { z } from "zod";

export const userLoginSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .required();

export const userRegisterSchema = z
  .object({
    name: z.string(),
    email: z.string().email({ message: "Invalid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .required();

export type UserLoginType = z.infer<typeof userLoginSchema>;
export type UserRegisterType = z.infer<typeof userRegisterSchema>;
