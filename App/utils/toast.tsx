import { Colours } from "@/constants/colours"
import Toast, { BaseToast, ToastConfig } from "react-native-toast-message"

export const toastConfig: ToastConfig = {
  custom: (props) => (
    <BaseToast
      {...props}
      style={{
        backgroundColor: Colours.secondary,
        maxWidth: "80%",
        borderLeftColor:
          props.props.type === "success"
            ? Colours.toastSuccess
            : Colours.toastError,
      }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: "600",
        color:
          props.props.type === "success"
            ? Colours.toastSuccess
            : Colours.toastError,
      }}
      text2Style={{
        color: Colours.textPrimary,
      }}
    />
  ),
}

const showToast = (type: "success" | "error", text1: string, text2: string) => {
  Toast.show({
    type: "custom",
    text1: text1,
    text2: text2,
    props: {
      type: type,
    },
  })
}

export const showSuccessToast = (text1: string, text2: string) => {
  showToast("success", text1, text2)
}

export const showErrorToast = (text1: string, text2: string) => {
  showToast("error", text1, text2)
}
