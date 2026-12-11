import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InterpolationBinding } from './interpolation-binding/interpolation-binding';
import { PropertyBinding } from './property-binding/property-binding';
import { EventBinding } from './event-binding/event-binding';

@Component({
  imports: [RouterOutlet, InterpolationBinding, PropertyBinding, EventBinding],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('2026-12-11b_Tipos_builing');
}
