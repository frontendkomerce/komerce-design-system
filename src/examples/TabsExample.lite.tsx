import { useStore, For } from '@builder.io/mitosis';
import Tabs from '../components/Tabs.lite';
import TabItem from '../components/TabItem.lite';
import TabPanel from '../components/TabPanel.lite';

export default function TabsExample() {
  const state = useStore({
    activeTab: 'overview',
    sections: [
      { id: 'overview', label: 'Overview', body: 'Account summary and recent orders.' },
      { id: 'activity', label: 'Activity', body: 'Sign-ins and changes made on this account.' },
      { id: 'settings', label: 'Settings', body: 'Notification and security preferences.' },
    ],
  });

  return (
    <div class="kd:flex kd:flex-col kd:gap-3">
      <Tabs ariaLabel="Account sections">
        <For each={state.sections}>
          {(section) => (
            <TabItem
              key={section.id}
              id={`tab-${section.id}`}
              controls={`panel-${section.id}`}
              active={state.activeTab === section.id}
              onClick={() => {
                state.activeTab = section.id;
              }}
            >
              {section.label}
            </TabItem>
          )}
        </For>
      </Tabs>
      <For each={state.sections}>
        {(section) => (
          <TabPanel key={section.id} id={`panel-${section.id}`} labelledBy={`tab-${section.id}`} active={state.activeTab === section.id}>
            <p class="kd:text-sm kd:text-foreground-muted">{section.body}</p>
          </TabPanel>
        )}
      </For>
    </div>
  );
}
