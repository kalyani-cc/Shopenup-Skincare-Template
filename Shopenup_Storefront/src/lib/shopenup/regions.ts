import { sdk } from "@lib/config"
import shopenupError from "@lib/util/shopenup-error"
import { HttpTypes } from "@shopenup/types"

export const listRegions = async function () {
  return sdk.client
    .fetch<{ regions: HttpTypes.StoreRegion[] }>(`/store/regions`, {
      method: "GET",
      next: { tags: ["regions"] },
      // cache: "force-cache",
    })
    .then(({ regions }) => {

      return regions
    })
    .catch(shopenupError)
}

export const retrieveRegion = async function (id: string) {
  return sdk.client
    .fetch<{ region: HttpTypes.StoreRegion }>(`/store/regions/${id}`, {
      method: "GET",
      next: { tags: [`regions`] },
      // cache: "force-cache",
    })
    .then(({ region }) => region)
    .catch(shopenupError)
}

export const retrieveRegionWithCountries = async function (id: string) {
  return sdk.client
    .fetch<{ region: HttpTypes.StoreRegion }>(`/store/regions/${id}`, {
      method: "GET",
      next: { tags: [`regions`] },
      // cache: "force-cache",
    })
    .then(({ region }) => {
      // If region doesn't have countries, try fetching with expanded fields
      if (!region.countries || region.countries.length === 0) {
        return sdk.client
          .fetch<{ region: HttpTypes.StoreRegion }>(`/store/regions/${id}`, {
            method: "GET",
            next: { tags: [`regions`] },
          })
          .then(({ region: fullRegion }) => fullRegion)
          .catch(() => region) // Return original region if fetch fails
      }
      return region
    })
    .catch(shopenupError)
}

const regionMap = new Map<string, HttpTypes.StoreRegion>()

export const getRegion = async function (countryCode: string) {
  try {
    if (regionMap.has(countryCode)) {
      return regionMap.get(countryCode)
    }

    const regions = await listRegions()

    if (!regions) {
      return null
    }

    regions.forEach((region) => {
      region.countries?.forEach((c) => {
        regionMap.set(c?.iso_2 ?? "", region)
      })
    })

    const region = countryCode
      ? regionMap.get(countryCode)
      : regionMap.get("us")

    return region
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    return null
  }
}
