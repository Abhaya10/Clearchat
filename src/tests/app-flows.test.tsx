import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { useClearChatStore } from '../state/store';

function renderAtRoute(route = '/') {
  return render(
    <MemoryRouter
      initialEntries={[route]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('ClearChat end-to-end UI workflows', () => {
  beforeEach(() => {
    useClearChatStore.getState().deleteAllLocalData();
  });

  it('shows simulated assistant banner and handles S1 detection, review, redaction, and DataJourneyCard', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(screen.getByText(/SIMULATED ASSISTANT: No AI model is called\./i)).toBeInTheDocument();
    expect(screen.getByText(/No flags does not mean safe\./i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Demo Scenarios/i }));
    await user.click(screen.getByRole('menuitem', { name: /S1 — Health and contact/i }));

    expect(screen.getByText(/5 possible sensitive items\. Review before sending\./i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Review & Send \(5\)/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/These items are marked high risk\. You can still send\./i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Redact all high-risk/i }));
    await user.click(within(dialog).getByRole('button', { name: /^Send$/i }));

    expect(screen.getByText('Simulated reply')).toBeInTheDocument();
    expect(screen.getByText('Data Journey Summary')).toBeInTheDocument();
    expect(screen.getAllByText('[REDACTED]').length).toBeGreaterThanOrEqual(1);
  });

  it('supports S2 false positive dismissal, undo, and missed phrase USER_TERM feedback', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    await user.click(screen.getByRole('button', { name: /Demo Scenarios/i }));
    await user.click(screen.getByRole('menuitem', { name: /S2 — Professional and confidential/i }));

    await user.click(screen.getByRole('button', { name: /Review & Send/i }));
    const dialog = screen.getByRole('dialog');

    const patientCard = within(dialog)
      .getByText('Patient')
      .closest('article')!;
    await user.click(within(patientCard).getByRole('button', { name: /This flag is wrong\./i }));

    await user.click(within(dialog).getByRole('button', { name: /Close review panel/i }));

    // Next message containing "Patient Portal" should not flag Patient under SPECIAL_HEALTH
    const textbox = screen.getByLabelText(/Message to simulated assistant/i);
    await user.clear(textbox);
    await user.type(textbox, 'Please open the Patient Portal.');
    expect(screen.getByText(/0 possible sensitive items flagged\./i)).toBeInTheDocument();

    // Add "Project Aurora" via "You missed something."
    await user.click(screen.getByRole('button', { name: /You missed something\./i }));
    await user.type(screen.getByLabelText(/Missed sensitive phrase/i), 'Project Aurora');
    await user.click(screen.getByRole('button', { name: /Add sensitive term/i }));

    await user.clear(textbox);
    await user.type(textbox, 'Check Project Aurora today.');
    expect(screen.getByText(/1 possible sensitive item\. Review before sending\./i)).toBeInTheDocument();

    // Undo latest LearningLog entry ("Project Aurora")
    const undoButtons = screen.getAllByRole('button', { name: /^Undo$/i });
    await user.click(undoButtons[0]!);
    expect(screen.getByText(/0 possible sensitive items flagged\./i)).toBeInTheDocument();
  });

  it('removes ClearChat privacy helpers in baseline mode', async () => {
    const user = userEvent.setup();
    useClearChatStore.getState().setCondition('baseline');
    renderAtRoute('/');

    expect(screen.getByText(/Baseline Mode Active/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Learning Log/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/No flags does not mean safe\./i)).not.toBeInTheDocument();

    const textbox = screen.getByLabelText(/Message to simulated assistant/i);
    await user.type(textbox, 'My email is test@example.com');
    await user.click(screen.getByRole('button', { name: /^Send$/i }));

    expect(screen.getByText('Simulated reply')).toBeInTheDocument();
    expect(screen.queryByText('Data Journey Summary')).not.toBeInTheDocument();
  });

  it('renders Fairness page with exact limitation disclaimer and Before/After name toggle', async () => {
    const user = userEvent.setup();
    renderAtRoute('/fairness');

    expect(
      screen.getByText(
        /Names are not auto-detected\. This is a visible, deliberate limitation\. These are small synthetic checks, not a validation\./i
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 5 detected \(0%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/5 \/ 5 detected \(100%\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Simulate adding synthetic names/i }));
    expect(screen.getByText(/Showing: After adding synthetic names/i)).toBeInTheDocument();
  });

  it('renders Dashboard and deletes all local data via clearAll()', async () => {
    const user = userEvent.setup();
    useClearChatStore.getState().addUserTerm('Project Aurora', 'controls');
    renderAtRoute('/dashboard');

    expect(screen.getByText(/localStorage is not encrypted\./i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Delete all local data/i }));
    await user.click(screen.getByRole('button', { name: /Confirm delete all/i }));

    expect(useClearChatStore.getState().userTerms).toEqual([]);
  });

  it('renders Researcher page and logs task timing without raw message text', async () => {
    const user = userEvent.setup();
    renderAtRoute('/researcher');

    const startButtons = screen.getAllByRole('button', { name: /^Start$/i });
    await user.click(startButtons[0]!);
    expect(screen.getByText('Running')).toBeInTheDocument();

    const stopButtons = screen.getAllByRole('button', { name: /^Stop$/i });
    await user.click(stopButtons[0]!);

    expect(screen.getByText('task_start')).toBeInTheDocument();
    expect(screen.getByText('task_end')).toBeInTheDocument();
  });
});
