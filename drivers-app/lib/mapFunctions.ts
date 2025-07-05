import { MAPS, RIDES } from "@/constants/endpoints"
import api from "@/lib/api"

// Types
type Coordinates = {
  latitude: number
  longitude: number
}

// Get place suggestions based on search text
export const getPlaceSuggestions = async (
  input: string,
  sessionToken?: string
) => {
  const response = await api.get(MAPS.AUTOCOMPLETE, {
    params: {
      input,
      sessionToken,
    },
  })
  return response.data
}

// Get coordinates from address string
export const getCoordinatesFromAddress = async (address: string) => {
  const response = await api.get(MAPS.GEOCODE, {
    params: {
      address,
    },
  })
  return response.data
}

// Get place details from place ID
export const getPlaceDetails = async (placeId: string) => {
  const response = await api.get(MAPS.PLACE_DETAILS, {
    params: {
      placeId,
    },
  })
  return response.data
}

// Get route details between two points
export const getRouteDetails = async (
  origin: Coordinates,
  destination: Coordinates
) => {
  const response = await api.get(MAPS.DIRECTIONS, {
    params: {
      'origin[latitude]': origin.latitude,
      'origin[longitude]': origin.longitude,
      'destination[latitude]': destination.latitude,
      'destination[longitude]': destination.longitude,
    },
  })
  return response.data
}

// Accept a ride
export const acceptRide = async (rideId: string) => {
  const response = await api.put(RIDES.ACCEPT(rideId))
  return response.data
}

// Utility function to decode Google's encoded polyline
export const decodePolyline = (encoded: string): Coordinates[] => {
  const points: Coordinates[] = []
  let index = 0,
    lat = 0,
    lng = 0

  while (index < encoded.length) {
    let shift = 0,
      result = 0
    let byte

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const dlat = result & 1 ? ~(result >> 1) : result >> 1
    lat += dlat

    shift = 0
    result = 0

    do {
      byte = encoded.charCodeAt(index++) - 63
      result |= (byte & 0x1f) << shift
      shift += 5
    } while (byte >= 0x20)

    const dlng = result & 1 ? ~(result >> 1) : result >> 1
    lng += dlng

    points.push({
      latitude: lat * 1e-5,
      longitude: lng * 1e-5,
    })
  }

  return points
}
