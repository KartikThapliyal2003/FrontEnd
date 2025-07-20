const GOOGLE_MAPS_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY!

export interface PlaceAutocompleteResult {
  description: string
  place_id: string
  structured_formatting: {
    main_text: string
    secondary_text: string
  }
}

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface RouteDetails {
  distance: {
    text: string
    value: number // in meters
  }
  duration: {
    text: string
    value: number // in seconds
  }
  polyline: string
}

// Get place suggestions from Google Places Autocomplete
export const getPlaceSuggestions = async (
  input: string,
  sessionToken?: string
): Promise<PlaceAutocompleteResult[]> => {
  if (!input.trim()) return []

  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json')
    url.searchParams.append('input', input)
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY)
    url.searchParams.append('components', 'country:in')
    
    if (sessionToken) {
      url.searchParams.append('sessiontoken', sessionToken)
    }

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(data.error_message || 'Failed to get place suggestions')
    }

    if (data.status === 'ZERO_RESULTS') {
      return []
    }

    return data.predictions.map((prediction: any) => ({
      description: prediction.description,
      place_id: prediction.place_id,
      structured_formatting: {
        main_text: prediction.structured_formatting.main_text,
        secondary_text: prediction.structured_formatting.secondary_text,
      },
    }))
  } catch (error) {
    console.error('Place suggestions error:', error)
    throw new Error('Failed to get place suggestions')
  }
}

// Get coordinates from address using Google Geocoding
export const getCoordinatesFromAddress = async (address: string): Promise<Coordinates> => {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
    url.searchParams.append('address', address)
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK') {
      throw new Error(data.error_message || 'Failed to get coordinates')
    }

    const location = data.results[0].geometry.location
    return {
      latitude: location.lat,
      longitude: location.lng,
    }
  } catch (error) {
    console.error('Geocoding error:', error)
    throw new Error('Failed to get coordinates')
  }
}

// Get coordinates from place ID using Google Places Details
export const getCoordinatesFromPlaceId = async (placeId: string): Promise<Coordinates> => {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/details/json')
    url.searchParams.append('place_id', placeId)
    url.searchParams.append('fields', 'geometry')
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK') {
      throw new Error(data.error_message || 'Failed to get place details')
    }

    const location = data.result.geometry.location
    return {
      latitude: location.lat,
      longitude: location.lng,
    }
  } catch (error) {
    console.error('Place details error:', error)
    throw new Error('Failed to get place details')
  }
}

// Get address from coordinates using Google Reverse Geocoding
export const getAddressFromCoordinates = async (coordinates: Coordinates): Promise<string> => {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json')
    url.searchParams.append('latlng', `${coordinates.latitude},${coordinates.longitude}`)
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK') {
      throw new Error(data.error_message || 'Failed to get address')
    }

    return data.results[0]?.formatted_address || 'Address not found'
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    throw new Error('Failed to get address')
  }
}

// Get route details between two coordinates using Google Directions
export const getRouteDetails = async (
  origin: Coordinates,
  destination: Coordinates,
  waypoints?: Coordinates[]
): Promise<RouteDetails> => {
  try {
    console.log('getRouteDetails called with:', { origin, destination, waypoints });

    const url = new URL('https://maps.googleapis.com/maps/api/directions/json');
    url.searchParams.append('origin', `${origin.latitude},${origin.longitude}`);
    url.searchParams.append('destination', `${destination.latitude},${destination.longitude}`);
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY);
    url.searchParams.append('units', 'metric');

    if (waypoints && waypoints.length > 0) {
      const waypointsStr = waypoints
        .map(wp => `${wp.latitude},${wp.longitude}`)
        .join('|');
      url.searchParams.append('waypoints', waypointsStr);
      console.log('Waypoints string:', waypointsStr);
    }

    console.log('Directions API URL:', url.toString());

    const response = await fetch(url.toString());
    console.log('Directions API response status:', response.status);

    const data = await response.json();
    console.log('Directions API response data:', data);

    if (data.status !== 'OK') {
      console.error('Directions API error:', data.error_message || data.status);
      throw new Error(data.error_message || 'Failed to get route details');
    }

    const route = data.routes[0];
    const leg = route.legs[0];

    console.log('Selected route:', route);
    console.log('Selected leg:', leg);

    return {
      distance: leg.distance,
      duration: leg.duration,
      polyline: route.overview_polyline.points,
    };
  } catch (error) {
    console.error('Directions error:', error);
    throw new Error('Failed to get route details');
  }
}

// Calculate distance between two coordinates (in kilometers)
export const calculateDistance = (point1: Coordinates, point2: Coordinates): number => {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRadians(point2.latitude - point1.latitude)
  const dLon = toRadians(point2.longitude - point1.longitude)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.latitude)) * Math.cos(toRadians(point2.latitude)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Helper function to convert degrees to radians
const toRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180)
}

// Get nearby places of a specific type
export const getNearbyPlaces = async (
  location: Coordinates,
  radius: number = 5000,
  type: string = 'point_of_interest'
): Promise<any[]> => {
  try {
    const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json')
    url.searchParams.append('location', `${location.latitude},${location.longitude}`)
    url.searchParams.append('radius', radius.toString())
    url.searchParams.append('type', type)
    url.searchParams.append('key', GOOGLE_MAPS_API_KEY)

    const response = await fetch(url.toString())
    const data = await response.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(data.error_message || 'Failed to get nearby places')
    }

    return data.results || []
  } catch (error) {
    console.error('Nearby places error:', error)
    throw new Error('Failed to get nearby places')
  }
} 