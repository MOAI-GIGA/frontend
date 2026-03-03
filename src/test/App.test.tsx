import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

vi.mock('../components/Map', () => ({
  MapContainer: () => <div data-testid="map-container">Map</div>,
}));

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows login modal when not authenticated', () => {
    render(<App />);
    expect(screen.getByText(/access control/i)).toBeInTheDocument();
  });

  it('blurs content when not authenticated', () => {
    render(<App />);
    const content = document.querySelector('.app-blurred');
    expect(content).toBeInTheDocument();
  });

  it('restores session from localStorage', () => {
    localStorage.setItem('giga-auth', 'true');
    localStorage.setItem('giga-user', 'admin');
    render(<App />);
    expect(screen.getByText(/admin/i)).toBeInTheDocument();
    expect(screen.getByText(/Logout/i)).toBeInTheDocument();
  });

  it('clears session on logout', async () => {
    localStorage.setItem('giga-auth', 'true');
    localStorage.setItem('giga-user', 'admin');
    render(<App />);

    fireEvent.click(screen.getByText(/Logout/i));

    await waitFor(() => {
      expect(localStorage.getItem('giga-auth')).toBeNull();
      expect(localStorage.getItem('giga-user')).toBeNull();
    });
  });
});
