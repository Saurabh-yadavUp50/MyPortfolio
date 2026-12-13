import Footer from '../components/common/Footer';
import Navbar from '../components/common/Navbar';
import About from '../components/portfolio/About';
import Contact from '../components/portfolio/Contact';
import Education from '../components/portfolio/Education';
import Hero from '../components/portfolio/Hero';
import Projects from '../components/portfolio/Projects';
import Skills from '../components/portfolio/Skills';
import { usePortfolioData } from '../hooks/usePortfolioData';

export default function Home() {
  const { data, loading, hasCachedData } = usePortfolioData();
  const isSyncing = loading && !hasCachedData;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero
          profile={data.profile}
          resume={data.resume}
          settings={data.settings}
          isSyncing={isSyncing}
        />
        <About about={data.about} />
        <Education education={data.education} />
        <Skills skills={data.skills} />
        <Projects projects={data.projects} isSyncing={isSyncing} />
        <Contact settings={data.settings} />
      </main>
      <Footer settings={data.settings} profile={data.profile} />
    </div>
  );
}
