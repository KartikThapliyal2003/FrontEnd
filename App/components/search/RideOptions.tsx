import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

import type { RideOption } from "@/types/ride-types";

type RideOptionsProps = {
  options: RideOption[];
  selectedOption: string;
  onSelectOption: (id: string) => void;
  onBookRide: () => void;
  onBack: () => void;
};

const RideOptions = ({
  options,
  selectedOption,
  onSelectOption,
  onBookRide,
  onBack,
}: RideOptionsProps) => {
  return (
    <View className="bg-cardBg rounded-t-3xl">
      {/* Header with back button */}
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <TouchableOpacity
          onPress={onBack}
          className="w-10 h-10 justify-center items-center"
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text className="flex-1 text-lg font-pbold text-textSecondary text-center mr-10">
          Choose your ride
        </Text>
      </View>

      <View className="p-4">
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="mb-4"
          style={{ maxHeight: 380 }}
        >
          {options.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => onSelectOption(option.id)}
              className={`mb-3 p-3 rounded-xl flex-row items-center border ${
                selectedOption === option.id
                  ? "border-primary bg-primary/10"
                  : "border-cardBorder"
              }`}
            >
              <Image
                source={option.image}
                style={{ width: 90, height: 60 }}
                resizeMode="contain"
              />
              <View className="flex-1 ml-3">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="font-pbold text-textSecondary text-base">
                      {option.name}
                    </Text>
                    <View className="flex-row items-center">
                      <Text className="font-pregular text-textTertiary text-sm">
                        {option.duration}
                      </Text>
                      <Text className="font-pregular text-textTertiary text-sm">
                        {" • "}
                      </Text>
                      <Text className="font-pregular text-textTertiary text-sm">
                        {option.distance}
                      </Text>
                    </View>
                  </View>
                  <Text className="font-pbold text-textSecondary text-base">
                    ₹{option.price}
                  </Text>
                </View>
                <View className="flex-row items-center mt-1">
                  <Ionicons name="person" size={14} color="#666" />
                  <Text className="ml-1 text-textTertiary text-sm">
                    Up to {option.capacity}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          onPress={onBookRide}
          className="bg-primary py-4 rounded-xl"
        >
          <Text className="text-center text-white font-pbold">Book Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default RideOptions;
