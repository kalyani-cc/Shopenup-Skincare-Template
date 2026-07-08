"use client"

import React, { useState } from "react"
import { HttpTypes } from "@shopenup/types"
import { useQueryClient } from "@tanstack/react-query"

import { Form, InputField } from "@components/Forms"
import { twMerge } from "tailwind-merge"
import { SubmitButton } from "@modules/common/components/submit-button"
import { z } from "zod"
import { useApplyPromotions } from "hooks/cart"
import { withReactQueryProvider } from "@lib/util/react-query"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
  className?: string
}

export const codeFormSchema = z.object({
  code: z.string().min(1),
})

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart, className }) => {
  const applyPromotions = useApplyPromotions()
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const { promotions = [] } = cart
  const addPromotionCode = async (values: { code: string }) => {
    if (!values.code) {
      return
    }

    setError(null) // Clear previous error
    setSuccess(null) // Clear previous success message

    // Count promotions before applying new code
    const prevCount = promotions.length
    const enteredCode = values.code.trim()

    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    codes.push(enteredCode)

    try {
      await applyPromotions.mutateAsync(codes)
      
      // Wait for cart to refetch after invalidation
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Check if promotion was actually applied
      const newCart: any = await queryClient.fetchQuery({
        queryKey: ["cart"],
      })

      const newPromotions = newCart?.promotions || []
      const newCount = newPromotions.length

      // Check if the entered code is in the promotions array
      const codeApplied = newPromotions.some((p: any) => p.code === enteredCode)


      // If count didn't increase or code is not in promotions → invalid code
      if (newCount === prevCount || !codeApplied) {
        setError("Invalid or non-applicable discount code. Please check the code and try again.")
        setSuccess(null)
      } else {
        // Clear error and show success if code was successfully applied
        setError(null)
        setSuccess("Discount code applied successfully!")
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err: any) {
      // Display error message from backend or default message
      console.error("Promotion error:", err)
      const errorMessage = err?.message || "Invalid or non-applicable discount code"
      setError(errorMessage)
    }
  }

  return (
    <Form onSubmit={addPromotionCode} schema={codeFormSchema}>
      <div className={twMerge("flex flex-col gap-1 mt-10", className)}>
        <div className="flex gap-2">
          <InputField
            name="code"
            inputProps={{ autoFocus: false, uiSize: "md" }}
            placeholder="Discount code"
            className="flex flex-1 flex-col"
          />
          <SubmitButton>Apply</SubmitButton>
        </div>
        {/* Success message below input */}
        {success && (
          <div className="flex items-center gap-2 mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-green-600 text-sm font-medium">
              {success}
            </p>
          </div>
        )}
        {/* Error message below input */}
        {error && (
          <div className="flex items-center gap-2 mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-600 text-sm font-medium">
              {error}
            </p>
          </div>
        )}
      </div>
    </Form>
  )
}

export default withReactQueryProvider(DiscountCode)
