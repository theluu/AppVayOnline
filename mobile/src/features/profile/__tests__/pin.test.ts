import { pinStepError } from '../pin';

it('validates new pin + confirmation', () => {
  expect(pinStepError('123456', '123456')).toBeNull();
  expect(pinStepError('123456', '654321')).toBe('profile.pinMismatch');
  expect(pinStepError('12345', '12345')).toBe('profile.pinInvalid');
});
