import { useState, useEffect, useContext } from 'react'
import { AppCtx } from '../contexts'
import { BEVEL_RAISED, BEVEL_SUNKEN } from '../constants'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import Input from '../components/Input'
import Btn from '../components/Btn'
import Dialog from '../components/Dialog'

function FormField({ label, error, children }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <label style={{ display: 'block', fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 2 }}>
        {label}
      </label>
      {children}
      {error && (
        <div style={{ color: '#FF0000', fontSize: 10, fontFamily: 'var(--font)', marginTop: 2 }}>⚠ {error}</div>
      )}
    </div>
  )
}

export default function SignUpPage({ defaultRaceId, onNavigate }) {
  const { from } = useContext(AppCtx)
  const [races, setRaces] = useState(null)
  const [raceId, setRaceId] = useState(defaultRaceId || 1)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', dob: '', phone: '', club: '',
    tShirt: 'M', emergencyName: '', emergencyPhone: '', medical: '', terms: false,
  })
  const [errors, setErrors] = useState({})
  const [dialog, setDialog] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    fetch('/api/races').then(r => r.json()).then(setRaces).catch(() => setRaces([]))
  }, [])

  if (!races) return (
    <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--font)', fontSize: 11 }}>⏳ Loading...</div>
  )

  const selectedRace = races.find(r => r.id === parseInt(raceId))
  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate1 = () => {
    const e = {}
    if (!form.firstName.trim()) e.firstName = 'First name is required.'
    if (!form.lastName.trim()) e.lastName = 'Last name is required.'
    if (!form.email.includes('@')) e.email = 'Valid email address required.'
    if (!form.dob) e.dob = 'Date of birth is required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validate2 = () => {
    const e = {}
    if (!form.emergencyName.trim()) e.emergencyName = 'Emergency contact name required.'
    if (!form.emergencyPhone.trim()) e.emergencyPhone = 'Emergency contact phone required.'
    if (!form.terms) e.terms = 'You must accept the terms and conditions.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  if (submitted) {
    return (
      <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
        <PageHeader title="REGISTRATION COMPLETE" subtitle="" />
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
          <div style={{ fontFamily: '"Press Start 2P",monospace', fontSize: 10, color: from, marginBottom: 12 }}>REGISTRATION CONFIRMED!</div>
          <div style={{ fontFamily: 'var(--font)', fontSize: 12, lineHeight: 1.6, maxWidth: 400, margin: '0 auto', marginBottom: 16 }}>
            <b>{form.firstName} {form.lastName}</b> has been registered for <b>{selectedRace.name}</b>.<br /><br />
            A confirmation email has been sent to <b>{form.email}</b>.<br />
            Your BIB number will be emailed 7 days before the event.<br /><br />
            <b>Reference: </b>TB98-{String(Math.floor(Math.random() * 9000) + 1000)}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <Btn onClick={() => {
              setSubmitted(false); setStep(1)
              setForm({ firstName: '', lastName: '', email: '', dob: '', phone: '', club: '', tShirt: 'M', emergencyName: '', emergencyPhone: '', medical: '', terms: false })
            }}>Register Another</Btn>
            <Btn onClick={() => onNavigate('upcoming')} isDefault>View All Races</Btn>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#C0C0C0', minHeight: '100%' }}>
      {dialog && (
        <Dialog title="Validation Error" icon="⚠" buttons={[{ label: 'OK', onClick: () => setDialog(null) }]}>
          {dialog}
        </Dialog>
      )}
      <PageHeader title="RACE REGISTRATION" subtitle="Complete the form below to enter a race. Payment collected on race day." />
      <div style={{ padding: 8 }}>
        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 12 }}>
          {['1. Race Selection', '2. Personal Details', '3. Emergency & Terms'].map((s, i) => (
            <div key={i} style={{
              flex: 1,
              padding: '5px 10px',
              fontSize: 11,
              fontFamily: 'var(--font)',
              fontWeight: 700,
              background: step === i + 1 ? from : step > i + 1 ? '#00C000' : '#D4D0C8',
              color: step === i + 1 || step > i + 1 ? '#fff' : '#808080',
              borderRight: i < 2 ? '1px solid #808080' : 'none',
              textAlign: 'center',
            }}>
              {step > i + 1 ? '✓ ' + s : s}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 8 }}>
          <div style={{ background: '#D4D0C8', boxShadow: BEVEL_RAISED, padding: 12 }}>

            {/* Step 1: Race Selection */}
            {step === 1 && (
              <div>
                <FormField label="Select Race *" error={null}>
                  <select
                    value={raceId}
                    onChange={e => setRaceId(parseInt(e.target.value))}
                    style={{ fontFamily: 'var(--font)', fontSize: 11, border: 'none', background: '#fff', boxShadow: BEVEL_SUNKEN, padding: '2px 4px', width: '100%', borderRadius: 0 }}
                  >
                    {races.filter(r => r.status === 'open').map(r => (
                      <option key={r.id} value={r.id}>{r.name} — {r.date} ({r.entryFee})</option>
                    ))}
                  </select>
                </FormField>
                {selectedRace && (
                  <div style={{ background: '#fff', boxShadow: BEVEL_SUNKEN, padding: 10, marginTop: 8 }}>
                    <div style={{ fontFamily: 'var(--font)', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{selectedRace.name}</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: 11, fontFamily: 'var(--font)' }}>
                      {[
                        '📅 ' + selectedRace.date,
                        '📏 ' + selectedRace.distance,
                        '⛰ ' + selectedRace.elevation,
                        '💰 ' + selectedRace.entryFee + ' (pay on day)',
                      ].map((d, i) => <div key={i}>{d}</div>)}
                    </div>
                  </div>
                )}
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                  <Btn onClick={() => setStep(2)} isDefault>Next →</Btn>
                </div>
              </div>
            )}

            {/* Step 2: Personal Details */}
            {step === 2 && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <FormField label="First Name *" error={errors.firstName}>
                    <Input value={form.firstName} onChange={v => update('firstName', v)} />
                  </FormField>
                  <FormField label="Last Name *" error={errors.lastName}>
                    <Input value={form.lastName} onChange={v => update('lastName', v)} />
                  </FormField>
                  <FormField label="Email Address *" error={errors.email}>
                    <Input value={form.email} onChange={v => update('email', v)} type="email" />
                  </FormField>
                  <FormField label="Date of Birth *" error={errors.dob}>
                    <Input value={form.dob} onChange={v => update('dob', v)} type="date" />
                  </FormField>
                  <FormField label="Phone Number" error={null}>
                    <Input value={form.phone} onChange={v => update('phone', v)} type="tel" />
                  </FormField>
                  <FormField label="Running Club (optional)" error={null}>
                    <Input value={form.club} onChange={v => update('club', v)} />
                  </FormField>
                </div>
                <FormField label="T-Shirt Size" error={null}>
                  <select
                    value={form.tShirt}
                    onChange={e => update('tShirt', e.target.value)}
                    style={{ fontFamily: 'var(--font)', fontSize: 11, border: 'none', background: '#fff', boxShadow: BEVEL_SUNKEN, padding: '2px 4px', borderRadius: 0, width: 100 }}
                  >
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FormField>
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                  <Btn onClick={() => setStep(1)}>← Back</Btn>
                  <Btn onClick={() => { if (validate1()) setStep(3) }} isDefault>Next →</Btn>
                </div>
              </div>
            )}

            {/* Step 3: Emergency & Terms */}
            {step === 3 && (
              <div>
                <FormField label="Emergency Contact Name *" error={errors.emergencyName}>
                  <Input value={form.emergencyName} onChange={v => update('emergencyName', v)} />
                </FormField>
                <FormField label="Emergency Contact Phone *" error={errors.emergencyPhone}>
                  <Input value={form.emergencyPhone} onChange={v => update('emergencyPhone', v)} type="tel" />
                </FormField>
                <FormField label="Medical Conditions / Allergies" error={null}>
                  <textarea
                    value={form.medical}
                    onChange={e => update('medical', e.target.value)}
                    style={{ fontFamily: 'var(--font)', fontSize: 11, width: '100%', border: 'none', boxShadow: BEVEL_SUNKEN, padding: 4, height: 60, resize: 'vertical', borderRadius: 0 }}
                  />
                </FormField>
                <div style={{ background: '#FFFF00', boxShadow: BEVEL_RAISED, padding: 8, marginBottom: 8, fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.4 }}>
                  ⚠ By registering you acknowledge that trail running involves inherent risks. You confirm you are fit to participate and carry all mandatory kit. The Millfield TRA accepts no liability for injury or loss.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: errors.terms ? 4 : 8 }}>
                  <input
                    type="checkbox"
                    checked={form.terms}
                    onChange={e => update('terms', e.target.checked)}
                    id="terms"
                    style={{ width: 13, height: 13 }}
                  />
                  <label htmlFor="terms" style={{ fontFamily: 'var(--font)', fontSize: 11 }}>
                    I accept the terms and conditions and race rules.
                  </label>
                </div>
                {errors.terms && (
                  <div style={{ color: '#FF0000', fontSize: 11, fontFamily: 'var(--font)', marginBottom: 8 }}>⚠ {errors.terms}</div>
                )}
                {submitError && (
                  <div style={{ color: '#FF0000', fontSize: 11, fontFamily: 'var(--font)', marginBottom: 8 }}>
                    ⚠ {submitError}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                  <Btn onClick={() => setStep(2)} disabled={submitting}>← Back</Btn>
                  <Btn
                    onClick={async () => {
                      if (!validate2()) return
                      setSubmitting(true)
                      setSubmitError(null)
                      try {
                        const res = await fetch('/api/register', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            raceId:         selectedRace.id,
                            raceName:       selectedRace.name,
                            firstName:      form.firstName,
                            lastName:       form.lastName,
                            email:          form.email,
                            dob:            form.dob,
                            phone:          form.phone,
                            club:           form.club,
                            tShirt:         form.tShirt,
                            emergencyName:  form.emergencyName,
                            emergencyPhone: form.emergencyPhone,
                            medical:        form.medical,
                          }),
                        })
                        if (!res.ok) throw new Error('Server error')
                        setSubmitted(true)
                      } catch {
                        setSubmitError('Registration failed. Please try again or email entries@trailblaze98.net.')
                      } finally {
                        setSubmitting(false)
                      }
                    }}
                    isDefault
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit Registration ✓'}
                  </Btn>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {selectedRace && (
              <Panel title="📋 REGISTRATION SUMMARY">
                <div style={{ padding: 8, fontSize: 11, fontFamily: 'var(--font)' }}>
                  <div style={{ marginBottom: 4 }}><b>{selectedRace.name}</b></div>
                  <div>{selectedRace.date}</div>
                  <div>{selectedRace.distance} · {selectedRace.elevation}</div>
                  <hr style={{ border: 'none', borderTop: '1px solid #808080', margin: '6px 0' }} />
                  {form.firstName && <div><b>Name: </b>{form.firstName} {form.lastName}</div>}
                  {form.email && <div><b>Email: </b>{form.email}</div>}
                  <hr style={{ border: 'none', borderTop: '1px solid #808080', margin: '6px 0' }} />
                  <div style={{ fontWeight: 700 }}>Entry Fee: {selectedRace.entryFee}</div>
                  <div style={{ fontSize: 10, color: '#808080' }}>Payable on race day</div>
                </div>
              </Panel>
            )}
            <Panel title="❓ HELP">
              <div style={{ padding: 8, fontSize: 11, fontFamily: 'var(--font)', lineHeight: 1.5 }}>
                Questions? Email <a href="mailto:entries@trailblaze98.net" style={{ color: '#0000FF' }}>entries@trailblaze98.net</a><br /><br />
                Payment is collected at race HQ on the day. Cash only.<br /><br />
                Refunds available up to 14 days before race date.
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  )
}
