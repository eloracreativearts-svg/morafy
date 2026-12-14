import { Hero } from '@/components/home/Hero'
import { Intro } from '@/components/home/Intro'
import { ServicesShowcase } from '@/components/home/ServicesShowcase'
import { Manufacturing } from '@/components/home/Manufacturing'
import { WhyMorafy } from '@/components/home/WhyMorafy'
import { PortfolioPreview } from '@/components/home/PortfolioPreview'
import { VisionMission } from '@/components/sections/VisionMission'
import { Trust } from '@/components/home/Trust'
import { ContactCTA } from '@/components/layout/ContactCTA'

export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <ServicesShowcase />
      <Manufacturing />
      <WhyMorafy />
      <PortfolioPreview />
      <VisionMission />
      <Trust />
      <ContactCTA />
    </>
  )
}
