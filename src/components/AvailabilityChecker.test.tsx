import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AvailabilityChecker from './AvailabilityChecker';

afterEach(cleanup);
function checkTime(start = '11:00', end = '12:00') {
  fireEvent.change(screen.getByLabelText('Start time (HH:MM)'), { target: { value: start } });
  fireEvent.change(screen.getByLabelText('End time (HH:MM)'), { target: { value: end } });
  fireEvent.click(screen.getByRole('button', { name: 'Check availability' }));
}
function chooseRoom(id: string) {
  fireEvent.change(screen.getByRole('combobox'), { target: { value: id } });
}
describe('Room checker integration', () => {
  it('explains how to correct a 121-minute request and accepts the corrected duration', () => {
    render(<AvailabilityChecker />);
    chooseRoom('D404');
    checkTime('12:00', '14:01');
    const result = screen.getByRole('status');
    expect(result).toHaveTextContent('Unavailable - Campus Room D404');
    expect(result).toHaveTextContent('Requested duration is 121 minutes.');
    expect(result).toHaveTextContent('The maximum allowed duration is 120 minutes.');
    expect(result).toHaveTextContent('Please shorten your request to 120 minutes or less.');

    checkTime('12:00', '14:00');
    expect(result).toHaveTextContent('Available - Campus Room D404');
    expect(result).not.toHaveTextContent('Please shorten');
  });
  it('F5 switches from available to conflicting to blocked using each room data', () => {
    render(<AvailabilityChecker />); checkTime();
    expect(screen.getByRole('status')).toHaveTextContent('Available - Campus Room A101');
    chooseRoom('B202');
    expect(screen.getByRole('status')).toHaveTextContent('Unavailable - Campus Room B202');
    expect(screen.getByRole('status')).toHaveTextContent('Overlaps');
    chooseRoom('C303');
    expect(screen.getByRole('status')).toHaveTextContent('blocked');
    chooseRoom('D404');
    expect(screen.getByRole('status')).toHaveTextContent('Available - Campus Room D404');
  });
  it('F1/F2 displays only matching rooms and refreshes filter-driven selection', () => {
    render(<AvailabilityChecker />); checkTime();
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '20' } });
    expect(within(screen.getByRole('combobox')).getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('Unavailable - Campus Room B202');
    fireEvent.click(screen.getByLabelText('Whiteboard'));
    expect(within(screen.getByRole('combobox')).getAllByRole('option')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('blocked');
  });
  it('F4 clears old available result, disables checking, and recovers from no matches', () => {
    render(<AvailabilityChecker />); checkTime();
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '100' } });
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('No rooms match');
    expect(screen.getByRole('button', { name: 'Check availability' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '12' } });
    expect(screen.getByRole('status')).toHaveTextContent('Available - Campus Room A101');
  });
  it('shows accessible invalid-time feedback and updates after editing', () => {
    render(<AvailabilityChecker />); checkTime('bad', '12:00');
    expect(screen.getByLabelText('Start time (HH:MM)')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Could not check availability');
    fireEvent.change(screen.getByLabelText('Start time (HH:MM)'), { target: { value: '11:00' } });
    expect(screen.getByRole('status')).toHaveTextContent('Available - Campus Room A101');
  });
  it('rejects blank attendees without retaining stale availability', () => {
    render(<AvailabilityChecker />); checkTime();
    fireEvent.change(screen.getByLabelText('Attendees'), { target: { value: '' } });
    expect(screen.getByLabelText('Attendees')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('No rooms match');
  });
});
