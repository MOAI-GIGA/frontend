import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LoginModal from '../../components/UI/LoginModal';

describe('LoginModal', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <LoginModal isOpen={false} onLogin={() => {}} onClose={() => {}} />,
    );
    expect(container.querySelector('.login-modal')).toBeNull();
  });

  it('renders form when open', () => {
    render(<LoginModal isOpen={true} onLogin={() => {}} onClose={() => {}} />);
    expect(screen.getByPlaceholderText(/user/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
  });

  it('shows error for empty fields', async () => {
    render(<LoginModal isOpen={true} onLogin={() => {}} onClose={() => {}} />);
    const submitBtn = screen.getByRole('button', { name: /log in/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/fill in all fields/i)).toBeInTheDocument();
  });

  it('calls onLogin with correct credentials', async () => {
    const handleLogin = vi.fn();
    render(<LoginModal isOpen={true} onLogin={handleLogin} onClose={() => {}} />);

    fireEvent.change(screen.getByPlaceholderText(/user/i), {
      target: { value: 'admin' },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: 'giga2026' },
    });

    const submitBtn = screen.getByRole('button', { name: /log in/i });
    fireEvent.click(submitBtn);

    // Wait for the simulated delay
    await vi.waitFor(
      () => {
        expect(handleLogin).toHaveBeenCalledWith('admin', 'giga2026');
      },
      { timeout: 2000 },
    );
  });
});
