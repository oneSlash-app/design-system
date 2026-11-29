'use client';
import React, { useId } from 'react';
import { popTransition, stateTransition } from './sharedStyles';
import Tag from './tag';

interface RadioOption {
  label: string;
  secondLabel?: string;
  value: string;
  /** In the `card` variant, a small info tag beside the label, e.g. "Recommended" */
  badge?: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  options: RadioOption[];
  selectedValue: string;
  onChange: (value: string) => void;
  direction?: 'horizontal' | 'vertical';
  /** On the `radiogroup` element, so a `FormField` label and help text can point at it */
  id?: string;
  'aria-label'?: string;
  /** Id of the element that describes the group, e.g. help or error text */
  'aria-describedby'?: string;
  /** `card` draws each option as a bordered card that is the radio's label, with the selected one in the accent border */
  variant?: 'default' | 'card';
  /** Disables every option */
  disabled?: boolean;
}

export default function RadioGroup({
  options,
  selectedValue,
  onChange,
  direction = 'vertical',
  id,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  variant = 'default',
  disabled = false,
}: RadioGroupProps) {
  // One shared name gives native arrow-key movement between the options
  const groupName = useId();

  return (
    <div
      role="radiogroup"
      id={id}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      className={`flex ${ direction === 'horizontal' ? 'gap-4' : 'flex-col gap-2' }`}
    >
      {options.map((option) => {
        const isSelected = selectedValue === option.value;
        const isDisabled = disabled || !!option.disabled;
        const isCard = variant === 'card';
        return (
          <label
            key={option.value}
            className={`group relative flex items-start ${isCard ? `gap-2 rounded-control border-2 p-3 ${isSelected ? 'border-accent-main' : 'border-fg-disabled'} ` : ''}${isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            <input
              type="radio"
              name={groupName}
              value={option.value}
              checked={isSelected}
              disabled={isDisabled || undefined}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            {/* Keyboard focus rings the card just outside its border, so a selected card keeps its accent border */}
            {isCard && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-control peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg-primary"
              />
            )}
            {/* Hover halo and hit area, same as Checkbox */}
            <span
              className={`relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full ${stateTransition}
                ${isDisabled ? '' : 'group-hover:bg-action-selected'}
                peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary`}
            >
              {/* outer circle */}
              <span
                className={`relative flex justify-center items-center w-4 h-4 rounded-full border-2 ${stateTransition}
                  ${isSelected
                    ? 'border-fg-primary'
                    : 'border-fg-secondary'}
                `}
              >
                {/* Inner circle; always rendered so it can scale in and out */}
                <span className={`absolute w-2 h-2 rounded-full bg-fg-primary ${popTransition} ${isSelected ? 'scale-100' : 'scale-0'}`}/>
              </span>
            </span>
            {isCard ? (
              <span className="flex flex-col flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-body1 font-medium text-fg-primary">{option.label}</span>
                  {option.badge && <Tag variant="contained" size="small" color="info" label={option.badge} />}
                </span>
                {option.secondLabel && (
                  <span className="text-body2 opacity-70 text-fg-primary">{option.secondLabel}</span>
                )}
              </span>
            ) : (
              <span className="flex flex-col ml-2">
                <span className="text-body1 text-fg-primary">{option.label}</span>
                {option.secondLabel && (
                  <span className="text-body2 opacity-70 text-fg-primary">{option.secondLabel}</span>
                )}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}
