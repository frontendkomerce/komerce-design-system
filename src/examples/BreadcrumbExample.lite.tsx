import { Show, useStore } from '@builder.io/mitosis';
import Breadcrumb from '../components/Breadcrumb.lite';
import BreadcrumbItem from '../components/BreadcrumbItem.lite';
import BreadcrumbEllipsis from '../components/BreadcrumbEllipsis.lite';

export default function BreadcrumbExample() {
  const state = useStore({
    expanded: false,
  });

  return (
    <div class="kd:flex kd:flex-col kd:items-start kd:gap-2">
      <Breadcrumb>
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <Show when={!state.expanded}>
          <BreadcrumbEllipsis />
        </Show>
        <Show when={state.expanded}>
          <BreadcrumbItem href="#workspace">Workspace</BreadcrumbItem>
        </Show>
        <BreadcrumbItem href="#components">Components</BreadcrumbItem>
        <BreadcrumbItem current={true} isLast={true}>
          Breadcrumb
        </BreadcrumbItem>
      </Breadcrumb>
      <button
        type="button"
        class="kd:text-xs kd:font-medium kd:text-primary-default kd:hover:underline"
        onClick={() => {
          state.expanded = !state.expanded;
        }}
      >
        {state.expanded ? 'Collapse middle items' : 'Expand full path'}
      </button>
    </div>
  );
}
