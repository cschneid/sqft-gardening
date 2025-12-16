import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GardenPlanner } from '../GardenPlanner';

describe('GardenPlanner', () => {
  it('renders the header and default beds', () => {
    render(<GardenPlanner />);
    expect(screen.getByText('Square Foot Garden Planner')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Bed 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Bed 2')).toBeInTheDocument();
  });

  it('opens crop picker and assigns a crop to a square', async () => {
    const user = userEvent.setup();
    render(<GardenPlanner />);

    // Some React/test envs can yield duplicate matches for aria-label queries; pick the first match deterministically.
    const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
    await user.click(square);

    expect(screen.getByText('Select a Crop')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Lettuce/ }));
    expect(screen.queryByText('Select a Crop')).not.toBeInTheDocument();

    expect(screen.getAllByText('Lettuce').length).toBeGreaterThanOrEqual(1);
  });
});


