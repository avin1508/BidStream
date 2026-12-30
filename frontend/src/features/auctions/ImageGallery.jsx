import { useState } from 'react'

export function ImageGallery({ images, title }) {
  const [selectedIndex, setSelectedIndex] = useState(0)

  return (
    <div>
      <img
        src={images[selectedIndex].url}
        alt={`${title}, photo ${selectedIndex + 1} of ${images.length}`}
        className="aspect-4/3 w-full rounded-xl border border-border object-cover"
      />
      {images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <button
              key={image.publicId}
              type="button"
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === selectedIndex}
              onClick={() => setSelectedIndex(index)}
              className={`w-20 overflow-hidden rounded-lg border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${index === selectedIndex ? 'border-accent' : 'border-border'}`}
            >
              <img src={image.url} alt="" className="aspect-4/3 w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
