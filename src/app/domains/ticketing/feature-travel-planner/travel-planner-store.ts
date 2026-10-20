/* eslint-disable @typescript-eslint/no-unused-vars */
import { computed, inject, Injectable, signal } from '@angular/core';
import { CopilotKit } from '@copilotkit/angular';

import { ChatRegistry } from '../../shared/ui-assistant/chat-registry';
import { featureFlags } from '../../shared/util-common/feature-flags';
import {
  addDeveloperMessage,
  reset,
  sendMessage,
  stop as stopRun,
} from '../../shared/util-copilotkit/agent-store-helper';
import { initialTravelPlan, type TravelPlan } from './travel-plan-model';
import { injectTravelPlannerAgentStore } from './travel-planner-agent-store';
import {
  buildPlannerPrompt,
  buildRefinementPreamble,
  extractTravelPlan,
} from './travel-planner-store.helpers';
import { injectTravelRefinementAgentStore } from './travel-refinement-agent-store';
import { initialTravelRequest } from './travel-request-model';

@Injectable({ providedIn: 'root' })
export class TravelPlannerStore {
  private readonly copilotKit = inject(CopilotKit);
  private readonly chatRegistry = inject(ChatRegistry);
  private readonly plannerAgentStore = injectTravelPlannerAgentStore();
  private readonly refinementAgentStore = injectTravelRefinementAgentStore();

  readonly request = signal(initialTravelRequest);

  // TODO: Derive the plan from the refinement agent's state
  //       (this.refinementAgentStore().state() as TravelPlan)
  readonly plan = computed<TravelPlan>(() => initialTravelPlan);

  readonly hasPlan = computed(
    () => this.plan().flights.length > 0 || this.plan().hotels.length > 0,
  );

  readonly isRunning = computed(() => this.plannerAgentStore().isRunning());
  readonly messages = computed(() => this.plannerAgentStore().messages());

  init(): void {
    this.chatRegistry.setChat({
      store: this.refinementAgentStore,
      greeting: 'Do you want to refine your travel plan?',
      showModeSelector: false,
    });
  }

  async submit(): Promise<void> {
    const request = this.request();
    const prompt = buildPlannerPrompt(request);

    reset(this.plannerAgentStore);
    this.resetRefinement(request.preferences);
    await sendMessage(this.copilotKit, this.plannerAgentStore, prompt);

    const plan = extractTravelPlan(this.messages());
    if (!plan) {
      return;
    }
    this.setPlan(plan);
    if (featureFlags.autoOpenRefinementChat) {
      this.chatRegistry.requestOpen();
    }
  }

  stop(): void {
    stopRun(this.plannerAgentStore);
  }

  private resetRefinement(preferences: string): void {
    reset(this.refinementAgentStore);
    this.setPlan(initialTravelPlan);

    const preamble = buildRefinementPreamble(preferences);

    // TODO: If there is a preamble, add it as a developer message
    //       (addDeveloperMessage with refinementAgentStore and preamble)
  }

  private setPlan(plan: TravelPlan): void {
    // TODO: Write the plan to the refinement agent's state
    //       (this.refinementAgentStore().agent.setState)
  }
}
