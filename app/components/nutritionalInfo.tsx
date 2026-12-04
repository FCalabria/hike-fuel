import { useEffect, useId, useRef, useState } from 'react';
import { type FoodSearchResult } from '~/routes/searchFoods';
import { type NutritionalData, type NutritionalValues } from '~/sharedTypes';

const rows: {
  id: NutritionalValues;
  label: string;
  placeholder: `${number}` | `${number},${number}`;
  unit: 'gr' | 'mg' | 'kcal';
  style: string;
  step?: string;
}[] = [
  {
    id: 'quantity',
    label: 'Porción',
    placeholder: '100',
    unit: 'gr',
    style: 'border-b-4',
    step: '1',
  },
  {
    id: 'energy',
    label: 'Energía',
    placeholder: '320',
    unit: 'kcal',
    style: 'border-b',
    step: '1',
  },
  {
    id: 'fats',
    label: 'Grasas',
    placeholder: '31,8',
    unit: 'gr',
    style: 'border-b',
  },
  {
    id: 'carbs',
    label: 'Hidratos de carbono',
    placeholder: '36',
    unit: 'gr',
    style: 'border-b',
  },
  {
    id: 'sugar',
    label: 'de los cuales, azúcares',
    placeholder: '31,1',
    unit: 'gr',
    style: 'border-b pl-3 italic',
  },
  {
    id: 'protein',
    label: 'Proteinas',
    placeholder: '45,2',
    unit: 'gr',
    style: 'border-b',
  },
  {
    id: 'salt',
    label: 'Sal',
    placeholder: '0,03',
    unit: 'gr',
    style: '',
    step: '0.01',
  },
];

const getInitialErrors = () =>
  rows.reduce((map, { id }) => {
    map[id] = false;
    return map;
  }, {} as Record<NutritionalValues, boolean>);

