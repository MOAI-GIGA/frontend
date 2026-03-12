import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoaderModal from '../../components/UI/LoaderModal';

describe('LoaderModal', () => {
  it('renders nothing when not visible', () => {
    const { container } = render(<LoaderModal isVisible={false} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders overlay when visible', () => {
    render(<LoaderModal isVisible={true} />);
    expect(screen.getByAltText('GIGA')).toBeInTheDocument();
    expect(screen.getByAltText('MOAI')).toBeInTheDocument();
  });

  it('renders overlay even when message prop is passed', () => {
    render(<LoaderModal isVisible={true} message="Loading schools..." />);
    expect(screen.getByAltText('GIGA')).toBeInTheDocument();
  });
});
