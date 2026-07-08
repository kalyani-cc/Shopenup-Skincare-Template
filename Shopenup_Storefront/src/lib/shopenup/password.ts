import { z } from "zod";
import { sdk } from "@/lib/config";
import { getAuthHeaders } from "@/lib/shopenup/cookies";

export const forgotPasswordFormSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordStateSchema = z.object({
  email: z.string().email(),
  token: z.string(),
});

const resetPasswordFormSchema = z.object({
  type: z.literal("reset"),
  current_password: z.string().min(6),
  new_password: z.string().min(6),
  confirm_new_password: z.string().min(6),
});

const forgotPasswordSchema = z.object({
  type: z.literal("forgot"),
  new_password: z.string().min(6),
  confirm_new_password: z.string().min(6),
});

const resetPasswordPayloadSchema = z.discriminatedUnion("type", [
  resetPasswordFormSchema,
  forgotPasswordSchema,
]);

export type ResetPasswordPayload = z.infer<typeof resetPasswordPayloadSchema>;

export async function forgotPassword(
  formData: z.infer<typeof forgotPasswordFormSchema>
): Promise<
  { state: "success" } | { state: "error"; error: string }
> {
  try {
    await sdk.auth.resetPassword("customer", "emailpass", {
      identifier: formData.email.trim(),
    });

    return { state: "success" };
  } catch {
    return {
      state: "error",
      error: "Failed to send reset email. Please try again.",
    };
  }
}

export async function resetPassword(
  currentState: z.infer<typeof resetPasswordStateSchema>,
  formData: ResetPasswordPayload
): Promise<
  z.infer<typeof resetPasswordStateSchema> &
    ({ state: "success" } | { state: "error"; error: string })
> {
  const validatedState = resetPasswordStateSchema.parse(currentState);

  if (formData.type === "reset") {
    try {
      await sdk.auth.login("customer", "emailpass", {
        email: validatedState.email,
        password: formData.current_password,
      });
    } catch {
      return {
        ...validatedState,
        state: "error",
        error: "Wrong password",
      };
    }
  }

  try {
    await sdk.auth.updateProvider(
      formData.type === "reset" ? "logged-in-customer" : "customer",
      "emailpass",
      {
        email: validatedState.email,
        password: formData.new_password,
      },
      validatedState.token
    );

    return {
      ...validatedState,
      state: "success",
    };
  } catch {
    return {
      ...validatedState,
      state: "error",
      error: "Failed to update password. The link may have expired.",
    };
  }
}

export async function requestPasswordReset(): Promise<
  { success: true } | { success: false; error: string }
> {
  const customer = await sdk.client
    .fetch<{ customer: { email?: string } }>(`/store/customers/me`, {
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    })
    .then(({ customer: currentCustomer }) => currentCustomer)
    .catch(() => null);

  if (!customer?.email) {
    return {
      success: false,
      error: "No customer found",
    };
  }

  try {
    await sdk.auth.resetPassword("logged-in-customer", "emailpass", {
      identifier: customer.email,
    });

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Failed to send reset email. Please try again.",
    };
  }
}

export async function resetPasswordWithToken(
  email: string,
  token: string,
  newPassword: string,
  confirmPassword: string
) {
  if (newPassword !== confirmPassword) {
    return {
      email,
      token,
      state: "error" as const,
      error: "Passwords must match.",
    };
  }

  if (newPassword.length < 6) {
    return {
      email,
      token,
      state: "error" as const,
      error: "Password must be at least 6 characters long.",
    };
  }

  return resetPassword(
    { email, token },
    {
      type: "forgot",
      new_password: newPassword,
      confirm_new_password: confirmPassword,
    }
  );
}
