import { useState } from 'react'
import { Input } from '../../components/ui/Input.jsx'
import { MAX_PHOTOS } from './listingSchema.js'

const MAX_FILE_MB = 5

function findProblem(files, freeSlots) {
  if (files.length > freeSlots) return `You can add ${freeSlots} more`
  if (files.some((file) => !file.type.startsWith('image/'))) return 'Choose image files only'
  if (files.some((file) => file.size > MAX_FILE_MB * 1024 * 1024)) {
    return `Each photo can be up to ${MAX_FILE_MB} MB`
  }
  return null
}

// `onUpload(file)` returns a promise of one image: { publicId, url, width, height }.
export function ImageUploader({ images, onChange, onUpload, error }) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  const handleFiles = async (event) => {
    const files = [...event.target.files]
    // Without this, choosing the same file again does not fire a change event.
    event.target.value = ''

    const problem = findProblem(files, MAX_PHOTOS - images.length)
    setUploadError(problem)
    if (problem) return

    setIsUploading(true)
    const results = await Promise.allSettled(files.map(onUpload))
    setIsUploading(false)

    const uploaded = results.filter(({ status }) => status === 'fulfilled')
    if (uploaded.length < results.length) {
      setUploadError(`${results.length - uploaded.length} photo(s) did not upload. Try again.`)
    }
    onChange([...images, ...uploaded.map(({ value }) => value)])
  }

  return (
    <div>
      <Input
        type="file"
        accept="image/*"
        multiple
        label="Add photos"
        hint={
          isUploading
            ? 'Uploading…'
            : `1 to ${MAX_PHOTOS} photos, up to ${MAX_FILE_MB} MB each. The first one is the cover.`
        }
        error={uploadError ?? error}
        disabled={isUploading || images.length === MAX_PHOTOS}
        onChange={handleFiles}
      />
      <ul className="mt-4 grid grid-cols-3 gap-3">
        {images.map((image, index) => (
          <li key={image.publicId} className="relative">
            <img
              src={image.url}
              alt={`Photo ${index + 1}`}
              className="aspect-4/3 w-full rounded-lg border border-border object-cover"
            />
            {index === 0 && (
              <span className="absolute bottom-1 left-1 rounded bg-bg px-2 text-xs">Cover</span>
            )}
            <button
              type="button"
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-1 right-1 size-7 rounded-full bg-bg hover:text-danger"
              onClick={() => onChange(images.filter((other) => other !== image))}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
