"use client"

import React, { useState, useEffect } from "react"
import { HttpTypes } from "@shopenup/types"
import { useQueryClient } from "@tanstack/react-query"

import { Form, InputField } from "@components/Forms"
import { codeFormSchema } from "@modules/cart/components/discount-code"
import { SubmitButton } from "@modules/common/components/submit-button"
import { useApplyPromotions } from "hooks/cart"
import { withReactQueryProvider } from "@lib/util/react-query"
import { convertToLocale } from "@lib/util/money"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const applyPromotions = useApplyPromotions()
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const { promotions = [] } = cart
  const activePromotion = promotions.length > 0 ? promotions[0] : null;

  // Clear error messages when promotions are removed (when activePromotion becomes null)
  useEffect(() => {
    if (!activePromotion) {
      setError(null)
      setSuccess(null)
    }
  }, [activePromotion])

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

  const handleRemovePromotion = async () => {
    // Clear error and success messages when removing promotion
    setError(null)
    setSuccess(null)
    
    // Remove all promotion codes
    await applyPromotions.mutateAsync([])
  }
  const discountAmount = (cart as any).discount_subtotal ?? 0;
  const discountPercentage = activePromotion?.application_method?.type === 'percentage' 
    ? activePromotion.application_method.value 
    : null;

  return (
    <>
      {activePromotion ? (
      <div className="mb-6">
      <div className="flex flex-col md:flex-row items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3 md:p-4 gap-4">
        
        {/* Left content */}
        <div className="flex items-center gap-3 ">
          <svg
            className="w-5 h-5 text-gray-900 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
    
          <span className="font-semibold text-gray-900 text-base">
            {activePromotion.application_method?.type === 'percentage'
              ? `${activePromotion.application_method.value}% off applied!`
              : activePromotion.application_method?.type === 'fixed'
              ? `₹${activePromotion.application_method.value} off applied!`
              : 'Discount applied!'}
          </span>
    
          <span className="bg-gray-100 text-gray-900 text-xs px-3 py-1 rounded">
            Code: {activePromotion.code}
          </span>
        </div>
    
        {/* Right button */}
        <button
          onClick={handleRemovePromotion}
          className="text-red-600 text-sm font-medium hover:underline whitespace-nowrap"
          type="button"
        >
          Remove
        </button>
      </div>
    </div>
    
      ) : (
        <Form onSubmit={addPromotionCode} schema={codeFormSchema}>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <InputField
                name="code"
                inputProps={{
                  autoFocus: false,
                  className:
                    "block px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent flex-1",
                }}
                placeholder="Voucher"
                className="flex-1"
              />
              <SubmitButton className="bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors whitespace-nowrap">
                Apply
              </SubmitButton>
            </div>
            {/* Success message below input */}
            {success && (
              <div className="flex items-center gap-2 mt-1 p-3 bg-green-50 border border-green-200 rounded-lg">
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
              <div className="flex items-center gap-2 mt-1 p-3 bg-red-50 border border-red-200 rounded-lg">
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
      )}
    </>
  )
}

export default withReactQueryProvider(DiscountCode)
