import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GraphQLSubscriptionClient } from '@core/graphql/services/graphql-subscription-client.service';

/** Indica o estado do WebSocket das subscriptions GraphQL. */
@Component({
  selector: 'app-realtime-status',
  imports: [MatTooltipModule],
  template: `
    <span
      class="inline-flex h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-theme-sm font-medium text-gray-700 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400"
      matTooltip="Subscription heroPowerLevelUpdated (WebSocket)"
    >
      <span class="relative flex h-2.5 w-2.5">
        @if (view().pulse) {
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" [class]="view().dot"></span>
        }
        <span class="relative inline-flex h-2.5 w-2.5 rounded-full" [class]="view().dot"></span>
      </span>
      {{ view().label }}
    </span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RealtimeStatusComponent {
  private readonly subscriptionClient = inject(GraphQLSubscriptionClient);

  view = computed(() => {
    switch (this.subscriptionClient.status()) {
      case 'connected':
        return { label: 'Tempo real', dot: 'bg-success-500', pulse: true };
      case 'connecting':
        return { label: 'Conectando...', dot: 'bg-warning-500', pulse: true };
      case 'disconnected':
        return { label: 'Offline', dot: 'bg-error-500', pulse: false };
      default:
        return { label: 'Inativo', dot: 'bg-gray-400', pulse: false };
    }
  });
}
