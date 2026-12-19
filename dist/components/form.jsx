'use client';
import React from 'react';
const gaps = {
    small: 'gap-small',
    medium: 'gap-medium',
    large: 'gap-large',
    xlarge: 'gap-xlarge',
    xxlarge: 'gap-xxlarge',
    huge: 'gap-huge',
    giant: 'gap-giant',
};
// A column of fields that submits as one. Put a Button with `htmlType="submit"` inside it.
// The browser does not validate; the app shows its own errors.
export default function Form({ children, onSubmit, gap = 'large', 'aria-label': ariaLabel }) {
    return (<form noValidate aria-label={ariaLabel} className={`flex flex-col ${gaps[gap]}`} onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
        }}>
      {children}
    </form>);
}
