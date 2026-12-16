import type { Metadata } from 'next'
import { company, contact } from '@/content/site'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'
import { ContactEditor } from './ContactEditor'

export const metadata: Metadata = { title: 'Contact details' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial = {
    address: contact.address,
    city: company.location.city,
    pin: company.location.postalCode,
    phone: contact.phone,
    whatsapp: contact.whatsapp,
    email: contact.email,
    hours: contact.hours,
    mapUrl: contact.mapUrl,
    ...doc.contact,
  }
  return (
    <>
      <PageHead title="Contact details" lead="Shown in the footer, on the Contact page and on the WhatsApp and call buttons." />
      <Notices error={error} customized={Boolean(doc.contact)} sampleNote={false} />
      <ContactEditor customized={Boolean(doc.contact)} initial={initial} />
    </>
  )
}
