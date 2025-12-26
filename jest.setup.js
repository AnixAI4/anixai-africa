import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return ''
  },
}))

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  GripVertical: () => <div data-testid="grip-vertical-icon" />,
  X: () => <div data-testid="x-icon" />,
}))

// Mock environment variables
process.env.GEMINI_API_KEY = 'test-api-key'
process.env.DATABASE_URL = 'test-database-url'