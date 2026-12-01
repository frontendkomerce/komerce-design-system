import { useStore } from '@builder.io/mitosis';
import Card from '../components/Card.lite';
import CardHeader from '../components/CardHeader.lite';
import CardFooter from '../components/CardFooter.lite';
import Divider from '../components/Divider.lite';
import ListItem from '../components/ListItem.lite';
import ListItemTitle from '../components/ListItemTitle.lite';
import ListItemTrailing from '../components/ListItemTrailing.lite';
import Badge from '../components/Badge.lite';
import Progressbar from '../components/Progressbar.lite';
import ChartLine from '../components/ChartLine.lite';
import ChartHorizontalBar from '../components/ChartHorizontalBar.lite';

export default function CardExample() {
  const state = useStore({ goalProgress: 76 });

  return (
    <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
      <Card>
        <CardHeader title="Total Revenue">
          <Badge variant="success">↑ +20.1%</Badge>
        </CardHeader>
        <span class="kd:text-2xl kd:leading-7 kd:font-semibold kd:text-foreground-default">$45,231.89</span>
        <ChartLine data={[{ label: 'W1', value: 28 }, { label: 'W2', value: 42 }, { label: 'W3', value: 36 }, { label: 'W4', value: 64 }]} showGridLines={false} showAxisLabels={false} showDots={false} chartClassName="kd:h-10" area={true} />
      </Card>
      <Card>
        <CardHeader title="Quarterly Goal" subtitle="Target $50,000">
          <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => { state.goalProgress = state.goalProgress >= 100 ? 60 : state.goalProgress + 12; }}>
            +{state.goalProgress}%
          </button>
        </CardHeader>
        <span class="kd:text-2xl kd:leading-7 kd:font-semibold kd:text-foreground-default">$38,400</span>
        <Progressbar value={state.goalProgress} showLabel={true} showPercentage={false} label={(pct) => `${pct}% completed`} indicatorClassName="kd:bg-chart-series-1" />
      </Card>
      <Card>
        <CardHeader title="User Balance Comparison" />
        <div class="kd:flex kd:flex-row kd:items-center kd:gap-3">
          <div class="kd:flex kd:flex-1 kd:flex-col kd:gap-0.5">
            <span class="kd:text-xl kd:leading-6 kd:font-semibold kd:text-foreground-default">Rp 2.45M</span>
            <span class="kd:text-xs kd:text-foreground-muted">User A</span>
          </div>
          <Divider orientation="vertical" className="kd:h-9" />
          <div class="kd:flex kd:flex-1 kd:flex-col kd:gap-0.5">
            <span class="kd:text-xl kd:leading-6 kd:font-semibold kd:text-foreground-muted">Rp 1.80M</span>
            <span class="kd:text-xs kd:text-foreground-muted">User B</span>
          </div>
        </div>
        <CardFooter>
          <Badge variant="success">↑ +36%</Badge>
          <span class="kd:text-xs kd:text-foreground-muted">higher balance</span>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader title="Top Channels" subtitle="12,480 total" />
        <ChartHorizontalBar stacked={true} data={[{ label: 'Organic', value: 54 }, { label: 'Direct', value: 31 }, { label: 'Referral', value: 15 }]} barClassName="kd:h-2" />
        <div role="list" class="kd:flex kd:flex-col kd:gap-1.5">
          <ListItem dotTone="series-1">
            <ListItemTitle>Organic Search</ListItemTitle>
            <ListItemTrailing>5,420</ListItemTrailing>
          </ListItem>
          <ListItem dotTone="series-2">
            <ListItemTitle>Direct Traffic</ListItemTitle>
            <ListItemTrailing>4,110</ListItemTrailing>
          </ListItem>
        </div>
      </Card>
    </div>
  );
}
