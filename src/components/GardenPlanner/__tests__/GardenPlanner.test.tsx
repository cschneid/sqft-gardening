import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GardenPlanner } from '../GardenPlanner';
import { GardenProvider } from '../../../utils/gardenStore';

describe('GardenPlanner', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the header and default beds', () => {
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );
    expect(screen.getByText('Square Foot Garden Planner')).toBeInTheDocument();
    expect(screen.getByLabelText('Last frost date')).toHaveValue('05/15');
    expect(screen.getByLabelText('First frost date')).toHaveValue('10/01');
    expect(screen.getByDisplayValue('Bed 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Bed 2')).toBeInTheDocument();
  });

  it('allows editing frost dates and persists them per garden', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );

    const lastFrost = screen.getByLabelText('Last frost date');
    await user.clear(lastFrost);
    await user.type(lastFrost, '6/1');
    await user.tab(); // blur
    expect(lastFrost).toHaveValue('06/01');

    // Create a new garden: should use defaults.
    await user.click(screen.getByRole('button', { name: '+ New' }));
    expect(screen.getByLabelText('Last frost date')).toHaveValue('05/15');
    expect(screen.getByLabelText('First frost date')).toHaveValue('10/01');

    // Switch back to the first garden: should retain the custom frost date.
    const gardenSelect = screen.getByLabelText('Garden');
    await user.selectOptions(gardenSelect, (gardenSelect as HTMLSelectElement).options[0]!.value);
    expect(screen.getByLabelText('Last frost date')).toHaveValue('06/01');

    // Remount: frost date should persist from localStorage.
    unmount();
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );
    expect(screen.getByLabelText('Last frost date')).toHaveValue('06/01');
  });

  it('rejects invalid frost date input and reverts', async () => {
    const user = userEvent.setup();
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );

    const firstFrost = screen.getByLabelText('First frost date');
    expect(firstFrost).toHaveValue('10/01');

    await user.clear(firstFrost);
    await user.type(firstFrost, '13/40');
    await user.tab(); // blur triggers validation/revert

    expect(firstFrost).toHaveValue('10/01');
  });

  it('opens crop picker and assigns a crop to a square', async () => {
    const user = userEvent.setup();
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );

    // Some React/test envs can yield duplicate matches for aria-label queries; pick the first match deterministically.
    const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
    await user.click(square);

    expect(screen.getByText('Select a Crop')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Lettuce/ }));
    expect(screen.queryByText('Select a Crop')).not.toBeInTheDocument();

    expect(screen.getAllByText('Lettuce').length).toBeGreaterThanOrEqual(1);
  });

  it('persists multiple gardens in localStorage', async () => {
    const user = userEvent.setup();

    const { unmount } = render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );

    // Rename a bed in the first garden.
    const bed1Name = screen.getAllByDisplayValue('Bed 1')[0];
    await user.clear(bed1Name);
    await user.type(bed1Name, 'Front Yard');

    // Create a new garden and verify default beds are independent.
    await user.click(screen.getByRole('button', { name: '+ New' }));
    expect(screen.getByDisplayValue('Bed 1')).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Front Yard')).not.toBeInTheDocument();

    // Switch back to the first garden and verify it retained its beds.
    const select = screen.getByLabelText('Garden');
    await user.selectOptions(select, (select as HTMLSelectElement).options[0]!.value);
    expect(screen.getByDisplayValue('Front Yard')).toBeInTheDocument();

    // Remount and ensure the data comes back from localStorage.
    unmount();
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );
    expect(screen.getByDisplayValue('Front Yard')).toBeInTheDocument();
  });
});


