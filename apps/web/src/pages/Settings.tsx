import { useState, type ReactNode } from 'react'
import { Bell, ChevronRight, Download, FileText, Globe, Link2, LogOut, Moon, ShieldCheck, Trash2, Upload, Wallet } from 'lucide-react'
import { useApp } from '../core/store/app'
import { useCloud, deleteAccount, googleSignInEnabled, linkGoogle, signOutCloud } from '../core/lib/cloud'
import { buildBackup, exportBackup, parseBackup, pickBackupFile } from '../core/lib/backup'
import { CURRENCIES } from '../core/data/currencies'
import type { Appearance, Subscription } from '../core/types'
import { useI } from '../ui/strings'
import { Segmented, Switch } from '../ui/kit'
import { Card, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

const ic = { size: 17, strokeWidth: 1.9 }

/** One settings line: a quiet ink icon, the label (and an optional hint), the control on the right. */
function Line({ icon, label, hint, children, onClick, href, tone }: {
  icon?: ReactNode; label: ReactNode; hint?: ReactNode; children?: ReactNode; onClick?: () => void; href?: string; tone?: 'red'
}) {
  const body = (
    <>
      {icon && <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)] text-[var(--ink-2)]">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-medium ${tone === 'red' ? 'text-[var(--red)]' : ''}`}>{label}</span>
        {hint && <span className="block truncate text-[13px] text-[var(--ink-3)]">{hint}</span>}
      </span>
      {children ?? ((onClick || href) && <ChevronRight size={17} className="text-[var(--ink-3)]" />)}
    </>
  )
  if (href) return <a href={href} className="pn-row min-h-[60px]">{body}</a>
  if (onClick) return <button type="button" onClick={onClick} className="pn-row min-h-[60px]">{body}</button>
  return <div className="pn-row min-h-[60px]">{body}</div>
}

const toCsv = (subs: Subscription[]) => {
  const cols = ['name', 'plan', 'price', 'currency', 'cycle', 'nextDate', 'category', 'status'] as const
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [cols.join(','), ...subs.map((s) => cols.map((c) => esc(s[c])).join(','))].join('\n')
}

