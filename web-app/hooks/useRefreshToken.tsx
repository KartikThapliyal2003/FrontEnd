import { refreshAccessToken } from "@/lib/authFunctions"

const useRefreshToken = () => {
  const refresh = async () => {
    const access_token = await refreshAccessToken()
    return access_token
  }
  return refresh
}

export default useRefreshToken
