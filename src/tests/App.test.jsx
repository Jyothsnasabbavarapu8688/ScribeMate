import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import App from '../App';

describe('ScribeMate Application Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders public landing page with hero, services, and passes axe accessibility checks', async () => {
    const { container } = render(<App />);

    expect(
      screen.getByRole('heading', { name: /The Right Help\. At the Right Time\./i })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Exam Writing Assistance$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Reading Assistance$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Hospital Assistance$/i })).toBeInTheDocument();

    const results = await axe.run(container, {
      rules: {
        // JSDOM does not compute CSS background/color contrast visually, disable color-contrast in unit DOM test
        'color-contrast': { enabled: false },
      },
    });
    expect(results.violations).toHaveLength(0);
  });

  it('switches language between English, Telugu, and Hindi via Accessibility Panel (no separate header language button)', async () => {
    render(<App />);

    expect(screen.queryByRole('button', { name: /Switch language/i })).not.toBeInTheDocument();

    const a11yButtons = screen.getAllByRole('button', { name: /Open accessibility settings/i });
    fireEvent.click(a11yButtons[0]);

    const teluguBtn = screen.getByRole('button', { name: /తెలుగు \(Telugu\)/i });
    fireEvent.click(teluguBtn);

    await waitFor(() => {
      expect(screen.getByText(/సరైన సహాయం\. సరైన సమయంలో\./i)).toBeInTheDocument();
    });

    const hindiBtn = screen.getByRole('button', { name: /हिन्दी \(Hindi\)/i });
    fireEvent.click(hindiBtn);

    await waitFor(() => {
      expect(screen.getByText(/सही मदद। सही समय पर।/i)).toBeInTheDocument();
    });
  });

  it('does not allow Administrator role in public registration', async () => {
    window.history.pushState({}, '', '/register');
    render(<App />);

    const roleSelect = screen.getByLabelText(/Account role/i);
    const options = Array.from(roleSelect.querySelectorAll('option')).map((o) => o.value);
    expect(options).not.toContain('admin');
    expect(options).not.toContain('institution');
    expect(options).toEqual(['beneficiary', 'volunteer', 'caregiver']);
  });

  it('allows entering My Assistance (Need Help) and completing 4-step option-only Booking Wizard without typing', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Need Help/i })[0]);

    await waitFor(() => {
      expect(screen.getByText(/Hello, Ananya Rao!/i)).toBeInTheDocument();
      expect(
        screen.getByText(/Which type of disability or support category applies to you\?/i)
      ).toBeInTheDocument();
    });

    // Choose Physical / Mobility Disability
    fireEvent.click(screen.getByRole('button', { name: /Physical \/ Mobility Disability/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /Book Assistance/i })[0]);
    expect(screen.getByText(/Step 1: What help do you need\?/i)).toBeInTheDocument();

    // Select Reading Assistance card (first unselected card, advances to Step 2)
    fireEvent.click(screen.getAllByRole('button', { name: /Select This Help/i })[0]);

    // Step 2: When and where? (choose preset options without typing!)
    expect(screen.getByText(/Step 2: When and where\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bank, Legal or Government Notice/i }));
    fireEvent.click(screen.getByRole('button', { name: /Public Library Reading Room/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Next$/i }));

    // Step 3: Review your booking
    expect(screen.getByText(/Step 3: Review your booking/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Booking/i }));

    // Step 4: Confirmed
    await waitFor(() => {
      expect(screen.getByText(/Booking Confirmed & Submitted/i)).toBeInTheDocument();
    });
  });

  it('enables Voice Command Mode for blind Need Help users and supports voice command booking', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Need Help/i })[0]);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Visual Impairment \/ Blindness/i })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Visual Impairment \/ Blindness/i }));

    expect(screen.getByText(/Blind \/ Hands-Free Voice Command Mode Active/i)).toBeInTheDocument();

    // Navigate using voice command preset
    fireEvent.click(screen.getByRole('button', { name: /“New Request”/i }));
    await waitFor(() => {
      expect(screen.getByText(/Step 1: What help do you need\?/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /“Option 2”/i }));
    fireEvent.click(screen.getByRole('button', { name: /“Next”/i }));
    await waitFor(() => {
      expect(screen.getByText(/Step 2: When and where\?/i)).toBeInTheDocument();
    });
  });

  it('blocks Family & Caregiver booking when selected consent is Pending or Expired', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Family & Caregiver/i })[0]);

    await waitFor(() => {
      expect(screen.getByText(/Family & Caregiver Workspace/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole('button', { name: /Book Assistance on Behalf/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Venkatesh Murthy/i }));

    expect(screen.getByText(/Unauthorized Action Blocked/i)).toBeInTheDocument();
  });

  it('renders Helper Dashboard and Administrator Dashboard', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Helper/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Hello, Karthik Sharma/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Login/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('link', { name: /Login/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Administrator/i })[0]).toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Administrator/i })[0]);

    await waitFor(() => {
      expect(screen.getByText(/Platform Administration & Access Control/i)).toBeInTheDocument();
    });
  });

  it('allows creating a custom Demo Login account and signing into My Assistance', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Create Demo Account/i }));
    fireEvent.change(screen.getByLabelText(/Demo Display Name/i), {
      target: { value: 'Kiran Demo' },
    });
    fireEvent.change(screen.getByLabelText(/Demo Email/i), {
      target: { value: 'kiran.demo@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create & Sign In Demo Login/i }));

    await waitFor(() => {
      expect(screen.getByText(/Hello, Kiran Demo!/i)).toBeInTheDocument();
    });
  });

  it('gives Administrator full access to add, block fake accounts, prevent blocked login, and remove users', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Administrator/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Platform Administration & Access Control/i)).toBeInTheDocument();
    });

    // Open User Management -> Add User
    fireEvent.click(screen.getByRole('button', { name: /User Management/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add User/i }));

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Fake User Account' },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'fake.user@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create User/i }));

    await waitFor(() => {
      expect(screen.getByText(/Fake User Account/i)).toBeInTheDocument();
    });

    // Block the newly added fake account
    fireEvent.click(screen.getAllByRole('button', { name: /Block Fake/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Confirm Block/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Unblock/i })).toBeInTheDocument();
    });

    // Sign out, navigate to Login, and verify blocked user cannot log in
    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Login/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('link', { name: /Login/i }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'fake.user@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'demo1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByText(/This account has been blocked by an Administrator\./i)).toBeInTheDocument();
    });

    // Sign back in as Admin and remove Fake User Account
    fireEvent.click(screen.getAllByRole('button', { name: /Administrator/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/Platform Administration & Access Control/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /User Management/i }));
    fireEvent.click(screen.getByRole('button', { name: /Remove Fake User Account/i }));
    fireEvent.click(screen.getByRole('button', { name: /Remove Permanently/i }));

    await waitFor(() => {
      expect(screen.queryByText(/Fake User Account/i)).not.toBeInTheDocument();
    });
  });

  it('allows any Need Help user with a disability to upload their disability certificate and Admin to verify it', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: /Need Help/i })[0]);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Physical \/ Mobility Disability/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Physical \/ Mobility Disability/i }));

    fireEvent.click(screen.getByRole('button', { name: /Upload Certificate/i }));
    await waitFor(() => {
      expect(screen.getByText(/Disability Certificate Upload/i)).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Government Medical Board Disability Certificate/i })
    );
    const fileInput = screen.getByLabelText(/Select Certificate File/i);
    const mockFile = new File(['certificate-content'], 'medical_board_cert.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(fileInput, { target: { files: [mockFile] } });
    fireEvent.click(screen.getByRole('button', { name: /Upload Disability Certificate/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/medical_board_cert\.pdf/i).length).toBeGreaterThan(0);
    });

    // Sign out and verify in Admin dashboard
    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Login/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('link', { name: /Login/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Administrator/i })[0]).toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Administrator/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Volunteer Verification/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Volunteer Verification/i }));

    expect(screen.getByRole('heading', { name: /^Disability Certificates$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/medical_board_cert\.pdf/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Verify Certificate/i }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Verify Certificate/i })).not.toBeInTheDocument();
    });
  });
});
