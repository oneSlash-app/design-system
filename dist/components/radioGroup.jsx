'use client';
import React, { useId } from 'react';
import { popTransition, stateTransition } from './sharedStyles';
import Tag from './tag';
export default function RadioGroup(_a) {
    var options = _a.options, selectedValue = _a.selectedValue, onChange = _a.onChange, _b = _a.direction, direction = _b === void 0 ? 'vertical' : _b, id = _a.id, ariaLabel = _a["aria-label"], ariaDescribedBy = _a["aria-describedby"], _c = _a.variant, variant = _c === void 0 ? 'default' : _c, _d = _a.disabled, disabled = _d === void 0 ? false : _d;
    // One shared name gives native arrow-key movement between the options
    var groupName = useId();
    return (<div role="radiogroup" id={id} aria-label={ariaLabel} aria-describedby={ariaDescribedBy} className={"flex ".concat(direction === 'horizontal' ? 'gap-4' : 'flex-col gap-2')}>
      {options.map(function (option) {
            var isSelected = selectedValue === option.value;
            var isDisabled = disabled || !!option.disabled;
            var isCard = variant === 'card';
            return (<label key={option.value} className={"group relative flex items-start ".concat(isCard ? "gap-2 rounded-control border-2 p-3 ".concat(isSelected ? 'border-accent-main' : 'border-fg-disabled', " ") : '').concat(isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer')}>
            <input type="radio" name={groupName} value={option.value} checked={isSelected} disabled={isDisabled || undefined} onChange={function () { return onChange(option.value); }} className="peer sr-only"/>
            {/* Keyboard focus rings the card just outside its border, so a selected card keeps its accent border */}
            {isCard && (<span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-control peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg-primary"/>)}
            {/* Hover halo and hit area, same as Checkbox */}
            <span className={"relative flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-full ".concat(stateTransition, "\n                ").concat(isDisabled ? '' : 'group-hover:bg-action-selected', "\n                peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-0 peer-focus-visible:outline-fg-primary")}>
              {/* outer circle */}
              <span className={"relative flex justify-center items-center w-4 h-4 rounded-full border-2 ".concat(stateTransition, "\n                  ").concat(isSelected
                    ? 'border-fg-primary'
                    : 'border-fg-secondary', "\n                ")}>
                {/* Inner circle; always rendered so it can scale in and out */}
                <span className={"absolute w-2 h-2 rounded-full bg-fg-primary ".concat(popTransition, " ").concat(isSelected ? 'scale-100' : 'scale-0')}/>
              </span>
            </span>
            {isCard ? (<span className="flex flex-col flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-body1 font-medium text-fg-primary">{option.label}</span>
                  {option.badge && <Tag variant="contained" size="small" color="info" label={option.badge}/>}
                </span>
                {option.secondLabel && (<span className="text-body2 opacity-70 text-fg-primary">{option.secondLabel}</span>)}
              </span>) : (<span className="flex flex-col ml-2">
                <span className="text-body1 text-fg-primary">{option.label}</span>
                {option.secondLabel && (<span className="text-body2 opacity-70 text-fg-primary">{option.secondLabel}</span>)}
              </span>)}
          </label>);
        })}
    </div>);
}
