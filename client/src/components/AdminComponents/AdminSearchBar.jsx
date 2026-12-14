import { Search, X } from 'lucide-react'
import Button from '../ui/Button'

// Same look as the library's search (LibraryComponents/LibrarySearchBar,
// library-search.css): pill shape, purple border, search icon, clear button.
// Takes its own full-width row inside .admin-filters (styles in
// adminComponents.css). Used by User Management and Books.
export default function AdminSearchBar({ value, onChange, placeholder }) {
    return (
        <div className='admin-search-bar'>
            <Search size={18} className='admin-search-icon' />
            <input
                type='text'
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className='admin-search-input'
                autoCapitalize='none'
                aria-label={placeholder}
            />
            {value.length > 0 && (
                <Button
                    variant='secondary'
                    size='sm'
                    className='admin-search-clear'
                    onClick={() => onChange('')}
                    aria-label='Clear search'
                >
                    <X size={16} />
                </Button>
            )}
        </div>
    )
}
