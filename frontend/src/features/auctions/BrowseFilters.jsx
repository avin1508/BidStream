import { Select } from '../../components/ui/Select.jsx'
import { CATEGORY_FILTER_OPTIONS, SORT_OPTIONS, STATUS_OPTIONS } from './browseQuery.js'
import { PriceFilter } from './PriceFilter.jsx'

// `onChange` gets only the filters that changed, for example { category: 'sports' }.
export function BrowseFilters({ filters, onChange }) {
  const { status, category, sort, minPricePaise, maxPricePaise } = filters

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_2fr]">
      <Select
        label="Status"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(event) => onChange({ status: event.target.value })}
      />
      <Select
        label="Category"
        options={CATEGORY_FILTER_OPTIONS}
        value={category}
        onChange={(event) => onChange({ category: event.target.value })}
      />
      <Select
        label="Sort by"
        options={SORT_OPTIONS}
        value={sort}
        onChange={(event) => onChange({ sort: event.target.value })}
        className="col-span-2 md:col-span-1"
      />
      <div className="col-span-2 md:col-span-3 lg:col-span-1">
        {/* The key resets the boxes when the URL changes, for example on Clear filters. */}
        <PriceFilter
          key={`${minPricePaise}-${maxPricePaise}`}
          minPricePaise={minPricePaise}
          maxPricePaise={maxPricePaise}
          onApply={onChange}
        />
      </div>
    </div>
  )
}
