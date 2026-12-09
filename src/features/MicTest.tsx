import { useEffect, useRef, useState } from 'react'

const DUREE_SECONDES = 5

type Etat = 'pret' | 'enregistrement' | 'termine' | 'erreur'

/**
 * Test du risque n°1 du plan : le micro et l'enregistrement marchent-ils sur le téléphone ?
 * Enregistre 5 secondes puis permet de les réécouter.
 */
export function MicTest() {
  const [etat, setEtat] = useState<Etat>('pret')
  const [restant, setRestant] = useState(DUREE_SECONDES)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [infos, setInfos] = useState<string>('')
  const [erreur, setErreur] = useState<string>('')
  const urlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])

  async function enregistrer() {
    setErreur('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setEtat('erreur')
      setErreur("Ce navigateur ne permet pas d'enregistrer. Essaie avec Chrome, sur une adresse https.")
      return
    }

    let flux: MediaStream
    try {
      flux = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
    } catch (e) {
      setEtat('erreur')
      setErreur(`Accès au micro refusé ou impossible : ${(e as Error).message}`)
      return
    }

    const enregistreur = new MediaRecorder(flux)
    const morceaux: Blob[] = []
    enregistreur.ondataavailable = (ev) => {
      if (ev.data.size > 0) morceaux.push(ev.data)
    }
    enregistreur.onstop = () => {
      flux.getTracks().forEach((piste) => piste.stop())
      const blob = new Blob(morceaux, { type: enregistreur.mimeType })
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const url = URL.createObjectURL(blob)
      urlRef.current = url
      setAudioUrl(url)
      setInfos(`Format : ${enregistreur.mimeType || 'inconnu'} · Taille : ${(blob.size / 1024).toFixed(0)} Ko`)
      setEtat('termine')
    }

    setAudioUrl(null)
    setRestant(DUREE_SECONDES)
    setEtat('enregistrement')
    enregistreur.start()

    let secondes = DUREE_SECONDES
    const minuteur = window.setInterval(() => {
      secondes -= 1
      setRestant(secondes)
      if (secondes <= 0) {
        window.clearInterval(minuteur)
        enregistreur.stop()
      }
    }, 1000)
  }

  return (
    <section className="card">
      <h2>Test du micro</h2>
      <p className="muted">
        Appuie sur le bouton, chante ou parle pendant {DUREE_SECONDES} secondes, puis réécoute-toi.
      </p>

      <button onClick={enregistrer} disabled={etat === 'enregistrement'}>
        {etat === 'enregistrement' ? `Enregistrement… ${restant} s` : 'Enregistrer 5 secondes'}
      </button>

      {audioUrl && (
        <>
          <audio controls src={audioUrl} />
          <p className="muted">{infos}</p>
        </>
      )}

      {erreur && <p className="error">{erreur}</p>}
    </section>
  )
}
