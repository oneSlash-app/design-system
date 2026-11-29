import React from 'react';
/** A label, a control and its help or error text, tied together for screen readers */
export default function FormField(_a) {
    var id = _a.id, label = _a.label, help = _a.help, error = _a.error, _b = _a.required, required = _b === void 0 ? false : _b, children = _a.children;
    var helpId = "".concat(id, "-help");
    var errorId = "".concat(id, "-error");
    var describedBy = error ? errorId : help ? helpId : undefined;
    return (<div className="flex flex-col w-full">
      <label htmlFor={id} className="mb-1 text-body2 text-fg-secondary">
        {label}
        {required && (<>
            <span aria-hidden="true" className="text-error-text ml-0.5">*</span>
            <span className="sr-only"> required</span>
          </>)}
      </label>
      {children({
            id: id,
            'aria-describedby': describedBy,
            'aria-invalid': error ? true : undefined,
        })}
      {error ? (<p id={errorId} className="mt-1 text-error-text text-body2">
          {error}
        </p>) : (help && (<p id={helpId} className="mt-1 text-fg-secondary text-body2">
            {help}
          </p>))}
    </div>);
}
export { FormField };
