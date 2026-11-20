import { resolveStage } from '../stage';

const user = (status: 'PENDING_KYC' | 'ACTIVE') => ({ status }) as any;

it('no session → auth', () => {
  expect(resolveStage({ accessToken: null, user: null })).toBe('auth');
  expect(resolveStage({ accessToken: 'x', user: null })).toBe('auth');
});

it('pending kyc → kyc', () => {
  expect(resolveStage({ accessToken: 'x', user: user('PENDING_KYC') })).toBe('kyc');
});

it('active → app', () => {
  expect(resolveStage({ accessToken: 'x', user: user('ACTIVE') })).toBe('app');
});
