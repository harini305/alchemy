import Header from '@/components/Header';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Classes from '@/components/Classes';
import Trainings from '@/components/Trainings';
import Recovery from '@/components/Recovery';
import Teachers from '@/components/Teachers';
import Visit from '@/components/Visit';
import Footer from '@/components/Footer';
import Motion from '@/components/Motion';
import { ScheduleSheet, CallDialog, VideoDialog } from '@/components/Overlays';

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Classes />
        <Trainings />
        <Recovery />
        <Teachers />
        <Visit />
      </main>
      <Footer />
      <ScheduleSheet />
      <CallDialog />
      <VideoDialog />
      <Motion />
    </>
  );
}
