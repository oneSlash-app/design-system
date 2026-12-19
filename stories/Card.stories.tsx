import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Card from "../components/card";
import Surface from "../components/surface";
import Tag from "../components/tag";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
};

export default meta;
type Story = StoryObj<typeof Card>;

// Cards side by side, as a grid lays them out
const Row = ({ children, columns = 2 }: { children: React.ReactNode; columns?: number }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 16, maxWidth: 960 }}>{children}</div>
);

// Drawings stand in for photos: a hillside, wider than tall, and a tall one
const hillside =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='%23dfe9f2'/%3E%3Ccircle cx='120' cy='32' r='14' fill='%23f2c46d'/%3E%3Cpath d='M0 90 50 60l40 22 30-18 40 24v32H0z' fill='%232f6b4f'/%3E%3C/svg%3E";
const tower =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 160'%3E%3Crect width='120' height='160' fill='%23efe4d6'/%3E%3Crect x='40' y='40' width='40' height='120' fill='%23a0553a'/%3E%3Ccircle cx='60' cy='28' r='10' fill='%23f2c46d'/%3E%3C/svg%3E";

const pro = <Tag variant="contained" size="small" label="Pro" />;

export const BoxWithAnIcon: Story = {
  name: "Box with an icon",
  render: () => (
    <Row>
      <Card icon="Sparkles" title="Plans write themselves" body="Acme drafts the plan from the notes your team already keeps." />
      <Card icon="Users" title="One plan for every team" body="Dana Lee shares it once. Every team sees the same plan." />
    </Row>
  ),
};

// The words sit at the foot, so they line up across the row even when the bodies differ in length.
export const NumberWithWordsAtTheFoot: Story = {
  name: "Number with words at the foot",
  render: () => (
    <Row columns={3}>
      <Card number={1} wordsAt="foot" title="Write it down" body="Keep notes where the team works." />
      <Card number={2} wordsAt="foot" title="Turn notes into a plan" body="Acme reads the notes and drafts a plan with dates, owners and the next step for each task." />
      <Card number={3} wordsAt="foot" title="Share it" body="One link for every team." />
    </Row>
  ),
};

export const Accent: Story = {
  render: () => (
    <Row>
      <Card number={3} wordsAt="foot" title="Notes the whole team can find" body="Search every note and plan at once." />
      <Card number={4} wordsAt="foot" accent label="Next" title="See how it works" meta="Five minutes" body="Dana Lee walks through a plan from the first note." href="#demo" />
    </Row>
  ),
};

// A project card: no card color, the picture in its own shape, then the title, the client and a lock tag.
export const PictureOnTop: Story = {
  name: "Picture on top",
  render: () => (
    <Row columns={3}>
      <Card look="open" picture={<img src={hillside} alt="The Acme planning board" />} title="Planning board" meta="Acme" locked="Password" />
      <Card look="open" picture={<img src={tower} alt="The Acme mobile app" />} title="Mobile app" meta="Acme" />
      <Card look="open" picture={<img src={hillside} alt="The Acme help center" />} title="Help center" meta="Acme" locked="Password" />
    </Row>
  ),
};

export const PictureAtTheFootWithAProTag: Story = {
  name: "Picture at the foot with a Pro tag",
  render: () => (
    <Row columns={3}>
      <Card icon="Search" title="Search every note" body="Find a plan by any word in it." picture={<img src={hillside} alt="" />} pictureRatio={16 / 9} picturePlacement="foot" />
      <Card icon="Bot" title="An agent that knows the plan" tag={pro} body="Ask it what is late and who owns it." picture={<img src={hillside} alt="" />} pictureRatio={16 / 9} picturePlacement="foot" />
      <Card icon="Calendar" title="Dates that move together" tag={pro} body="Move one task and the rest follow." picture={<img src={hillside} alt="" />} pictureRatio={16 / 9} picturePlacement="foot" />
    </Row>
  ),
};

// A compare card: what each side comes with, one check per line.
export const Checks: Story = {
  render: () => (
    <Row>
      <Card label="Acme" title="One shared plan" checks={["Every team sees the same plan", "Notes and plans in one place", "An agent that knows the plan"]} />
      <Card label="Spreadsheets" title="A file per team" checks={["Free to start", "Works offline"]} />
    </Row>
  ),
};

