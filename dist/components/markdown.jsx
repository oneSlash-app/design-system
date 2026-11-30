import React from 'react';
import { parseMarkdown } from '../internal/markdown';
import CodeBlock from './codeBlock';
import Heading from './heading';
import { Stack } from './layout';
import Line from './line';
import Link from './link';
import List from './list';
import Paragraph from './paragraph';
function Inline(_a) {
    var nodes = _a.nodes, size = _a.size;
    return (<>
      {nodes.map(function (node, i) {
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
export default function Markdown(_a) {
    var id = _a.id, text = _a.text, _b = _a.headingLevel, headingLevel = _b === void 0 ? 3 : _b, _c = _a.size, size = _c === void 0 ? 'body1' : _c;
    var blocks = parseMarkdown(text);
    var codeCount = 0;
    var renderBlock = function (block, key, className) {
        if (className === void 0) { className = ''; }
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
                return (<List key={key} marker={block.ordered ? 'number' : 'dot'} size={size} className={className} items={block.items.map(function (item) {
                        return item.map(function (child, j) {
                            // The item's first line sits beside its marker; what follows starts a little below
                            return j === 0 && child.type === 'paragraph' ? (<Inline key={j} nodes={child.children} size={size}/>) : child.type === 'code' ? (<div key={j} className={j === 0 ? '' : 'mt-medium'}>
                    {renderBlock(child, j)}
                  </div>) : (renderBlock(child, j, j === 0 ? '' : 'mt-medium'));
                        });
                    })}/>);
            case 'code': {
                var n = codeCount;
                codeCount += 1;
                return (<CodeBlock key={key} id={"".concat(id, "-code-").concat(n)} label={block.table ? 'Table' : block.language ? "".concat(block.language, " code") : 'Code'} code={block.code}/>);
            }
            case 'rule':
                return <Line key={key} className={className}/>;
        }
    };
    return <Stack gap="medium">{blocks.map(function (block, i) { return renderBlock(block, i); })}</Stack>;
}
export { Markdown };
