import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Slider from '../../components/UI/Slider';

describe('Slider', () => {
  it('renders with default props', () => {
    render(<Slider value={0} onChange={() => {}} />);
    const input = screen.getByRole('slider');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('min', '0');
    expect(input).toHaveAttribute('max', '100');
  });

  it('calls onChange with new value', () => {
    const handleChange = vi.fn();
    render(<Slider value={50} onChange={handleChange} />);
    const input = screen.getByRole('slider');
    fireEvent.change(input, { target: { value: '75' } });
    expect(handleChange).toHaveBeenCalledWith(75);
  });

  it('displays custom title', () => {
    render(<Slider value={50} onChange={() => {}} title="Heat Index" />);
    expect(screen.getByText('Heat Index')).toBeInTheDocument();
  });

  it('shows threshold description', () => {
    render(<Slider value={40} onChange={() => {}} />);
    expect(screen.getByText(/40/)).toBeInTheDocument();
  });
});
