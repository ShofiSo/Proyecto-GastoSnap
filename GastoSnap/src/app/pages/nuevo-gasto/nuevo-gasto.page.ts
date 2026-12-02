
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonTextarea,
} from '@ionic/angular';

import {
  Camera,
  CameraResultType,
  CameraSource,
} from '@capacitor/camera';

function fechaNoFutura(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;

  const fechaIngresada = new Date(`${control.value}T00:00:00`);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  return fechaIngresada > hoy ? { fechaFutura: true } : null;
}

@Component({
  selector: 'app-nuevo-gasto',
  templateUrl: './nuevo-gasto.page.html',
  styleUrls: ['./nuevo-gasto.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButton,
    IonInput,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonTextarea,
  ],
})
export class NuevoGastoPage {
  gastoForm: FormGroup;

  fotoRecibo: string | null = null;
  mensajeFoto = '';

  categorias = [
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros',
  ];

  constructor(private fb: FormBuilder) {
    this.gastoForm = this.fb.group({
      descripcion: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
      ]],
      monto: ['', [
        Validators.required,
        Validators.min(0.01),
        Validators.pattern(/^\d+(\.\d{1,2})?$/),
      ]],
      categoria: ['', Validators.required],
      fecha: ['', [Validators.required, fechaNoFutura]],
      nota: ['', Validators.maxLength(150)],
    });

    this.gastoForm.get('categoria')?.valueChanges.subscribe((categoria) => {
      const nota = this.gastoForm.get('nota');

      if (categoria === 'Otros') {
        nota?.setValidators([
          Validators.required,
          Validators.maxLength(150),
        ]);
      } else {
        nota?.setValidators([Validators.maxLength(150)]);
      }

      nota?.updateValueAndValidity();
    });
  }

  get requiereFoto(): boolean {
    return Number(this.gastoForm.get('monto')?.value) >= 100;
  }

  get formularioInvalido(): boolean {
    return this.gastoForm.invalid ||
      (this.requiereFoto && !this.fotoRecibo);
  }

  async tomarFotografia(): Promise<void> {
    try {
      const fotografia = await Camera.getPhoto({
        quality: 70,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
        width: 1200,
        height: 1200,
      });

      this.fotoRecibo = fotografia.webPath ?? null;
      this.mensajeFoto = '';
    } catch (error) {
      console.error('No se pudo tomar la fotografía:', error);
      this.mensajeFoto = 'No se tomó ninguna fotografía. Puedes intentarlo nuevamente.';
    }
  }

  eliminarFotografia(): void {
    this.fotoRecibo = null;
  }

  guardarGasto(): void {
    if (this.formularioInvalido) {
      this.gastoForm.markAllAsTouched();

      if (this.requiereFoto && !this.fotoRecibo) {
        this.mensajeFoto = 'Debes fotografiar el recibo para gastos de Q100 o más.';
      }

      return;
    }

    console.log('Nuevo gasto:', this.gastoForm.value);
    console.log('Fotografía del recibo:', this.fotoRecibo);

  }
}
