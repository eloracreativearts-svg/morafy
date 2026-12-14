import type { Metadata } from 'next'
import { contact } from '@/content/site'
import { SingleEditor } from '../Editor'
import { loadCms } from '../data'
import { Notices } from '../Notices'
import { PageHead } from '../PageHead'

export const metadata: Metadata = { title: 'Contact details' }

export default async function Page() {
  const { doc, error } = await loadCms('content')
  const initial = doc.contact ?? { phone: contact.phone, whatsapp: contact.whatsapp, email: contact.email, address: contact.address }
  return (
    <>
      <PageHead title="Contact details" lead="Shown in the footer, on the Contact page and on the WhatsApp and call buttons." />
      <Notices error={error} customized={Boolean(doc.contact)} sampleNote={false} />
      <SingleEditor
        section="contact"
        customized={Boolean(doc.contact)}
        initial={initial}
        fields={[
          { key: 'phone', label: 'Phone', placeholder: '+91 97993 33000' },
          { key: 'whatsapp', label: 'WhatsApp number', placeholder: '+91 97993 33000', hint: 'International format. Leave empty to hide the WhatsApp button.' },
          { key: 'email', label: 'Email', placeholder: 'name@morafy.in' },
          { key: 'address', label: 'Street address', wide: true, hint: 'City, state and PIN code are added automatically.' },
        ]}
      />
    </>
  )
}
