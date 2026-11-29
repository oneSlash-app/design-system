'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';
export default function PageHeaderActions() {
    var _a = useState(null), anchor = _a[0], setAnchor = _a[1];
    // Which More button opened the menu: on a phone the menu also holds Search and Filter.
    var _b = useState('wide'), from = _b[0], setFrom = _b[1];
    var _c = useState(false), open = _c[0], setOpen = _c[1];
    var _d = useState(''), chosen = _d[0], setChosen = _d[1];
    function openMore(kind, el) {
        setFrom(kind);
        setAnchor(el);
        setOpen(function (o) { return !o; });
    }
    // Every item closes the menu. Its Popover gives focus back to the More button.
    function choose(label) {
        setOpen(false);
        setChosen(label);
    }
    var newTask = <Button size="medium" type="primary" state="enabled" label="New Task" decoIcon="Plus" onClickButton={function () { return setChosen('New Task'); }}/>;
    var more = function (kind) { return (<Tooltip title="More">
      <IconButton color="iconOnly" state={open && from === kind ? 'selected' : 'enabled'} size="medium" iconName="Ellipsis" ariaLabel="More actions for Home page" aria-haspopup="menu" aria-expanded={open && from === kind} onClick={function (e) { return openMore(kind, e.currentTarget); }}/>
    </Tooltip>); };
    return (<PageShell>
      <Stack gap="large">
        {/* The title is the page's level 1 heading. One primary Button, then icon buttons, then More last. Below md only the primary and More stay. */}
        <TitleBar title="Home page" actions={<>
              {newTask}
              <Tooltip title="Search">
                <IconButton color="iconOnly" state="enabled" size="medium" iconName="Search" ariaLabel="Search Home page" onClick={function () { return setChosen('Search'); }}/>
              </Tooltip>
              <Tooltip title="Filter">
                <IconButton color="iconOnly" state="enabled" size="medium" iconName="Filter" ariaLabel="Filter Home page" onClick={function () { return setChosen('Filter'); }}/>
              </Tooltip>
              {more('wide')}
            </>} phoneActions={<>
              {newTask}
              {more('phone')}
            </>}/>
        <Paragraph tone="secondary" size="body2" measure="none">{chosen ? "You chose ".concat(chosen, ".") : '12 tasks are open. Updated 2 days ago by Dana Lee.'}</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Actions for Home page" width={200}>
          {from === 'phone' && (<>
              <MenuItem size="small" iconName="Search" label="Search" onClick={function () { return choose('Search'); }}/>
              <MenuItem size="small" iconName="Filter" label="Filter" onClick={function () { return choose('Filter'); }}/>
              <Line />
            </>)}
          <MenuItem size="small" iconName="Pencil" label="Rename" onClick={function () { return choose('Rename'); }}/>
          <MenuItem size="small" iconName="Copy" label="Duplicate" onClick={function () { return choose('Duplicate'); }}/>
          <MenuItem size="small" iconName="Archive" label="Archive" onClick={function () { return choose('Archive'); }}/>
        </Menu>
      </Popover>
    </PageShell>);
}
