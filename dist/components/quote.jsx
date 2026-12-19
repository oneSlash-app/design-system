import React from 'react';
import UserImage from './userImage';
/**
 * A customer's words, with who said them: a `<figure>` with the words in a `<blockquote>` and the person in a
 * `<figcaption>`, so a screen reader knows it is a quote and whose. Show real words, with the person's yes. Do
 * not make quotes slide or rotate.
 */
export default function Quote({ words, name, detail, picture, size = 'medium' }) {
    const details = detail === undefined ? [] : Array.isArray(detail) ? detail : [detail];
    const large = size === 'large';
    const person = (<figcaption className={`flex ${large ? 'flex-row items-center' : 'flex-col items-start'} gap-medium`}>
      <UserImage decorative userHandle={name} userImgUrl={picture} size={40}/>
      <span className="flex flex-col gap-small">
        <span className="text-body1 text-fg-primary">{name}</span>
        {details.map((line) => (<span key={line} className="text-body2 text-fg-secondary">{line}</span>))}
      </span>
    </figcaption>);
    const quote = (<blockquote className="m-0">
      <p className={large ? 'max-w-measure-statement text-h4 text-fg-primary md:text-h3' : 'text-body1 text-fg-primary'}>
        <span aria-hidden="true">“</span>
        {words}
        <span aria-hidden="true">”</span>
      </p>
    </blockquote>);
    return (<figure className="m-0 flex flex-col gap-large">
      {large ? quote : person}
      {large ? person : quote}
    </figure>);
}
export { Quote };
