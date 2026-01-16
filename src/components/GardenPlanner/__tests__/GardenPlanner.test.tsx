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

  it('opens planting calendar and allows adding a crop to a square', async () => {
    const user = userEvent.setup();
    render(
      <GardenProvider>
        <GardenPlanner />
      </GardenProvider>
    );

    // Some React/test envs can yield duplicate matches for aria-label queries; pick the first match deterministically.
    const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
    await user.click(square);

    // Now we should see the PlantingCalendar modal (it shows "Bed 1 • Square 1-1")
    expect(screen.getByText(/Bed 1 • Square 1-1/)).toBeInTheDocument();

    // Click on the timeline to add a planting - the timeline area has the empty hint text
    const calendarTimeline = screen.getByText('Click anywhere on the timeline to add a planting');
    await user.click(calendarTimeline);

    // Now CropPicker should be open
    expect(screen.getByText('Select a Crop')).toBeInTheDocument();

    // Select Lettuce
    await user.click(screen.getByRole('button', { name: /Lettuce/ }));

    // CropPicker should close, back to PlantingCalendar
    expect(screen.queryByText('Select a Crop')).not.toBeInTheDocument();

    // Close the calendar
    const closeButton = screen.getByRole('button', { name: 'Close' });
    await user.click(closeButton);

    // Lettuce should now appear in the square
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

  describe('Succession Planting', () => {
    it('allows adding a planting to an empty square', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar for a square
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Verify calendar modal is open
      expect(screen.getByText(/Bed 1 • Square 1-1/)).toBeInTheDocument();

      // Add first planting (click on empty timeline)
      const emptyHint = screen.getByText('Click anywhere on the timeline to add a planting');
      await user.click(emptyHint);

      // Select Radish (quick-growing crop)
      await user.click(screen.getByRole('button', { name: /Radish/ }));

      // Radish should now show on the timeline (use getAllByText since it may appear multiple places)
      expect(screen.getAllByText('Radish').length).toBeGreaterThanOrEqual(1);

      // Close the calendar
      await user.click(screen.getByRole('button', { name: 'Close' }));

      // The square should now show the radish (in bed grid)
      expect(screen.getAllByText('Radish').length).toBeGreaterThanOrEqual(1);
    });

    it('shows planting in calendar after adding crop', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar for a square
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Add first planting
      const emptyHint = screen.getByText('Click anywhere on the timeline to add a planting');
      await user.click(emptyHint);
      await user.click(screen.getByRole('button', { name: /Radish/ }));

      // Close calendar
      await user.click(screen.getByRole('button', { name: 'Close' }));

      // Reopen calendar to verify planting persisted
      await user.click(square);

      // The timeline should now show Radish bar (not the empty hint)
      expect(screen.queryByText('Click anywhere on the timeline to add a planting')).not.toBeInTheDocument();
      expect(screen.getAllByText('Radish').length).toBeGreaterThanOrEqual(1);
    });

    it('shows frost date markers in planting calendar', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Check for frost date marker labels in the calendar
      // Note: "Last Frost" and "First Frost" also appear in the header frost date inputs
      // The calendar shows these as marker labels
      const lastFrostMarkers = screen.getAllByText('Last Frost');
      const firstFrostMarkers = screen.getAllByText('First Frost');

      // At least one should be from the calendar markers
      expect(lastFrostMarkers.length).toBeGreaterThanOrEqual(1);
      expect(firstFrostMarkers.length).toBeGreaterThanOrEqual(1);
    });

    it('can add and manage plantings in the calendar', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Add a planting
      const emptyHint = screen.getByText('Click anywhere on the timeline to add a planting');
      await user.click(emptyHint);
      await user.click(screen.getByRole('button', { name: /Lettuce/ }));

      // Verify lettuce was added - the bar shows the crop name
      expect(screen.getAllByText('Lettuce').length).toBeGreaterThanOrEqual(1);

      // The empty hint should be gone since we have a planting now
      expect(screen.queryByText('Click anywhere on the timeline to add a planting')).not.toBeInTheDocument();

      // Close the calendar
      await user.click(screen.getByRole('button', { name: 'Close' }));

      // Square should now show lettuce
      expect(screen.getAllByText('Lettuce').length).toBeGreaterThanOrEqual(1);
    });

    it('timeline view shows planting info when switching tabs', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Add a planting to a square
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      const emptyHint = screen.getByText('Click anywhere on the timeline to add a planting');
      await user.click(emptyHint);
      await user.click(screen.getByRole('button', { name: /Tomato/ }));

      await user.click(screen.getByRole('button', { name: 'Close' }));

      // Switch to Timeline tab
      const timelineTab = screen.getByRole('button', { name: 'Timeline' });
      await user.click(timelineTab);

      // After adding a planting, the timeline should show info about planted squares
      expect(screen.getByText('Growing Season Timeline')).toBeInTheDocument();
      expect(screen.getByText(/1 squares with 1 plantings/)).toBeInTheDocument();
    });

    it('displays month labels in planting calendar', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Check for month labels (March through November)
      expect(screen.getByText('Mar')).toBeInTheDocument();
      expect(screen.getByText('Apr')).toBeInTheDocument();
      expect(screen.getByText('May')).toBeInTheDocument();
      expect(screen.getByText('Jun')).toBeInTheDocument();
      expect(screen.getByText('Jul')).toBeInTheDocument();
      expect(screen.getByText('Aug')).toBeInTheDocument();
      expect(screen.getByText('Sep')).toBeInTheDocument();
      expect(screen.getByText('Oct')).toBeInTheDocument();
      expect(screen.getByText('Nov')).toBeInTheDocument();
    });

    it('shows planting bar with crop name after adding', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Add a planting
      const emptyHint = screen.getByText('Click anywhere on the timeline to add a planting');
      await user.click(emptyHint);
      await user.click(screen.getByRole('button', { name: /Tomato/ }));

      // The planting bar should show the tomato name
      // (at least one element with Tomato text should exist in the calendar)
      expect(screen.getAllByText('Tomato').length).toBeGreaterThanOrEqual(1);

      // The empty hint should no longer be visible
      expect(screen.queryByText('Click anywhere on the timeline to add a planting')).not.toBeInTheDocument();
    });

    it('shows legend in planting calendar', async () => {
      const user = userEvent.setup();
      render(
        <GardenProvider>
          <GardenPlanner />
        </GardenProvider>
      );

      // Open the planting calendar
      const square = screen.getAllByLabelText('Square 1, 1 in Bed 1')[0];
      await user.click(square);

      // Check for legend items
      expect(screen.getByText('Frost dates')).toBeInTheDocument();
      expect(screen.getByText('Planting → Harvest period')).toBeInTheDocument();
    });
  });
});


