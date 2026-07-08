import { HttpTypes } from "@shopenup/types"
import React, { useEffect, useState } from "react"

import { CountrySelectField, InputField, StateSelectField } from "@components/Forms"
import CountrySelect from "@modules/checkout/components/country-select"
import StateSelect from "@modules/checkout/components/state-select"
import CitySelect from "@modules/checkout/components/city-select"
import { Button } from "@components/Button"
import {
  UiCheckbox,
  UiCheckboxBox,
  UiCheckboxLabel,
  UiCheckboxCard,
} from "@components/ui/Checkbox"
import { useFormContext, useWatch } from "react-hook-form"
import { useAddressMutation } from "hooks/customer"
import { toast } from "sonner"
import { useAppContext } from "@context/AppContext"

const ShippingAddress = ({
  customer,
  cart,
  checked,
  onChange,
}: {
  customer: HttpTypes.StoreCustomer | null
  cart: HttpTypes.StoreCart | null
  checked: boolean
  onChange: () => void
}) => {
  const [showNewAddressForm, setShowNewAddressForm] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: boolean }>({})
  const [isChecked, setIsChecked] = useState(checked)
  const addAddress = useAddressMutation()
  const { pincode: globalPincode, setPincode } = useAppContext()

  const { setValue, control, setError, clearErrors, formState } = useFormContext()

  // Sync local state with checked prop
  React.useEffect(() => {
    setIsChecked(checked)
  }, [checked])

  // Helper function to check if country is India (case-insensitive)
  const isIndia = (countryCode: string | undefined | null): boolean => {
    if (!countryCode) return false;
    return countryCode.toUpperCase() === 'IN';
  };



  // Validation functions
  const validatePhoneNumber = (phone: string) => {
    // Indian phone number validation: +91 followed by 10 digits, or 10 digits starting with 6-9
    const phoneRegex = /^(\+91[6-9]\d{9}|[6-9]\d{9})$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const validatePostalCode = (postalCode: string, countryCode: string | undefined | null): boolean => {
    const trimmed = postalCode.trim();
    
    if (!trimmed) return false;
    
    if (isIndia(countryCode)) {
      // Indian postal code: exactly 6 digits, cannot start with 0
      // Must be all digits, first digit must be 1-9
      if (trimmed.length !== 6) return false;
      // Check if all characters are digits
      if (!/^\d+$/.test(trimmed)) return false;
      // Check if first digit is not 0
      return /^[1-9]\d{5}$/.test(trimmed);
    }
    // For other countries, basic validation (3-10 alphanumeric characters)
    return /^[a-zA-Z0-9]{3,10}$/.test(trimmed);
  };

  const validateName = (name: string) => {
    // Name should start with a letter and contain only letters, spaces, hyphens, apostrophes
    // Minimum 2 characters, maximum 50 characters
    const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]{1,49}$/;
    return nameRegex.test(name.trim());
  };

  const formData = useWatch({ control })
  const countryCode = useWatch({ control, name: "shipping_address.country_code" })
  const newAddressCountryCode = useWatch({ control, name: "new_address.country_code" })
  const shippingPostalCode = useWatch({ control, name: "shipping_address.postal_code" })
  const newAddressPostalCode = useWatch({ control, name: "new_address.postal_code" })

  // Auto-populate shipping address postal_code from global pincode when available
  useEffect(() => {
    if (globalPincode && globalPincode.length === 6) {
      // Only auto-populate if shipping address postal_code is empty
      if (!formData.shipping_address?.postal_code || formData.shipping_address.postal_code.length === 0) {
        setValue("shipping_address.postal_code", globalPincode)
      }
    }
  }, [globalPincode, setValue])

  // Update global pincode when shipping address postal_code changes
  useEffect(() => {
    if (shippingPostalCode && shippingPostalCode.length === 6 && shippingPostalCode !== globalPincode) {
      setPincode(shippingPostalCode)
    }
  }, [shippingPostalCode, globalPincode, setPincode])

  // Update global pincode when new address postal_code changes (if user is adding new address)
  useEffect(() => {
    if (showNewAddressForm && newAddressPostalCode && newAddressPostalCode.length === 6 && newAddressPostalCode !== globalPincode) {
      setPincode(newAddressPostalCode)
    }
  }, [newAddressPostalCode, showNewAddressForm, globalPincode, setPincode])
  const shippingFirstName = useWatch({ control, name: "shipping_address.first_name" })
  const shippingLastName = useWatch({ control, name: "shipping_address.last_name" })
  const shippingAddress1 = useWatch({ control, name: "shipping_address.address_1" })
  const shippingPhone = useWatch({ control, name: "shipping_address.phone" })
  const shippingProvince = useWatch({ control, name: "shipping_address.province" })
  const shippingCity = useWatch({ control, name: "shipping_address.city" })

  // Function to validate all shipping address fields (for direct form)
  const validateShippingAddressForm = (): boolean => {
    // Only validate if customer has no saved addresses (using direct form)
    if (!customer?.addresses?.length) {
      const errors: {[key: string]: boolean} = {};
      
      if (!shippingFirstName?.trim()) {
        errors.shipping_first_name = true;
        setError('shipping_address.first_name', { type: 'required', message: 'First name is required' });
      } else if (!validateName(shippingFirstName)) {
        errors.shipping_first_name = true;
        setError('shipping_address.first_name', { type: 'pattern', message: 'Invalid first name format' });
      } else {
        clearErrors('shipping_address.first_name');
      }
      
      if (!shippingLastName?.trim()) {
        errors.shipping_last_name = true;
        setError('shipping_address.last_name', { type: 'required', message: 'Last name is required' });
      } else if (!validateName(shippingLastName)) {
        errors.shipping_last_name = true;
        setError('shipping_address.last_name', { type: 'pattern', message: 'Invalid last name format' });
      } else {
        clearErrors('shipping_address.last_name');
      }
      
      if (!shippingAddress1?.trim()) {
        errors.shipping_address_1 = true;
        setError('shipping_address.address_1', { type: 'required', message: 'Address is required' });
      } else {
        clearErrors('shipping_address.address_1');
      }
      
      if (!shippingPhone?.trim()) {
        errors.shipping_phone = true;
        setError('shipping_address.phone', { type: 'required', message: 'Phone number is required' });
      } else if (!validatePhoneNumber(shippingPhone)) {
        errors.shipping_phone = true;
        setError('shipping_address.phone', { type: 'pattern', message: 'Invalid phone number format' });
      } else {
        clearErrors('shipping_address.phone');
      }
      
      if (!countryCode) {
        errors.shipping_country = true;
        setError('shipping_address.country_code', { type: 'required', message: 'Country is required' });
      } else {
        clearErrors('shipping_address.country_code');
      }
      
      if (!shippingProvince) {
        errors.shipping_province = true;
        setError('shipping_address.province', { type: 'required', message: 'State/Province is required' });
      } else {
        clearErrors('shipping_address.province');
      }
      
      if (isIndia(countryCode) && !shippingCity?.trim()) {
        errors.shipping_city = true;
        setError('shipping_address.city', { type: 'required', message: 'City is required' });
      } else {
        clearErrors('shipping_address.city');
      }
      
      if (!shippingPostalCode?.trim()) {
        errors.shipping_postal_code = true;
        setError('shipping_address.postal_code', { type: 'required', message: 'Postal code is required' });
      } else if (!validatePostalCode(shippingPostalCode, countryCode)) {
        errors.shipping_postal_code = true;
        setError('shipping_address.postal_code', { 
          type: 'pattern', 
          message: isIndia(countryCode) ? 'Invalid PIN code format' : 'Invalid postal code format' 
        });
      } else {
        clearErrors('shipping_address.postal_code');
      }
      
      if (Object.keys(errors).length > 0) {
        setValidationErrors(prev => ({...prev, ...errors}));
        return false;
      }
    }
    
    return true;
  };


  // Auto-validate when form is submitted (only for direct form, not saved addresses)
  useEffect(() => {
    if (!customer?.addresses?.length && formState.isSubmitted) {
      validateShippingAddressForm();
    }
  }, [shippingFirstName, shippingLastName, shippingAddress1, shippingPhone, countryCode, shippingProvince, shippingCity, shippingPostalCode, formState.isSubmitted])

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
      | { target: { name: string; value: string } }
  ) => {
    setValue(e.target.name, e.target.value)
  }


  // Immediate initialization when component mounts with form data
  React.useEffect(() => {
    if (formData.shipping_address && customer?.addresses?.length && !selectedAddressId) {
      initializeSelectedAddress()
    }
  }, []) // Run only once on mount

  // Force re-initialization when form data changes (e.g., when clicking "Change")
  React.useEffect(() => {
    if (formData.shipping_address && customer?.addresses?.length) {
      const found = initializeSelectedAddress()
    }
  }, [formData.shipping_address?.first_name, formData.shipping_address?.last_name, formData.shipping_address?.address_1])

  // Function to find and set the correct selectedAddressId based on current form data
  const initializeSelectedAddress = () => {
    if (formData.shipping_address && customer?.addresses?.length) {
      const matchingAddress = customer.addresses.find((a) => {
        return (
          a.first_name === formData.shipping_address?.first_name &&
          a.last_name === formData.shipping_address?.last_name &&
          a.address_1 === formData.shipping_address?.address_1 &&
          a.address_2 === formData.shipping_address?.address_2 &&
          a.city === formData.shipping_address?.city &&
          a.postal_code === formData.shipping_address?.postal_code &&
          a.country_code === formData.shipping_address?.country_code &&
          a.province === formData.shipping_address?.province &&
          a.phone === formData.shipping_address?.phone
        )
      })

      if (matchingAddress) {
        setSelectedAddressId(matchingAddress.id)
        return true
      }
    }
    return false
  }

  useEffect(() => {
    // Only initialize if we don't have form data yet (first time load)
    if (customer?.addresses?.length && !selectedAddressId && !formData.shipping_address) {
      const defaultAddress = customer.addresses.find((a) => a.is_default_shipping) || customer.addresses[0]

      setSelectedAddressId(defaultAddress.id)

      // Also set the form data
      const regionCountry = cart?.region?.countries?.find(
        (c) => c.iso_2 === defaultAddress.country_code
      )

      // If country not found in region, use the first available country as fallback
      let countryCodeToUse = defaultAddress.country_code || ""
      if (!regionCountry && cart?.region?.countries?.length) {
        const fallbackCountry = cart.region.countries[0]
        countryCodeToUse = fallbackCountry.iso_2 || ""
      }

      const addressData = {
        first_name: defaultAddress.first_name || "",
        last_name: defaultAddress.last_name || "",
        address_1: defaultAddress.address_1 || "",
        address_2: defaultAddress.address_2 || "",
        company: defaultAddress.company || "",
        postal_code: defaultAddress.postal_code || "",
        city: defaultAddress.city || "",
        country_code: countryCodeToUse || "",
        province: defaultAddress.province || "",
        phone: defaultAddress.phone || "",
      }

      setValue("shipping_address", addressData)
      
      // Update global pincode if postal_code is valid
      if (defaultAddress.postal_code && defaultAddress.postal_code.length === 6) {
        setPincode(defaultAddress.postal_code)
      }
    }

    // If cart has shipping address, try to match it (only if no form data exists)
    if (cart?.shipping_address && customer?.addresses?.length && !formData.shipping_address) {
      const matchingAddress = customer.addresses.find((a) => {
        return (
          a.first_name === cart.shipping_address?.first_name &&
          a.last_name === cart.shipping_address?.last_name &&
          a.address_1 === cart.shipping_address?.address_1 &&
          a.address_2 === cart.shipping_address?.address_2 &&
          a.city === cart.shipping_address?.city &&
          a.postal_code === cart.shipping_address?.postal_code &&
          a.country_code === cart.shipping_address?.country_code &&
          a.province === cart.shipping_address?.province &&
          a.phone === cart.shipping_address?.phone
        )
      })

      if (matchingAddress) {
        setSelectedAddressId(matchingAddress.id)
      }
    }
  }, [cart, customer, setValue, formData.shipping_address])

  // Initialize selectedAddressId when form data is available (e.g., when clicking "Change")
  useEffect(() => {
    if (formData.shipping_address && customer?.addresses?.length) {
      const found = initializeSelectedAddress()
      if (found) {
        setIsInitialized(true)
      }
    }
  }, [formData.shipping_address, customer?.addresses])

  // Sync selectedAddressId when form data changes
  useEffect(() => {
    if (formData.shipping_address && customer?.addresses?.length) {
      const matchingAddress = customer.addresses.find((a) => {
        return (
          a.first_name === formData.shipping_address?.first_name &&
          a.last_name === formData.shipping_address?.last_name &&
          a.address_1 === formData.shipping_address?.address_1 &&
          a.address_2 === formData.shipping_address?.address_2 &&
          a.city === formData.shipping_address?.city &&
          a.postal_code === formData.shipping_address?.postal_code &&
          a.country_code === formData.shipping_address?.country_code &&
          a.province === formData.shipping_address?.province &&
          a.phone === formData.shipping_address?.phone
        )
      })

      if (matchingAddress && matchingAddress.id !== selectedAddressId) {
        setSelectedAddressId(matchingAddress.id)
      } else if (!matchingAddress && selectedAddressId) {
        // If no matching address found but we have a selectedAddressId, clear it
        setSelectedAddressId(null)
      }
    }
  }, [formData.shipping_address, customer?.addresses])

  // Reset initialization when customer changes
  useEffect(() => {
    setIsInitialized(false)
    setSelectedAddressId(null)
  }, [customer?.id])

  // Sync selectedAddressId with form data changes
  // useEffect(() => {
  //   if (formData.shipping_address && customer?.addresses?.length) {
  //     const currentAddress = customer.addresses.find((a) => {
  //       return (
  //         a.first_name === formData.shipping_address?.first_name &&
  //         a.last_name === formData.shipping_address?.last_name &&
  //         a.address_1 === formData.shipping_address?.address_1 &&
  //         a.address_2 === formData.shipping_address?.address_2 &&
  //         a.city === formData.shipping_address?.city &&
  //         a.postal_code === formData.shipping_address?.postal_code &&
  //         a.country_code === formData.shipping_address?.country_code &&
  //         a.province === formData.shipping_address?.province &&
  //         a.phone === formData.shipping_address?.phone
  //       )
  //     })

  //     if (currentAddress && currentAddress.id !== selectedAddressId) {
  //       setSelectedAddressId(currentAddress.id)
  //     }
  //   }
  // }, [formData.shipping_address, customer?.addresses, selectedAddressId])
  useEffect(() => {

    if (formData.shipping_address && customer?.addresses?.length) {
      const currentAddress = customer.addresses.find((a) => {
        return (
          a.first_name === formData.shipping_address?.first_name &&
          a.last_name === formData.shipping_address?.last_name &&
          a.address_1 === formData.shipping_address?.address_1 &&
          a.address_2 === formData.shipping_address?.address_2 &&
          a.city === formData.shipping_address?.city &&
          a.postal_code === formData.shipping_address?.postal_code &&
          a.country_code === formData.shipping_address?.country_code &&
          a.province === formData.shipping_address?.province &&
          a.phone === formData.shipping_address?.phone
        )
      })

      if (currentAddress && currentAddress.id !== selectedAddressId) {
        setSelectedAddressId(currentAddress.id)
      }
    }
    // Remove selectedAddressId from dependencies
  }, [formData.shipping_address, customer?.addresses])


  return (
    <>
      {customer &&
        customer.addresses &&
        customer.addresses.length > 0 ? (
        <div className="space-y-4 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 mb-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Select Delivery Address</h3>
            <Button
              variant="outline"
              size="sm"
              className="text-gray-900 border-gray-200 hover:bg-gray-50 w-full sm:w-auto"
              onPress={() => {
                setShowNewAddressForm(true)
              }}
            >
              Add New Address
            </Button>
          </div>

          <div className="space-y-4" key={`address-list-${selectedAddressId}-${formData.shipping_address?.first_name}`}>
            {customer?.addresses?.map((address) => {
              const isSelected = address.id === selectedAddressId

              return (
                <div
                  key={address.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${isSelected
                    ? 'border-gray-900 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}
                  onClick={() => {
                    setSelectedAddressId(address.id)

                    // Update the form
                    const addressData = {
                      first_name: address.first_name || "",
                      last_name: address.last_name || "",
                      address_1: address.address_1 || "",
                      address_2: address.address_2 || "",
                      company: address.company || "",
                      postal_code: address.postal_code || "",
                      city: address.city || "",
                      country_code: address.country_code || "",
                      province: address.province || "",
                      phone: address.phone || "",
                    }

                    setValue("shipping_address", addressData)

                    // Update global pincode if postal_code is valid
                    if (address.postal_code && address.postal_code.length === 6) {
                      setPincode(address.postal_code)
                    }
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-1 ${isSelected
                      ? 'border-gray-900 bg-gray-900'
                      : 'border-gray-300'
                      }`}>
                      {isSelected && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-2">
                        {[address.first_name, address.last_name].filter(Boolean).join(" ")}
                      </h4>
                      <div className="text-gray-800 space-y-1">
                        <p>{address.address_1}</p>
                        {address.address_2 && <p>{address.address_2}</p>}
                        <p>
                          {[address.city, address.province].filter(Boolean).join(", ")} {address.postal_code}
                        </p>
                        <p className="font-medium">
                          {cart?.region?.countries?.find((c) => c.iso_2 === address.country_code)?.display_name || address.country_code}
                        </p>
                        {address.phone && (
                          <p className="text-sm text-gray-600">📞 {address.phone}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}


            {/* Show when no saved address is selected (using custom form data) */}
            {!selectedAddressId && formData.shipping_address && (
              <div className="p-4 border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full border-2 border-gray-400 bg-gray-100 flex items-center justify-center">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 mb-1">Custom Address</h4>
                    <p className="text-sm text-gray-600">
                      Using manually entered address details
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* New Address Form */}
          {showNewAddressForm && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Add New Address</h4>

              </div>

              <div className="space-y-4">
                {/* Name Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div onBlur={(e) => {
                      const target = e.target as HTMLElement;
                      const input = target.querySelector('input') as HTMLInputElement;
                      if (input) {
                        const value = input.value.trim();
                        if (!value) {
                          setValidationErrors(prev => ({...prev, first_name: true}));
                        } else if (!validateName(value)) {
                          setValidationErrors(prev => ({...prev, first_name: true}));
                        } else {
                          setValidationErrors(prev => {
                            const newErrors = {...prev};
                            delete newErrors.first_name;
                            return newErrors;
                          });
                        }
                      }
                    }}>
                      <InputField
                        placeholder="First name"
                        name="new_address.first_name"
                        inputProps={{
                          required: true,
                          className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.first_name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                        }}
                      />
                    </div>
                    {validationErrors.first_name && (
                      <p className="text-red-500 text-xs">
                        {!formData.new_address?.first_name?.trim() 
                          ? 'Please enter your first name' 
                          : 'First name must start with a letter and contain only letters, spaces, hyphens, or apostrophes'
                        }
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div onBlur={(e) => {
                      const target = e.target as HTMLElement;
                      const input = target.querySelector('input') as HTMLInputElement;
                      if (input) {
                        const value = input.value.trim();
                        if (!value) {
                          setValidationErrors(prev => ({...prev, last_name: true}));
                        } else if (!validateName(value)) {
                          setValidationErrors(prev => ({...prev, last_name: true}));
                        } else {
                          setValidationErrors(prev => {
                            const newErrors = {...prev};
                            delete newErrors.last_name;
                            return newErrors;
                          });
                        }
                      }
                    }}>
                      <InputField
                        placeholder="Last name"
                        name="new_address.last_name"
                        inputProps={{
                          required: true,
                          className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.last_name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                        }}
                      />
                    </div>
                    {validationErrors.last_name && (
                      <p className="text-red-500 text-xs">
                        {!formData.new_address?.last_name?.trim() 
                          ? 'Please enter your last name' 
                          : 'Last name must start with a letter and contain only letters, spaces, hyphens, or apostrophes'
                        }
                      </p>
                    )}
                  </div>
                </div>

                {/* Address Row */}
                <div className="space-y-1">
                  <div onBlur={(e) => {
                    const target = e.target as HTMLElement;
                    const input = target.querySelector('input') as HTMLInputElement;
                    if (input) {
                      const value = input.value.trim();
                      if (!value) {
                        setValidationErrors(prev => ({...prev, address_1: true}));
                      } else {
                        setValidationErrors(prev => {
                          const newErrors = {...prev};
                          delete newErrors.address_1;
                          return newErrors;
                        });
                      }
                    }
                  }}>
                    <InputField
                      placeholder="Address"
                      name="new_address.address_1"
                      inputProps={{
                        required: true,
                        className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.address_1 ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                      }}
                    />
                  </div>
                  {validationErrors.address_1 && (
                    <p className="text-red-500 text-xs">Please enter your address</p>
                  )}
                </div>

                {/* Apartment Row */}
                <div className="space-y-1">
                  <InputField
                    placeholder="Apartment, suite, etc."
                    name="new_address.address_2"
                    inputProps={{
                      className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400`
                    }}
                  />
                </div>

                {/* Company Row */}
                <div className="space-y-1">
                  <InputField
                    placeholder="Company (Optional)"
                    name="new_address.company"
                    inputProps={{
                      className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400`
                    }}
                  />
                  {validationErrors.company && (
                    <p className="text-red-500 text-xs">Please enter your company name</p>
                  )}
                </div>

                {/* Country and State Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <CountrySelect
                      placeholder="Country"
                      region={cart?.region}
                      selectedKey={formData.new_address?.country_code || ""}
                      onSelectionChange={(value) => {
                        handleChange({
                          target: {
                            name: "new_address.country_code",
                            value: value as string,
                          },
                        })
                        // Clear province and city when country changes
                        handleChange({
                          target: {
                            name: "new_address.province",
                            value: "",
                          },
                        })
                        handleChange({
                          target: {
                            name: "new_address.city",
                            value: "",
                          },
                        })
                        // Clear validation error when country is selected
                        if (validationErrors.country) {
                          setValidationErrors({ ...validationErrors, country: false, province: false, city: false });
                        }
                        // Force a re-render to update the state
                        setTimeout(() => {
                        }, 100)
                      }}
                      name="new_address.country_code"
                      className={validationErrors.country ? 'border-red-500' : ''}
                    />
                    {validationErrors.country && (
                      <p className="text-red-500 text-xs">Please select a country</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <StateSelect
                      placeholder="State / Province"
                      countryCode={newAddressCountryCode}
                      selectedKey={formData.new_address?.province || ""}
                      onSelectionChange={(value) => {
                        handleChange({
                          target: {
                            name: "new_address.province",
                            value: value,
                          },
                        })
                        // Clear city when state changes
                        handleChange({
                          target: {
                            name: "new_address.city",
                            value: "",
                          },
                        })
                        // Clear validation error when state is selected
                        if (validationErrors.province) {
                          setValidationErrors({ ...validationErrors, province: false, city: false });
                        }
                        // Force a re-render to update the state
                        setTimeout(() => {
                        }, 100)
                      }}
                      name="new_address.province"
                      className={validationErrors.province ? 'border-red-500' : ''}
                    />
                    {validationErrors.province && (
                      <p className="text-red-500 text-xs">Please select a state/province</p>
                    )}
                  </div>
                </div>

                {/* City and Postal Code Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <CitySelect
                      placeholder="Select City"
                      stateCode={formData.new_address?.province || ""}
                      countryCode={newAddressCountryCode}
                      selectedKey={formData.new_address?.city || ""}
                      onSelectionChange={(value) => {
                        handleChange({
                          target: {
                            name: "new_address.city",
                            value: value as string,
                          },
                        })
                        // Clear validation error when city is selected
                        if (validationErrors.city) {
                          setValidationErrors({ ...validationErrors, city: false });
                        }
                      }}
                      name="new_address.city"
                      className={validationErrors.city ? 'border-red-500' : ''}
                    />
                    {validationErrors.city && (
                      <p className="text-red-500 text-xs">Please select a city</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div 
                      onBlur={(e) => {
                        const target = e.target as HTMLElement;
                        const input = target.querySelector('input') as HTMLInputElement;
                        if (input) {
                          const value = input.value.trim();
                          if (!value) {
                            setValidationErrors(prev => ({...prev, postal_code: true}));
                          } else if (!validatePostalCode(value, newAddressCountryCode)) {
                            setValidationErrors(prev => ({...prev, postal_code: true}));
                          } else {
                            setValidationErrors(prev => {
                              const newErrors = {...prev};
                              delete newErrors.postal_code;
                              return newErrors;
                            });
                          }
                        }
                      }}
                      onInput={(e) => {
                        const target = e.target as HTMLElement;
                        const input = target.querySelector('input') as HTMLInputElement;
                        if (input && isIndia(newAddressCountryCode)) {
                          let value = input.value.replace(/\D/g, '').slice(0, 6);
                          if (input.value !== value) {
                            input.value = value;
                            handleChange({
                              target: {
                                name: "new_address.postal_code",
                                value,
                              },
                            });
                          }
                        }
                      }}
                    >
                      <InputField
                        placeholder={isIndia(newAddressCountryCode) ? "Enter 6-digit PIN code" : "Enter postal code"}
                        name="new_address.postal_code"
                        inputProps={{
                          required: true,
                          className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.postal_code ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                        }}
                      />
                    </div>
                    {validationErrors.postal_code && (
                      <p className="text-red-500 text-xs">
                        {!formData.new_address?.postal_code?.trim()
                          ? (isIndia(newAddressCountryCode) 
                              ? 'Please enter a PIN code' 
                              : 'Please enter a postal code')
                          : (isIndia(newAddressCountryCode) 
                              ? 'Please enter a valid 6-digit PIN code (cannot start with 0)' 
                              : 'Please enter a valid postal code (3-10 alphanumeric characters)')
                        }
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone Row */}
                <div className="space-y-1">
                  <div onBlur={(e) => {
                    const target = e.target as HTMLElement;
                    const input = target.querySelector('input') as HTMLInputElement;
                    if (input) {
                      const value = input.value.trim();
                      if (!value) {
                        setValidationErrors(prev => ({...prev, phone: true}));
                      } else if (!validatePhoneNumber(value)) {
                        setValidationErrors(prev => ({...prev, phone: true}));
                      } else {
                        setValidationErrors(prev => {
                          const newErrors = {...prev};
                          delete newErrors.phone;
                          return newErrors;
                        });
                      }
                    }
                  }}>
                    <InputField
                      placeholder="Phone"
                      name="new_address.phone"
                      inputProps={{
                        className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                      }}
                    />
                  </div>
                  {validationErrors.phone && (
                    <p className="text-red-500 text-xs">Please enter a valid phone number (e.g., +91XXXXXXXXXX or XXXXXXXXXX)</p>
                  )}
                </div>
                <div className="col-span-1 sm:col-span-2 flex flex-col sm:flex-row justify-end gap-2 sm:gap-2">
                  <Button
                    variant="outline"
                    onPress={() => setShowNewAddressForm(false)}
                    className="w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button
                    className="bg-gray-900 hover:bg-gray-800 text-white w-full sm:w-auto"
                    onPress={async () => {
                      // Clear previous validation errors
                      setValidationErrors({});

                      // Validate required fields
                      const errors: { [key: string]: boolean } = {};

                      // Validate required text fields
                      if (!formData.new_address?.first_name?.trim()) {
                        errors.first_name = true;
                      } else if (!validateName(formData.new_address.first_name)) {
                        errors.first_name = true;
                      }

                      if (!formData.new_address?.last_name?.trim()) {
                        errors.last_name = true;
                      } else if (!validateName(formData.new_address.last_name)) {
                        errors.last_name = true;
                      }

                      if (!formData.new_address?.address_1?.trim()) {
                        errors.address_1 = true;
                      }

                      // Validate country
                      if (!formData.new_address?.country_code || formData.new_address?.country_code.trim() === '') {
                        errors.country = true;
                      }

                      // Validate province/state
                      if (!formData.new_address?.province || formData.new_address?.province.trim() === '') {
                        errors.province = true;
                      }

                      // Validate city (required for India)
                      if (isIndia(formData.new_address?.country_code) && !formData.new_address?.city?.trim()) {
                        errors.city = true;
                      }

                      // Validate phone number
                      if (!formData.new_address?.phone?.trim()) {
                        errors.phone = true;
                      } else if (!validatePhoneNumber(formData.new_address.phone)) {
                        errors.phone = true;
                      }

                      // Validate postal code
                      if (!formData.new_address?.postal_code?.trim()) {
                        errors.postal_code = true;
                      } else if (!validatePostalCode(formData.new_address.postal_code, formData.new_address?.country_code)) {
                        errors.postal_code = true;
                      }

                      if (Object.keys(errors).length > 0) {
                        setValidationErrors(errors);
                        if (errors.first_name || errors.last_name || errors.address_1) {
                          toast.error('Please fill in all required fields');
                        } else if (errors.country || errors.province) {
                          toast.error('Please select both Country and State/Province');
                        } else if (errors.city) {
                          toast.error('Please select a city');
                        } else if (errors.phone) {
                          toast.error('Please enter a valid phone number (e.g., +91XXXXXXXXXX or XXXXXXXXXX)');
                        } else if (errors.postal_code) {
                          if (isIndia(formData.new_address?.country_code)) {
                            toast.error('Please enter a valid 6-digit PIN code (cannot start with 0)');
                          } else {
                            toast.error('Please enter a valid postal code (3-10 alphanumeric characters)');
                          }
                        }
                        return;
                      }

                      try {
                        const newAddressData = {
                          first_name: formData.new_address?.first_name || "",
                          last_name: formData.new_address?.last_name || "",
                          address_1: formData.new_address?.address_1 || "",
                          address_2: formData.new_address?.address_2 || "",
                          company: formData.new_address?.company || "",
                          city: formData.new_address?.city || "",
                          postal_code: formData.new_address?.postal_code || "",
                          province: formData.new_address?.province || "",
                          country_code: formData.new_address?.country_code || "",
                          phone: formData.new_address?.phone || "",
                        }


                        const result = await addAddress.mutateAsync(newAddressData)

                        // Set the newly added address as the selected address
                        if (result.success) {
                          // Find the correct country code format from region
                          const regionCountry = cart?.region?.countries?.find(
                            (c) => c.iso_2 === newAddressData.country_code
                          )

                          // If country not found in region, use the first available country as fallback
                          let countryCodeToUse = newAddressData.country_code || "in"
                          if (!regionCountry && cart?.region?.countries?.length) {
                            const fallbackCountry = cart.region.countries[0]
                            countryCodeToUse = fallbackCountry.iso_2 || ""
                          }

                          const addressData = {
                            first_name: newAddressData.first_name || "",
                            last_name: newAddressData.last_name || "",
                            address_1: newAddressData.address_1 || "",
                            address_2: newAddressData.address_2 || "",
                            company: newAddressData.company || "",
                            postal_code: newAddressData.postal_code || "",
                            city: newAddressData.city || "",
                            country_code: countryCodeToUse || "",
                            province: newAddressData.province || "",
                            phone: newAddressData.phone || "",
                          }
                          setValue("shipping_address", addressData)
                          
                          // Update global pincode if postal_code is valid
                          if (newAddressData.postal_code && newAddressData.postal_code.length === 6) {
                            setPincode(newAddressData.postal_code)
                          }
                        }

                        setShowNewAddressForm(false)
                        toast.success('Address added successfully!')
                      } catch {
                        toast.error('Failed to add address')
                      }
                    }}
                  >
                    Save Address
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* First Name */}
          <div className="space-y-2">
            <label htmlFor="shipping-first-name" className="block text-sm font-medium text-gray-700">
              First Name <span className="text-red-500">*</span>
            </label>
            <div onBlur={(e) => {
              const target = e.target as HTMLElement;
              const input = target.querySelector('input') as HTMLInputElement;
              if (input) {
                const value = input.value.trim();
                if (!value) {
                  setValidationErrors(prev => ({...prev, shipping_first_name: true}));
                } else if (!validateName(value)) {
                  setValidationErrors(prev => ({...prev, shipping_first_name: true}));
                } else {
                  setValidationErrors(prev => {
                    const newErrors = {...prev};
                    delete newErrors.shipping_first_name;
                    return newErrors;
                  });
                }
              }
            }}>
              <InputField
                placeholder="Enter your first name"
                name="shipping_address.first_name"
                inputProps={{
                  autoComplete: "given-name",
                  className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.shipping_first_name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                }}
                data-testid="shipping-first-name-input"
              />
            </div>
            <div className="h-4">
              {validationErrors.shipping_first_name && (
                <p className="text-red-500 text-xs">
                  {!shippingFirstName?.trim() 
                    ? 'Please enter your first name' 
                    : 'First name must start with a letter and contain only letters, spaces, hyphens, or apostrophes'
                  }
                </p>
              )}
            </div>
          </div>

          {/* Last Name */}
          <div className="space-y-2">
            <label htmlFor="shipping-last-name" className="block text-sm font-medium text-gray-700">
              Last Name <span className="text-red-500">*</span>
            </label>
            <div onBlur={(e) => {
              const target = e.target as HTMLElement;
              const input = target.querySelector('input') as HTMLInputElement;
              if (input) {
                const value = input.value.trim();
                if (!value) {
                  setValidationErrors(prev => ({...prev, shipping_last_name: true}));
                } else if (!validateName(value)) {
                  setValidationErrors(prev => ({...prev, shipping_last_name: true}));
                } else {
                  setValidationErrors(prev => {
                    const newErrors = {...prev};
                    delete newErrors.shipping_last_name;
                    return newErrors;
                  });
                }
              }
            }}>
              <InputField
                placeholder="Enter your last name"
                name="shipping_address.last_name"
                inputProps={{
                  autoComplete: "family-name",
                  className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.shipping_last_name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                }}
                data-testid="shipping-last-name-input"
              />
            </div>
            <div className="h-4">
              {validationErrors.shipping_last_name && (
                <p className="text-red-500 text-xs">
                  {!shippingLastName?.trim() 
                    ? 'Please enter your last name' 
                    : 'Last name must start with a letter and contain only letters, spaces, hyphens, or apostrophes'
                  }
                </p>
              )}
            </div>
          </div>
          {/* Address */}
          <div className="space-y-2 col-span-2">
            <label htmlFor="shipping-address" className="block text-sm font-medium text-gray-700">
              Street Address <span className="text-red-500">*</span>
            </label>
            <div onBlur={(e) => {
              const target = e.target as HTMLElement;
              const input = target.querySelector('input') as HTMLInputElement;
              if (input) {
                const value = input.value.trim();
                if (!value) {
                  setValidationErrors(prev => ({...prev, shipping_address_1: true}));
                } else {
                  setValidationErrors(prev => {
                    const newErrors = {...prev};
                    delete newErrors.shipping_address_1;
                    return newErrors;
                  });
                }
              }
            }}>
              <InputField
                placeholder="Enter your street address"
                name="shipping_address.address_1"
                inputProps={{
                  autoComplete: "address-line1",
                  className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.shipping_address_1 ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                }}
                data-testid="shipping-address-input"
              />
            </div>
            <div className="h-4">
              {validationErrors.shipping_address_1 && (
                <p className="text-red-500 text-xs">Please enter your street address</p>
              )}
            </div>
          </div>

          {/* Company */}
          <div className="space-y-2">
            <label htmlFor="shipping-company" className="block text-sm font-medium text-gray-700">
              Company (Optional)
            </label>
            <InputField
              placeholder="Enter company name"
              name="shipping_address.company"
              inputProps={{
                autoComplete: "organization",
                className: "block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400"
              }}
              data-testid="shipping-company-input"
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label htmlFor="shipping-phone" className="block text-sm font-medium text-gray-700">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div onBlur={(e) => {
              const target = e.target as HTMLElement;
              const input = target.querySelector('input') as HTMLInputElement;
              if (input) {
                const value = input.value.trim();
                if (!value) {
                  setValidationErrors(prev => ({...prev, shipping_phone: true}));
                } else if (!validatePhoneNumber(value)) {
                  setValidationErrors(prev => ({...prev, shipping_phone: true}));
                } else {
                  setValidationErrors(prev => {
                    const newErrors = {...prev};
                    delete newErrors.shipping_phone;
                    return newErrors;
                  });
                }
              }
            }}>
              <InputField
                placeholder="Enter your phone number"
                name="shipping_address.phone"
                inputProps={{
                  autoComplete: "tel",
                  className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.shipping_phone ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                }}
                data-testid="shipping-phone-input"
              />
            </div>
            <div className="h-4">
              {validationErrors.shipping_phone && (
                <p className="text-red-500 text-xs">Please enter a valid phone number (e.g., +91XXXXXXXXXX or XXXXXXXXXX)</p>
              )}
            </div>
          </div>
          {/* Country */}
          <div className="space-y-2">
            <label htmlFor="shipping-country" className="block text-sm font-medium text-gray-700">
              Country <span className="text-red-500">*</span>
            </label>
            <CountrySelect
              placeholder="Select your country"
              region={cart?.region}
              selectedKey={formData.shipping_address?.country_code || ""}
              onSelectionChange={(value) => {
                handleChange({
                  target: {
                    name: "shipping_address.country_code",
                    value: value as string,
                  },
                })
                // Clear province and city when country changes
                handleChange({
                  target: {
                    name: "shipping_address.province",
                    value: "",
                  },
                })
                handleChange({
                  target: {
                    name: "shipping_address.city",
                    value: "",
                  },
                })
                // Clear validation errors
                setValidationErrors(prev => {
                  const newErrors = {...prev};
                  delete newErrors.shipping_country;
                  delete newErrors.shipping_province;
                  delete newErrors.shipping_city;
                  delete newErrors.shipping_postal_code;
                  return newErrors;
                });
              }}
              name="shipping_address.country_code"
              className={validationErrors.shipping_country ? 'border-red-500' : ''}
            />
            <div className="h-4">
              {validationErrors.shipping_country && (
                <p className="text-red-500 text-xs">Please select a country</p>
              )}
            </div>
          </div>

          {/* State/Province */}
          <div className="space-y-2">
            <label htmlFor="shipping-state" className="block text-sm font-medium text-gray-700">
              State/Province <span className="text-red-500">*</span>
            </label>
            <StateSelect
              placeholder="Select your state"
              countryCode={countryCode}
              selectedKey={formData.shipping_address?.province || ""}
              onSelectionChange={(value) => {
                handleChange({
                  target: {
                    name: "shipping_address.province",
                    value: value,
                  },
                })
                // Clear city when state changes
                handleChange({
                  target: {
                    name: "shipping_address.city",
                    value: "",
                  },
                })
                // Clear validation errors
                setValidationErrors(prev => {
                  const newErrors = {...prev};
                  delete newErrors.shipping_province;
                  delete newErrors.shipping_city;
                  return newErrors;
                });
              }}
              name="shipping_address.province"
              className={validationErrors.shipping_province ? 'border-red-500' : ''}
            />
            <div className="h-4">
              {validationErrors.shipping_province && (
                <p className="text-red-500 text-xs">Please select a state/province</p>
              )}
            </div>
          </div>

          {/* City */}
          <div className="space-y-2">
            <label htmlFor="shipping-city" className="block text-sm font-medium text-gray-700">
              City {isIndia(countryCode) && <span className="text-red-500">*</span>}
            </label>
            <CitySelect
              placeholder="Select City"
              stateCode={formData.shipping_address?.province || ""}
              countryCode={countryCode}
              selectedKey={formData.shipping_address?.city || ""}
              onSelectionChange={(value) => {
                handleChange({
                  target: {
                    name: "shipping_address.city",
                    value: value as string,
                  },
                })
                // Clear validation error
                setValidationErrors(prev => {
                  const newErrors = {...prev};
                  delete newErrors.shipping_city;
                  return newErrors;
                });
              }}
              name="shipping_address.city"
              className={validationErrors.shipping_city ? 'border-red-500' : ''}
            />
            <div className="h-4">
              {validationErrors.shipping_city && (
                <p className="text-red-500 text-xs">Please select a city</p>
              )}
            </div>
          </div>

          {/* Postal Code */}
          <div className="space-y-2">
            <label htmlFor="shipping-postal-code" className="block text-sm font-medium text-gray-700">
              Postal Code <span className="text-red-500">*</span>
            </label>
            <div 
              onBlur={(e) => {
                const target = e.target as HTMLElement;
                const input = target.querySelector('input') as HTMLInputElement;
                if (input) {
                  const value = input.value.trim();
                  if (!value) {
                    setValidationErrors(prev => ({...prev, shipping_postal_code: true}));
                  } else if (!validatePostalCode(value, countryCode)) {
                    setValidationErrors(prev => ({...prev, shipping_postal_code: true}));
                  } else {
                    setValidationErrors(prev => {
                      const newErrors = {...prev};
                      delete newErrors.shipping_postal_code;
                      return newErrors;
                    });
                  }
                }
              }}
              onInput={(e) => {
                const target = e.target as HTMLElement;
                const input = target.querySelector('input') as HTMLInputElement;
                if (input && isIndia(countryCode)) {
                  let value = input.value.replace(/\D/g, '').slice(0, 6);
                  if (input.value !== value) {
                    input.value = value;
                    handleChange({
                      target: {
                        name: "shipping_address.postal_code",
                        value,
                      },
                    });
                  }
                }
              }}
            >
              <InputField
                placeholder={isIndia(countryCode) ? "Enter 6-digit PIN code" : "Enter postal code"}
                name="shipping_address.postal_code"
                inputProps={{
                  autoComplete: "postal-code",
                  className: `block px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 border-gray-300 focus:border-gray-900 focus:ring-gray-900 w-full shadow-sm hover:border-gray-400 ${validationErrors.shipping_postal_code ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`
                }}
                data-testid="shipping-postal-code-input"
              />
            </div>
            <div className="h-4">
              {validationErrors.shipping_postal_code && (
                <p className="text-red-500 text-xs">
                  {!shippingPostalCode?.trim()
                    ? (isIndia(countryCode) 
                        ? 'Please enter a PIN code' 
                        : 'Please enter a postal code')
                    : (isIndia(countryCode) 
                        ? 'Please enter a valid 6-digit PIN code (cannot start with 0)' 
                        : 'Please enter a valid postal code (3-10 alphanumeric characters)')
                  }
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <div className="mt-4 sm:mt-6">
        <label
          htmlFor="same_as_billing_checkbox"
          className={`flex items-start gap-3 p-3 sm:p-4 rounded-xl cursor-pointer transition-all duration-200 border-2 ${isChecked
            ? 'bg-[#5D4037]/10 border-[#5D4037]/30'
            : 'bg-gray-50 border-gray-200 hover:border-gray-300'
            }`}
        >
          {/* Checkbox */}
          <div className="relative flex-shrink-0 mt-0.5">
            <input
              type="checkbox"
              id="same_as_billing_checkbox"
              name="same_as_billing"
              checked={isChecked}
              onChange={(e) => {
                const newChecked = e.target.checked
                // Update local state immediately for visual feedback
                setIsChecked(newChecked)
                // Update form value
                const newValue = newChecked ? "on" : "off"
                setValue("same_as_billing", newValue, {
                  shouldDirty: true,
                  shouldValidate: false,
                })
                // Update parent state
                onChange()
              }}
              className="sr-only"
              aria-label="Billing address same as shipping address"
            />
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0 ${isChecked
                ? 'bg-black border-black'
                : 'bg-white border-gray-300'
                }`}
              aria-hidden="true"
            >
              {isChecked && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
          </div>

          {/* Text Content */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 text-sm sm:text-base">Billing address same as shipping address</h4>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
              Check this box if your billing address is the same as your shipping address
            </p>
          </div>

          {/* Clipboard Icon */}
          <div className="flex-shrink-0 text-gray-400 hidden sm:block">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
        </label>
      </div>
    </>
  )
}

export default ShippingAddress

