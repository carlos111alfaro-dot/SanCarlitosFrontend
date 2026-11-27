
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Servicios y modelos
import { ConsultasService } from '../../service/consultas';
import { CrearConsulta } from '../../models/consulta';
import { MascotasService } from '../../../mascotas/service/mascotas';
import { PropietariosService } from '../../../propietarios/service/propietarios';
import { VeterinariosService } from '../../../veterinarios/service/veterinarios';

@Component({
  selector: 'app-consulta-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './consulta-form.html',
  styleUrl: './consulta-form.css'
})
export class ConsultaForm implements OnInit {

  private fb = inject(FormBuilder);
  private consultaService = inject(ConsultasService);
  private mascotasService = inject(MascotasService);
  private propietariosService = inject(PropietariosService);
  private veterinariosService = inject(VeterinariosService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  guardando = false;
  cargandoListas = false;

  // Listas para los selectores
  propietarios: any[] = [];
  mascotas: any[] = [];
  mascotasFiltradas: any[] = [];
  veterinarios: any[] = [];

  // Formulario principal
  formulario = this.fb.group({
    propietarioId: [null as number | null, Validators.required],
    mascotaId: [null as number | null, Validators.required],
    veterinarioId: [null as number | null, Validators.required],

    fechaConsulta: ['', Validators.required],

    motivo: ['', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(250)
    ]],

    // DIAGNÓSTICO: campo opcional
    diagnostico: ['', [
      Validators.maxLength(1000)
    ]],

    costo: [0, [
      Validators.required,
      Validators.min(0),
      Validators.max(1000000)
    ]],

    tratamientos: this.fb.array([
      this.crearTratamiento()
    ])
  });

  ngOnInit(): void {
    this.cargarListas();
  }

  // Cargar propietarios, mascotas y veterinarios
  cargarListas(): void {
    this.cargandoListas = true;

    forkJoin({
      propietarios: this.propietariosService.listar(),
      mascotas: this.mascotasService.listar(),
      veterinarios: this.veterinariosService.listar()
    })
      .pipe(
        finalize(() => {
          this.cargandoListas = false;
        })
      )
      .subscribe({
        next: (resultado) => {
          this.propietarios = resultado.propietarios ?? [];
          this.mascotas = resultado.mascotas ?? [];
          this.veterinarios = resultado.veterinarios ?? [];

          console.log('Propietarios cargados:', this.propietarios);
          console.log('Mascotas cargadas:', this.mascotas);
          console.log('Veterinarios cargados:', this.veterinarios);

          // Actualizar mascotas si ya existe un propietario seleccionado
          const propietarioId =
            this.formulario.get('propietarioId')?.value;

          if (propietarioId !== null && propietarioId !== undefined) {
            this.cambiarPropietario(Number(propietarioId));
          }
        },

        error: (error) => {
          console.error('Error al cargar las listas:', error);

          this.snackBar.open(
            'No se pudieron cargar propietarios, mascotas o veterinarios.',
            'Cerrar',
            { duration: 5000 }
          );
        }
      });
  }

  // Seleccionar propietario y filtrar sus mascotas
  cambiarPropietario(propietarioId: number | null): void {
    // Limpiar la mascota seleccionada anteriormente
    this.formulario.patchValue({
      mascotaId: null
    });

    if (propietarioId === null || propietarioId === undefined) {
      this.mascotasFiltradas = [];
      return;
    }

    const idPropietario = Number(propietarioId);

    console.log('ID DEL PROPIETARIO SELECCIONADO:', idPropietario);

    // Filtrar por la propiedad propietarioId del modelo Mascota
    this.mascotasFiltradas = this.mascotas.filter(
      mascota => Number(mascota.propietarioId) === idPropietario
    );

    console.log('MASCOTAS DEL PROPIETARIO:', this.mascotasFiltradas);

    if (this.mascotasFiltradas.length === 0) {
      console.warn(
        'No se encontraron mascotas para el propietario:',
        idPropietario
      );
    }
  }

