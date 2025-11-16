import '@testing-library/jest-dom'

// Mock localStorage
const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
}
global.localStorage = localStorageMock

// Mock window.location - delete first, then define
delete global.window.location
global.window.location = {
    href: '',
    assign: jest.fn(),
    reload: jest.fn(),
    replace: jest.fn(),
    pathname: '/',
    search: '',
    hash: '',
}

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter() {
        return {
            push: jest.fn(),
            replace: jest.fn(),
            prefetch: jest.fn(),
            back: jest.fn(),
        }
    },
    usePathname() {
        return '/'
    },
    useSearchParams() {
        return new URLSearchParams()
    },
}))
