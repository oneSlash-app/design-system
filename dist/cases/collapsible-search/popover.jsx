'use client';
import { useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import IconButton from '../../components/iconButton';
import Button from '../../components/button';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import List from '../../components/list';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var invoices = ['Northwind, March', 'Harbor Studio, March', 'Lumen Labs, February', 'Northstar Dental, February', 'Pine and Co, January'];
export default function CollapsibleSearchPopover() {
    // The filter belongs to the page, not to the Popover: it stays when the Popover closes.
    var _a = useState('north'), query = _a[0], setQuery = _a[1];
    var _b = useState(null), anchor = _b[0], setAnchor = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var trigger = useRef(null);
    var words = query.trim();
    var on = words !== '';
    var found = invoices.filter(function (name) { return name.toLowerCase().includes(words.toLowerCase()); });
    function toggle(anchorEl) {
        setAnchor(anchorEl);
        setOpen(function (o) { return !o; });
    }
    // Escape clears the search and closes. The field handles it before the Popover's own Escape, which only closes.
    // Enter closes and keeps the filter. A click outside and Tab close and keep it too.
    function keyDown(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            setQuery('');
            setOpen(false);
        }
        else if (e.key === 'Enter') {
            e.preventDefault();
            setOpen(false);
        }
    }
    // The field is closed, so 'Clear Search' clears the filter and focus goes to the search button.
    function clearSearch() {
        var _a;
        setQuery('');
        (_a = trigger.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    return (<Center width="page">
      <Stack gap="large">
        <Cluster gap="small">
          <Heading level={1} size="h5">Invoices</Heading>
          {/* A search that is on shows in a filled button and says what it is looking for. */}
          <Tooltip title={on ? "Search: ".concat(words) : 'Search'}>
            <IconButton ref={trigger} color={on ? 'secondary' : 'iconOnly'} state={open ? 'selected' : 'enabled'} size="small" iconName="Search" ariaLabel={on ? "Search: ".concat(words) : 'Search'} aria-haspopup="dialog" aria-expanded={open} onClick={function (e) { return toggle(e.currentTarget); }}/>
          </Tooltip>
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {on ? "".concat(found.length, " of ").concat(invoices.length, " invoices match \"").concat(words, "\".") : "All ".concat(invoices.length, " invoices.")}
        </Paragraph>
        {found.length > 0 ? (<Surface>
            <List items={found} size="body1"/>
          </Surface>) : (<Surface align="center" minHeight="short">
            <EmptyBox size="large" icon="Search" text={"No invoices match \"".concat(words, "\"")} secondText="Check the spelling, or search for fewer words." action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch}/>}/>
          </Surface>)}
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus aria-label="Search">
        {/* Menu gives the Popover its surface and a width. It holds a field here, not items. */}
        <Menu width={288}>
          <TextField id="collapsible-search-query" type="search" size="small" autoFocus aria-label="Search invoices" placeholder="Search invoices" value={query} onChange={function (e) { return setQuery(e.target.value); }} onKeyDown={keyDown}/>
        </Menu>
      </Popover>
    </Center>);
}
