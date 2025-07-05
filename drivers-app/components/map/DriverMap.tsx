import React, { useState, useEffect, useRef } from "react"
import { StyleSheet, View, Dimensions } from "react-native"
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from "react-native-maps"
import * as Location from "expo-location"
import { decode } from '@mapbox/polyline';

type Coordinate = {
  latitude: number;
  longitude: number;
};

type DriverMapProps = {
  onLocationChange?: (location: Location.LocationObject) => void;
  mapRef: React.RefObject<MapView | null>;
  selectedRide?: {
    pickupLocation: {
      latitude: number;
      longitude: number;
    };
    dropoffLocation: {
      latitude: number;
      longitude: number;
    };
  } | null;
};

const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY'; // Replace with your actual API key

const DriverMap = ({ onLocationChange, mapRef, selectedRide }: DriverMapProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [routeCoords, setRouteCoords] = useState<Coordinate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Function to fetch route from Google Directions API
  const fetchRoute = async (origin: Coordinate, destination: Coordinate) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}&mode=driving`
      );
      const data = await response.json();

      if (data.status === 'OK' && data.routes[0]) {
        const points = data.routes[0].overview_polyline.points;
        const coords = decode(points).map((point: [number, number]) => ({
          latitude: point[0],
          longitude: point[1],
        }));
        setRouteCoords(coords);

        // Fit map to show both points and route
        if (mapRef.current) {
          const coordinates = [origin, destination, ...coords];
          mapRef.current.fitToCoordinates(coordinates, {
            edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
            animated: true,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching route:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle location updates
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Permission to access location was denied');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);
      onLocationChange?.(currentLocation);

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000
        );
      }
    })();

    const subscription = Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 10,
      },
      (newLocation) => {
        setLocation(newLocation);
        onLocationChange?.(newLocation);
      }
    );

    return () => {
      subscription.then((sub) => sub.remove());
    };
  }, []);

  // Handle route calculation when a ride is selected
  useEffect(() => {
    if (selectedRide && location) {
      const origin = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      fetchRoute(origin, selectedRide.pickupLocation);
    } else {
      setRouteCoords([]);
    }
  }, [selectedRide, location]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location?.coords.latitude || 28.6139,
          longitude: location?.coords.longitude || 77.209,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        followsUserLocation={!selectedRide}
      >
        {/* Render route polyline */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={4}
            strokeColor="#3b82f6"
            lineDashPattern={[1]}
          />
        )}

        {/* Render pickup marker */}
        {selectedRide && (
          <Marker
            coordinate={selectedRide.pickupLocation}
            title="Pickup Location"
            pinColor="#10b981" // Green color for pickup
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DriverMap;
