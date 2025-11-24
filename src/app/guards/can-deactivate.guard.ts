import { Injectable } from '@angular/core';
import { CanDeactivate } from '@angular/router';

export interface CanLeavePage {
  canLeave: () => boolean;
}

@Injectable({ providedIn: 'root' })
export class CanDeactivateGuard implements CanDeactivate<CanLeavePage> {
  canDeactivate(component: CanLeavePage): boolean {
    return (
      component.canLeave() || confirm('You have unsaved changes. Are you sure you want to leave?')
    );
  }
}
