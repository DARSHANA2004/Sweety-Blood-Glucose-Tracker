import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReadingForm from './ReadingForm';

/** Local YYYY-MM-DD offset from today, so tests never depend on a fixed calendar. */
function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function renderForm(props = {}) {
  const onSave = props.onSave ?? vi.fn().mockResolvedValue(undefined);
  const utils = render(<ReadingForm onSave={onSave} {...props} />);
  return { ...utils, onSave };
}

describe('ReadingForm', () => {
  it('renders all four time slots with Morning selected by default', () => {
    renderForm();

    expect(
      screen.getByRole('heading', { name: 'Record a reading' })
    ).toBeInTheDocument();

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);
    expect(screen.getByRole('radio', { name: /Morning \(fasting\)/i })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(screen.getByRole('radio', { name: /After lunch/i })).toHaveAttribute(
      'aria-checked',
      'false'
    );

    expect(screen.getByLabelText('Date')).toHaveValue(offsetDate(0));
    expect(screen.getByLabelText('Glucose value (mg/dl)')).toHaveValue('');
  });

  it('lets the user pick a different time slot', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('radio', { name: /After dinner/i }));

    expect(screen.getByRole('radio', { name: /After dinner/i })).toHaveAttribute(
      'aria-checked',
      'true'
    );
    expect(screen.getByRole('radio', { name: /Morning \(fasting\)/i })).toHaveAttribute(
      'aria-checked',
      'false'
    );
  });

  it('asks for a glucose value when the field is left blank', async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm();

    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please enter a glucose value.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects out-of-range and non-numeric values with the range message', async () => {
    const user = userEvent.setup();

    for (const bad of ['20', '900', 'abc', '12.5']) {
      const { onSave, unmount } = renderForm();
      await user.type(screen.getByLabelText('Glucose value (mg/dl)'), bad);
      await user.click(screen.getByRole('button', { name: 'Save reading' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Value must be between 40 and 600 mg/dl.'
      );
      expect(onSave).not.toHaveBeenCalled();
      unmount();
    }
  });

  it('blocks a future date and keeps that message while other fields change', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '115');
    await user.clear(screen.getByLabelText('Date'));
    await user.type(screen.getByLabelText('Date'), offsetDate(3));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Date cannot be in the future.'
    );

    // Editing the slot or the value must not dismiss a date error.
    await user.click(screen.getByRole('radio', { name: /After lunch/i }));
    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '5');
    expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');
  });

  it('clears a validation error once the user types a valid value', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '115');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('saves a valid reading as a number and resets the field', async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm();

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '142');
    await user.click(screen.getByRole('radio', { name: /After breakfast/i }));
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({
      id: undefined,
      date: offsetDate(0),
      slot: 'after_breakfast',
      value: 142,
    });

    await waitFor(() =>
      expect(screen.getByLabelText('Glucose value (mg/dl)')).toHaveValue('')
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('accepts an earlier date so old readings can be backfilled', async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm();

    await user.clear(screen.getByLabelText('Date'));
    await user.type(screen.getByLabelText('Date'), offsetDate(-4));
    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '98');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave.mock.calls[0][0].date).toBe(offsetDate(-4));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('surfaces a server error from onSave instead of failing silently', async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm({
      onSave: vi
        .fn()
        .mockRejectedValue(
          new Error('A reading for this date and time slot already exists.')
        ),
    });

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '115');
    await user.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A reading for this date and time slot already exists.'
    );
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('shows a saving state and blocks double submits', async () => {
    const user = userEvent.setup();
    let release;
    const onSave = vi.fn(
      () => new Promise((resolve) => (release = resolve))
    );
    render(<ReadingForm onSave={onSave} />);

    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '115');
    const button = screen.getByRole('button', { name: 'Save reading' });
    await user.click(button);

    expect(await screen.findByRole('button', { name: 'Saving...' })).toBeDisabled();
    await user.click(button);
    expect(onSave).toHaveBeenCalledTimes(1);

    release();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Save reading' })).toBeEnabled()
    );
  });

  it('prefills the form and sends the reading id when editing', async () => {
    const user = userEvent.setup();
    const { onSave } = renderForm({
      editingReading: {
        id: 42,
        date: offsetDate(-1),
        slot: 'after_lunch',
        value: 133,
      },
    });

    expect(screen.getByRole('heading', { name: 'Edit glucose reading' })).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toHaveValue(offsetDate(-1));
    expect(screen.getByLabelText('Glucose value (mg/dl)')).toHaveValue('133');
    expect(screen.getByRole('radio', { name: /After lunch/i })).toHaveAttribute(
      'aria-checked',
      'true'
    );

    await user.clear(screen.getByLabelText('Glucose value (mg/dl)'));
    await user.type(screen.getByLabelText('Glucose value (mg/dl)'), '140');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({
      id: 42,
      date: offsetDate(-1),
      slot: 'after_lunch',
      value: 140,
    });

    // The value stays put after an edit so the user can keep tweaking it.
    expect(screen.getByLabelText('Glucose value (mg/dl)')).toHaveValue('140');
  });
});
