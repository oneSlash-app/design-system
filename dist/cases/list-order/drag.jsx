'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import ItemList from '../../components/itemList';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';
// A real app reads these from the server, in the order the person left them.
var firstFolders = [
    { id: 'design', name: 'Design' },
    { id: 'marketing', name: 'Marketing' },
    { id: 'sales', name: 'Sales' },
    { id: 'support', name: 'Support' },
    { id: 'legal', name: 'Legal' },
];
// Stands in for a save that does not go through: a move of 'Legal' never saves.
var failsFor = 'legal';
// The package exports this as `moveItem`. An example imports parts only, so it is written out here.
function moveItem(items, from, to) {
    var next = items.slice();
    var item = next.splice(from, 1)[0];
    next.splice(to, 0, item);
    return next;
}
var sameOrder = function (a, b) { return a.every(function (folder, i) { var _a; return folder.id === ((_a = b[i]) === null || _a === void 0 ? void 0 : _a.id); }); };
export default function ListOrderDrag() {
    var _a;
    var _b = useState(firstFolders), folders = _b[0], setFolders = _b[1];
    var _c = useState('design'), openId = _c[0], setOpenId = _c[1];
    // The order the server has. A failed save goes back to it.
    var saved = useRef(firstFolders);
    var timer = useRef();
    var toastIds = useRef([]);
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    var open = (_a = folders.find(function (f) { return f.id === openId; })) !== null && _a !== void 0 ? _a : folders[0];
    // Called on every step: each arrow press, each pointer drop, and once more when Escape puts a moved row back.
    // Each call shows the new order at once and saves it. There is no Save Button and no toast when it works.
    function reorder(id, toIndex) {
        var next = moveItem(folders, folders.findIndex(function (f) { return f.id === id; }), toIndex);
        setFolders(next);
        // A newer save takes the place of one that is still on its way: it sends the whole order.
        clearTimeout(timer.current);
        // Escape put the row back where the server has it, so there is nothing to save.
        if (sameOrder(next, saved.current))
            return;
        if (id !== failsFor) {
            saved.current = next;
            return;
        }
        // Stands in for the request to the server. It fails, so the row goes back and an error toast says so.
        // The toast stays until the person closes it. Focus stays on the handle, which moves with its row.
        timer.current = setTimeout(function () {
            var _a;
            setFolders(saved.current);
            var name = (_a = next.find(function (f) { return f.id === id; })) === null || _a === void 0 ? void 0 : _a.name;
            toastIds.current.push(toast({ type: 'error', message: "Could not move ".concat(name, ". It is back where it was.") }));
        }, 900);
    }
    return (<Center>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        {/* Each row gets a handle named for it, 'Reorder Design'. Space or Enter lifts the row, Arrow Up and Down move it,
            Space or Enter drops it and Escape puts it back. A row can be dragged too. The list says each new place to a
            screen reader. A real app gives each row an `href`, as the case 'Sidebar with sections and counts' says. */}
        <ItemList id="list-order-drag" aria-label="Folders" items={folders.map(function (f) { return ({ id: f.id, label: f.name }); })} selectedId={open.id} onSelect={setOpenId} onReorder={reorder}/>
        <Paragraph tone="secondary" size="body2" measure="none">You are in {open.name}.</Paragraph>
      </Stack>
    </Center>);
}
