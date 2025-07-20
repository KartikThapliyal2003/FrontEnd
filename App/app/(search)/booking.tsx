import { MapComponent } from "@/components/search"
import { Colours } from "@/constants/colours"
import { decodePolyline, getRouteDetails } from "@/lib/mapFunctions"
import { supabase } from "@/lib/supabase"
import { showErrorToast, showInfoToast, showSuccessToast, showWarningToast } from "@/utils/toast"
import { Ionicons } from "@expo/vector-icons"
import BottomSheet, {
    BottomSheetBackdrop,
    BottomSheetView,
} from "@gorhom/bottom-sheet"
import { AxiosError } from "axios"
import * as Linking from "expo-linking"
import { useLocalSearchParams, useRouter } from "expo-router"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

// Updated cancellation reasons to match the image
const CANCELLATION_REASONS = [
  {
    id: "wrong_vehicle",
    title: "Requested wrong vehicle",
    icon: "car-outline",
  },
  {
    id: "wrong_location",
    title: "Selected wrong dropoff or pickup",
    icon: "location-outline",
  },
  {
    id: "wait_time",
    title: "Wait time was too long",
    icon: "time-outline",
  },
  {
    id: "high_fare",
    title: "Fare is too high",
    icon: "cash-outline",
  },

  {
    id: "other",
    title: "Other",
    icon: "ellipsis-horizontal",
  },
]

// Helper function to parse PostgreSQL POINT value
const parsePointValue = (
  pointVal: unknown
): { latitude: number; longitude: number } | null => {
  if (!pointVal) return null

  // Handle if it's already an object {x, y} e.g. from PostGIS JSON
  if (
    typeof pointVal === "object" &&
    pointVal !== null &&
    "x" in pointVal &&
    "y" in pointVal
  ) {
    const lon = (pointVal as { x: number; y: number }).x
    const lat = (pointVal as { x: number; y: number }).y
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      !isNaN(lat) &&
      !isNaN(lon)
    ) {
      return { latitude: lat, longitude: lon }
    }
  }

  // Handle if it's a string like "(lng,lat)"
  if (typeof pointVal === "string") {
    const coordinates = pointVal.replace(/[()]/g, "").split(",")
    if (coordinates.length === 2) {
      const longitude = parseFloat(coordinates[0])
      const latitude = parseFloat(coordinates[1])
      if (!isNaN(latitude) && !isNaN(longitude)) {
        return { latitude, longitude }
      }
    }
  }
  console.warn("Could not parse POINT value from Supabase:", pointVal)
  return null
}

// --- Explicit DB Interface Definitions ---
interface UserFromDb {
  user_id: string
  name: string | null
  email?: string | null // Make optional if not always selected
  phone: string
  profile_picture?: string | null // Make optional if not always selected
}

interface VehicleFromDb {
  vehicle_id: string
  driver_id: string
  make: string
  model: string
  year: number
  license_plate: string
  vehicle_type: string | null // Allow null based on schema
}

interface DriverFromDb {
  driver_id: string
  user_id: string
  current_location: unknown // Raw value from DB, to be parsed
  users: UserFromDb // Nested user
  vehicles: VehicleFromDb[] | null // Array of nested vehicles, can be null
  // Include other fields from your drivers table that you select
  address?: string | null
  license_number?: string | null
  verification_status?: string
}

interface RideFromDb {
  ride_id: string
  user_id: string | null
  driver_id: string | null
  vehicle_id: string | null
  vehicle_type: string | null
  pickup_location: unknown // Raw value, handle as needed
  dropoff_location: unknown // Raw value, handle as needed
  request_time: string
  pickup_time: string | null
  dropoff_time: string | null
  status: string // Will be cast to RideStatus type later
  cancellation_reason: string | null
  base_fare: number | null
  distance_fare: number | null
  total_fare: number | null
  distance: number
  pickup_address: string // Ensure this is always present as per your schema
  dropoff_address: string // Ensure this is always present as per your schema
  promo_code_id?: string | null
  ride_otp?: string | null
  ride_otp_expires_at?: string | null
  created_at: string
  updated_at: string
  driver: DriverFromDb | null // Nested driver
}

// Component's internal Driver state type (Primary Definition)
type Driver = {
  driver_id: string;
  user_id?: string;
  name: string;
  phone: string;
  current_location: { latitude: number; longitude: number } | null;
  vehicle?: {
    make: string;
    model: string;
    license_plate: string;
    vehicle_type: string | null;
  };
};

