"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@stitchmate/ui/Button";
import { FormError, FormField } from "@stitchmate/ui/Form";
import { Input } from "@stitchmate/ui/Input";
import { motion } from "motion/react";
import { signUp, upgradeGuestAccount } from "@/actions/auth";
import { type User } from "@/lib/userTypes";
import { type ActionResponse } from "@/shared/actionResponse";
import { Link } from "@/shared/ui/Link";
import { Logo } from "@/shared/ui/Logo";

const initialState: ActionResponse = {
  success: false,
  message: "",
  error: undefined,
};

export function SignupForm({ user }: { user: User | null }) {
  const router = useRouter();

  const [state, formAction, pending] = useActionState<ActionResponse, FormData>(
    async (prev: ActionResponse, formData: FormData) => {
      try {
        let result;
        if (user && user.role === "guest") {
          result = await upgradeGuestAccount(formData);
        } else {
          result = await signUp(formData);
        }
        if (result.success) {
          console.log("Account created successfully");
          router.push("/");
        }
        return result;
      } catch (error) {
        console.error("Sign up error:", error);
        return {
          success: false,
          message: "An error occurred while signing up",
          error: "Failed to sign up",
        };
      }
    },
    initialState,
  );
  return (
    <motion.div
      className="mb-6 flex w-[calc(100vw_-_2rem)] flex-1 flex-col items-center justify-center gap-6 self-center sm:w-xs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Logo />
      <h1 className="mb-4 text-center text-xl font-medium">
        Sign up for Stitchmate
      </h1>

      <form className="grid w-full gap-6" action={formAction}>
        <FormField>
          <label htmlFor="email">Enter your email</label>
          <Input
            className="h-12"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@email.com"
            disabled={pending}
            aria-describedby="email-error"
            required
          />
          <FormError id="email-error">{state?.errors?.email}</FormError>
        </FormField>
        <FormField>
          <label htmlFor="password">Set a password</label>
          <Input
            className="h-12"
            id="password"
            name="password"
            type="password"
            autoComplete="password"
            placeholder="********"
            minLength={12}
            aria-describedby="password-error"
            required
          />
          <FormError id="password-error">{state?.errors?.password}</FormError>
        </FormField>
        <Button
          type="submit"
          variant="accent"
          size="large"
          className="mt-3 w-full"
        >
          Create Account
        </Button>
        {state?.error && (
          <FormError className="text-center text-destructive">
            {state.message}
          </FormError>
        )}
      </form>
      <p className="flex items-center justify-center gap-2 text-muted-foreground">
        Have an account?
        <Link href="/login">Login here</Link>
      </p>
    </motion.div>
  );
}
