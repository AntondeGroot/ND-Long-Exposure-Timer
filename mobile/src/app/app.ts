import { Component } from '@angular/core';
import { MainScreen } from './main-screen/main-screen';

@Component({
  selector: 'app-root',
  imports: [MainScreen],
  template: '<app-main-screen />',
})
export class App {}
