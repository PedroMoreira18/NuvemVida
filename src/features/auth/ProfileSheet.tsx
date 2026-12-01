import { Camera, Trash } from '@phosphor-icons/react'
import { useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { useSession } from '@/app/session'
import { UserBadge } from '@/components/PetAvatar'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { Sheet } from '@/components/ui/Sheet'
import { updateUser } from '@/data/repo'
import type { User } from '@/data/types'
import { shrinkImage } from '@/lib/image'

const ProfileForm = ({ user, onDone }: { user: User; onDone: () => void }) => {
  const [name, setName] = useState(user.name)
  const [photo, setPhoto] = useState<Blob | undefined>(user.photo)
  const [error, setError] = useState<string>()
  const fileInput = useRef<HTMLInputElement>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Digite pelo menos duas letras.')
      return
    }
    await updateUser(user.id, { name: name.trim(), photo })
    toast.success('Perfil atualizado.')
    onDone()
  }

  return (
    <form onSubmit={submit} className="grid gap-6" noValidate>
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="group relative rounded-full focus-visible:outline-offset-4"
          aria-label="Escolher foto do perfil"
        >
          <UserBadge name={name || user.name} hue={user.hue} photo={photo} className="size-24 text-2xl" />
          <span className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full bg-brand text-white ring-4 ring-ground transition-transform group-hover:scale-110">
            <Camera weight="bold" className="size-4.5" />
          </span>
        </button>
        <div className="grid gap-2 text-sm text-ink-soft">
          <p>
            <span className="block font-semibold text-ink">Sua foto</span>
            Aparece para a família quando você registra um cuidado.
          </p>
          {photo && (
            <button type="button" onClick={() => setPhoto(undefined)} className="inline-flex items-center gap-1.5 justify-self-start font-semibold text-late hover:underline">
              <Trash weight="bold" className="size-4" />
              Tirar foto
            </button>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (file) setPhoto(await shrinkImage(file, 400))
            e.target.value = ''
          }}
        />
      </div>

      <Field label="Seu nome" htmlFor="profile-name" error={error}>
        <Input
          id="profile-name"
          value={name}
          aria-invalid={!!error}
          onChange={(e) => {
            setName(e.target.value)
            setError(undefined)
          }}
        />
      </Field>

      <Button type="submit" size="lg">
        Salvar perfil
      </Button>
    </form>
  )
}

export const ProfileSheet = ({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) => {
  const { user } = useSession()
  if (!user) return null
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Meu perfil">
      {open && <ProfileForm user={user} onDone={() => onOpenChange(false)} />}
    </Sheet>
  )
}
