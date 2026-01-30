/**
 * Authentication Hook
 */
import { useState, useEffect } from 'react'

export const useAuth = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token')
    if (token) {
      // TODO: Fetch user details
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    // TODO: Implement login
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    setUser(null)
  }

  return {
    user,
    loading,
    login,
    logout,
  }
}
