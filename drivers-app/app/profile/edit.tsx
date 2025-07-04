import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, Platform, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Edit2, User, Mail, MapPin, Phone } from "lucide-react-native";
import { useUserContext } from "@/context/userContextProvider";
import AppLayout from "@/components/ui/AppLayout";
import { Colours } from "@/constants/colours";
import { updateUserProfile, uploadProfilePicture } from "@/lib/auth";
import { showSuccessToast, showErrorToast } from "@/utils/toast";
import * as ImagePicker from "expo-image-picker";

// Import custom components
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import ProfileInputField from "@/components/profile/ProfileInputField";
import ProfileSection from "@/components/profile/ProfileSection";
import CustomButton from "@/components/custom-button";
import { AxiosError } from "axios";

const EditProfileScreen = () => {
  const router = useRouter();
  const { user, fetchUser } = useUserContext();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [newImageUri, setNewImageUri] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.users.name || "");
      setEmail(user.users.email || "");
      setAddress(user.address || "");
      setImageUri(user.users.profile_picture);
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      // Update profile information
      await updateUserProfile({
        name,
        email,
        address,
      });
      
      // Upload profile picture if a new one was selected
      if (newImageUri) {
        await uploadProfileImage(newImageUri);
      }

      // Refresh user data
      await fetchUser();

      showSuccessToast("Success", "Profile updated successfully");
      router.back();
    } catch (error) {
      console.error("Error updating profile:", error);
      showErrorToast("Update Error", "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImagePick = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== "granted") {
        Alert.alert("Permission Required", "Please allow access to your photo library to change your profile picture.");
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedImage = result.assets[0];
        setImageUri(selectedImage.uri); // Update UI immediately
        setNewImageUri(selectedImage.uri); // Store for later upload
      }
    } catch (error) {
      console.error("Error picking image:", error);
      showErrorToast("Image Error", "Failed to select image");
    }
  };

  const uploadProfileImage = async (uri: string) => {
    try {
      // Create form data
      const formData = new FormData();
      const filename = uri.split("/").pop() || "photo.jpg";
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      // Create a non-iterable object for FormData
      const fileInfo = {
        uri: Platform.OS === "android" ? uri : uri.replace("file://", ""),
        name: filename,
        type: type
      };
      
      // Use Object.defineProperty to make the object non-iterable
      Object.defineProperty(fileInfo, Symbol.iterator, {
        enumerable: false,
        value: undefined
      });

      // The backend expects the file directly, not under 'profilePicture' field
      formData.append("file", fileInfo as any);

      // Upload image
      await uploadProfilePicture(formData);
      
      showSuccessToast("Success", "Profile picture updated");
    } catch (error) {
      console.error("Error uploading profile picture:");
      if (error instanceof AxiosError) {
        console.error(error.response?.data);
      }
      showErrorToast("Upload Error", "Failed to upload profile picture");
      throw error; // Re-throw to handle in the parent function
    }
  };

  if (!user) {
    return (
      <AppLayout statusBarColor="white" statusBarStyle="dark">
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg font-pmedium text-textPrimary">
            Loading profile...
          </Text>
        </View>
      </AppLayout>
    );
  }

  const formatPhone = (phone: string) => {
    if (!phone) return "";
    return `${phone.slice(0, 3)} ${phone.slice(3, 8)} ${phone.slice(8)}`;
  };

  // Check if all required fields are filled
  const isFormValid = name.trim() !== "" && email.trim() !== "";

  return (
    <AppLayout statusBarColor="white" statusBarStyle="dark" backgroundColor="white">
        {/* Header */}
        <ProfileHeader title="Edit Profile" />

        {/* Profile Avatar */}
        <ProfileAvatar 
          name={user.users.name!} 
          imageUri={imageUri} 
          onImagePick={handleImagePick} 
          editable={true}
          newImageSelected={!!newImageUri}
        />

        {/* Form Fields */}
        <View className="px-6 pb-8">
          <ProfileSection title="Personal Information">
            <ProfileInputField
              label="Full Name *"
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              note={name.trim() === "" ? "Name is required" : ""}
            />

            <ProfileInputField
              label="Email *"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              note={email.trim() === "" ? "Email is required" : ""}
            />

            <ProfileInputField
              label="Phone Number"
              value={formatPhone(user.users.phone || "")}
              editable={false}
              note="Phone number cannot be changed"
            />

            <ProfileInputField
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Enter your address"
              multiline={true}
            />

            {/* Save Button */}
            <CustomButton
              text="Save Changes"
              type="primary"
              onPressFunction={handleSave}
              isLoading={isLoading}
              isDisabled={!isFormValid}
              icon={null}
              tailwindClasses={`mt-4 mb-8 ${!isFormValid ? 'opacity-50' : ''}`}
            />
          </ProfileSection>
        </View>
    </AppLayout>
  );
};

export default EditProfileScreen;