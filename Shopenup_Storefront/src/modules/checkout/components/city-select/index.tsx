"use client"

import { useMemo } from "react"
import * as ReactAria from "react-aria-components"
import {
  UiSelectButton,
  UiSelectIcon,
  UiSelectListBox,
  UiSelectListBoxItem,
  UiSelectValue,
} from "@components/ui/Select"
import { getCitiesByStateCode } from "../../../../data/india-states-cities"

export type CitySelectProps = {
  stateCode?: string | null
  countryCode?: string | null
  placeholder?: string
  selectedKey?: string | null
  onSelectionChange?: (key: string) => void
  name?: string
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void
  onBlur?: () => void
  value?: string
  disabled?: boolean
  [key: string]: any // Allow additional props
}

const CitySelect: React.FC<CitySelectProps> = ({
  placeholder = "City",
  stateCode,
  countryCode,
  selectedKey,
  onSelectionChange,
  onChange,
  onBlur,
  value,
  disabled,
  name,
  className,
  ...props
}) => {
  const cityOptions = useMemo(() => {
    // Only show cities for India (IN) for now
    // Can be extended for other countries later
    if (!stateCode) {
      return []
    }

    // Check if country is India (default to IN if not specified)
    const isIndia = !countryCode || countryCode.toUpperCase() === 'IN'
    if (!isIndia) {
      return []
    }

    // Ensure state code is uppercase and in correct format (IN-XX)
    let normalizedStateCode = stateCode.toUpperCase()
    
    // If state code doesn't start with IN-, add it
    if (!normalizedStateCode.startsWith('IN-')) {
      // Try to match common state code patterns
      normalizedStateCode = `IN-${normalizedStateCode}`
    }

    const cities = getCitiesByStateCode(normalizedStateCode)
    
    if (!cities || cities.length === 0) {
      return []
    }

    // Convert cities array to options format
    const options = cities.map((city) => ({
      value: city,
      label: city,
    }))
    
    // Sort cities alphabetically
    return options.sort((a, b) => a.label.localeCompare(b.label))
  }, [stateCode, countryCode])

  // Use simple select for now (similar to StateSelect)
  // Check if selected city exists in options (for editing existing addresses)
  const selectedValue = selectedKey || value || ""
  const cityExists = cityOptions.some(opt => opt.value === selectedValue || opt.label === selectedValue)
  
  // Merge base classes with custom className
  const baseClasses = "w-full h-12 sm:h-14 text-sm sm:text-base text-gray-900 placeholder:text-gray-400 border-2 border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:border-gray-900 focus:ring-gray-900 hover:border-gray-400 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
  const mergedClassName = className ? `${baseClasses} ${className}` : baseClasses
  
  return (
    <select
      className={mergedClassName}
      value={selectedValue}
      onChange={(e) => {
        if (onSelectionChange) {
          onSelectionChange(e.target.value)
        }
        if (onChange) {
          onChange(e)
        }
      }}
      onBlur={onBlur}
      disabled={disabled || !stateCode || cityOptions.length === 0}
      name={name}
    >
      <option value="" className="text-gray-400">
        {cityOptions.length === 0 ? "Select state first" : placeholder}
      </option>
      {cityOptions.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
      {/* If selected city exists but not in options (for editing), show it */}
      {selectedValue && !cityExists && cityOptions.length > 0 && (
        <option value={selectedValue} disabled>
          {selectedValue} (Not in list)
        </option>
      )}
    </select>
  )

  // Uncomment this section if you want to use ReactAria Select instead
  /*
  return (
    <ReactAria.Select
      aria-label="Select city"
      {...props}
      placeholder={placeholder}
      selectedKey={props.selectedKey || null}
      onOpenChange={() => {}}
      isDisabled={!stateCode || cityOptions.length === 0}
    >
      <UiSelectButton className="!h-14">
        <UiSelectValue className="text-base" />
        <UiSelectIcon />
      </UiSelectButton>
      <ReactAria.Popover className="w-[--trigger-width]">
        <UiSelectListBox>
          {cityOptions.map(({ value, label }, index) => {
            return (
              <UiSelectListBoxItem key={value || index} id={value}>
                {label}
              </UiSelectListBoxItem>
            )
          })}
        </UiSelectListBox>
      </ReactAria.Popover>
    </ReactAria.Select>
  )
  */
}

CitySelect.displayName = "CitySelect"

export default CitySelect

