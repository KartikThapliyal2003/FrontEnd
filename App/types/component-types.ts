export interface FormInputType {
  name: string;
  placeholder: string;
  type: "number" | "email" | "password" | "text";
  errorText: string;
  value: string;
  setErrorText: (text: string) => void;
  onChangeFunction: (text: string) => void;
}

export interface PhoneInputProps {
  name: string;
  placeholder: string;
  countryCode: string;
  errorText: string;
  value: string;
  setErrorText: (text: string) => void;
  onChangeFunction: (text: string) => void;
}

import { LucideIcon } from "lucide-react-native"

export interface FormInputType {
  name: string;
  placeholder: string;
  type: "number" | "email" | "password" | "text";
  errorText: string;
  value: string;
  setErrorText: (text: string) => void;
  onChangeFunction: (text: string) => void;
}

export interface PhoneInputProps {
  name: string;
  placeholder: string;
  countryCode: string;
  errorText: string;
  value: string;
  setErrorText: (text: string) => void;
  onChangeFunction: (text: string) => void;
}

export interface ButtonType {
  text: string;
  onPressFunction: () => void;
  tailwindClasses: string;
  type: "primary" | "secondary";
  icon: "github" | "google" | null;
  isLoading: boolean;
  isDisabled: boolean;
}

export interface SettingItemType {
  id: string
  title: string
  icon: LucideIcon
  onPress: () => void
}