export function NutritionalInfo({
  title = '',
  onNutritionChange,
  onTitleChange,
  onSelectFood,
  nutritionalData,
}: {
  title?: string;
  onNutritionChange(formState: NutritionalData): void;
  onTitleChange(newTitle: string): void;
  onSelectFood?(newTitle: string, formState: NutritionalData): void;
  nutritionalData: NutritionalData;
}) {
  const [formErrors, setFormErrors] = useState(getInitialErrors);
  const [results, setResults] = useState<FoodSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const shouldSearchRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const listboxId = useId();

  const closeDropdown = () => {
    abortControllerRef.current?.abort();
    setIsOpen(false);
    setIsSearching(false);
    setActiveIndex(-1);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeDropdown();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!shouldSearchRef.current) return;

    const trimmed = title.trim();
    if (trimmed.length < 2) {
      abortControllerRef.current?.abort();
      setResults([]);
      setIsOpen(false);
      setIsSearching(false);
      setActiveIndex(-1);
      return;
    }

    const timer = setTimeout(async () => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsSearching(true);
      setIsOpen(true);
      setActiveIndex(-1);

      try {
        const response = await fetch(
          `/searchFoods?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`Search failed: ${response.status}`);
        }
        const data = (await response.json()) as {
          results?: FoodSearchResult[];
        };
        if (!controller.signal.aborted && shouldSearchRef.current) {
          setResults(data.results ?? []);
          setIsOpen(true);
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [title]);

  const handleTitleChange = (newTitle: string) => {
    shouldSearchRef.current = true;
    onTitleChange(newTitle);
  };

  const handleSelectResult = (item: FoodSearchResult) => {
    shouldSearchRef.current = false;
    closeDropdown();
    setResults([]);
    setFormErrors(getInitialErrors());
    if (onSelectFood) {
      onSelectFood(item.name, item.nutritionalData);
    } else {
      onTitleChange(item.name);
      onNutritionChange(item.nutritionalData);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      shouldSearchRef.current = false;
      closeDropdown();
      return;
    }

    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelectResult(results[activeIndex]);
    }
  };

  const checkInputValidity = (
    id: NutritionalValues,
    target: EventTarget & HTMLInputElement
  ) => {
    if (target.checkValidity()) {
      setFormErrors({ ...formErrors, [id]: false });
      return true;
    }
    setFormErrors({ ...formErrors, [id]: true });
    return false;
  };

  const handleFormChange = (
    id: NutritionalValues,
    target: EventTarget & HTMLInputElement
  ) => {
    if (checkInputValidity(id, target)) {
      const newFormState = { ...nutritionalData, [id]: target.value };
      onNutritionChange(newFormState);
    }
  };

  return (
    <div className='bg-hike-surface border-hike-pebble border-2 rounded p-1'>
      <div ref={containerRef} className='relative'>
        <input
          className='text-xl font-display font-semibold border-b-2 border-hike-pebble w-full pt-1 pb-2 bg-transparent placeholder:text-hike-muted'
          type='text'
          placeholder='Alimento'
          value={title}
          role='combobox'
          aria-autocomplete='list'
          aria-expanded={isOpen}
          aria-controls={listboxId}
          onChange={(e) => handleTitleChange(e.target.value)}
          onKeyDown={handleTitleKeyDown}
        />
        {isOpen && (
          <div className='absolute left-0 right-0 top-full z-20 mt-1 bg-hike-surface border-2 border-hike-pebble rounded shadow-lg overflow-hidden'>
            <div className='flex items-center justify-between px-3 py-1.5 border-b border-hike-pebble bg-hike-canvas text-xs text-hike-muted'>
              <span>
                {isSearching
                  ? 'Buscando en Open Food Facts...'
                  : `${results.length} ${
                      results.length === 1 ? 'resultado' : 'resultados'
                    }`}
              </span>
              <button
                type='button'
                aria-label='Cerrar resultados'
                className='px-1.5 py-0.5 rounded hover:bg-hike-pebble/60 text-hike-dark font-medium'
                onClick={() => {
                  shouldSearchRef.current = false;
                  closeDropdown();
                }}
              >
                ✕
              </button>
            </div>
            <ul
              id={listboxId}
              role='listbox'
              aria-label='Resultados de alimentos'
              className='max-h-60 overflow-y-auto divide-y divide-hike-pebble/60'
            >
              {isSearching && results.length === 0 ? (
                <li className='px-3 py-2.5 text-sm text-hike-muted'>
                  Buscando...
                </li>
              ) : results.length === 0 ? (
                <li className='px-3 py-2.5 text-sm text-hike-muted'>
                  No se encontraron alimentos
                </li>
              ) : (
                results.map((item, idx) => (
                  <li
                    key={item.id}
                    role='option'
                    aria-selected={activeIndex === idx}
                  >
                    <button
                      type='button'
                      className={`w-full flex items-baseline justify-between gap-3 px-3 py-2 text-left text-sm transition-colors ${
                        activeIndex === idx
                          ? 'bg-hike-amber-light text-hike-dark'
                          : 'hover:bg-hike-canvas text-hike-dark'
                      }`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectResult(item)}
                    >
                      <span className='truncate font-medium'>
                        {item.name}
                        {item.brand ? (
                          <span className='text-xs font-normal text-hike-muted ml-1.5'>
                            ({item.brand})
                          </span>
                        ) : null}
                      </span>
                      <span className='shrink-0 font-mono text-xs text-hike-muted whitespace-nowrap'>
                        {item.kcal} kcal/{item.unitLabel}
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </div>
      {rows.map(({ id, label, placeholder, unit, style, step }) => (
        <div
          key={id}
          className={`flex border-hike-pebble items-baseline ${style}`}
        >
          <label htmlFor={id} className='grow py-2'>
            {label}
          </label>
          <input
            id={id}
            name={id}
            className={`w-20 text-right font-mono p-0.5 rounded bg-transparent ${
              formErrors[id] ? 'border-2 border-hike-terracotta' : ''
            }`}
            type='number'
            placeholder={placeholder}
            onChange={(e) => {
              handleFormChange(id, e.target);
            }}
            onBlur={(e) => {
              checkInputValidity(id, e.target);
            }}
            value={nutritionalData[id]}
            min='0'
            step={`${step || 0.1}`}
          />
          <p className='pl-1 text-hike-muted text-sm'>{unit}</p>
        </div>
      ))}
    </div>
  );
}
