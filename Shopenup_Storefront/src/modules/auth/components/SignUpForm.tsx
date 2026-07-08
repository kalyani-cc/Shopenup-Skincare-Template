"use client";

import * as React from "react";

import { SubmitButton } from "@modules/common/components/submit-button";
import { Form, InputField } from "@components/Forms";
import { z } from "zod";
import { signupFormSchema, useSignup } from "hooks/customer";
import { withReactQueryProvider } from "@lib/util/react-query";

export const SignUpForm = withReactQueryProvider(() => {
  const { mutateAsync, isPending, data } = useSignup();

  const onSubmit = async (values: z.infer<typeof signupFormSchema>) => {
    await mutateAsync(values);
  };

  return (
    <div className="w-full flex justify-center py-10 md:py-16">
      <div className="w-full max-w-md bg-white border border-gray-200 shadow-sm rounded-xl p-6 md:p-10">
        
        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold">Welcome To Bazaar</h2>
        </div>

        <Form onSubmit={onSubmit} schema={signupFormSchema}>
          {({ watch }) => {
            const formData = watch();
            const isDisabled = !Object.values(formData).some((value) => value);

            return (
              <div className="flex flex-col gap-5">
                {/* First + Last name */}
                <div className="flex gap-4">
                  <InputField
                    placeholder="First Name"
                    name="first_name"
                    className="flex-1 h-11 rounded-md border-gray-300"
                    inputProps={{ autoComplete: "given-name" }}
                  />
                  <InputField
                    placeholder="Last Name"
                    name="last_name"
                    className="flex-1 h-11 rounded-md border-gray-300"
                    inputProps={{ autoComplete: "family-name" }}
                  />
                </div>

                {/* Email */}
                <InputField
                  placeholder="Email or Phone Number"
                  name="email"
                  className="h-11 rounded-md border-gray-300"
                  type="email"
                  inputProps={{ autoComplete: "email" }}
                />

                {/* Phone */}
                <InputField
                  placeholder="Phone"
                  name="phone"
                  className="h-11 rounded-md border-gray-300"
                  type="tel"
                  inputProps={{ autoComplete: "tel" }}
                />

                {/* Password */}
                <InputField
                  placeholder="Password"
                  name="password"
                  type="password"
                  className="h-11 rounded-md border-gray-300"
                  inputProps={{ autoComplete: "new-password" }}
                />

                {/* Confirm password */}
                <InputField
                  placeholder="Retype Password"
                  name="confirm_password"
                  type="password"
                  className="h-11 rounded-md border-gray-300"
                  inputProps={{ autoComplete: "new-password" }}
                />

                {/* Error */}
                {data?.error && (
                  <p className="text-red-500 text-sm">{data.error}</p>
                )}

                {/* Register button */}
                <SubmitButton
                  isDisabled={isDisabled}
                  isPending={isPending}
                  className="w-full h-11 bg-black text-white rounded-md text-sm font-medium"
                >
                  Create An Account
                </SubmitButton>
              </div>
            );
          }}
        </Form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-gray-300"></div>
          <span className="px-4 text-sm text-gray-500">or</span>
          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        {/* Social Buttons */}
        <div className="flex flex-col gap-3">
          <button className="w-full h-11 border border-gray-300 rounded-md text-sm font-medium flex items-center justify-center gap-2">
            Continue With Facebook
          </button>
          <button className="w-full h-11 border border-gray-300 rounded-md text-sm font-medium flex items-center justify-center gap-2">
            Continue With Google
          </button>
        </div>

        {/* Login */}
        <p className="text-center mt-6 text-sm">
          Already have an account?
          <a href="/login" className="ml-1 underline font-medium">
            Login
          </a>
        </p>
      </div>
    </div>
  );
});
