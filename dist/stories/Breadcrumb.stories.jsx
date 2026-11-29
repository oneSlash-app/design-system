import Breadcrumb from "../components/breadcrumb";
var meta = {
    title: "Components/Breadcrumb",
    component: Breadcrumb,
};
export default meta;
export var Trail = {
    args: {
        items: [
            { label: "Docs", href: "/docs" },
            { label: "Components", href: "/docs/components" },
            { label: "Code Block" },
        ],
    },
};
// Also shot at 375px: a long last label wraps and the page does not scroll sideways
export var LongLabels = {
    tags: ["shell"],
    args: {
        items: [
            { label: "Docs", href: "/docs" },
            { label: "Components", href: "/docs/components" },
            { label: "A very long page title that keeps going well past the width of a phone" },
        ],
    },
};
