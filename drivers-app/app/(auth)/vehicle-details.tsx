import React, { useState } from "react"
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native"
import { useRouter } from "expo-router"
import { Car, ArrowRight } from "lucide-react-native"
import { useUserContext } from "@/context/userContextProvider"
import { createVehicle } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import AuthLayout from "@/components/ui/AuthLayout"
import FormInput from "@/components/form-input"
import CustomButton from "@/components/custom-button"
import { Colours } from "@/constants/colours"

const vehicleTypes = [
  { id: "bike_lite", name: "Bike Lite", icon: "🚲" },
  { id: "bike", name: "Bike", icon: "🏍️" },
  { id: "auto", name: "Auto", icon: "🛺" },
  { id: "cab_economy", name: "Cab Economy", icon: "🚗" },
  { id: "cab_premium", name: "Cab Premium", icon: "🚙" },
  { id: "cab_xl", name: "Cab XL", icon: "🚐" },
]

const VehicleDetailsScreen = () => {
  const router = useRouter()
  const { fetchUser } = useUserContext()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>("")
  const [formData, setFormData] = useState({
    registrationNumber: "",
    model: "",
    make: "",
    year: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!selectedVehicleType) {
      showErrorToast("Error", "Please select a vehicle type")
      return
    }

    if (!formData.registrationNumber.trim()) {
      showErrorToast("Error", "Registration number is required")
      return
    }

    if (!formData.model.trim()) {
      showErrorToast("Error", "Vehicle model is required")
      return
    }

    if (!formData.make.trim()) {
      showErrorToast("Error", "Vehicle make is required")
      return
    }

    if (!formData.year.trim()) {
      showErrorToast("Error", "Vehicle year is required")
      return
    }

    const year = parseInt(formData.year)
    if (isNaN(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      showErrorToast("Error", "Please enter a valid year")
      return
    }

    setIsLoading(true)

    try {
      await createVehicle({
        vehicleType: selectedVehicleType as any,
        registrationNumber: formData.registrationNumber.trim(),
        model: formData.model.trim(),
        make: formData.make.trim(),
        year: year,
      })

      showSuccessToast("Success", "Vehicle details saved successfully")
      router.push("/(auth)/documents")
    } catch (error) {
      console.error("Error creating vehicle:", error)
      showErrorToast("Error", "Failed to save vehicle details")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout>
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="mt-8">
          <Text className="text-2xl font-pbold text-textPrimary mb-2">
            Vehicle Details
          </Text>
          <Text className="text-base font-pregular text-textSecondary mb-8">
            Please provide your vehicle information
          </Text>

          {/* Vehicle Type Selection */}
          <View className="mb-6">
            <Text className="text-textSecondary mx-1 font-psemibold mb-3">
              Vehicle Type
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {vehicleTypes.map((vehicle) => (
                <TouchableOpacity
                  key={vehicle.id}
                  onPress={() => setSelectedVehicleType(vehicle.id)}
                  className={`
                    flex-row items-center px-4 py-3 rounded-xl border-2
                    ${selectedVehicleType === vehicle.id
                      ? 'border-primary bg-primary/10'
                      : 'border-gray-300 bg-white'
                    }
                  `}
                >
                  <Text className="text-2xl mr-2">{vehicle.icon}</Text>
                  <Text className={`font-pmedium ${
                    selectedVehicleType === vehicle.id
                      ? 'text-primary'
                      : 'text-gray-700'
                  }`}>
                    {vehicle.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Form Fields */}
          <FormInput
            name="Registration Number"
            placeholder="Enter registration number"
            type="text"
            value={formData.registrationNumber}
            onChangeFunction={(value: string) => handleInputChange("registrationNumber", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="Vehicle Make"
            placeholder="e.g., Maruti, Honda, Toyota"
            type="text"
            value={formData.make}
            onChangeFunction={(value: string) => handleInputChange("make", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="Vehicle Model"
            placeholder="e.g., Swift, City, Innova"
            type="text"
            value={formData.model}
            onChangeFunction={(value: string) => handleInputChange("model", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="Year"
            placeholder="e.g., 2020"
            type="number"
            value={formData.year}
            onChangeFunction={(value: string) => handleInputChange("year", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <View className="mt-8">
            <CustomButton
              text="Continue"
              onPressFunction={handleSubmit}
              isLoading={isLoading}
              icon={null}
              type="primary"
              isDisabled={false}
              tailwindClasses="w-full"
            />
          </View>
        </View>
      </ScrollView>
    </AuthLayout>
  )
}

export default VehicleDetailsScreen 