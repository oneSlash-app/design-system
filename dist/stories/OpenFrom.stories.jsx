import React, { useState } from "react";
import Button from "../components/button";
import Heading from "../components/heading";
import { Grid, Stack } from "../components/layout";
import OpenFrom from "../components/openFrom";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/OpenFrom",
    component: OpenFrom,
};
export default meta;
var names = ["Atlas", "Front Desk", "Field Notes", "Night Shift"];
// Each item is marked with `data-open-id`. The page grows out of it and closes back into it.
export var Default = {
    render: function () {
        var _a = useState(null), openId = _a[0], setOpenId = _a[1];
        return (<OpenFrom openId={openId} list={<Grid columns={2}>
            {names.map(function (name) { return (<div key={name} data-open-id={name}>
                <Button size="large" type="secondary" state="enabled" label={name} onClickButton={function () { return setOpenId(name); }}/>
              </div>); })}
          </Grid>} page={openId && (<Stack gap="medium">
            <div><Button size="medium" type="secondary" state="enabled" label="All Projects" onClickButton={function () { return setOpenId(null); }}/></div>
            <Heading level={2}>{openId}</Heading>
            <Paragraph>The page of {openId}.</Paragraph>
          </Stack>)}/>);
    },
};
