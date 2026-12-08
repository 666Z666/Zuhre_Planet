import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormData } from '@/hooks/useEscortRegisterForm';
import { LAUNCH_CITY_NAME, LAUNCH_CITY_SLUG } from '@/data/launchRegion';
import { getRegionalDistricts } from '@/data/regionalDirectory';

interface Step3Props {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  onNext: () => void;
  onBack: () => void;
}

export const Step3BasicInfo = ({ formData, setFormData, onNext, onBack }: Step3Props) => {
  const districts = getRegionalDistricts(LAUNCH_CITY_SLUG);
  const declaredAge = Number(formData.age);
  const ageIsValid = Number.isInteger(declaredAge) && declaredAge >= 18 && declaredAge <= 120;

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
      <h2 className="mb-4 text-xl font-semibold">Temel Bilgiler</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="escort-age" className="mb-2 block text-sm font-medium">Yaş beyanı *</label>
          <input
            id="escort-age"
            type="number"
            min={18}
            max={120}
            step={1}
            value={formData.age}
            onChange={(event) => setFormData((previous) => ({ ...previous, age: event.target.value }))}
            className="w-full rounded-xl border border-border/50 bg-background px-4 py-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="18+"
            required
          />
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Yaş beyanı kimlik veya yaş doğrulaması değildir.</p>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium" id="escort-city-label">İlk yayın şehri</span>
          <div aria-labelledby="escort-city-label" className="flex min-h-12 items-center rounded-xl border border-border/50 bg-background px-4 text-sm text-foreground">
            {LAUNCH_CITY_NAME}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="escort-district" className="mb-2 block text-sm font-medium">Anadolu Yakası ilçesi *</label>
        <div className="relative">
          <MapPin aria-hidden="true" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <select
            id="escort-district"
            value={formData.district}
            onChange={(event) => setFormData((previous) => ({ ...previous, district: event.target.value }))}
            className="min-h-12 w-full appearance-none rounded-xl border border-border/50 bg-background pl-12 pr-4 py-3 focus:border-primary focus:ring-2 focus:ring-primary/20"
            required
          >
            <option value="">İlçe seçin</option>
            {districts.map((district) => <option key={district.slug} value={district.name}>{district.name}</option>)}
          </select>
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">İlk yayın, ana domaindeki ayrı ilçe sayfalarında bu 14 ilçeyle sınırlıdır.</p>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">Geri</Button>
        <Button type="button" onClick={onNext} disabled={!ageIsValid || !formData.district} className="flex-1 bg-gradient-to-r from-primary to-accent">İleri</Button>
      </div>
    </motion.div>
  );
};
