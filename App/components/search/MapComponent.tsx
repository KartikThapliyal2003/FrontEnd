import React, { useEffect, useRef } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from "react-native-maps";

type MapComponentProps = {
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  pickupCoords?: {
    latitude: number;
    longitude: number;
  };
  destinationCoords?: {
    latitude: number;
    longitude: number;
  };
  routeCoordinates?: Array<{
    latitude: number;
    longitude: number;
  }>;
  bottomSheetHeight?: number;
};
const MapComponent = ({
  region,
  pickupCoords,
  destinationCoords,
  routeCoordinates,
  bottomSheetHeight = 0,
}: MapComponentProps) => {
  const mapRef = useRef<MapView>(null);
  
  // Fit map to show both markers when route is available
  useEffect(() => {
    console.log("Map rendered")
    if (pickupCoords && destinationCoords && mapRef.current) {
      // Calculate the padding based on the distance between points
      const latDiff = Math.abs(
        pickupCoords.latitude - destinationCoords.latitude
      );
      const lngDiff = Math.abs(
        pickupCoords.longitude - destinationCoords.longitude
      );

      // Adjust padding based on distance - more padding for shorter distances
      const padding = Math.min(150, Math.max(50, 200 / (latDiff + lngDiff)));

      // Determine bottom padding based on sheet height
      const dynamicBottomPadding =
        bottomSheetHeight > 0 ? bottomSheetHeight : 200;

      mapRef.current.fitToCoordinates([pickupCoords, destinationCoords], {
        edgePadding: {
          top: padding,
          right: padding,
          bottom: padding + dynamicBottomPadding, // Use dynamic bottom padding
          left: padding,
        },
        animated: true,
      });
    } else if (pickupCoords && mapRef.current) {
      // If only pickup location is available, center on it with closer zoom
      mapRef.current.animateToRegion(
        {
          latitude: pickupCoords.latitude,
          longitude: pickupCoords.longitude,
          latitudeDelta: 0.01, // Closer zoom level
          longitudeDelta: 0.01,
        },
        1000
      );
    }
  }, [pickupCoords, destinationCoords, bottomSheetHeight]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={false}
        followsUserLocation={true}
      >
        
        {pickupCoords && (
          <Marker coordinate={pickupCoords} anchor={{ x: 0, y: 0 }}>
            <View className="bg-black p-[6px] rounded-full">
            <View className="bg-white p-[3px] rounded-full"/>
              
            </View>
          </Marker>
        )}

        {destinationCoords && (
          <Marker coordinate={destinationCoords} anchor={{ x: 0, y: 0 }}>
            <View className="bg-black p-[6px] ">
            <View className="bg-white p-[3px] rounded-full"/>
            </View>
          </Marker>
        )}

        {routeCoordinates && routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={2}
            strokeColor="#000"
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
    position: "relative",
  },
  map: {
    width: "100%",
    height: "100%",
  },
});

export default MapComponent;
