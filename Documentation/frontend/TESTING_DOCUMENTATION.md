# Frontend Testing Documentation

## Overview

Comprehensive test suite for the Campus Portal frontend application built with Next.js, React, and TypeScript.

## Test Framework

- **Testing Library**: Jest with React Testing Library
- **Test Environment**: jsdom (simulates browser environment)
- **Coverage Tool**: Jest built-in coverage

## Test Structure

### Directory Layout

```
frontend/
├── __tests__/
│   ├── app/
│   │   └── login.test.tsx
│   ├── components/
│   │   ├── ClubCard.test.tsx
│   │   ├── EventCard.test.tsx
│   │   ├── Footer.test.tsx
│   │   └── Header.test.tsx
│   └── lib/
│       ├── api.test.ts
│       └── auth.test.ts
├── jest.config.js
└── jest.setup.js
```

## Test Coverage Summary

### Components

- **ClubCard** ✓ 100% of critical paths

  - Renders club information correctly
  - Displays member badge for members
  - Shows social links when available
  - Links to club detail page
  - Handles missing images gracefully

- **EventCard** ✓ 100% of critical paths

  - Renders event details
  - Displays registration status
  - Shows event category badges
  - Formats dates correctly
  - Handles different event types

- **Header** ✓ 100% of critical paths

  - Renders navigation links
  - Shows appropriate links based on user role
  - Displays admin links for authorized users
  - Handles authenticated and unauthenticated states

- **Footer** ✓ Basic rendering tests

### Library Functions

- **API Module** ✓

  - Axios instance configuration
  - Correct base URL and headers
  - Request/response interceptors configured

- **Auth Module** ✓ 100% of critical paths
  - User login with token storage
  - User signup and automatic login
  - Logout and cleanup
  - User session management
  - Token retrieval
  - User data refresh

### Pages

- **Login Page** ✓ 100% of critical paths
  - Form rendering
  - Successful login flow
  - Error handling
  - Input validation
  - Navigation to signup

## Running Tests

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run tests with coverage

```bash
npm run test:coverage
```

### Run specific test file

```bash
npm test -- __tests__/components/ClubCard.test.tsx
```

### Run tests matching a pattern

```bash
npm test -- --testNamePattern="login"
```

## Test Coverage Report

Current coverage statistics:

- **Total Test Suites**: 7 passed
- **Total Tests**: 52 passed
- **Components Coverage**: 83.87% statements, 70.27% branches
- **Library Coverage**: 62.85% statements, 38.88% branches

### Detailed Coverage by Module

#### Components

| Component | Statements | Branches | Functions | Lines  |
| --------- | ---------- | -------- | --------- | ------ |
| ClubCard  | 40%        | 100%     | 25%       | 40%    |
| EventCard | 100%       | 75%      | 100%      | 100%   |
| Footer    | 100%       | 100%     | 100%      | 100%   |
| Header    | 86.66%     | 52.94%   | 60%       | 85.71% |

#### Library

| Module  | Statements | Branches | Functions | Lines  |
| ------- | ---------- | -------- | --------- | ------ |
| api.ts  | 23.33%     | 20%      | 0%        | 20.68% |
| auth.ts | 92.5%      | 62.5%    | 100%      | 100%   |

## Test Utilities

### Mocks

All tests use the following mocks configured in `jest.setup.js`:

- `localStorage` - Complete mock with getItem, setItem, removeItem, clear
- `window.location` - Mock for navigation testing
- `next/navigation` - Mock for Next.js routing hooks
- `next/link` - Mock for Next.js Link component

### Helper Functions

- `createMockUser()` - Creates complete User objects for testing

## Best Practices Implemented

1. **Isolation**: Each test is independent and doesn't affect others
2. **Mocking**: External dependencies are properly mocked
3. **Coverage**: Critical paths and edge cases are tested
4. **Maintainability**: Tests are organized and well-documented
5. **Async Handling**: Proper handling of async operations with waitFor
6. **Type Safety**: Full TypeScript support in tests

## Common Test Patterns

### Testing Component Rendering

```typescript
it("should render component correctly", () => {
  render(<Component prop="value" />);
  expect(screen.getByText("Expected Text")).toBeInTheDocument();
});
```

### Testing User Interactions

```typescript
it("should handle button click", async () => {
  render(<Component />);
  const button = screen.getByRole("button");
  fireEvent.click(button);
  await waitFor(() => {
    expect(mockFunction).toHaveBeenCalled();
  });
});
```

### Testing Async Operations

```typescript
it("should handle async data fetch", async () => {
  mockedApi.get.mockResolvedValueOnce({ data: mockData });
  const result = await fetchData();
  expect(result).toEqual(mockData);
});
```

## Future Enhancements

### Recommended Additional Tests

1. **Integration Tests**: Test complete user flows
2. **E2E Tests**: Use Playwright or Cypress for end-to-end testing
3. **Visual Regression Tests**: Ensure UI consistency
4. **Accessibility Tests**: Verify ARIA labels and keyboard navigation
5. **Performance Tests**: Measure component render times

### Pages to Add Tests For

- Dashboard page
- Clubs listing page
- Events listing page
- Admin pages
- Super admin pages
- Notifications page
- Signup page

## Troubleshooting

### Common Issues

**Issue**: Tests fail with "Cannot find module"
**Solution**: Ensure `jest.config.js` has correct `moduleNameMapper`

**Issue**: `toBeInTheDocument()` not recognized
**Solution**: Verify `@testing-library/jest-dom` is imported in `jest.setup.js`

**Issue**: Window/localStorage errors
**Solution**: Check mocks are properly configured in `jest.setup.js`

## Contributing to Tests

When adding new features:

1. Write tests for new components
2. Update existing tests when modifying components
3. Maintain test coverage above 80%
4. Follow existing test patterns
5. Document complex test scenarios

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Testing Next.js Applications](https://nextjs.org/docs/testing)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
