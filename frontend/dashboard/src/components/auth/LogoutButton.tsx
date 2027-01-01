import { useAuth } from "@/context/AuthContext"

export default function LogoutButton() {
  const { logout } = useAuth()

  return (
    <button
      onClick={logout}
      className="text-red-400 hover:text-red-300"
    >
      Logout
    </button>
  )
}