  // Nombre completo del propietario
  nombrePropietario(propietario: any): string {
    const nombre = propietario.nombre ?? propietario.Nombre ?? '';
    const apellido = propietario.apellido ?? propietario.Apellido ?? '';

    return `${nombre} ${apellido}`.trim() ||
      `Propietario ${propietario.id ?? propietario.Id}`;
  }

  // Nombre de la mascota
  nombreMascota(mascota: any): string {
    const nombre =
      mascota.nombre ??
      mascota.Nombre ??
      mascota.nombreMascota ??
      mascota.NombreMascota;

    return nombre || `Mascota ${mascota.id ?? mascota.Id}`;
  }

  // Nombre completo del veterinario
  nombreVeterinario(veterinario: any): string {
    const nombre = veterinario.nombre ?? veterinario.Nombre ?? '';
    const apellido = veterinario.apellido ?? veterinario.Apellido ?? '';

    return `${nombre} ${apellido}`.trim() ||
      `Veterinario ${veterinario.id ?? veterinario.Id}`;
  }

  // FormArray de tratamientos
  get tratamientos(): FormArray {
    return this.formulario.get('tratamientos') as FormArray;
  }

  // Crear un nuevo tratamiento
  crearTratamiento() {
    return this.fb.group({
      descripcion: ['', [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(300)
      ]],

      medicamento: ['', [
        Validators.required,
        Validators.maxLength(150)
      ]],

      dosis: ['', [
        Validators.required,
        Validators.maxLength(100)
      ]],

      duracionDias: [1, [
        Validators.required,
        Validators.min(1),
        Validators.max(3650)
      ]],

      costo: [0, [
        Validators.required,
        Validators.min(0),
        Validators.max(1000000)
      ]]
    });
  }

  // Agregar tratamiento
  agregarTratamiento(): void {
    this.tratamientos.push(this.crearTratamiento());
  }

  // Eliminar tratamiento
  eliminarTratamiento(index: number): void {
    if (this.tratamientos.length > 1) {
      this.tratamientos.removeAt(index);
    }
  }

  // Calcular el costo de los tratamientos
  get costoTratamientos(): number {
    return this.tratamientos.controls.reduce((total, control) => {
      return total + Number(control.get('costo')?.value || 0);
    }, 0);
  }

  // Calcular el costo total
  get costoTotal(): number {
    const costoConsulta = Number(
      this.formulario.get('costo')?.value || 0
    );

    return costoConsulta + this.costoTratamientos;
  }

  // Registrar consulta completa
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();

      this.snackBar.open(
        'Verifique los campos obligatorios.',
        'Cerrar',
        { duration: 3000 }
      );

      return;
    }

    if (this.guardando) {
      return;
    }

    const valor = this.formulario.getRawValue();

    const dto: CrearConsulta = {
      mascotaId: valor.mascotaId!,
      veterinarioId: valor.veterinarioId!,
      fechaConsulta: valor.fechaConsulta!,
      motivo: valor.motivo!,

      // DIAGNÓSTICO: enviar el texto o null si está vacío
      diagnostico: valor.diagnostico?.trim() || null,

      costo: Number(valor.costo),

      tratamientos: (valor.tratamientos ?? []).map(t => ({
        descripcion: t.descripcion!,
        medicamento: t.medicamento!,
        dosis: t.dosis!,
        duracionDias: Number(t.duracionDias),
        costo: Number(t.costo)
      }))
    };

    this.guardando = true;

    this.consultaService.crearCompleta(dto)
      .pipe(
        finalize(() => {
          this.guardando = false;
        })
      )
      .subscribe({
        next: (respuesta) => {
          this.snackBar.open(
            `${respuesta.mensaje ?? 'Consulta registrada correctamente.'} Total: ${respuesta.costoTotal ?? this.costoTotal} Bs.`,
            'Cerrar',
            { duration: 5000 }
          );

          this.router.navigate(['/consultas']);
        },

        error: (error) => {
          console.error('Error al registrar consulta:', error);

          const mensaje = error.error?.mensaje ??
            'No se pudo registrar la consulta.';

          this.snackBar.open(
            mensaje,
            'Cerrar',
            { duration: 5000 }
          );
        }
      });
  }

  // Cancelar y volver al listado
  cancelar(): void {
    this.router.navigate(['/consultas']);
  }
}
