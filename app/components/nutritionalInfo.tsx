import { useState } from 'react';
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

export function NutritionalInfo({
  onNutritionChange,
  onTitleChange,
  nutritionalData,
}: {
  onNutritionChange(formState: NutritionalData): void;
  onTitleChange(newTitle: string): void;
  nutritionalData: NutritionalData;
}) {
  const [title, setTitle] = useState('');
  const [formErrors, setFormErrors] = useState(() =>
    rows.reduce((map, { id }) => {
      map[id] = false;
      return map;
    }, {} as Record<NutritionalValues, boolean>)
  );

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    onTitleChange(newTitle);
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
    <div className='bg-hike-surface border border-hike-pebble rounded-lg p-4 sm:p-5 shadow-sm'>
      <input
        className='text-xl font-display font-semibold border-b-2 border-hike-pebble w-full pb-2 mb-1 bg-transparent placeholder:text-hike-muted focus:outline-none focus:border-hike-amber transition-colors'
        type='text'
        placeholder='Alimento'
        value={title}
        onChange={(e) => handleTitleChange(e.target.value)}
      />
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
