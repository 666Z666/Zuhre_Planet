import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Step3BasicInfo } from '@/components/register/escort/Step3BasicInfo';
import { Step6ReviewConfirm } from '@/components/register/escort/Step6ReviewConfirm';
import { getRegionalDistricts } from '@/data/regionalDirectory';
import type { FormData as EscortFormData } from '@/hooks/useEscortRegisterForm';

const formData: EscortFormData = {
  name: 'Demo', email: 'demo@example.test', password: 'password', phone: '05000000000',
  age: '24', city: 'İstanbul', district: '', termsAccepted: false,
  height: '', weight: '', bodyType: '', hairColor: '', eyeColor: '', breastSize: '',
  services: [], workingHours: '', inCall: false, outCall: false,
};

describe('first-launch escort registration UI', () => {
  it('offers only the 14 official districts and labels age as an unverified assertion', () => {
    render(<Step3BasicInfo formData={formData} setFormData={vi.fn()} onNext={vi.fn()} onBack={vi.fn()} />);
    const districtSelect = screen.getByRole('combobox', { name: 'Anadolu Yakası ilçesi *' });

    expect(districtSelect.querySelectorAll('option')).toHaveLength(15);
    for (const district of getRegionalDistricts('istanbul')) {
      expect(screen.getByRole('option', { name: district.name })).toHaveValue(district.name);
    }
    expect(screen.queryByRole('option', { name: 'Şişli' })).not.toBeInTheDocument();
    expect(screen.getByText('Yaş beyanı kimlik veya yaş doğrulaması değildir.')).toBeInTheDocument();
  });

  it('keeps registration disabled until the actual terms checkbox is selected', () => {
    const setFormData = vi.fn();
    const onSubmit = vi.fn();
    const { rerender } = render(
      <Step6ReviewConfirm formData={formData} setFormData={setFormData} isLoading={false} onSubmit={onSubmit} onBack={vi.fn()} />,
    );
    const submit = screen.getByRole('button', { name: 'Kaydı Tamamla' });
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox'));
    expect(setFormData).toHaveBeenCalled();

    rerender(
      <Step6ReviewConfirm formData={{ ...formData, termsAccepted: true }} setFormData={setFormData} isLoading={false} onSubmit={onSubmit} onBack={vi.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Kaydı Tamamla' })).toBeEnabled();
  });
});