// A demo card: a panel holding a small piece of real UI, then a mono label, an h6 title and the body.
const demo = (
  <Surface padding="medium">
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <Tag variant="contained" size="small" color="success" label="On track" />
      <span className="text-body2 text-fg-primary">Launch plan for the spring release</span>
      <span className="font-mono text-caption text-fg-secondary">Mar 4 · Dana Lee</span>
    </div>
  </Surface>
);

export const ADemoCard: Story = {
  name: "A demo card",
  render: () => (
    <Row>
      <Card look="open" picture={demo} label="Status" title="Every plan says where it stands" body="A tag on each plan shows if it is on track, late or done." />
      <Card look="open" picture={demo} label="Owners" title="Every task has one owner" body="The name and the date sit under each task." />
    </Row>
  ),
};

// The whole card is one link, named by its title. The picture grows on hover and on focus.
export const ALinkCard: Story = {
  name: "A link card",
  render: () => (
    <Row columns={3}>
      <Card look="open" href="#planning-board" picture={<img src={hillside} alt="" />} pictureRatio={4 / 3} title="Planning board" meta="Acme" locked="Password" />
      <Card href="https://acme.example/guide" external icon="BookOpen" label="Guide" tag={pro} title="Read the guide" body="Set up Acme for your team in ten minutes." checks={["Ten steps", "Short videos"]} />
    </Row>
  ),
};

// Shot at 375px only (the "phone" tag). A long word in the title wraps and nothing scrolls sideways.
// tests/interactions.spec.ts measures it.
export const LongTitleOnAPhone: Story = {
  name: "Long title on a phone",
  tags: ["phone"],
  render: () => (
    <Row columns={1}>
      <Card
        icon="Sparkles"
        tag={pro}
        title="Acmeplanningboardforeveryteamintheworkspace and the notes behind it"
        meta="Acme"
        body="Dana Lee shares it once. Every team sees the same plan."
        href="#board"
      />
    </Row>
  ),
};

// For tests/interactions.spec.ts only: link cards with a picture at the foot, cropped and in its own shape.
export const LinkCardsWithPicturesAtTheFoot: Story = {
  name: "Link cards with pictures at the foot",
  tags: ["!dev", "!autodocs", "test-only"],
  render: () => (
    <Row>
      <Card href="#cropped" title="Search every note" body="Find a plan by any word in it." picture={<img src={hillside} alt="" />} pictureRatio={16 / 9} picturePlacement="foot" />
      <Card href="#own-shape" title="An agent that knows the plan" body="Ask it what is late." picture={<img src={hillside} alt="" />} picturePlacement="foot" />
    </Row>
  ),
};

// A lead card: the picture sits beside the words from md, above them on a phone. The newest post on a blog index.
export const LeadCard: Story = {
  name: "Lead card",
  render: () => (
    <Row columns={1}>
      <Card
        picturePlacement="start"
        look="open"
        href="#newest-post"
        picture={<img src={hillside} alt="" />}
        pictureRatio={16 / 9}
        label="Product"
        title="How Acme plans a week in ten minutes"
        meta="Dana Lee"
        body="Ben Carter walks through the notes, the plan and the dates that move together."
      />
    </Row>
  ),
};

// The words are taller than the picture, so the picture fills its column and crops, with no gap under it.
export const LeadCardWithLongWords: Story = {
  name: "Lead card with long words",
  render: () => (
    <Row columns={1}>
      <Card
        picturePlacement="start"
        href="#long-words"
        picture={<img src={hillside} alt="" />}
        icon="Sparkles"
        label="Product"
        tag={pro}
        title="How Acme plans a week in ten minutes"
        meta="Dana Lee"
        body="Ben Carter walks through the notes, the plan and the dates that move together. Then he shows how one owner keeps every task on track, and what the team sees when a date slips. The last part covers sharing the plan with a client in one link."
        checks={["Ten minutes", "One link", "No setup"]}
      />
    </Row>
  ),
};
