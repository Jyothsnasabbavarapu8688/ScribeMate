import React from 'react';
import { it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

it.each(['/login', '/register', '/register?role=volunteer'])('hides site links on %s', (path) => {
  window.history.replaceState({}, '', path);
  render(<App />);
  expect(screen.queryByLabelText('Primary navigation')).toBeNull();
  fireEvent.click(screen.getByLabelText('Open navigation menu'));
  expect(screen.queryByLabelText('Mobile navigation')).toBeNull();
});
