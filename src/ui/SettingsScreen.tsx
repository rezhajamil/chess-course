import { useState } from 'react'
import type { Settings } from '../types'
import { COACH_ERROR_TEXT, CoachError, testKey } from '../coach/coach'
import './review.css'

export interface SettingsScreenProps {
  settings: Settings
  onSave(s: Settings): void
  onBack(): void
}

export function SettingsScreen({ settings, onSave, onBack }: SettingsScreenProps) {
  const [key, setKey] = useState(settings.apiKey)
  const [show, setShow] = useState(false)
  const [testing, setTesting] = useState(false)
  const [status, setStatus] = useState<{ text: string; ok: boolean; detail?: string } | null>(null)
  const draft = key.trim()

  const store = (apiKey: string, text: string) => {
    onSave({ ...settings, apiKey })
    setKey(apiKey)
    setStatus({ text, ok: true })
  }

  const test = () => {
    setTesting(true)
    setStatus({ text: 'Sedang menguji kunci…', ok: true })
    testKey(draft)
      .then(
        () => setStatus({ text: 'Kunci berfungsi.', ok: true }),
        (e: unknown) =>
          setStatus({
            text: COACH_ERROR_TEXT[e instanceof CoachError ? e.kind : 'server'],
            ok: false,
            detail: e instanceof CoachError ? e.detail : String(e),
          }),
      )
      .finally(() => setTesting(false))
  }

  return (
    <main className="settings" data-testid="screen-settings">
      <header className="bar">
        <button type="button" className="btn rv-btn" data-testid="btn-home" onClick={onBack}>
          {/* not "ke beranda": the app returns to whichever screen opened Settings */}
          ◀ Kembali
        </button>
        <h1>Pengaturan</h1>
      </header>

      <form
        className="box"
        onSubmit={(e) => {
          e.preventDefault()
          if (draft) store(draft, 'Kunci tersimpan di perangkat ini.')
        }}
      >
        <label className="ttl" htmlFor="api-key">
          Kunci AI
        </label>
        <p className="mute">Kode dari akun Anthropic Anda. Dipakai untuk meminta penjelasan dari pelatih AI.</p>
        <div className="keyrow">
          <input
            id="api-key"
            data-testid="input-api-key"
            type={show ? 'text' : 'password'}
            value={key}
            onChange={(e) => {
              setKey(e.target.value)
              setStatus(null)
            }}
            readOnly={testing}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <button type="button" className="btn rv-btn" data-testid="btn-toggle-key" aria-pressed={show} onClick={() => setShow(!show)}>
            {show ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>

        <div className="actions">
          <button type="submit" className="btn primary rv-btn" data-testid="btn-save-key" disabled={!draft}>
            Simpan
          </button>
          <button type="button" className="btn rv-btn" data-testid="btn-test-key" disabled={!draft || testing} onClick={test}>
            Uji kunci
          </button>
          <button
            type="button"
            className="btn rv-btn"
            data-testid="btn-clear-key"
            disabled={!settings.apiKey && !key}
            onClick={() => store('', 'Kunci dihapus dari perangkat ini.')}
          >
            Hapus kunci
          </button>
        </div>

        <p className={status && !status.ok ? 'err' : 'mute'} data-testid="key-status" aria-live="polite">
          {status?.text ??
            (draft && draft !== settings.apiKey
              ? 'Kunci di kolom ini belum disimpan. Tekan Simpan.'
              : settings.apiKey
                ? 'Kunci sudah tersimpan di perangkat ini.'
                : 'Belum ada kunci tersimpan.')}
        </p>
        {status?.detail && (
          <details data-testid="key-status-detail">
            <summary>Rincian teknis</summary>
            {status.detail}
          </details>
        )}
      </form>

      <div className="box help">
        <p>
          Kunci ini hanya disimpan di perangkat ini dan hanya dikirim ke Anthropic, pembuat AI-nya. Siapa pun yang bisa membuka
          browser di perangkat ini bisa memakainya, jadi sebaiknya pasang batas belanja bulanan di akun Anthropic Anda.
        </p>
        <p>
          Tanpa kunci, ulasan tetap berjalan: nilai langkah, panah, dan grafik tetap muncul, hanya tanpa penjelasan dari
          pelatih AI.
        </p>
        <p>Riwayat permainan tersimpan di perangkat ini saja. Kalau data browser dihapus, riwayat ikut hilang.</p>
      </div>
    </main>
  )
}
