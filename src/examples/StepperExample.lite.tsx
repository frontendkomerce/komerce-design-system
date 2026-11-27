import { For, useStore } from '@builder.io/mitosis';
import Stepper from '../components/Stepper.lite';
import StepperItem from '../components/StepperItem.lite';
import { cn } from '../components/utils';

export default function StepperExample() {
  const state = useStore({
    activeStep: 1,
    orientation: 'responsive' as 'horizontal' | 'vertical' | 'responsive' | string,
    steps: ['Cart', 'Shipping', 'Payment', 'Review', 'Step 5', 'Step 6'],
  });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-end kd:gap-1.5">
        <button
          type="button"
          class={cn(
            'kd:cursor-pointer kd:rounded-kd-md kd:border kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:transition-colors',
            state.orientation === 'responsive'
              ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground'
              : 'kd:border-border-default kd:bg-background-default kd:text-foreground-muted kd:hover:text-foreground-default'
          )}
          onClick={() => {
            state.orientation = 'responsive';
          }}
        >
          Responsive (Auto)
        </button>
        <button
          type="button"
          class={cn(
            'kd:cursor-pointer kd:rounded-kd-md kd:border kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:transition-colors',
            state.orientation === 'horizontal'
              ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground'
              : 'kd:border-border-default kd:bg-background-default kd:text-foreground-muted kd:hover:text-foreground-default'
          )}
          onClick={() => {
            state.orientation = 'horizontal';
          }}
        >
          Horizontal
        </button>
        <button
          type="button"
          class={cn(
            'kd:cursor-pointer kd:rounded-kd-md kd:border kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:transition-colors',
            state.orientation === 'vertical'
              ? 'kd:border-primary-default kd:bg-primary-default kd:text-kd-primary-foreground'
              : 'kd:border-border-default kd:bg-background-default kd:text-foreground-muted kd:hover:text-foreground-default'
          )}
          onClick={() => {
            state.orientation = 'vertical';
          }}
        >
          Vertical
        </button>
      </div>
      <Stepper orientation={state.orientation} ariaLabel="Checkout progress">
        <For each={state.steps}>
          {(label, index) => (
            <StepperItem
              key={index}
              index={index}
              status={state.activeStep > index ? 'completed' : state.activeStep === index ? 'active' : 'upcoming'}
              orientation={state.orientation}
              isLast={index === 5}
              onClick={() => {
                state.activeStep = index;
              }}
            >
              {label}
            </StepperItem>
          )}
        </For>
      </Stepper>
    </div>
  );
}
