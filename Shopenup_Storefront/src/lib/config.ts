import Shopenup from "@shopenup/js-sdk"
import { getBackendUrl } from "./backend-url"

export const sdk = new Shopenup({
  baseUrl: getBackendUrl(),
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env['NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY'] || 'pk_03d087dc82a71a3723b4ebfc54024a1b7ad03ab5c58b15d27129f8c482bfac5f', 
})
