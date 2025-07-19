import { 
  getPlaceSuggestions as getPlaceSuggestionsFromMaps,
  getCoordinatesFromAddress as getCoordinatesFromAddressFromMaps,
  getCoordinatesFromPlaceId,
  getRouteDetails as getRouteDetailsFromMaps,
  Coordinates
} from "./maps"
import { acceptRide as acceptRideFromRides } from "./rides"

// Get place suggestions based on search text
export const getPlaceSuggestions = async (
  input: string,
  sessionToken?: string
) => {
  return await getPlaceSuggestionsFromMaps(input, sessionToken)
}

// Get coordinates from address string
export const getCoordinatesFromAddress = async (address: string) => {
  return await getCoordinatesFromAddressFromMaps(address)
}

// Get place details from place ID
export const getPlaceDetails = async (placeId: string) => {
  return await getCoordinatesFromPlaceId(placeId)
}

// Get route details between two points
export const getRouteDetails = async (
  origin: Coordinates,
  destination: Coordinates
) => {
  return await getRouteDetailsFromMaps(origin, destination)
}

// Accept a ride
export const acceptRide = async (rideId: string) => {
  return await acceptRideFromRides(rideId)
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
