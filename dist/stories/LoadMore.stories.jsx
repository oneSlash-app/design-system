var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React from "react";
import LoadMore from "../components/loadMore";
import Message from "../components/message";
import Paragraph from "../components/paragraph";
import UserImage from "../components/userImage";
import VisuallyHidden from "../components/visuallyHidden";
var meta = {
    title: "Components/LoadMore",
    component: LoadMore,
    argTypes: {
        label: { control: "text" },
        loading: { control: "boolean" },
        failed: { control: "boolean" },
        auto: { control: "boolean" },
        edge: { control: "inline-radio", options: ["top", "bottom"] },
    },
    decorators: [function (Story) { return <div style={{ width: 360, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
export var Default = {
    args: { id: "default-more", label: "Show More", onLoad: function () { } },
};
// The Button keeps its label and its place in the Tab order while it loads
export var Loading = {
    args: { id: "loading-more", label: "Show Earlier Messages", loading: true, onLoad: function () { } },
};
// A failed load: the Button's label asks to try again, and `failedText` says what went wrong in a line under it.
// The page also says it in a live region, since the part announces nothing.
export var Failed = {
    args: { id: "failed-more", label: "Try Again", failed: true, failedText: "Could not load earlier messages.", onLoad: function () { } },
    render: function (args) { return (<>
      <LoadMore {...args}/>
      <VisuallyHidden role="status">{args.failed ? args.failedText : ""}</VisuallyHidden>
    </>); },
};
var people = ["Ben Carter", "Omar Reyes", "Dana Lee"];
// A thread in a box that scrolls. The older page comes `delay` ms after onLoad, as an app's fetch does.
// onLoad is a new function on every render on purpose, and the timer is cleared on unmount.
function Thread(_a) {
    var _b = _a.edge, edge = _b === void 0 ? "top" : _b, _c = _a.auto, auto = _c === void 0 ? false : _c, _d = _a.fail, fail = _d === void 0 ? false : _d, _e = _a.initial, initial = _e === void 0 ? 20 : _e, _f = _a.page, page = _f === void 0 ? 10 : _f, _g = _a.pages, pages = _g === void 0 ? 99 : _g, _h = _a.delay, delay = _h === void 0 ? 500 : _h, _j = _a.atEnd, atEnd = _j === void 0 ? true : _j, _k = _a.height, height = _k === void 0 ? 240 : _k, _l = _a.append, append = _l === void 0 ? false : _l, _m = _a.failOnce, failOnce = _m === void 0 ? false : _m, failedText = _a.failedText;
    var first = 1000;
    var _o = React.useState(function () { return Array.from({ length: initial }, function (_, i) { return first + i; }); }), rows = _o[0], setRows = _o[1];
    var _p = React.useState(0), loads = _p[0], setLoads = _p[1];
    var _q = React.useState(0), loaded = _q[0], setLoaded = _q[1];
    var _r = React.useState(false), loading = _r[0], setLoading = _r[1];
    var _s = React.useState(false), failed = _s[0], setFailed = _s[1];
    var box = React.useRef(null);
    var timer = React.useRef();
    var newer = React.useRef();
    var calls = React.useRef(0);
    React.useEffect(function () { return function () {
        clearTimeout(timer.current);
        clearTimeout(newer.current);
    }; }, []);
    React.useLayoutEffect(function () {
        if (atEnd && box.current)
            box.current.scrollTop = box.current.scrollHeight;
    }, [atEnd]);
    var onLoad = function () {
        setLoads(function (n) { return n + 1; });
        calls.current += 1;
        var fails = fail || (failOnce && calls.current === 1);
        setLoading(true);
        if (!failedText)
            setFailed(false);
        if (append)
            newer.current = setTimeout(function () { return setRows(function (now) { return __spreadArray(__spreadArray([], now, true), [now[now.length - 1] + 1], false); }); }, 100);
        timer.current = setTimeout(function () {
            if (fails) {
                setFailed(true);
            }
            else {
                setFailed(false);
                setRows(function (now) {
                    return edge === "top"
                        ? __spreadArray(__spreadArray([], Array.from({ length: page }, function (_, i) { return now[0] - page + i; }), true), now, true) : __spreadArray(__spreadArray([], now, true), Array.from({ length: page }, function (_, i) { return now[now.length - 1] + 1 + i; }), true);
                });
                setLoaded(function (n) { return n + 1; });
            }
            setLoading(false);
        }, delay);
    };
    var more = loaded < pages && (<LoadMore id="thread-more" label={failed ? "Try Again" : edge === "top" ? "Show Earlier Messages" : "Show Later Messages"} edge={edge} auto={auto} loading={loading} failed={failed} failedText={failedText} onLoad={function () { return onLoad(); }}/>);
    return (<div className="flex flex-col gap-2">
      <div ref={box} role="region" aria-label="Thread" tabIndex={0} style={{ height: height, overflowY: "auto" }}>
        {edge === "top" && more}
        {rows.map(function (n) { return (<Message key={n} id={"thread-".concat(n)} aria-label={"Message ".concat(n)} avatar={<UserImage userHandle={people[n % 3]}/>} name={people[n % 3]}>
            <Paragraph>Message {n}</Paragraph>
          </Message>); })}
        {edge === "bottom" && more}
      </div>
      {failed && <Paragraph role="status">Could not load messages.</Paragraph>}
      <Paragraph>Loads: <span data-testid="loads">{loads}</span></Paragraph>
      <Paragraph>Rows: <span data-testid="rows">{rows.length}</span></Paragraph>
    </div>);
}
// Older messages above the first one, pressed by hand. The Button is in view at first.
export var OlderMessages = {
    render: function () { return <Thread atEnd={false} pages={3} delay={600}/>; },
};
// Test-only: the thread starts at its end, and the older page loads by itself when the Button scrolls into view.
export var AutoProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread auto delay={600}/>; },
};
// Test-only: the load always fails. The Button is in view on mount.
export var FailProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread auto fail atEnd={false} delay={150}/>; },
};
// Test-only: the first load fails, with a line under the Button. The line and 'Try Again' stay while the next try loads.
export var FailedTextProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread failOnce failedText="Could not load earlier messages." atEnd={false} delay={300}/>; },
};
// Test-only: every load fails, with a line under the Button.
export var FailedTextAgainProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread fail failedText="Could not load earlier messages." atEnd={false} delay={300}/>; },
};
// Test-only: pressed by hand at the top edge, scrolled to the end first.
export var HandProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread delay={200}/>; },
};
// Test-only: the bottom edge, with newer rows added below.
export var BottomProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread edge="bottom" atEnd={false} delay={200}/>; },
};
// Test-only: two rows in a tall box, so the Button is still in view after a page. Three pages of two rows, then nothing is left.
export var ShortProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread auto atEnd={false} initial={2} page={2} pages={3} delay={400} height={600}/>; },
};
// Test-only: the last page. The app removes the part in the same update that adds the rows.
export var LastPageProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread pages={1} delay={300}/>; },
};
// Test-only: a slow load, so a person can scroll while it runs.
export var SlowProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread delay={800}/>; },
};
// Test-only: a newer message arrives at the bottom while the older page loads.
export var AppendProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <Thread delay={500} append/>; },
};
