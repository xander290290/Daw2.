import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'event-binding',
  styleUrl: './event-binding.css',
  templateUrl: './event-binding.html',
})
export class EventBinding {
  letra = 'pendiente'

  registrarLetra (letra: string){
    this.letra = letra
  }
}
