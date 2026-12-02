---
name: generate-tests
description: Generate focused unit tests for functions or methods. Use when asked to create tests, cover edge cases, or improve test coverage for Go or TypeScript code.
argument-hint: <file-or-function>
---

# Generate Tests

Analyze the requested file, function or method and generate focused unit tests that validate behavior.

## Test Strategy

1. **Core behavior**: test the main purpose, return values and happy path.
2. **Input validation**: invalid input, null/undefined/zero/empty, boundary values.
3. **Error handling**: expected exceptions, meaningful messages, graceful edge cases.
4. **Side effects**: external calls, state changes, dependency interactions (when applicable).

## Structure Requirements

- Use the project's existing test framework.
- Follow AAA: Arrange, Act, Assert.
- Use descriptive test names that explain the scenario.
- Group related tests.
- Mock external dependencies.
- Generate 5–8 focused cases covering the most important scenarios.
- Use realistic test data, not only trivial examples.
- Make tests independent and order-agnostic.
- Focus on **behavior**, not implementation details.
- Avoid complex logic inside test definitions.

## By Framework

### Go (backend-go)

```go
func TestFunctionName(t *testing.T) {
    t.Run("deve retornar X quando Y", func(t *testing.T) {
        // Arrange
        // Act
        // Assert
    })
}
```

### Angular/TypeScript (vitest)

```ts
describe('FunctionName', () => {
  it('deve retornar X quando Y', () => {
    // Arrange
    // Act
    // Assert
  });
});
```

## Process

1. Read the target file/function.
2. Identify the public surface and critical branches.
3. Draft test cases covering success, failure and boundaries.
4. Write the tests in the existing style of the project.
5. Run the project's test command and confirm results.
