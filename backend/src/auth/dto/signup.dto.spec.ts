import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SignupDto } from './signup.dto';

describe('SignupDto', () => {
  it('accepts valid signup data and trims name and email', async () => {
    const dto = plainToInstance(SignupDto, {
      name: ' Ada ',
      email: ' ada@example.com ',
      password: 'Password1!',
    });

    expect(await validate(dto)).toHaveLength(0);
    expect(dto.name).toBe('Ada');
    expect(dto.email).toBe('ada@example.com');
  });

  it('rejects invalid email, short name, and weak password', async () => {
    const dto = plainToInstance(SignupDto, {
      name: 'Al',
      email: 'not-an-email',
      password: 'password',
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });
});
