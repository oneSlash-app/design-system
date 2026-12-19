import React from 'react';
import { parseMarkdown } from '../internal/markdown';
import CodeBlock from './codeBlock';
import Heading from './heading';
import { Stack } from './layout';
import Line from './line';
import Link from './link';
import List from './list';
import Paragraph from './paragraph';
function Inline({ nodes, size }) {
    return (<>
      {nodes.map((node, i) => {
            switch (node.type) {
                case 'text':
                    return <React.Fragment key={i}>{node.text}</React.Fragment>;
                case 'strong':
                    return (<strong key={i}>
                <Inline nodes={node.children} size={size}/>
              </strong>);
                case 'em':
                    return (<em key={i}>
                <Inline nodes={node.children} size={size}/>
              </em>);
                case 'code':
                    return (<code key={i} className="font-mono text-[0.9em] rounded bg-background-accent200 px-1">
                {node.text}
              </code>);
                case 'link':
                    // A link in a reply opens a new tab and says so, so the person keeps the conversation. mailto stays.
                    return node.href.startsWith('mailto:') ? (<Link key={i} href={node.href} size={size}>
                <Inline nodes={node.children} size={size}/>
              </Link>) : (<Link key={i} href={node.href} size={size} openInNewTab announceNewTab>
                <Inline nodes={node.children} size={size}/>
              </Link>);
            }
        })}
    </>);
}
/**
 * A message's markdown set in ODS parts: Heading, Paragraph, List, CodeBlock, Link and Line. The subset is
 * headings (`#` to `###`), lists one level deep, fenced code, rules, bold, italic, inline code and links.
 * A table shows as a code block named 'Table', an image as its alt text, and HTML as text. Only http, https
 * and mailto links become links. A fence that is still open (a reply still streaming) runs to the end.
 */
export default function Markdown({ id, text, headingLevel = 3, size = 'body1' }) {
    const blocks = parseMarkdown(text);
    let codeCount = 0;
    const renderBlock = (block, key, className = '') => {
        switch (block.type) {
            case 'heading':
                return (<Heading key={key} level={Math.min(headingLevel + block.depth - 1, 4)} size={block.depth === 1 ? 'h6' : 'subtitle1'} className={className}>
            <Inline nodes={block.children} size={block.depth === 1 ? 'h6' : 'subtitle1'}/>
          </Heading>);
            case 'paragraph':
                return (<Paragraph key={key} measure="none" size={size} className={className}>
            <Inline nodes={block.children} size={size}/>
          </Paragraph>);
            case 'list':
                return (<List key={key} marker={block.ordered ? 'number' : 'dot'} size={size} className={className} items={block.items.map((item) => item.map((child, j) => 
                    // The item's first line sits beside its marker; what follows starts a little below
                    j === 0 && child.type === 'paragraph' ? (<Inline key={j} nodes={child.children} size={size}/>) : child.type === 'code' ? (<div key={j} className={j === 0 ? '' : 'mt-medium'}>
                    {renderBlock(child, j)}
                  </div>) : (renderBlock(child, j, j === 0 ? '' : 'mt-medium'))))}/>);
            case 'code': {
                const n = codeCount;
                codeCount += 1;
                return (<CodeBlock key={key} id={`${id}-code-${n}`} label={block.table ? 'Table' : block.language ? `${block.language} code` : 'Code'} code={block.code}/>);
            }
            case 'rule':
                return <Line key={key} className={className}/>;
        }
    };
    return <Stack gap="medium">{blocks.map((block, i) => renderBlock(block, i))}</Stack>;
}
export { Markdown };
