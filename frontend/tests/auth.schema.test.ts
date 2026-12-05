import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  getUtf8ByteLength,
  signinSchema,
  signupSchema,
} from '../src/features/auth/schemas/auth.schema.ts'

describe('auth.schema', () => {
  it('accepts a valid signup payload', () => {
    const result = signupSchema.safeParse({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    })

    assert.equal(result.success, true)
  })

  it('rejects short names and invalid email addresses', () => {
    const result = signupSchema.safeParse({
      name: 'Ad',
      email: 'invalid-email',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    })

    assert.equal(result.success, false)
    if (!result.success) {
      const fields = result.error.issues.map((issue) => issue.path[0])
      assert.ok(fields.includes('name'))
      assert.ok(fields.includes('email'))
    }
  })

  it('enforces password complexity and 72-byte UTF-8 limit', () => {
    const weakCases = ['Short1!', 'NoNumber!', 'nodigitno1', 'NoSpecial123']
    for (const password of weakCases) {
      const parsed = signupSchema.safeParse({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password,
        confirmPassword: password,
      })
      assert.equal(parsed.success, false, `Expected failure for ${password}`)
    }

    const oversizedPassword = `${'é'.repeat(37)}A1!`
    assert.ok(getUtf8ByteLength(oversizedPassword) > 72)
    const oversizedResult = signupSchema.safeParse({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: oversizedPassword,
      confirmPassword: oversizedPassword,
    })
    assert.equal(oversizedResult.success, false)
  })

  it('rejects mismatched confirmPassword', () => {
    const result = signupSchema.safeParse({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Password1!',
      confirmPassword: 'DifferentPassword1!',
    })

    assert.equal(result.success, false)
    if (!result.success) {
      assert.equal(result.error.issues[0]?.path[0], 'confirmPassword')
      assert.equal(result.error.issues[0]?.message, 'Passwords do not match')
    }
  })

  it('validates signin email and required password', () => {
    assert.equal(
      signinSchema.safeParse({
        email: 'ada@example.com',
        password: 'Password1!',
      }).success,
      true,
    )

    assert.equal(
      signinSchema.safeParse({
        email: 'bad',
        password: '',
      }).success,
      false,
    )
  })
})
