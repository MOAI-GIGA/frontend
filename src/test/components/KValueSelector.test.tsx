import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import KValueSelector from '../../components/UI/KValueSelector';

describe('KValueSelector', () => {
  it('renders K=50 and K=200 buttons', () => {
    render(<KValueSelector selectedKValue={50} onKValueChange={() => {}} />);
    expect(screen.getByText(/50/)).toBeInTheDocument();
    expect(screen.getByText(/200/)).toBeInTheDocument();
  });

  it('calls onKValueChange with the selected K value', () => {
    const handleChange = vi.fn();
    render(<KValueSelector selectedKValue={50} onKValueChange={handleChange} />);
    fireEvent.click(screen.getByText(/200/));
    expect(handleChange).toHaveBeenCalledWith(200);
  });
});
