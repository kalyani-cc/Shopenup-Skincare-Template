import { useCountryCode } from "@/hooks/country-code";

export function useDefaultCountryCode(): string {
  const countryCode = useCountryCode();
  return countryCode || process.env.NEXT_PUBLIC_DEFAULT_REGION || "in";
}
