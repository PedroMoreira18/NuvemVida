import { Camera } from '@phosphor-icons/react'
import { useRef } from 'react'
import { toast } from 'sonner'
import { PetAvatar } from '@/components/PetAvatar'
import { updatePet } from '@/data/repo'
import type { Pet } from '@/data/types'
import { shrinkImage } from '@/lib/image'
import { cn } from '@/lib/utils'

export const PetPhotoButton = ({ pet, className }: { pet: Pet; className?: string }) => {
  const input = useRef<HTMLInputElement>(null)
  const hasPhoto = !!(pet.photo || pet.photoUrl)
  return (
    <button
      type="button"
      onClick={() => input.current?.click()}
      className="group relative shrink-0 rounded-[38%] focus-visible:outline-offset-4"
      aria-label={hasPhoto ? `Trocar a foto de ${pet.name}` : `Colocar uma foto de ${pet.name}`}
      title={hasPhoto ? 'Trocar foto' : 'Colocar foto'}
    >
      <PetAvatar pet={pet} className={className} />
      <span
        className={cn(
          'absolute -right-1 -bottom-1 grid size-8 place-items-center rounded-full bg-brand text-white ring-4 ring-ground transition-[transform,opacity] group-hover:scale-110 dark:text-brand-deep',
          hasPhoto && 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
        )}
      >
        <Camera weight="bold" className="size-4" />
      </span>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          await updatePet(pet.id, { photo: await shrinkImage(file), photoUrl: undefined })
          toast.success(`Foto de ${pet.name} atualizada.`)
        }}
      />
    </button>
  )
}
