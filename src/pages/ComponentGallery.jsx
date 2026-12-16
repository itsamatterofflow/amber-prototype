// Dev only (/components): every component in every Figma state, for QA screenshots.
import { useState } from 'react';
import Button from '../components/Button.jsx';
import TabItem from '../components/TabItem.jsx';
import RecordingBar from '../components/RecordingBar.jsx';
import Thumbnail, { NewSection } from '../components/Thumbnail.jsx';
import Menu from '../components/Menu.jsx';
import AskBar from '../components/AskBar.jsx';

const s = { id: 'g1', title: 'Chapter 1', paras: ['x'.repeat(600)], notes: [] };

export default function ComponentGallery() {
  const [m, setM] = useState(true);
  return (
    <main id="main" style={{ padding: 32, display: 'grid', gap: 32, maxWidth: 900 }}>
      <h1>Components</h1>
      <section style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} aria-label="Buttons">
        <Button icon="plus">Add Context</Button>
        <Button variant="selected">Fiction Novel</Button>
        <Button variant="primary">Save Context</Button>
        <Button size="lg">Continue</Button>
        <Button disabled>Disabled</Button>
        <Button loading>Sending</Button>
      </section>
      <section style={{ display: 'flex', gap: 8 }} aria-label="Tabs">
        <TabItem icon="notes" label="Notes" pressed />
        <TabItem icon="sources" label="Sources" pressed={false} />
        <TabItem icon="sidebar" label="Sidebar" hideLabel />
      </section>
      <section aria-label="Thumbnails">
        <ul style={{ display: 'flex', gap: 8, padding: 0, background: 'var(--bg-tertiary)' }}>
          <Thumbnail section={s} onOpen={() => {}} onMenu={() => {}} onRenameDone={() => {}} />
          <Thumbnail
            section={{ ...s, id: 'g2', title: 'Chapter 2' }}
            selected
            onOpen={() => {}}
            onMenu={() => {}}
            onRenameDone={() => {}}
          />
          <Thumbnail
            section={{ ...s, id: 'g3', title: 'Chapter 3' }}
            renaming
            onOpen={() => {}}
            onMenu={() => {}}
            onRenameDone={() => {}}
          />
          <NewSection onClick={() => {}} />
        </ul>
      </section>
      <section style={{ position: 'relative', height: 120 }} aria-label="Menu">
        <Button onClick={() => setM(true)}>Open menu</Button>
        {m && (
          <Menu
            label="Demo"
            style={{ top: 30 }}
            onClose={() => setM(false)}
            items={[
              { label: 'Rename', icon: 'pencil', onSelect: () => {} },
              { label: 'Delete', icon: 'trash', danger: true, onSelect: () => {} },
            ]}
          />
        )}
      </section>
      <section style={{ maxWidth: 540, display: 'grid', gap: 12 }} aria-label="AI">
        <AskBar mode="question" onClose={() => {}} />
        <RecordingBar onStop={() => {}} onCancel={() => {}} live="" />
      </section>
    </main>
  );
}
