import api from '@/lib/api'

describe('API Module', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  describe('API Instance Configuration', () => {
    it('should have correct base URL', () => {
      expect(api.defaults.baseURL).toBeDefined()
      expect(typeof api.defaults.baseURL).toBe('string')
    })

    it('should have correct default headers', () => {
      expect(api.defaults.headers['Content-Type']).toBe('application/json')
    })
  })

  describe('Request/Response Handling', () => {
    it('should be an axios instance', () => {
      expect(api).toBeDefined()
      expect(typeof api.get).toBe('function')
      expect(typeof api.post).toBe('function')
      expect(typeof api.put).toBe('function')
      expect(typeof api.delete).toBe('function')
      expect(typeof api.patch).toBe('function')
    })

    it('should have interceptors configured', () => {
      expect(api.interceptors).toBeDefined()
      expect(api.interceptors.request).toBeDefined()
      expect(api.interceptors.response).toBeDefined()
    })
  })
})
