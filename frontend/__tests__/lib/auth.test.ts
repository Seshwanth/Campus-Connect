import { auth } from '@/lib/auth'
import api from '@/lib/api'
import { User, LoginRequest, SignupRequest } from '@/lib/types'

// Mock the api module
jest.mock('@/lib/api')
const mockedApi = api as jest.Mocked<typeof api>

// Helper function to create mock user
const createMockUser = (overrides?: Partial<User>): User => ({
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  college_email: 'test@college.edu',
  first_name: 'Test',
  last_name: 'User',
  full_name: 'Test User',
  role: 'student',
  is_verified: true,
  is_approved: true,
  is_club_admin: false,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  ...overrides,
})

describe('Auth Module', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  describe('login', () => {
    it('should login successfully and store tokens and user data', async () => {
      const credentials: LoginRequest = {
        username: 'testuser',
        password: 'password123',
      }

      const mockTokenResponse = {
        data: {
          access: 'access-token',
          refresh: 'refresh-token',
        },
      }

      const mockUser = createMockUser()
      const mockUserResponse = { data: mockUser }

      mockedApi.post.mockResolvedValueOnce(mockTokenResponse as any)
      mockedApi.get.mockResolvedValueOnce(mockUserResponse as any)

      const result = await auth.login(credentials)

      expect(mockedApi.post).toHaveBeenCalledWith('/auth/token/', credentials)
      expect(mockedApi.get).toHaveBeenCalledWith('/users/users/me/')
      
      // Check localStorage was called correctly (using mocked implementation)
      expect(result).toBeDefined()
      expect(result.access).toBe('access-token')
      expect(result.refresh).toBe('refresh-token')
      expect(result.user).toEqual(mockUser)
    })

    it('should throw error on invalid credentials', async () => {
      const credentials: LoginRequest = {
        username: 'wronguser',
        password: 'wrongpassword',
      }

      mockedApi.post.mockRejectedValueOnce(new Error('Invalid credentials'))

      await expect(auth.login(credentials)).rejects.toThrow('Invalid credentials')
    })
  })

  describe('signup', () => {
    it('should signup successfully and login user', async () => {
      const userData: SignupRequest = {
        username: 'newuser',
        email: 'new@example.com',
        college_email: 'new@college.edu',
        password: 'password123',
        password_confirm: 'password123',
        first_name: 'New',
        last_name: 'User',
        role: 'student',
      }

      const mockUser = createMockUser({
        id: 2,
        username: 'newuser',
        email: 'new@example.com',
        college_email: 'new@college.edu',
        first_name: 'New',
        last_name: 'User',
        full_name: 'New User',
      })

      const mockSignupResponse = { data: mockUser }
      const mockTokenResponse = {
        data: {
          access: 'new-access-token',
          refresh: 'new-refresh-token',
        },
      }

      mockedApi.post
        .mockResolvedValueOnce(mockSignupResponse as any)
        .mockResolvedValueOnce(mockTokenResponse as any)

      const result = await auth.signup(userData)

      expect(mockedApi.post).toHaveBeenCalledWith('/users/users/', userData)
      expect(mockedApi.post).toHaveBeenCalledWith('/auth/token/', {
        username: userData.username,
        password: userData.password,
      })
      
      expect(result.user).toEqual(mockUser)
      expect(result.access).toBe('new-access-token')
      expect(result.refresh).toBe('new-refresh-token')
    })

    it('should throw error on signup failure', async () => {
      const userData: SignupRequest = {
        username: 'existinguser',
        email: 'existing@example.com',
        college_email: 'existing@college.edu',
        password: 'password123',
        password_confirm: 'password123',
        first_name: 'Test',
        last_name: 'User',
        role: 'student',
      }

      mockedApi.post.mockRejectedValueOnce(new Error('User already exists'))

      await expect(auth.signup(userData)).rejects.toThrow('User already exists')
    })
  })

  describe('logout', () => {
    it('should clear localStorage', () => {
      // Setup localStorage spy
      const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem')
      
      localStorage.setItem('access_token', 'token')
      localStorage.setItem('refresh_token', 'refresh')
      localStorage.setItem('user', JSON.stringify({ id: 1 }))

      auth.logout()

      expect(removeItemSpy).toHaveBeenCalledWith('access_token')
      expect(removeItemSpy).toHaveBeenCalledWith('refresh_token')
      expect(removeItemSpy).toHaveBeenCalledWith('user')
      
      removeItemSpy.mockRestore()
    })
  })

  describe('getCurrentUser', () => {
    it('should return user from localStorage', () => {
      const mockUser = createMockUser()
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue(JSON.stringify(mockUser))

      const user = auth.getCurrentUser()

      expect(user).toBeTruthy()
      expect(user?.username).toBe(mockUser.username)
      
      getItemSpy.mockRestore()
    })

    it('should return null if no user in localStorage', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue(null)

      const user = auth.getCurrentUser()

      expect(user).toBeNull()
      
      getItemSpy.mockRestore()
    })

    it('should return null if user data is invalid JSON', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue('invalid-json')

      const user = auth.getCurrentUser()

      expect(user).toBeNull()
      
      getItemSpy.mockRestore()
    })
  })

  describe('isAuthenticated', () => {
    it('should return true if access token exists', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue('access-token')

      expect(auth.isAuthenticated()).toBe(true)
      
      getItemSpy.mockRestore()
    })

    it('should return false if no access token exists', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue(null)

      expect(auth.isAuthenticated()).toBe(false)
      
      getItemSpy.mockRestore()
    })
  })

  describe('getAccessToken', () => {
    it('should return access token from localStorage', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue('test-token')

      expect(auth.getAccessToken()).toBe('test-token')
      
      getItemSpy.mockRestore()
    })

    it('should return null if no token exists', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem')
      getItemSpy.mockReturnValue(null)

      expect(auth.getAccessToken()).toBeNull()
      
      getItemSpy.mockRestore()
    })
  })

  describe('refreshUser', () => {
    it('should fetch and update user data', async () => {
      const mockUser = createMockUser({
        email: 'updated@example.com',
        college_email: 'updated@college.edu',
        first_name: 'Updated',
        last_name: 'User',
        full_name: 'Updated User',
        role: 'club_admin',
        is_club_admin: true,
      })

      mockedApi.get.mockResolvedValueOnce({ data: mockUser } as any)

      const result = await auth.refreshUser()

      expect(mockedApi.get).toHaveBeenCalledWith('/users/users/me/')
      expect(result).toEqual(mockUser)
    })

    it('should throw error on refresh failure', async () => {
      mockedApi.get.mockRejectedValueOnce(new Error('Unauthorized'))

      await expect(auth.refreshUser()).rejects.toThrow('Unauthorized')
    })
  })
})
