/**
 * Gesetzlich/ethisch gebotener Hinweis: die App liefert automatisiert generierte
 * Analysen, keine Anlageberatung. Wird auf Start- und Detailseite eingeblendet.
 */
export function Disclaimer() {
  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-300">
      ⚠️ Automatisch generierte Analyse, keine Anlageberatung.
    </div>
  )
}
