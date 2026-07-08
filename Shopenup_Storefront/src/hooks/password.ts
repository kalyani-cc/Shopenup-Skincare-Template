import { useMutation, UseMutationOptions } from "@tanstack/react-query";

export const useForgotPassword = (
  options?: UseMutationOptions<
    { state: "success" } | { state: "error"; error: string },
    Error,
    { email: string }
  >
) => {
  return useMutation({
    mutationKey: ["forgot-password"],
    mutationFn: async ({ email }) => {
      const { forgotPassword } = await import("@/lib/shopenup/password");
      return forgotPassword({ email });
    },
    ...options,
  });
};

export const useResetPassword = (
  options?: UseMutationOptions<
    | ({ email: string; token: string } & { state: "success" })
    | ({ email: string; token: string } & { state: "error"; error: string }),
    Error,
    {
      email: string;
      token: string;
      new_password: string;
      confirm_new_password: string;
    }
  >
) => {
  return useMutation({
    mutationKey: ["reset-password"],
    mutationFn: async ({
      email,
      token,
      new_password,
      confirm_new_password,
    }) => {
      const { resetPasswordWithToken } = await import("@/lib/shopenup/password");
      return resetPasswordWithToken(
        email,
        token,
        new_password,
        confirm_new_password
      );
    },
    ...options,
  });
};

export const useRequestPasswordReset = (
  options?: UseMutationOptions<
    { success: true } | { success: false; error: string },
    Error,
    void
  >
) => {
  return useMutation({
    mutationKey: ["request-password-reset"],
    mutationFn: async () => {
      const { requestPasswordReset } = await import("@/lib/shopenup/password");
      return requestPasswordReset();
    },
    ...options,
  });
};
