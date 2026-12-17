import {useEffect, useState} from 'react';
import {AboutSection} from './components/AboutSection';
import {ConsultationAndDoctorsSection} from './components/ConsultationAndDoctorsSection';
import {ErrorBoundary} from './components/ErrorBoundary';
import {FaqSection} from './components/FaqSection';
import {Footer} from './components/Footer';
import {GuideSection} from './components/GuideSection';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {PainPointsSection} from './components/PainPointsSection';
import {ProcessSection} from './components/ProcessSection';
import {ProgramsSection} from './components/ProgramsSection';
import {RegistrationModal} from './components/RegistrationModal';
import {RegistrationsDatabaseModal} from './components/RegistrationsDatabaseModal';
import {SpecialtiesSection} from './components/SpecialtiesSection';
import type {RegistrationOrigin} from './utils/registrations';

export default function App() {
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('todas');
  const [selectedProgram, setSelectedProgram] = useState<string>('');
  const [registrationModal, setRegistrationModal] = useState<{
    open: boolean;
    origen: RegistrationOrigin;
  }>({open: false, origen: 'guia_glp1'});
  const [databaseOpen, setDatabaseOpen] = useState(false);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#base') {
        setDatabaseOpen(true);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-white text-[#100D0C]">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#6B1D2F] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
        >
          Ir al contenido principal
        </a>

        <Header />

        <main id="contenido-principal">
          <HeroSection />
          <GuideSection
            onOpenGuideForm={() =>
              setRegistrationModal({open: true, origen: 'guia_glp1'})
            }
          />
          <PainPointsSection
            onSelectSpecialty={(id) => setSpecialtyFilter(id)}
          />
          <SpecialtiesSection
            activeFilter={specialtyFilter}
            onFilterChange={setSpecialtyFilter}
            onSelectInterest={(label) => setSelectedProgram(label)}
          />
          <ProcessSection />
          <AboutSection />
          <ProgramsSection
            selectedProgram={selectedProgram}
            onSelectProgram={setSelectedProgram}
            onOpenWaitlistForm={() =>
              setRegistrationModal({open: true, origen: 'lista_espera'})
            }
          />
          <ConsultationAndDoctorsSection />
          <FaqSection />
        </main>

        <Footer onOpenDatabase={() => setDatabaseOpen(true)} />

        <RegistrationModal
          isOpen={registrationModal.open}
          origen={registrationModal.origen}
          initialProgram={selectedProgram}
          onClose={() =>
            setRegistrationModal((prev) => ({...prev, open: false}))
          }
        />

        <RegistrationsDatabaseModal
          isOpen={databaseOpen}
          onClose={() => setDatabaseOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
