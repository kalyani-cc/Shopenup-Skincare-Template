export const isIndia = (countryCode?: string | null): boolean => {
  if (!countryCode) return false;
  return countryCode.toUpperCase() === "IN";
};

export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^(\+91[6-9]\d{9}|[6-9]\d{9})$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
};

export const validatePostalCode = (
  postalCode: string,
  countryCode: string
): boolean => {
  const trimmed = postalCode.trim();
  if (!trimmed) return false;

  if (isIndia(countryCode)) {
    if (trimmed.length !== 6) return false;
    if (!/^\d+$/.test(trimmed)) return false;
    return /^[1-9]\d{5}$/.test(trimmed);
  }

  return /^[a-zA-Z0-9]{3,10}$/.test(trimmed);
};

export const validateName = (name: string): boolean => {
  const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]{1,49}$/;
  return nameRegex.test(name.trim());
};

export type AddressFormValues = {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  postal_code: string;
  province: string;
  country_code: string;
  phone: string;
};

export const validateAddressForm = (
  form: AddressFormValues
): { valid: boolean; errors: Record<string, boolean> } => {
  const errors: Record<string, boolean> = {};

  if (!form.first_name?.trim() || !validateName(form.first_name)) {
    errors.first_name = true;
  }
  if (!form.last_name?.trim() || !validateName(form.last_name)) {
    errors.last_name = true;
  }
  if (!form.address_1?.trim()) {
    errors.address_1 = true;
  }
  if (!form.country_code?.trim()) {
    errors.country = true;
  }
  if (!form.province?.trim()) {
    errors.province = true;
  }
  if (isIndia(form.country_code) && !form.city?.trim()) {
    errors.city = true;
  }
  if (!form.phone?.trim() || !validatePhoneNumber(form.phone)) {
    errors.phone = true;
  }
  if (
    !form.postal_code?.trim() ||
    !validatePostalCode(form.postal_code, form.country_code || "in")
  ) {
    errors.postal_code = true;
  }

  return { valid: Object.keys(errors).length === 0, errors };
};
