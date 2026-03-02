import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PrioritySelector from '../../components/UI/PrioritySelector';

describe('PrioritySelector', () => {
  it('renders 5 priority buttons', () => {
    render(<PrioritySelector selectedLevel={3} onLevelChange={() => {}} />);
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(String(i))).toBeInTheDocument();
    }
  });

  it('highlights the selected level', () => {
    render(<PrioritySelector selectedLevel={3} onLevelChange={() => {}} />);
    const btn = screen.getByText('3');
    expect(btn.className).toMatch(/active|selected/i);
  });

  it('calls onLevelChange when a button is clicked', () => {
    const handleChange = vi.fn();
    render(<PrioritySelector selectedLevel={3} onLevelChange={handleChange} />);
    fireEvent.click(screen.getByText('5'));
    expect(handleChange).toHaveBeenCalledWith(5);
  });
});
