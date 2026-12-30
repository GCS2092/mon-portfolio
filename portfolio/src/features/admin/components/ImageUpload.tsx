import { useState } from 'react'

async function compress(file: File) {
  const bitmap = await createImageBitmap(file)
  let width = Math.min(1600, bitmap.width)
  let quality = 0.85
  for (;;) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = Math.round((bitmap.height * width) / bitmap.width)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/webp', quality)
    if (data.length <= 400000 || width <= 800) return data
    if (quality > 0.65) quality -= 0.1
    else width = Math.round(width * 0.85)
  }
}

export default function ImageUpload({ value, onChange }: { value?: string; onChange: (image: string) => void }) {
  const [error, setError] = useState('')
  return (
    <div className="flex flex-col gap-2 md:col-span-2">
      <label className="w-fit cursor-pointer rounded-full border border-slate-800 px-4 py-2 text-sm font-medium">
        Choisir une image
        <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.currentTarget.value = ''
            if (!file) return
            setError('')
            compress(file).then(onChange).catch(() => setError('Image illisible.'))
          }} />
      </label>
      {error && <span className="text-xs text-red-600">{error}</span>}
      {value && (
        <>
          <img src={value} alt="" className="w-64 aspect-[16/10] object-cover object-top rounded-xl border border-slate-200" />
          <button type="button" onClick={() => onChange('')} className="w-fit text-xs text-red-600">Retirer l'image</button>
        </>
      )}
    </div>
  )
}