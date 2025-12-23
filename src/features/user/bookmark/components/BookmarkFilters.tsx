'use client';

import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface BookmarkFiltersProps {
  selectedType: string | null;
  searchQuery: string;
  onTypeChange: (type: string | null) => void;
  onSearchChange: (query: string) => void;
}

// const BOOKMARK_TYPES = [
//   { value: null, label: 'All' },
//   { value: 'lesson', label: 'Lessons' },
//   { value: 'chat', label: 'Chats' },
//   { value: 'exercise', label: 'Exercises' },
//   { value: 'whiteboard', label: 'Whiteboards' },
//   { value: 'tutor_response', label: 'Tutor Responses' },
// ];

export default function BookmarkFilters({
  // selectedType,
  searchQuery,
  // onTypeChange,
  onSearchChange,
}: BookmarkFiltersProps) {
  const t = useTranslations();

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
        <input
          type="text"
          placeholder={t('bookmarks.searchBookmarks')}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-gray-300 py-3 pr-10 pl-10 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute top-1/2 right-3 -translate-y-1/2 transform text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Type Filters */}
      {/* <div className="flex flex-wrap gap-2">
        {BOOKMARK_TYPES.map((type) => (
          <button
            key={type.value || 'all'}
            onClick={() => onTypeChange(type.value)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              selectedType === type.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } `}
          >
            {type.label}
          </button>
        ))}
      </div> */}
    </div>
  );
}