// Component's RideStatus type (Primary Definition)
type RideStatus =
  | "requested"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled"

// Define Coordinates type
type Coordinates = {
  latitude: number;
  longitude: number;
};

export default function BookingScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const windowHeight = Dimensions.get("window").height

  const [status, setStatus] = useState<RideStatus>("requested")
  const [driver, setDriver] = useState<Driver | null>(null)
  const [routeToPickup, setRouteToPickup] = useState<any[]>([])
  const [routeToDestination, setRouteToDestination] = useState<any[]>([])
  const [rideDetails, setRideDetails] = useState<RideFromDb | null>(null)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [showRating, setShowRating] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState("")
  const [otherReason, setOtherReason] = useState("")
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [isCancelling, setIsCancelling] = useState(false)
  const [driverEta, setDriverEta] = useState<string | null>(null)
  const [driverDistance, setDriverDistance] = useState<string | null>(null)
  const [prevStatus, setPrevStatus] = useState<RideStatus | null>(null)
  const [pickupCoords, setPickupCoords] = useState<Coordinates | null>(null)
  const [destinationCoords, setDestinationCoords] = useState<Coordinates | null>(null)
  const [vehicleType, setVehicleType] = useState<string>(params.vehicleType as string || "")
  const [pickupAddress, setPickupAddress] = useState<string>(params.pickupAddress as string || "")
  const [dropoffAddress, setDropoffAddress] = useState<string>(params.dropoffAddress as string || "")
  const [rideOtp, setRideOtp] = useState<string | null>(null)

  // Define vehicle images mapping INSIDE the component
  const VEHICLE_IMAGES: { [key: string]: any } = {
    "bike-lite": require("@/assets/images/search/bike-lite.png"),
    bike: require("@/assets/images/search/bike.png"),
    auto: require("@/assets/images/search/auto.png"),
    economy: require("@/assets/images/search/cab-economy.png"),
    premium: require("@/assets/images/search/cab-premium.png"),
    xl: require("@/assets/images/search/cab-xl.png"),
  }

  const bottomSheetRef = useRef<BottomSheet>(null)
  const snapPoints = useMemo(() => ["30%", "70%"], [])
  const [bottomSheetPosition, setBottomSheetPosition] = useState(0)
  const [bottomSheetHeight, setBottomSheetHeight] = useState(0)

  // Initialize coordinates from params if available
  useEffect(() => {
    if (params.pickupLat && params.pickupLng) {
      setPickupCoords({
      latitude: parseFloat(params.pickupLat as string),
      longitude: parseFloat(params.pickupLng as string),
      })
    }
    if (params.destLat && params.destLng) {
      setDestinationCoords({
      latitude: parseFloat(params.destLat as string),
      longitude: parseFloat(params.destLng as string),
      })
    }
  }, [params.pickupLat, params.pickupLng, params.destLat, params.destLng])

  // Get the display name for the vehicle type
  const getVehicleDisplayName = (type: string) => {
    const names: { [key: string]: string } = {
      "bike-lite": "Bike Lite",
      bike: "Bike",
      auto: "Auto",
      economy: "Economy",
      premium: "Premium",
      xl: "XL",
    }
    return names[type] || type
  }

  // Handle bottom sheet position changes
  const handleSheetChanges = useCallback((index: number) => {
    const position = index === 0 ? 0.3 : 0.7
    setBottomSheetPosition(position)
  }, [])

  // Subscribe to ride updates (payload.new will be cast to RideFromDb)
  useEffect(() => {
    const rideId = params.rideId as string
    if (!rideId) return
    
    console.log("Setting up ride updates subscription for ride:", rideId)
    
    const channel = supabase
      .channel(`ride-updates:${rideId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rides",
          filter: `ride_id=eq.${rideId}`,
        },
        (payload) => {
          console.log("Ride update received:", payload.new)
          const updatedRide = payload.new as RideFromDb
          
          // Update ride status
          setStatus(updatedRide.status as RideStatus)
          setRideDetails(updatedRide)
          
          // Handle status changes
          if (updatedRide.status === "accepted" && updatedRide.driver_id) {
            console.log("Ride accepted by driver:", updatedRide.driver_id)
            
            // Fetch driver details if not already loaded
            if (!driver || driver.driver_id !== updatedRide.driver_id) {
              fetchDriverDetails(updatedRide.driver_id)
            }
          }

          if (
            updatedRide.driver_id &&
            updatedRide.driver &&
            updatedRide.driver.users &&
            (!driver || driver.driver_id !== updatedRide.driver.driver_id)
          ) {
            setDriver({
              driver_id: updatedRide.driver.driver_id,
              user_id: updatedRide.driver.user_id,
              name: updatedRide.driver.users.name || "N/A",
              phone: updatedRide.driver.users.phone || "N/A",
              current_location: parsePointValue(
                updatedRide.driver.current_location
              ),
              vehicle: updatedRide.driver.vehicles?.[0]
                ? {
                    make: updatedRide.driver.vehicles[0].make,
                    model: updatedRide.driver.vehicles[0].model,
                    license_plate: updatedRide.driver.vehicles[0].license_plate,
                    vehicle_type: updatedRide.driver.vehicles[0].vehicle_type,
                  }
                : undefined,
            })
          } else if (!updatedRide.driver_id && driver) {
            setDriver(null)
          }
        }
      )
      .subscribe()

    fetchRideDetails(rideId)

    return () => {
      console.log("Removing ride updates subscription")
      supabase.removeChannel(channel)
    }
  }, [params.rideId, driver])

  // Subscribe to driver location updates (payload.new will be cast to DriverFromDb)
  useEffect(() => {
    if (!driver?.driver_id) return
    
    console.log("Setting up driver location subscription for driver_id:", driver.driver_id)
    
    const channel = supabase
      .channel(`driver-location-subscription:${driver.driver_id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "drivers",
          filter: `driver_id=eq.${driver.driver_id}`,
        },
        (payload) => {
          console.log("Driver location update received:", payload.new)
          const updatedDriverRow = payload.new as DriverFromDb
          const newParsedLocation = parsePointValue(
            updatedDriverRow.current_location
          )
          
          if (newParsedLocation) {
            console.log("New driver location parsed:", newParsedLocation)
            setDriver((prevDriver) => {
              if (!prevDriver) return prevDriver;
              
              // Always update the location to ensure smooth tracking
              return {
                ...prevDriver,
                current_location: newParsedLocation,
              }
            })
            
            // Update route to pickup if we're in accepted status
            if (status === "accepted" && pickupCoords) {
              console.log("Updating route to pickup with new driver location")
              updateRouteToPickup(newParsedLocation, pickupCoords);
            }
          } else {
            console.warn("Could not parse driver location from update:", updatedDriverRow.current_location)
          }
        }
      )
      .subscribe((status, err) => {
        console.log("Driver location subscription status:", status)
        if (err) {
          console.error("Driver location subscription error:", err)
        }
      })

    return () => {
      console.log("Removing driver location subscription for driver_id:", driver.driver_id)
      supabase.removeChannel(channel)
    }
  }, [driver?.driver_id, status, pickupCoords])

  const fetchRideDetails = useCallback(
    async (rideId: string) => {
      const { data, error } = await supabase
        .from("rides")
        .select("*, driver:drivers(*, users(*), vehicles(*))")
        .eq("ride_id", rideId)
        .single<RideFromDb>()

      if (error) {
        console.error("Error fetching ride details:", error)
        Alert.alert("Error", "Could not fetch ride details: " + error.message)
        return
      }

      let rideDataToSet: RideFromDb | null = data

      if (data && (!data.pickup_address || !data.dropoff_address)) {
        const { data: updatedRideData, error: updateError } = await supabase
          .from("rides")
          .update({
            pickup_address: pickupAddress,
            dropoff_address: dropoffAddress,
          })
          .eq("ride_id", rideId)
          .select("*, driver:drivers(*, users(*), vehicles(*))")
          .single<RideFromDb>()

        if (updateError) {
          console.error("Error updating ride addresses:", updateError)
        } else if (updatedRideData) {
          rideDataToSet = updatedRideData
        }
      }

      if (rideDataToSet) {
        setRideDetails(rideDataToSet)
        setStatus(rideDataToSet.status as RideStatus)
        
        // Set coordinates from database if not already set from params
        if (!pickupCoords && rideDataToSet.pickup_location) {
          const parsedPickup = parsePointValue(rideDataToSet.pickup_location)
          if (parsedPickup) {
            setPickupCoords(parsedPickup)
          }
        }
        
        if (!destinationCoords && rideDataToSet.dropoff_location) {
          const parsedDropoff = parsePointValue(rideDataToSet.dropoff_location)
          if (parsedDropoff) {
            setDestinationCoords(parsedDropoff)
          }
        }
        
        // Set addresses from database if not already set from params
        if (!pickupAddress && rideDataToSet.pickup_address) {
          setPickupAddress(rideDataToSet.pickup_address)
        }
        
        if (!dropoffAddress && rideDataToSet.dropoff_address) {
          setDropoffAddress(rideDataToSet.dropoff_address)
        }
        
        // Set vehicle type from database if not already set from params
        if (!vehicleType && rideDataToSet.vehicle_type) {
          // Map database vehicle type to display type
          const vehicleTypeMapping: { [key: string]: string } = {
            "bike_lite": "bike-lite",
            "bike": "bike",
            "auto": "auto",
            "cab_economy": "economy",
            "cab_premium": "premium",
            "cab_xl": "xl",
          }
          setVehicleType(vehicleTypeMapping[rideDataToSet.vehicle_type] || rideDataToSet.vehicle_type)
        }
        
        // Set ride OTP from database
        if (rideDataToSet.ride_otp) {
          setRideOtp(rideDataToSet.ride_otp)
        }
        
        const currentDriverFromRide = rideDataToSet.driver

        if (
          currentDriverFromRide &&
          currentDriverFromRide.users &&
          (!driver || driver.driver_id !== currentDriverFromRide.driver_id)
        ) {
          setDriver({
            driver_id: currentDriverFromRide.driver_id,
            user_id: currentDriverFromRide.user_id,
            name: currentDriverFromRide.users.name || "N/A",
            phone: currentDriverFromRide.users.phone,
            current_location: parsePointValue(
              currentDriverFromRide.current_location
            ),
            vehicle: currentDriverFromRide.vehicles?.[0]
              ? {
                  make: currentDriverFromRide.vehicles[0].make,
                  model: currentDriverFromRide.vehicles[0].model,
                  license_plate:
                    currentDriverFromRide.vehicles[0].license_plate,
                  vehicle_type: currentDriverFromRide.vehicles[0].vehicle_type,
                }
              : undefined,
          })
        } else if (!currentDriverFromRide && driver) {
          setDriver(null)
        }
      }
    },
    [pickupAddress, dropoffAddress, driver, params.rideId, pickupCoords, destinationCoords]
  )

  const fetchDriverDetails = useCallback(async (driverUserId: string) => {
    console.log("Fetching driver details for:", driverUserId);
    
    const { data, error } = await supabase
      .from("drivers")
      .select("*, users(*), vehicles(*)")
      .eq("driver_id", driverUserId)
      .single<DriverFromDb>()

    if (error) {
      console.error("Error fetching driver details:", error)
      Alert.alert("Error", "Could not fetch driver details: " + error.message)
      return
    }

    if (data && data.users) {
      console.log("Driver details fetched successfully:", data);
      
      setDriver({
        driver_id: data.driver_id,
        user_id: data.user_id,
        name: data.users.name || "N/A",
        phone: data.users.phone,
        current_location: parsePointValue(data.current_location),
        vehicle: data.vehicles?.[0]
          ? {
              make: data.vehicles[0].make,
              model: data.vehicles[0].model,
              license_plate: data.vehicles[0].license_plate,
              vehicle_type: data.vehicles[0].vehicle_type,
            }
          : undefined,
      })
      
      // If we have driver location and pickup coordinates, update the route
      const driverLocation = parsePointValue(data.current_location);
      if (driverLocation && pickupCoords && status === "accepted") {
        updateRouteToPickup(driverLocation, pickupCoords);
      }
    }
  }, [pickupCoords, status])

  const handleCallDriver = () => {
    if (driver?.phone) {
      Linking.openURL(`tel:${driver.phone}`)
    }
  }

  const handleOpenDirections = () => {
    if (!pickupCoords || !destinationCoords) return

    const scheme = Platform.select({ ios: "maps:", android: "geo:" })
    const latLng = `${destinationCoords.latitude},${destinationCoords.longitude}`
    const label = "Destination"
    const url = Platform.select({
      ios: `${scheme}?q=${label}&ll=${latLng}`,
      android: `${scheme}0,0?q=${latLng}(${label})`,
    })

    if (url) {
      Linking.openURL(url)
    }
  }

  const handleRateDriver = async () => {
    if (!driver || !params.rideId || rating === 0) return

    try {
      // Submit rating to database
      const { error } = await supabase.from("ratings").insert({
        ride_id: params.rideId,
        driver_id: driver.driver_id,
        rating: rating,
        comment: comment || null,
      })

      if (error) throw error

      showSuccessToast("Thank You!", "Your rating has been submitted")
      router.back()
    } catch (error) {
      showErrorToast("Error", "Could not submit rating. Please try again.")
    }
  }

  // Show rating UI when ride is completed
  useEffect(() => {
    if (status === "completed" && !showRating) {
      setShowRating(true)
    }
  }, [status])

  // Show loading progress animation
  useEffect(() => {
    if (status === "requested") {
      const interval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 1) {
            clearInterval(interval)
            return 1
          }
          return prev + 0.001 // Increment for 10 minute animation
        })
      }, 600) // Update every 600ms for smooth animation

      return () => clearInterval(interval)
    }
  }, [status])

  // Handle ride timeout (10 minutes)
  useEffect(() => {
    if (status === "requested") {
      const timeoutId = setTimeout(async () => {
        const rideId = params.rideId as string

        const { error } = await supabase
          .from("rides")
          .update({
            status: "cancelled",
            cancellation_reason: "No driver found",
          })
          .eq("ride_id", rideId)

        if (!error) {
          Alert.alert(
            "No Driver Found",
            "Sorry, we could not find a driver for your ride. Please try again.",
            [{ text: "OK", onPress: () => router.back() }]
          )
        }
      }, 600000) // 10 minutes

      return () => clearTimeout(timeoutId)
    }
  }, [status])

  // Update route based on ride status and driver location
  useEffect(() => {
    const updateRoute = async () => {
      console.log("Attempting to update route for status:", status)
      
      try {
        // When driver accepts ride, get route from driver to pickup
        if (status === "accepted" && driver?.current_location && pickupCoords) {
          console.log("Updating route to pickup")
          const data = await getRouteDetails(
            driver.current_location,
            pickupCoords
          )
          if (data) {
            console.log("Decoding polyline for route to pickup")
            const decodedPoints = decodePolyline(data.polyline)
            setRouteToPickup(decodedPoints)
            
            // Update ETA and distance information
            if (data.duration && data.distance) {
              setDriverEta(data.duration.text);
              setDriverDistance(data.distance.text);
            }
            
            // In accepted state, we don't want to show the destination route yet
            setRouteToDestination([])
          } else {
            console.log("No data for route to pickup")
          }
        } 
        // When ride starts, get route from pickup to destination
        else if (status === "in_progress" && pickupCoords && destinationCoords) {
          console.log("Updating route to destination")
          const data = await getRouteDetails(pickupCoords, destinationCoords)
          if (data) {
            console.log("Decoding polyline for route to destination")
            const decodedPoints = decodePolyline(data.polyline)
            setRouteToDestination(decodedPoints)
            // Clear the pickup route when in progress
            setRouteToPickup([])
          } else {
            console.log("No data for route to destination")
          }
        }
        // When ride is requested, show initial route
        else if (status === "requested" && pickupCoords && destinationCoords) {
          console.log("Showing initial route for requested ride")
          const data = await getRouteDetails(pickupCoords, destinationCoords)
          if (data) {
            const decodedPoints = decodePolyline(data.polyline)
            setRouteToDestination(decodedPoints)
            // Ensure pickup route is cleared
            setRouteToPickup([])
          }
        }
      } catch (error) {
        if (error instanceof AxiosError) {
          console.error("Error updating route:", error.response?.data);
        } else {
          console.error("Error updating route:", error)
        }
      }
    }

    updateRoute()
  }, [
    status,
    driver?.current_location,
    pickupCoords,
    destinationCoords,
  ])

  // Function to initialize route
  const initializeRoute = useCallback(async () => {
    console.log("Initializing route for booking screen with status:", status);
    
    try {
      // If we're in requested status, show route from pickup to destination
      if (status === "requested" && pickupCoords && destinationCoords) {
        console.log("Initializing requested ride route");
        const data = await getRouteDetails(pickupCoords, destinationCoords);
        if (data) {
          const decodedPoints = decodePolyline(data.polyline);
          setRouteToDestination(decodedPoints);
          // Clear any pickup route
          setRouteToPickup([]);
        }
      }
      // If we're in accepted status, show route from driver to pickup
      else if (status === "accepted" && driver?.current_location && pickupCoords) {
        const {latitude, longitude} = pickupCoords
        console.log("Initializing driver-to-pickup route");
        const driverToPickupData = await getRouteDetails(
          driver.current_location,
          pickupCoords
        );
        
        if (driverToPickupData) {
          const driverToPickupPoints = decodePolyline(driverToPickupData.polyline);
          setRouteToPickup(driverToPickupPoints);
          
          // Update ETA and distance information
          if (driverToPickupData.duration && driverToPickupData.distance) {
            setDriverEta(driverToPickupData.duration.text);
            setDriverDistance(driverToPickupData.distance.text);
          }
          
          // Clear destination route in accepted state
          setRouteToDestination([]);
        }
      }
      // If we're in in_progress status, show route from pickup to destination
      else if (status === "in_progress" && pickupCoords && destinationCoords) {
        console.log("Initializing in-progress ride route");
        const data = await getRouteDetails(pickupCoords, destinationCoords);
        if (data) {
          const decodedPoints = decodePolyline(data.polyline);
          setRouteToDestination(decodedPoints);
          // Clear any pickup route
          setRouteToPickup([]);
        }
      }
    } catch (error) {
      if (error instanceof AxiosError) {
        console.error("Error initializing routes:", error.response?.data);
      } else {
        console.error("Error initializing routes:", error);
      }
    }
  }, [pickupCoords, destinationCoords, driver?.current_location, status]);

  // Effect to initialize route when component mounts or coords change
  useEffect(() => {
    initializeRoute();
  }, [initializeRoute]);
  
  // Effect to reinitialize route when status changes
  useEffect(() => {
    console.log("Ride status changed to:", status);
    initializeRoute();
  }, [status, initializeRoute]);

  // Reference for the cancel modal bottom sheet
  const cancelModalRef = useRef<BottomSheet>(null)
  const cancelSnapPoints = useMemo(() => ["50%"], [])

  const handleCancelPress = useCallback(() => {
    setCancelReason("")
    setOtherReason("")
    cancelModalRef.current?.expand()
  }, [])

  const handleCloseCancel = useCallback(() => {
    if (!isCancelling) {
      setCancelReason("")
      setOtherReason("")
      cancelModalRef.current?.close()
    }
  }, [isCancelling])

  const handleConfirmCancel = async () => {
    if (!cancelReason) {
      showErrorToast("Error", "Please select a reason for cancellation")
      return
    }

    const finalReason =
      cancelReason === "other"
        ? otherReason
        : CANCELLATION_REASONS.find((r) => r.id === cancelReason)?.title ||
          cancelReason

    if (cancelReason === "other" && !otherReason) {
      showErrorToast("Error", "Please specify the reason")
      return
    }

    setIsCancelling(true)

    try {
      const { error } = await supabase
        .from("rides")
        .update({
          status: "cancelled",
          cancellation_reason: finalReason,
        })
        .eq("ride_id", params.rideId)

      if (error) throw error

      showWarningToast("Ride Cancelled", "Your ride has been cancelled")
      handleCloseCancel()
      // Small delay to ensure modal closes smoothly before navigation
      setTimeout(() => {
        router.back()
      }, 100)
    } catch (error) {
      showErrorToast("Error", "Could not cancel ride. Please try again.")
    } finally {
      setIsCancelling(false)
    }
  }

  // Render backdrop component
  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
      />
    ),
    []
  )

  const updateRouteToPickup = async (
    driverLocation: Coordinates,
    pickupLocation: Coordinates | null
  ) => {
    if (!pickupLocation) return;
    
    try {
      console.log("Updating route from driver to pickup");
      const data = await getRouteDetails(driverLocation, pickupLocation);
      if (data) {
        const decodedPoints = decodePolyline(data.polyline);
        setRouteToPickup(decodedPoints);
        
        // Update ETA and distance information
        if (data.duration && data.distance) {
          setDriverEta(data.duration.text);
          setDriverDistance(data.distance.text);
        }
      }
    } catch (error) {
      console.error("Error updating route to pickup:", error);
    }
  };

  // Show status change notifications
  useEffect(() => {
    if (prevStatus && status !== prevStatus) {
      switch (status) {
        case "accepted":
          showSuccessToast("Driver Found", `${driver?.name || 'Your driver'} is on the way`)
          break
        case "in_progress":
          showInfoToast("Ride Started", "You are on your way to the destination")
          break
        case "completed":
          showSuccessToast("Ride Complete", "Thank you for riding with us")
          break
      }
    }
    setPrevStatus(status)
  }, [status, driver])

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <MapComponent
          pickupCoords={pickupCoords || undefined}
          destinationCoords={status !== "accepted" ? (destinationCoords || undefined) : undefined}
          driverCoords={driver?.current_location || undefined}
          routeCoordinates={(status === "requested" || status === "in_progress") ? routeToDestination : undefined}
          driverRouteCoordinates={status === "accepted" ? routeToPickup : undefined}
          bottomSheetHeight={bottomSheetHeight}
          region={pickupCoords ? {
            ...pickupCoords,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          } : {
            latitude: 20.5937, // Default to India center
            longitude: 78.9629,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        />
        {/* Bottom Sheet */}
        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          enablePanDownToClose={false}
          onChange={handleSheetChanges}
          backgroundStyle={{
            backgroundColor: Colours.backgroundColor,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
        >
          <ScrollView>    
          <BottomSheetView
            className="flex-1 p-4 "
            onLayout={(event) => {
              const { height } = event.nativeEvent.layout
              setBottomSheetHeight(height)
            }}
          >
            {/* Status Section */}
            <View className="mb-6">
              <Text className="text-lg font-pbold text-center text-textSecondary mb-4">
                {status === "requested" && "Confirming your ride..."}
                {status === "accepted" && "Driver is on the way"}
                {status === "in_progress" && "On trip"}
                {status === "completed" && "Trip completed"}
                {status === "cancelled" && "Ride cancelled"}
              </Text>

              {status === "requested" && (
                <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <View
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${loadingProgress * 100}%` }}
                  />
                </View>
              )}
              
              {status === "accepted" && driver && (
                <Text className="text-sm font-pregular text-center text-textTertiary">
                  {driver.name} is arriving in a few minutes
                </Text>
              )}
              
              {status === "in_progress" && (
                <Text className="text-sm font-pregular text-center text-textTertiary">
                  You're on your way to the destination
                </Text>
              )}
            </View>

            {/* Vehicle Type */}
            <View className="mb-6 bg-cardBg p-4 rounded-xl flex-row items-center">
              {VEHICLE_IMAGES[vehicleType] && (
                <Image
                  source={VEHICLE_IMAGES[vehicleType]}
                  className="w-16 h-16 mr-4"
                  resizeMode="contain"
                />
              )}
              <View className="flex-1">
                <Text className="text-base font-pmedium text-textSecondary mb-1">
                  Vehicle Type
                </Text>
                <Text className="text-sm font-pregular text-textTertiary">
                  {getVehicleDisplayName(vehicleType)}
                </Text>
              </View>
            </View>

            {/* Ride Details */}
            <View className="mb-6">
              {/* Locations */}
              <View className="flex-row items-center mb-4">
                <View className="w-8 h-8 bg-green-100 rounded-full items-center justify-center">
                  <Ionicons name="locate" size={20} color="#22C55E" />
                </View>
                <Text
                  numberOfLines={2}
                  className="flex-1 ml-3 text-sm font-pregular text-textSecondary"
                >
                  {pickupAddress || "Loading pickup address..."}
                </Text>
              </View>
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-red-100 rounded-full items-center justify-center">
                  <Ionicons name="location" size={20} color="#EF4444" />
                </View>
                <Text
                  numberOfLines={2}
                  className="flex-1 ml-3 text-sm font-pregular text-textSecondary"
                >
                  {dropoffAddress || "Loading dropoff address..."}
                </Text>
              </View>
            </View>

            {/* Driver Details */}
            {driver && (status === "accepted" || status === "in_progress") && (
              <View className="mb-6 bg-cardBg p-4 rounded-xl">
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-1">
                    <Text className="text-base font-pmedium text-textSecondary">
                      {driver.name}
                    </Text>
                    {status === "accepted" && driverEta && (
                      <Text className="text-xs font-pregular text-textTertiary">
                        Arriving in {driverEta}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity
                    onPress={handleCallDriver}
                    className="bg-primary/10 p-2 rounded-full"
                  >
                    <Ionicons name="call" size={20} color={Colours.primary} />
                  </TouchableOpacity>
                </View>
                
                {/* Ride OTP Display */}
                {status === "accepted" && rideOtp && (
                  <View className="mb-3 p-3 bg-primary/5 rounded-lg">
                    <Text className="text-xs font-pregular text-textTertiary mb-1">
                      Share this OTP with your driver
                    </Text>
                    <Text className="text-lg font-pbold text-primary text-center">
                      {rideOtp}
                    </Text>
                  </View>
                )}
                
                {driver.vehicle && (
                  <View>
                    <Text className="text-sm font-pregular text-textTertiary">
                      {driver.vehicle.make} {driver.vehicle.model} • {" "}
                      {driver.vehicle.license_plate}
                    </Text>
                    <Text className="text-xs font-pregular text-textTertiary mt-1">
                      {getVehicleDisplayName(vehicleType)}
                    </Text>
                    {status === "accepted" && driverDistance && (
                      <Text className="text-xs font-pregular text-textTertiary mt-1">
                        {driverDistance} away
                      </Text>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Price & Action */}
            {rideDetails && (
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-sm text-textTertiary">Total Fare</Text>
                <Text className="text-lg font-pbold text-textSecondary">
                  ₹{rideDetails.total_fare}
                </Text>
              </View>
            )}

            {/* Cancel Button */}
            {(status === "requested" || status === "accepted") && (
              <TouchableOpacity
                onPress={handleCancelPress}
                className="py-4 rounded-xl border border-red-500"
              >
                <Text className="text-center text-red-500 font-pbold">
                  Cancel Booking
                </Text>
              </TouchableOpacity>
            )}
          </BottomSheetView>
          </ScrollView>
        </BottomSheet>
        {/* Cancel Ride Bottom Sheet */}
        <BottomSheet
          ref={cancelModalRef}
          index={-1}
          snapPoints={cancelSnapPoints}
          enablePanDownToClose
          backdropComponent={renderBackdrop}
          backgroundStyle={{
            backgroundColor: Colours.backgroundColor,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
        >
          <BottomSheetView className="flex-1 px-4 pb-6">
            {/* Header */}
            <View className="flex-row items-center justify-between py-2 mb-4">
              <TouchableOpacity onPress={handleCloseCancel}>
                <Ionicons
                  name="arrow-back"
                  size={24}
                  color={Colours.textSecondary}
                />
              </TouchableOpacity>
              <Text className="text-lg font-pbold text-textSecondary">
                Cancel ride?
              </Text>
              <View style={{ width: 24 }} />
            </View>

            <Text className="text-lg font-pbold text-textSecondary mb-6">
              Why do you want to cancel?
            </Text>

            {/* Cancellation Reasons */}
            <View className="space-y-4">
              {CANCELLATION_REASONS.map((reason) => (
                <TouchableOpacity
                  key={reason.id}
                  onPress={() => setCancelReason(reason.id)}
                  className={`flex-row items-center p-4 rounded-xl border ${
                    cancelReason === reason.id
                      ? "border-primary bg-primary/5"
                      : "border-gray-200"
                  }`}
                >
                  <View className="w-8 h-8 items-center justify-center">
                    <Ionicons
                      name={reason.icon as any}
                      size={24}
                      color={
                        cancelReason === reason.id
                          ? Colours.primary
                          : Colours.textSecondary
                      }
                    />
                  </View>
                  <Text
                    className={`flex-1 ml-3 font-pmedium ${
                      cancelReason === reason.id
                        ? "text-primary"
                        : "text-textSecondary"
                    }`}
                  >
                    {reason.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {cancelReason === "other" && (
              <View className="mt-4">
                <TextInput
                  className="bg-gray-50 rounded-xl p-4 font-pregular text-textSecondary"
                  placeholder="Please specify the reason"
                  value={otherReason}
                  onChangeText={setOtherReason}
                  multiline
                  placeholderTextColor={Colours.placeholder}
                />
              </View>
            )}

            {/* Keep Ride Button */}
            <TouchableOpacity
              onPress={cancelReason ? handleConfirmCancel : handleCloseCancel}
              disabled={isCancelling}
              className={`mt-6 p-4 rounded-xl ${
                cancelReason ? "bg-red-500" : "bg-gray-200"
              }`}
            >
              {isCancelling ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text
                  className={`text-center font-pbold ${
                    cancelReason ? "text-white" : "text-textTertiary"
                  }`}
                >
                  {cancelReason ? "Cancel ride" : "Keep my ride"}
                </Text>
              )}
            </TouchableOpacity>
          </BottomSheetView>
        </BottomSheet>
      </View>
    </SafeAreaView>
  )
}
