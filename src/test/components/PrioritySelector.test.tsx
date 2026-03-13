import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PrioritySelector from '../../components/UI/PrioritySelector';

describe('PrioritySelector', () => {
  it('renders 3 priority buttons (Low, Med, High)', () => {
    render(<PrioritySelector selectedLevel={2} onLevelChange={() => {}} />);
    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Med')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('highlights the selected level', () => {
    render(<PrioritySelector selectedLevel={2} onLevelChange={() => {}} />);
    const btn = screen.getByText('Med');
    expect(btn.className).toMatch(/active|selected/i);
  });

  it('calls onLevelChange when a button is clicked', () => {
    const handleChange = vi.fn();
    render(<PrioritySelector selectedLevel={2} onLevelChange={handleChange} />);
    fireEvent.click(screen.getByText('High'));
    expect(handleChange).toHaveBeenCalledWith(3);
  });
});
