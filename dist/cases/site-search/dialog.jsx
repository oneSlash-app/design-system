'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import { useEffect, useRef, useState } from 'react';
import SiteHeader from '../../components/siteHeader';
import SearchDialog from '../../components/searchDialog';
import useHotkey from '../../components/useHotkey';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';
// A real site asks its server, which has every page. These are the pages of a made-up docs site.
var entries = [
    { id: 'button', group: 'Components', title: 'Button', secondLabel: 'Components', href: '#button', iconName: 'MousePointerClick', text: 'The control that starts an action, in four sizes.' },
    { id: 'tag', group: 'Components', title: 'Tag', secondLabel: 'Components', href: '#tag', iconName: 'Tag', text: 'A short label for a state, such as Paid or Draft.' },
    { id: 'tabs', group: 'Components', title: 'Tabs', secondLabel: 'Components', href: '#tabs', iconName: 'PanelTop', text: 'Switch between views of one thing on one page.' },
    { id: 'table', group: 'Components', title: 'Table', secondLabel: 'Components', href: '#table', iconName: 'Table', text: 'Rows and columns that scroll inside their own region.' },
    { id: 'accordion', group: 'Components', title: 'Accordion', secondLabel: 'Components', href: '#accordion', iconName: 'ChevronsUpDown', text: 'Headings that open a panel under them.' },
    { id: 'faq', group: 'Cases', title: 'FAQ', secondLabel: 'Cases', href: '#faq', iconName: 'CircleHelp', text: 'Answer the questions a visitor asks before signing up.' },
    { id: 'pricing', group: 'Cases', title: 'Pricing section', secondLabel: 'Cases', href: '#pricing', iconName: 'CreditCard', text: 'Show the plans side by side with one price each.' },
    { id: 'login', group: 'Cases', title: 'Login page', secondLabel: 'Cases', href: '#login', iconName: 'LogIn', text: 'Let a person log in with an email or a provider.' },
    { id: 'tabbed', group: 'Cases', title: 'Tabbed panels', secondLabel: 'Cases', href: '#tabbed', iconName: 'PanelTop', text: 'Four views of one thing, and a visitor reads one.' },
];
var SEARCH_MS = 300;
// A stand-in for the request. A real site calls its server here and may fail.
function searchPages(query, keep) {
    return new Promise(function (resolve) {
        keep(setTimeout(function () {
            var words = query.toLowerCase().split(/\s+/).filter(Boolean);
            var found = entries.filter(function (e) { return words.every(function (w) { return "".concat(e.title, " ").concat(e.text).toLowerCase().includes(w); }); });
            var groups = ['Components', 'Cases']
                .map(function (label) { return ({ label: label, items: found.filter(function (e) { return e.group === label; }).map(function (_a) {
                    var group = _a.group, text = _a.text, item = __rest(_a, ["group", "text"]);
                    return (__assign(__assign({}, item), { excerpt: text }));
                }) }); })
                .filter(function (g) { return g.items.length > 0; });
            resolve(groups);
        }, SEARCH_MS));
    });
}
// Visited pages, most recent first. A real site keeps them for the person.
var recent = entries.slice(0, 3).map(function (_a) {
    var group = _a.group, text = _a.text, item = __rest(_a, ["group", "text"]);
    return item;
});
export default function SiteSearchDialog() {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    var _b = useState(''), query = _b[0], setQuery = _b[1];
    var _c = useState([]), groups = _c[0], setGroups = _c[1];
    var _d = useState('idle'), status = _d[0], setStatus = _d[1];
    // Each request has a number; only the newest one may answer.
    var latest = useRef(0);
    var timer = useRef();
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    function run(next) {
        var id = ++latest.current;
        if (next.trim() === '') {
            setStatus('idle');
            setGroups([]);
            return;
        }
        setStatus('loading');
        // An older request's timer is cleared, so only one is ever pending and unmount clears it
        searchPages(next, function (t) {
            clearTimeout(timer.current);
            timer.current = t;
        })
            .then(function (found) {
            // A reply for an older query is dropped
            if (id !== latest.current)
                return;
            setGroups(found);
            setStatus('done');
        })
            .catch(function () {
            if (id !== latest.current)
                return;
            setStatus('error');
        });
    }
    function change(next) {
        setQuery(next);
        run(next);
    }
    function show() {
        setQuery('');
        run('');
        setOpen(true);
    }
    // Cmd+K, or Ctrl+K on Windows, from anywhere on the page except a text field
    useHotkey('k', function () {
        if (!open)
            show();
    });
    return (<>
      {/* The Search Button is the main action of the bar, so it stays beside the brand at every width. */}
      <SiteHeader brand={{ href: '#top', name: 'Acme' }} links={[
            { label: 'Guides', href: '#guides' },
            { label: 'Components', href: '#components', current: true },
            { label: 'Cases', href: '#cases' },
        ]} phoneAction={<Button size="medium" type="secondary" state="enabled" label="Search" decoIcon="Search" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K" onClickButton={show}/>} mainId="site-search-main"/>
      <PageShell id="site-search-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Components</Heading>
          <Paragraph tone="secondary" measure="none">Press Cmd+K, or Ctrl+K on Windows, to search every page.</Paragraph>
        </Stack>
      </PageShell>
      <SearchDialog isOpen={open} onClose={function () { return setOpen(false); }} query={query} onQueryChange={change} groups={groups} status={status} onRetry={function () { return run(query); }} recent={recent} placeholder="Search components and cases"/>
    </>);
}
