'use client'

import { SingleEditor, type Field, type Row } from '../Editor'
import styles from '../../admin.module.css'

const FIELDS: Field[] = [
  { key: 'address', label: 'Address line 1', group: 'Address', wide: true, placeholder: 'Plot No. 121, Khasra No. 33/6' },
  { key: 'address2', label: 'Address line 2', group: 'Address', wide: true, placeholder: 'Tanawra Phata, Salawas Road', hint: 'Optional: area, landmark or road.' },
  { key: 'city', label: 'City', group: 'Address', placeholder: 'Jodhpur' },
  { key: 'pin', label: 'PIN code', group: 'Address', placeholder: '342013', hint: '6 digits.' },
  { key: 'phone', label: 'Phone', group: 'How to reach you', placeholder: '+91 97993 33000', hint: '10-digit number; +91 is optional.' },
  { key: 'whatsapp', label: 'WhatsApp number', group: 'How to reach you', placeholder: '+91 97993 33000', hint: 'Leave empty to hide the WhatsApp button.' },
  { key: 'email', label: 'Email', group: 'How to reach you', wide: true, placeholder: 'name@morafy.in' },
  { key: 'mapUrl', label: 'Map link', group: 'Extras', wide: true, placeholder: 'https://maps.app.goo.gl/…', hint: 'Google Maps share link. Shown as “Open in Maps”.' },
  { key: 'hours', label: 'Opening hours', group: 'Extras', wide: true, placeholder: 'Mon–Sat, 10 am – 7 pm' },
]

const Missing = ({ children }: { children: string }) => <span className={styles.previewMissing}>{children}</span>

function Preview(r: Row) {
  return (
    <dl className={styles.previewCard}>
      <div>
        <dt>Location</dt>
        <dd>
          Morafy Private Limited
          <br />
          {[r.address, r.address2].filter((x) => x.trim()).join(', ') || <Missing>No street address</Missing>}
          <br />
          {r.city.trim() || 'Jodhpur'}, Rajasthan {r.pin.trim() || '342013'}, India
          {r.mapUrl.trim() && (
            <>
              <br />
              <a href={r.mapUrl} target="_blank" rel="noreferrer">
                Open in Maps
              </a>
            </>
          )}
        </dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{r.phone.trim() || <Missing>Awaiting details</Missing>}</dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>{r.email.trim() || <Missing>Awaiting details</Missing>}</dd>
      </div>
      {r.whatsapp.trim() && (
        <div>
          <dt>WhatsApp</dt>
          <dd>{r.whatsapp}</dd>
        </div>
      )}
      {r.hours.trim() && (
        <div>
          <dt>Hours</dt>
          <dd>{r.hours}</dd>
        </div>
      )}
    </dl>
  )
}

export function ContactEditor({ initial, customized }: { initial: Record<string, unknown>; customized: boolean }) {
  return <SingleEditor section="contact" fields={FIELDS} initial={initial} customized={customized} preview={Preview} />
}