function download(name: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function Settings() {
  const { t, lang, err } = useI()
  const { settings, subscriptions, setSetting, importData, loadSampleData, clearAll } = useApp()
  const cloud = useCloud()
  const label = usePageLabel('settings')
  const [note, setNote] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const hasPassword = cloud.providers.includes('password')
  const who = cloud.name || cloud.email

  const doImport = async () => {
    const text = await pickBackupFile()
    if (!text) return
    try {
      const parsed = parseBackup(text)
      const byId = new Map(subscriptions.map((s) => [s.id, s]))
      for (const s of parsed.subscriptions) byId.set(s.id, { ...s, updatedAt: Date.now() })
      importData({ subscriptions: [...byId.values()], settings: parsed.settings })
      setNote(t('set.imported', { n: parsed.subscriptions.length }))
    } catch {
      setNote(t('set.importBad'))
    }
  }

  const doDelete = async () => {
    setBusy(true)
    setNote(null)
    try {
      await deleteAccount(password || undefined)
      location.hash = '/'
    } catch (e) {
      setNote(err(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PanelHead eyebrow={label} title={t('pn.set.title')} accent={t('pn.set.accent')} lede={t('pn.set.lede')} />
      {note && <p role="status" className="pn-rise mb-4 rounded-[16px] bg-[var(--bg-3)] px-4 py-3 text-[15px] shadow-[inset_0_0_0_1px_var(--line)]">{note}</p>}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          <Card i={2} title={t('set.account')}>
            {cloud.uid ? (
              <>
                <div className="mb-3 flex items-center gap-4 rounded-[18px] bg-[var(--bg)] p-4 shadow-[inset_0_0_0_1px_var(--line)]">
                  <span className="pn-avatar !size-12 !text-[19px]" aria-hidden>{(who ?? 'S').charAt(0).toUpperCase()}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[17px] font-medium">{who}</span>
                    <span className="block truncate text-[13px] text-[var(--ink-3)]">{t('set.signedAs', { email: cloud.email ?? '' })}</span>
                  </span>
                </div>
                <div className="pn-rows -mx-3">
                  {googleSignInEnabled && !cloud.providers.includes('google.com') && (
                    <Line icon={<Link2 {...ic} />} label={t('set.linkGoogle')} onClick={() => linkGoogle().catch((e) => setNote(err(e)))} />
                  )}
                  <Line icon={<LogOut {...ic} />} label={t('set.signOut')} onClick={() => signOutCloud().then(() => (location.hash = '/'))} />
                </div>
              </>
            ) : (
              <>
                <p className="mb-4 text-[14.5px] leading-relaxed text-[var(--ink-2)]">{t('set.local')}</p>
                <a href="#/auth" className="pd-btn !h-11">{t('set.signIn')}<span className="arrow" aria-hidden>→</span></a>
              </>
            )}
          </Card>

          <Card i={3} title={t('set.look')}>
            <div className="pn-rows -mx-3">
              <Line icon={<Moon {...ic} />} label={t('set.theme')}>
                <Segmented<Appearance> label={t('set.theme')} value={settings.appearance} onChange={(v) => setSetting('appearance', v)}
                  options={[{ value: 'light', label: t('set.light') }, { value: 'dark', label: t('set.dark') }, { value: 'system', label: t('set.system') }]} />
              </Line>
              <Line icon={<Globe {...ic} />} label={t('set.language')}>
                <Segmented label={t('set.language')} value={lang} onChange={(v) => setSetting('language', v)} options={[{ value: 'tr', label: 'Türkçe' }, { value: 'en', label: 'English' }]} />
              </Line>
              <Line icon={<Wallet {...ic} />} label={t('set.currency')} hint={t('pn.set.currencyHint')}>
                <select aria-label={t('set.currency')} className="h-9 cursor-pointer rounded-[11px] bg-[var(--bg)] px-3 text-[14px] font-medium shadow-[inset_0_0_0_1px_var(--line)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                  value={settings.baseCurrency} onChange={(e) => setSetting('baseCurrency', e.target.value)}>
                  {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
                </select>
              </Line>
            </div>
          </Card>

          <Card i={4} title={t('set.notify')}>
            <div className="-mx-3">
              <Line icon={<Bell {...ic} />} label={t('set.notifyOn')} hint={t('pn.set.notifyHint')}>
                <Switch checked={settings.notificationsEnabled && settings.renewalAlerts} label={t('set.notifyOn')}
                  onChange={(v) => (setSetting('notificationsEnabled', v), setSetting('renewalAlerts', v), v && typeof Notification !== 'undefined' && Notification.requestPermission())} />
              </Line>
            </div>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card i={5} title={t('set.data')}>
            <div className="pn-rows -mx-3">
              <Line icon={<Download {...ic} />} label={t('set.export')} onClick={() => exportBackup(buildBackup(subscriptions, settings))} />
              <Line icon={<FileText {...ic} />} label={t('set.exportCsv')} onClick={() => download(`subsense-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(subscriptions))} />
              <Line icon={<Upload {...ic} />} label={t('set.import')} onClick={doImport} />
            </div>
            {cloud.uid ? <p className="mt-3 text-[13px] leading-snug text-[var(--ink-3)]">{t('set.clearSigned')}</p> : (
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="pn-chip" onClick={loadSampleData}>{t('set.sample')}</button>
                <button type="button" className="pn-chip !text-[var(--red)]" onClick={() => window.confirm(t('set.clearText')) && clearAll()}>{t('set.clear')}</button>
              </div>
            )}
          </Card>

          <Card i={6} title={t('set.about')}>
            <div className="pn-rows -mx-3">
              <Line icon={<ShieldCheck {...ic} />} label={t('set.privacy')} href="#/privacy" />
              <Line icon={<Trash2 {...ic} />} label={t('set.deletion')} href="#/deletion" />
              <Line label={t('set.versionLabel')}><span className="num text-[14px] text-[var(--ink-3)]">{__APP_VERSION__}</span></Line>
            </div>
          </Card>

          {cloud.uid && (
            <Card i={7} title={<span className="text-[var(--red)]">{t('pn.set.danger')}</span>}>
              <p className="mb-4 text-[14px] leading-relaxed text-[var(--ink-2)]">{t('set.deleteText')}</p>
              {deleting ? (
                <div className="grid gap-3">
                  {hasPassword && <input className="pn-field !pl-4" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('set.deletePw')} aria-label={t('set.deletePw')} />}
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="pd-btn pd-btn--ghost !h-10" onClick={() => setDeleting(false)}>{t('ed.cancel')}</button>
                    <button type="button" className="pd-btn !h-10 !bg-[var(--red)] !text-white" disabled={busy || (hasPassword && !password)} onClick={doDelete}>{t('set.deleteYes')}</button>
                  </div>
                </div>
              ) : (
                <button type="button" className="pd-btn pd-btn--ghost !h-10 !text-[var(--red)]" onClick={() => setDeleting(true)}>{t('set.delete')}</button>
              )}
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
