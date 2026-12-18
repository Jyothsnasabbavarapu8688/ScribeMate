import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { onAuthStateChanged } from 'firebase/auth';
import { authService } from '../services/api';
import { AuthProvider, useAuth } from '../context/AuthContext';

vi.mock('firebase/auth', () => ({ onAuthStateChanged: vi.fn(() => () => {}) }));
vi.mock('../services/firebase', () => ({ auth: {} }));
vi.mock('../services/api', () => ({
  isFirebaseConfigured: true,
  loadInitialStore: vi.fn(),
  authService: { register: vi.fn(), fetchUserProfile: vi.fn() },
}));

it('preserves the volunteer role when Firebase announces sign-in before registration finishes', async () => {
  const { result } = renderHook(useAuth, { wrapper: AuthProvider });
  const notify = onAuthStateChanged.mock.calls[0][1];
  authService.register.mockImplementation(async ({ role }) => {
    await notify({ uid: 'new' });
    return { id: 'new', role };
  });
  await act(async () => { await result.current.register({ role: 'volunteer' }); });
  expect(authService.fetchUserProfile).not.toHaveBeenCalled();
  expect(result.current.user.role).toBe('volunteer');
  await act(async () => { await notify(null); });
  expect(result.current.user).toBeNull();
});
