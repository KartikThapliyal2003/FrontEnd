import React, { useState } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from "react-native"
import { useRouter } from "expo-router"
import { Camera, Upload, ArrowRight } from "lucide-react-native"
import * as ImagePicker from "expo-image-picker"
import { useUserContext } from "@/context/userContextProvider"
import { updateUserProfile, uploadProfilePicture } from "@/lib/auth"
import { showErrorToast, showSuccessToast } from "@/utils/toast"
import AuthLayout from "@/components/ui/AuthLayout"
import FormInput from "@/components/form-input"
import CustomButton from "@/components/custom-button"
import { Colours } from "@/constants/colours"

const CompleteProfileScreen = () => {
  const router = useRouter()
  const { fetchUser } = useUserContext()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    licenseNumber: "",
  })
  const [profilePicture, setProfilePicture] = useState<string | null>(null)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        setProfilePicture(result.assets[0].uri)
      }
    } catch (error) {
      console.error("Error picking image:", error)
      showErrorToast("Error", "Failed to pick image")
    }
  }

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync()
      if (status !== "granted") {
        Alert.alert("Permission needed", "Camera permission is required to take a photo")
        return
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        setProfilePicture(result.assets[0].uri)
      }
    } catch (error) {
      console.error("Error taking photo:", error)
      showErrorToast("Error", "Failed to take photo")
    }
  }

  const showImagePicker = () => {
    Alert.alert(
      "Profile Picture",
      "Choose an option",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Take Photo", onPress: takePhoto },
        { text: "Choose from Gallery", onPress: pickImage },
      ]
    )
  }

  const handleSubmit = async () => {
    console.log("handleSubmit called with formData:", formData, "profilePicture:", profilePicture);

    if (!formData.name.trim()) {
      console.log("Validation failed: Name is required");
      showErrorToast("Error", "Name is required")
      return
    }

    if (!formData.address.trim()) {
      console.log("Validation failed: Address is required");
      showErrorToast("Error", "Address is required")
      return
    }

    if (!formData.licenseNumber.trim()) {
      console.log("Validation failed: License number is required");
      showErrorToast("Error", "License number is required")
      return
    }

    setIsLoading(true)
    console.log("Submitting profile update...");

    try {
      // First update profile
      console.log("Calling updateUserProfile with:", {
        name: formData.name,
        email: formData.email,
        address: formData.address,
        license_number: formData.licenseNumber,
      });
      await updateUserProfile({
        name: formData.name,
        email: formData.email,
        address: formData.address,
        license_number: formData.licenseNumber,
      })

      // Then upload profile picture if selected
      if (profilePicture) {
        console.log("Uploading profile picture:", profilePicture);
        await uploadProfilePicture(profilePicture)
      } else {
        console.log("No profile picture selected, skipping upload.");
      }

      // Refresh user data
      console.log("Fetching updated user profile...");
      await fetchUser()

      showSuccessToast("Success", "Profile completed successfully")
      console.log("Profile completed, navigating to /vehicle-details");
      router.push("/(auth)/vehicle-details")
    } catch (error) {
      console.error("Error completing profile:", error)
      showErrorToast("Error", "Failed to complete profile")
    } finally {
      setIsLoading(false)
      console.log("handleSubmit finished, isLoading set to false");
    }
  }

  return (
    <AuthLayout>
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View className="mt-8">
          <Text className="text-2xl font-pbold text-textPrimary mb-2">
            Complete Your Profile
          </Text>
          <Text className="text-base font-pregular text-textSecondary mb-8">
            Please provide your details to continue
          </Text>

          {/* Profile Picture Section */}
          <View className="items-center mb-8">
            <TouchableOpacity
              onPress={showImagePicker}
              className="w-24 h-24 rounded-full bg-gray-100 items-center justify-center border-2 border-dashed border-gray-300"
            >
              {profilePicture ? (
                <Image
                  source={{ uri: profilePicture }}
                  className="w-24 h-24 rounded-full"
                />
              ) : (
                <View className="items-center">
                  <Upload size={24} color={Colours.primary} />
                  <Text className="text-xs font-pmedium text-primary mt-1">
                    Add Photo
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <FormInput
            name="Full Name"
            placeholder="Enter your full name"
            type="text"
            value={formData.name}
            onChangeFunction={(value: string) => handleInputChange("name", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="Email (Optional)"
            placeholder="Enter your email"
            type="email"
            value={formData.email}
            onChangeFunction={(value: string) => handleInputChange("email", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="Address"
            placeholder="Enter your address"
            type="text"
            value={formData.address}
            onChangeFunction={(value: string) => handleInputChange("address", value)}
            errorText=""
            setErrorText={() => {}}
          />

          <FormInput
            name="License Number"
            placeholder="Enter your license number"
            type="text"
            value={formData.licenseNumber}
            onChangeFunction={(value: string) => handleInputChange("licenseNumber", value)}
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

export default CompleteProfileScreen
