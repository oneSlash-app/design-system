import React from 'react';
import type { icons } from 'lucide-react';
import Icon from './icon';
import Heading from './heading';
import Paragraph from './paragraph';
import { CheckList } from '../internal/checkList';

type IconName = keyof typeof icons;

export interface MediaRowItem {
  icon: IconName;
  title: React.ReactNode;
  body?: React.ReactNode;
}

export interface MediaRowProps {
  title: React.ReactNode;
  body?: React.ReactNode;
  /** Icon rows under the words: an icon, a title and a line each. */
  items?: MediaRowItem[];
  /** One line with a check, for what the row comes to. */
  proof?: React.ReactNode;
  /** A picture, a video or a panel of real UI. */
  media: React.ReactNode;
  /** Which side the media sits on from `lg`. On a phone the words come first and the media under them. Default `end`. */
  side?: 'start' | 'end';
  /** The title's element. The icon rows' titles take the level under it. Default 3. */
  headingLevel?: 2 | 3;
  className?: string;
}

// Words and media in two columns from lg. The words come first in the markup, so reading order and Tab order are the same on
// every width; `side="start"` only moves the media to the left of the words on a wide window.
export default function MediaRow({ title, body, items, proof, media, side = 'end', headingLevel = 3, className = '' }: MediaRowProps) {
  const itemLevel = (headingLevel + 1) as 3 | 4;
  return (
    <article className={`grid grid-cols-1 items-center gap-xxlarge lg:grid-cols-2 lg:gap-giant ${className}`.trim()}>
      <div className={`flex min-w-0 flex-col gap-large ${side === 'start' ? 'lg:order-2' : ''}`.trim()}>
        <Heading level={headingLevel} size="h5" className="break-words">
          {title}
        </Heading>
        {body && (
          <Paragraph size="body1" tone="secondary" measure="body">
            {body}
          </Paragraph>
        )}
        {items && items.length > 0 && (
          <ul className="flex flex-col gap-large">
            {items.map((item, i) => (
              <li key={i} className="flex items-start gap-large">
                <Icon name={item.icon} color="primary" className="mt-0.5 shrink-0" />
                <div className="flex min-w-0 flex-col gap-small">
                  <Heading level={itemLevel} size="subtitle1" className="break-words">
                    {item.title}
                  </Heading>
                  {item.body && (
                    <Paragraph size="body2" tone="secondary" measure="none">
                      {item.body}
                    </Paragraph>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {proof && <CheckList items={[proof]} />}
      </div>
      <div className={`min-w-0 ${side === 'start' ? 'lg:order-1' : ''}`.trim()}>{media}</div>
    </article>
  );
}

export interface MediaRowsProps {
  /**
   * Every second `MediaRow` puts its media on the other side, so the rows zigzag. A row's own `side` wins. Only `MediaRow`
   * children count and change; any other child is left as it is.
   */
  alternate?: boolean;
  children: React.ReactNode;
  className?: string;
}

// A stack of rows. With `alternate` the first row keeps its media at the end, the second at the start, and so on.
export function MediaRows({ alternate = false, children, className = '' }: MediaRowsProps) {
  let n = 0;
  const rows = React.Children.toArray(children).map((child) => {
    if (!alternate || !React.isValidElement<MediaRowProps>(child) || child.type !== MediaRow) return child;
    const i = n++;
    return React.cloneElement(child, { side: child.props.side ?? (i % 2 === 1 ? 'start' : 'end') });
  });
  return <div className={`flex flex-col gap-giant ${className}`.trim()}>{rows}</div>;
}

export { MediaRow };
