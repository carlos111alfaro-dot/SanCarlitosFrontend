
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css'
})
export class Reportes {

  constructor(private router: Router) {}

  // Abrir la vista de agenda de citas
  consultarAgenda(): void {
    this.router.navigate(['/reportes/agenda']);
  }

  // Abrir la vista de ingresos por veterinario
  consultarIngresos(): void {
    this.router.navigate(['/reportes/ingresos']);
  }
}
