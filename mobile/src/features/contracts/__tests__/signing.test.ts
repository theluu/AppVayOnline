import { stripDataUrl } from '../signing';

it('strips data url prefix', () => {
  expect(stripDataUrl('data:image/png;base64,iVBORw0')).toBe('iVBORw0');
  expect(stripDataUrl('iVBORw0')).toBe('iVBORw0');
});
