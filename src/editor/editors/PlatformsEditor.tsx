import { TextInput } from '@/components/Fields'
import { emptyPlatform, type Platform } from '@shared/portfolio/types'
import { AddRowButton, PanelIntro, PanelSection, SmallInput } from './shared'

export function PlatformsEditor({ platforms, onChange }: { platforms: Platform[]; onChange: (next: Platform[]) => void }) {
  function update(id: string, partial: Partial<Platform>) {
    onChange(platforms.map((platform) => (platform.id === id ? { ...platform, ...partial } : platform)))
  }

  return (
    <>
      <PanelIntro
        title="Platforms"
        description="Where your audience actually is. The first platform is treated as your primary channel in creator-led designs."
      />
      <PanelSection title="Your channels" hint="Follower counts are optional — they are shown as you type them, e.g. 128K.">
        <div className="flex flex-col gap-2.5">
          {platforms.map((platform, index) => (
            <div key={platform.id} className="rounded-[10px] border border-line bg-surface p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10.5px] font-medium text-muted">
                  {index === 0 ? 'Primary channel' : `Channel ${index + 1}`}
                </p>
                <button
                  onClick={() => onChange(platforms.filter((item) => item.id !== platform.id))}
                  className="rounded p-1 text-faint hover:bg-danger-soft hover:text-danger"
                  aria-label={`Remove ${platform.label || 'platform'}`}
                >
                  ×
                </button>
              </div>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <SmallInput label="Platform" value={platform.label} onChange={(label) => update(platform.id, { label })} placeholder="YouTube" />
                  <SmallInput label="Handle" value={platform.handle} onChange={(handle) => update(platform.id, { handle })} placeholder="@yourname" />
                </div>
                <div className="grid grid-cols-[1fr_90px] gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-[10.5px] font-medium text-muted">Profile URL</span>
                    <TextInput
                      value={platform.url}
                      placeholder="https://…"
                      onChange={(event) => update(platform.id, { url: event.target.value })}
                      className="px-2.5 py-1.5 text-[12px]"
                    />
                  </label>
                  <SmallInput
                    label="Audience"
                    value={platform.followers}
                    onChange={(followers) => update(platform.id, { followers })}
                    placeholder="128K"
                  />
                </div>
              </div>
            </div>
          ))}
          <AddRowButton label="Add platform" onClick={() => onChange([...platforms, emptyPlatform()])} />
        </div>
      </PanelSection>
    </>
  )
}
