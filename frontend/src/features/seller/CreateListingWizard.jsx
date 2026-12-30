import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { CATEGORY_OPTIONS, CONDITION_OPTIONS } from '../../components/auction/listingOptions.js'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { Select } from '../../components/ui/Select.jsx'
import { Textarea } from '../../components/ui/Textarea.jsx'
import { ImageUploader } from './ImageUploader.jsx'
import { ListingReview } from './ListingReview.jsx'
import { DURATION_OPTIONS, getDefaultValues, listingSchema, toRequests } from './listingSchema.js'

const STEPS = [
  { title: 'Details', fields: ['title', 'description', 'category', 'condition'] },
  { title: 'Photos', fields: ['images'] },
  {
    title: 'Auction settings',
    fields: ['startingPrice', 'minIncrement', 'startsAt', 'durationMinutes'],
  },
  { title: 'Review', fields: [] },
]
const LAST_STEP = STEPS.length - 1
const CHOOSE = { value: '', label: 'Choose…' }

const focusElement = (element) => element?.focus()

// `onPublish({ listing, auction })` returns a promise. `onUpload` goes to ImageUploader.
export function CreateListingWizard({ onPublish, onUpload }) {
  const [step, setStep] = useState(0)
  const [hasMoved, setHasMoved] = useState(false)
  const {
    register,
    control,
    trigger,
    getValues,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(listingSchema), defaultValues: getDefaultValues() })

  const goTo = (nextStep) => {
    setStep(nextStep)
    setHasMoved(true)
  }

  const publish = async (values) => {
    try {
      await onPublish(toRequests(values))
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  // The start time can pass while the seller reads the review, so go back to the wrong step.
  const showInvalidStep = (invalid) => {
    goTo(STEPS.findIndex(({ fields }) => fields.some((field) => invalid[field])))
  }

  const handleFormSubmit = async (event) => {
    if (step === LAST_STEP) return handleSubmit(publish, showInvalidStep)(event)
    event.preventDefault()
    if (await trigger(STEPS[step].fields, { shouldFocus: true })) goTo(step + 1)
  }

  return (
    <form noValidate onSubmit={handleFormSubmit} className="space-y-5">
      <div>
        <p className="text-sm text-muted">
          Step {step + 1} of {STEPS.length}
        </p>
        {/* Focus moves here on a new step, so keyboard and screen reader users start at the top. */}
        <h2
          key={step}
          ref={hasMoved ? focusElement : undefined}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          {STEPS[step].title}
        </h2>
      </div>

      {step === 0 && (
        <>
          <Input label="Title" error={errors.title?.message} {...register('title')} />
          <Textarea
            label="Description"
            error={errors.description?.message}
            {...register('description')}
          />
          <Select
            label="Category"
            options={[CHOOSE, ...CATEGORY_OPTIONS]}
            error={errors.category?.message}
            {...register('category')}
          />
          <Select
            label="Condition"
            options={[CHOOSE, ...CONDITION_OPTIONS]}
            error={errors.condition?.message}
            {...register('condition')}
          />
        </>
      )}

      {step === 1 && (
        <Controller
          name="images"
          control={control}
          render={({ field }) => (
            <ImageUploader
              images={field.value}
              onChange={field.onChange}
              onUpload={onUpload}
              error={errors.images?.message}
            />
          )}
        />
      )}

      {step === 2 && (
        <>
          <Input
            label="Starting price (₹)"
            inputMode="decimal"
            error={errors.startingPrice?.message}
            {...register('startingPrice')}
          />
          <Input
            label="Minimum increment (₹)"
            inputMode="decimal"
            hint="Every new bid must be at least this much higher."
            error={errors.minIncrement?.message}
            {...register('minIncrement')}
          />
          <Input
            label="Starts at"
            type="datetime-local"
            error={errors.startsAt?.message}
            {...register('startsAt')}
          />
          <Select
            label="Runs for"
            options={DURATION_OPTIONS}
            error={errors.durationMinutes?.message}
            {...register('durationMinutes')}
          />
        </>
      )}

      {step === LAST_STEP && <ListingReview values={getValues()} />}

      {errors.root && (
        <p role="alert" className="rounded-lg border border-danger p-3 text-sm">
          {errors.root.message}
        </p>
      )}

      <div className="flex justify-between gap-3">
        {step > 0 && (
          <Button variant="secondary" disabled={isSubmitting} onClick={() => goTo(step - 1)}>
            Back
          </Button>
        )}
        {step === LAST_STEP ? (
          <Button
            key="publish"
            type="submit"
            loading={isSubmitting}
            loadingText="Publishing…"
            // The second click of a double-click on Next lands here. Do not publish on it.
            onClick={(event) => event.detail > 1 && event.preventDefault()}
          >
            Publish auction
          </Button>
        ) : (
          <Button key="next" type="submit" className="ml-auto">
            Next
          </Button>
        )}
      </div>
    </form>
  )
}
