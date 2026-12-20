import type { Routes } from '@angular/router';
import { MainScreen } from './main-screen/main-screen';
import { ScenarioScreen } from './scenario-screen/scenario-screen';

export const routes: Routes = [
  { path: '', component: MainScreen },
  { path: 'scenarios', component: ScenarioScreen },
  { path: '**', redirectTo: '' },
];
