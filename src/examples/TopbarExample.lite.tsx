import { useStore } from '@builder.io/mitosis';
import Topbar from '../components/Topbar.lite';
import TopbarTrigger from '../components/TopbarTrigger.lite';
import TopbarContent from '../components/TopbarContent.lite';
import Breadcrumb from '../components/Breadcrumb.lite';
import BreadcrumbItem from '../components/BreadcrumbItem.lite';

export default function TopbarExample() {
  const state = useStore({
    sidebarOpen: true,
  });

  return (
    <Topbar>
      <TopbarTrigger
        ariaLabel="Toggle sidebar"
        onClick={() => {
          state.sidebarOpen = !state.sidebarOpen;
        }}
      />
      <Breadcrumb className="kd:w-auto">
        <BreadcrumbItem href="#home">Workspace</BreadcrumbItem>
        <BreadcrumbItem current={true} isLast={true}>
          {state.sidebarOpen ? 'Dashboard' : 'Dashboard (Full Width)'}
        </BreadcrumbItem>
      </Breadcrumb>
      <TopbarContent>
        <button
          type="button"
          class="kd:inline-flex kd:h-8 kd:items-center kd:justify-center kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:text-sm kd:font-medium kd:text-foreground-default kd:transition-colors kd:hover:bg-background-muted"
        >
          Feedback
        </button>
      </TopbarContent>
    </Topbar>
  );
}
