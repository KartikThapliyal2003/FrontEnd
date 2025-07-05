import React, { useState, useEffect } from "react"
import { StyleSheet, View, Dimensions } from "react-native"
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from "react-native-maps"
import * as Location from "expo-location"
import { decode } from '@mapbox/polyline';
import { NearbyRide } from "@/types/ride-types"

type Coordinate = {
  latitude: number;
  longitude: number;
};

type DriverMapProps = {
  onLocationChange?: (location: Location.LocationObject) => void;
  mapRef: React.RefObject<MapView | null>;
  selectedRide?: NearbyRide | null;
  acceptedRide?: NearbyRide | null;
};

const DriverMap = ({ onLocationChange, mapRef, selectedRide, acceptedRide }: DriverMapProps) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [routeCoords, setRouteCoords] = useState<Coordinate[]>([]);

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

  // Handle route visualization when a ride is selected or accepted
  useEffect(() => {
    const rideToShow = selectedRide || acceptedRide;
    if (rideToShow?.routeToPickup?.polyline) {
      try {
        // Decode the polyline from the backend response
        const coords = decode(rideToShow.routeToPickup.polyline).map((point: [number, number]) => ({
          latitude: point[0],
          longitude: point[1],
        }));
        setRouteCoords(coords);

        // Fit map to show driver location, pickup location, and route
        if (mapRef.current && location) {
          const coordinates = [
            { latitude: location.coords.latitude, longitude: location.coords.longitude },
            rideToShow.pickupLocation,
            ...coords
          ];
          mapRef.current.fitToCoordinates(coordinates, {
            edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
            animated: true,
          });
        }
      } catch (error) {
        console.error('Error decoding polyline:', error);
        setRouteCoords([]);
      }
    } else {
      setRouteCoords([]);
    }
  }, [selectedRide, acceptedRide, location]);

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
        {/* Render route polyline from driver to pickup */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={2}
            strokeColor="#000"
          />
        )}

        {/* Render pickup marker */}
        {(selectedRide || acceptedRide) && (
          <Marker coordinate={(selectedRide || acceptedRide)!.pickupLocation} anchor={{ x: 0, y: 0 }}>
            <View className="bg-black p-[6px] rounded-full">
              <View className="bg-white p-[3px] rounded-full"/>
            </View>
          </Marker>
        )}

        {/* Render dropoff marker */}
        {(selectedRide || acceptedRide) && (
          <Marker coordinate={(selectedRide || acceptedRide)!.dropoffLocation} anchor={{ x: 0, y: 0 }}>
            <View className="bg-black p-[6px] ">
              <View className="bg-white p-[3px] rounded-full"/>
            </View>
          </Marker>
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
